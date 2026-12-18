// Request handling for the notify-enquiry Edge Function. Dependencies are injected so it can be tested without Deno.
import { customerEmail, internalEmail, digestEmail, type Enquiry } from './templates.ts';

export type Deps = {
  env: (k: string) => string | undefined;
  fetch: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  log?: (...a: unknown[]) => void;
};
type Kind = 'internal' | 'customer' | 'digest';
const REF = /^DNA-(DIA|COM|CRP|GEN)-\d{6}-\d{3,7}$/;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

// constant-time compare of the webhook secret
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// Recipient for internal alerts: one central inbox now, optional per-division inbox later (no code change needed).
export function internalRecipient(env: Deps['env'], division: string) {
  const per = env(`DNA_NOTIFICATION_EMAIL_${division.toUpperCase()}`);
  return (per && EMAIL.test(per) ? per : env('DNA_NOTIFICATION_EMAIL')) || '';
}

// Database log through service-role RPCs (see migrations/20261217_02_notifications.sql)
async function rpc(d: Deps, fn: string, args: Record<string, unknown>) {
  const url = d.env('SUPABASE_URL'), key = d.env('SUPABASE_SERVICE_ROLE_KEY');
  const r = await d.fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: key!, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`${fn} ${r.status}: ${await r.text()}`);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}

// Send through Resend with retries on 429 / 5xx / network errors; Idempotency-Key stops provider-side duplicates.
async function sendWithRetry(d: Deps, msg: { to: string; subject: string; html: string; text: string; replyTo?: string }, idemKey: string) {
  const sleep = d.sleep || ((ms: number) => new Promise((r) => setTimeout(r, ms)));
  const delays = [0, 800, 2500];
  let last = '';
  for (let i = 0; i < delays.length; i++) {
    if (delays[i]) await sleep(delays[i]);
    try {
      const r = await d.fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${d.env('RESEND_API_KEY')}`, 'Content-Type': 'application/json', 'Idempotency-Key': idemKey },
        body: JSON.stringify({ from: d.env('DNA_FROM_EMAIL') || 'DnA Properties <Info@dnadiaspora.com>', to: [msg.to], subject: msg.subject, html: msg.html, text: msg.text, ...(msg.replyTo ? { reply_to: msg.replyTo } : {}) }),
      });
      const body = await r.text();
      if (r.ok) { let id = ''; try { id = JSON.parse(body).id || ''; } catch { /* ignore */ } return { ok: true, attempts: i + 1, providerId: id, error: '' }; }
      last = `HTTP ${r.status}: ${body.slice(0, 300)}`;
      if (r.status !== 429 && r.status < 500) return { ok: false, attempts: i + 1, providerId: '', error: last }; // permanent error
    } catch (err) { last = `network: ${(err as Error).message}`; }
  }
  return { ok: false, attempts: delays.length, providerId: '', error: last };
}

// Claim → send → record. Returns 'sent' | 'skipped' | 'already' | 'failed'.
async function deliver(d: Deps, e: Enquiry, kind: Kind, to: string, mail: { subject: string; html: string; text: string }, replyTo?: string) {
  const claimed = await rpc(d, 'dna_notification_claim', { p_reference: e.reference, p_kind: kind, p_recipient: to });
  if (!claimed) return 'already'; // sent before or in progress: no duplicate email
  const res = await sendWithRetry(d, { to, ...mail, replyTo }, `${e.reference}-${kind}`);
  await rpc(d, 'dna_notification_result', { p_reference: e.reference, p_kind: kind, p_status: res.ok ? 'sent' : 'failed', p_provider_id: res.providerId, p_error: res.error, p_attempts: res.attempts });
  if (!res.ok) (d.log || console.error)('notify failed', e.reference, kind, res.error);
  return res.ok ? 'sent' : 'failed';
}

export async function handle(req: Request, d: Deps): Promise<Response> {
  // 1. configuration is mandatory: never run without a secret or provider key
  const secret = d.env('NOTIFY_WEBHOOK_SECRET') || '';
  const missing = ['NOTIFY_WEBHOOK_SECRET', 'RESEND_API_KEY', 'DNA_NOTIFICATION_EMAIL', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'].filter((k) => !d.env(k));
  if (missing.length) return json(500, { ok: false, error: 'not_configured', missing });
  if (secret.length < 24) return json(500, { ok: false, error: 'weak_secret' });

  // 2. authenticate and validate the request
  if (req.method !== 'POST') return json(405, { ok: false, error: 'method' });
  if (!safeEqual(req.headers.get('x-webhook-secret') || '', secret)) return json(401, { ok: false, error: 'unauthorized' });
  if (!(req.headers.get('content-type') || '').includes('application/json')) return json(415, { ok: false, error: 'content_type' });
  let body: any;
  try { body = await req.json(); } catch { return json(400, { ok: false, error: 'bad_json' }); }

  // 3a. daily follow-up digest (called by pg_cron with the same secret)
  if (body && body.type === 'FOLLOWUP_DIGEST') {
    const rows = await rpc(d, 'dna_follow_up_due_list', {});
    if (!rows || !rows.length) return json(200, { ok: true, digest: 0 });
    const today = new Date().toISOString().slice(0, 10);
    const fake: Enquiry = { reference: `DIGEST-${today}`, division: 'general', name: 'digest' };
    const r = await deliver(d, fake, 'digest', d.env('DNA_NOTIFICATION_EMAIL')!, digestEmail(rows, today));
    return json(r === 'failed' ? 502 : 200, { ok: r !== 'failed', digest: rows.length, result: r });
  }

  // 3b. new enquiry from the Database Webhook
  if (!body || body.type !== 'INSERT' || body.schema !== 'dna' || body.table !== 'enquiries' || typeof body.record !== 'object') return json(400, { ok: false, error: 'not_an_enquiry_insert' });
  const e = body.record as Enquiry;
  if (!REF.test(String(e.reference || '')) || !['diaspora', 'commercial', 'corporate', 'general'].includes(e.division) || !e.name) return json(400, { ok: false, error: 'invalid_record' });

  const out: Record<string, string> = {};
  // internal alert: production → central inbox; test → DNA_TEST_EMAIL only, otherwise skipped
  const internalTo = e.is_test ? (d.env('DNA_TEST_EMAIL') || '') : internalRecipient(d.env, e.division);
  out.internal = internalTo ? await deliver(d, e, 'internal', internalTo, internalEmail(e), e.email && EMAIL.test(e.email) ? e.email : undefined) : 'skipped';
  // customer confirmation: never for test enquiries, only with a valid email
  out.customer = !e.is_test && e.email && EMAIL.test(e.email)
    ? await deliver(d, e, 'customer', e.email, customerEmail(e), d.env('DNA_REPLY_TO_EMAIL') || 'Info@dnadiaspora.com')
    : 'skipped';
  const failed = Object.values(out).includes('failed');
  return json(failed ? 502 : 200, { ok: !failed, reference: e.reference, ...out });
}
