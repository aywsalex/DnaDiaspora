// Tests notify-enquiry handler against a local Postgres replica (migrations 01+02 applied) with a simulated Resend API.
// Run: node --experimental-strip-types tools/notify_test.mjs
import pg from 'pg';
import fs from 'node:fs';
import { handle } from '../supabase/functions/notify-enquiry/handler.ts';

const db = new pg.Client({ host: '127.0.0.1', user: 'postgres', password: 'test', database: 'dnatest' });
await db.connect();
await db.query("delete from dna.notifications");

const SECRET = 'test-secret-0123456789abcdef';
let ENV = {};
const baseEnv = { NOTIFY_WEBHOOK_SECRET: SECRET, RESEND_API_KEY: 're_test', DNA_NOTIFICATION_EMAIL: 'Info@dnadiaspora.com', DNA_REPLY_TO_EMAIL: 'Info@dnadiaspora.com', DNA_FROM_EMAIL: 'DnA Properties <Info@dnadiaspora.com>', SUPABASE_URL: 'https://local', SUPABASE_SERVICE_ROLE_KEY: 'srk' };
let sent = []; let resendScript = []; // queue of status codes for the fake provider
const fakeFetch = async (url, init) => {
  if (url.startsWith('https://local/rest/v1/rpc/')) {
    const fn = url.split('/').pop(); const a = JSON.parse(init.body);
    const args = Object.values(a); const ph = args.map((_, i) => `$${i + 1}`).join(',');
    const r = fn === 'dna_follow_up_due_list' ? await db.query('select * from public.dna_follow_up_due_list()') : await db.query(`select public.${fn}(${ph}) as v`, args);
    const val = fn === 'dna_follow_up_due_list' ? r.rows : r.rows[0].v;
    return new Response(val === null || val === undefined ? '' : JSON.stringify(val), { status: 200 });
  }
  if (url === 'https://api.resend.com/emails') {
    const st = resendScript.length ? resendScript.shift() : 200;
    if (st === 'net') throw new Error('connection reset');
    const b = JSON.parse(init.body); b._idem = init.headers['Idempotency-Key'];
    if (st === 200) { sent.push(b); return new Response(JSON.stringify({ id: 're_' + sent.length }), { status: 200 }); }
    return new Response('{"message":"provider error"}', { status: st });
  }
  throw new Error('unexpected fetch ' + url);
};
const deps = () => ({ env: (k) => ENV[k], fetch: fakeFetch, sleep: async () => {}, log: () => {} });
const call = async (body, { secret = SECRET, method = 'POST', ct = 'application/json' } = {}) => {
  const req = new Request('https://x/functions/v1/notify-enquiry', { method, headers: { 'x-webhook-secret': secret, 'content-type': ct }, body: method === 'POST' ? JSON.stringify(body) : undefined });
  const res = await handle(req, deps()); return { status: res.status, body: await res.json() };
};
const rec = (o) => ({ type: 'INSERT', schema: 'dna', table: 'enquiries', record: { division: 'diaspora', service: 'manage', lang: 'en', name: 'Jan de Vries', email: 'jan@example.nl', phone: '', details: { location: 'Tanger', budget_timeline: 'Spring 2027' }, message: 'Apartment in Malabata, rental management <script>alert(1)</script>', attribution: { channel: 'organic', landing: '/nl/diaspora/manage/' }, is_test: false, created_at: '2026-12-17T10:00:00Z', ...o } });
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => { (cond ? pass++ : fail++); console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  · ' + extra : ''}`); };

// configuration and request validation
ENV = {}; let r = await call(rec({ reference: 'DNA-DIA-261217-3001' }));
ok('refuses to run without configuration', r.status === 500 && r.body.error === 'not_configured');
ENV = { ...baseEnv, NOTIFY_WEBHOOK_SECRET: 'short' }; r = await call(rec({ reference: 'DNA-DIA-261217-3001' }), { secret: 'short' });
ok('refuses a weak secret', r.status === 500 && r.body.error === 'weak_secret');
ENV = { ...baseEnv };
r = await call(rec({ reference: 'DNA-DIA-261217-3001' }), { secret: 'wrong-secret-0123456789abcd' }); ok('wrong secret → 401', r.status === 401);
r = await call(null, { method: 'GET' }); ok('GET → 405', r.status === 405);
r = await call(rec({ reference: 'DNA-DIA-261217-3001' }), { ct: 'text/plain' }); ok('non-JSON content type → 415', r.status === 415);
r = await call({ type: 'UPDATE', schema: 'dna', table: 'enquiries', record: {} }); ok('non-insert payload → 400', r.status === 400);
r = await call(rec({ reference: 'not-a-reference' })); ok('invalid reference → 400', r.status === 400);
ok('no email sent so far', sent.length === 0);

// production enquiry, English
sent = []; r = await call(rec({ reference: 'DNA-DIA-261217-3001' }));
const [int1, cus1] = sent;
ok('EN: internal + customer sent', r.status === 200 && r.body.internal === 'sent' && r.body.customer === 'sent');
ok('internal → Info@dnadiaspora.com, reply-to customer', int1.to[0] === 'Info@dnadiaspora.com' && int1.reply_to === 'jan@example.nl');
ok('internal subject format', int1.subject === '[DnA Diaspora] New Property Enquiry — DNA-DIA-261217-3001', int1.subject);
ok('customer: from/reply-to Info@dnadiaspora.com', cus1.from.includes('Info@dnadiaspora.com') && cus1.reply_to === 'Info@dnadiaspora.com');
ok('customer EN subject', cus1.subject === 'Your enquiry with DnA Properties: DNA-DIA-261217-3001');
ok('customer contains name, reference, division, service, requirements', ['Jan de Vries', 'DNA-DIA-261217-3001', 'DnA Diaspora', 'Property management', 'Malabata'].every((x) => cus1.html.includes(x)));
ok('customer message HTML-escaped', !cus1.html.includes('<script>') && cus1.html.includes('&lt;script&gt;'));
ok('no unapproved promises (free, 24h, working day, guarantee)', !/free|24 ?h|working day|guarantee|gratuit|gratis/i.test(cus1.text + cus1.html));
ok('idempotency keys set', int1._idem === 'DNA-DIA-261217-3001-internal' && cus1._idem === 'DNA-DIA-261217-3001-customer');
fs.writeFileSync('email_en.html', cus1.html); fs.writeFileSync('email_internal.html', int1.html);

// same webhook again → no duplicate emails
sent = []; r = await call(rec({ reference: 'DNA-DIA-261217-3001' }));
ok('repeat webhook sends nothing', sent.length === 0 && r.body.internal === 'already' && r.body.customer === 'already');

// Dutch and French customer confirmations
sent = []; r = await call(rec({ reference: 'DNA-COM-261217-3002', division: 'commercial', service: 'warehouses', lang: 'nl', name: 'Sara', email: 'sara@example.nl' }));
ok('NL customer subject + service name', sent[1].subject === 'Uw aanvraag bij DnA Properties: DNA-COM-261217-3002' && sent[1].html.includes('Magazijnen') && sent[1].html.includes('Beste Sara'));
ok('Commercial internal subject', sent[0].subject === '[DnA Commercial] New Commercial Enquiry — DNA-COM-261217-3002');
fs.writeFileSync('email_nl.html', sent[1].html);
sent = []; r = await call(rec({ reference: 'DNA-CRP-261217-3003', division: 'corporate', service: 'expat-housing', lang: 'fr', name: 'Société Test', email: 'rh@example.fr' }));
ok('FR customer subject + service name', sent[1].subject === 'Votre demande auprès de DnA Properties : DNA-CRP-261217-3003' && sent[1].html.includes('Logement des collaborateurs') && sent[1].html.includes('Bonjour Société Test'));
ok('Corporate internal subject', sent[0].subject === '[DnA Corporate] New Corporate Enquiry — DNA-CRP-261217-3003');
ok('FR text has all three next steps', (sent[1].text.match(/^\d\. /gm) || []).length === 3);
fs.writeFileSync('email_fr.html', sent[1].html);

// phone-only lead → no customer email
sent = []; r = await call(rec({ reference: 'DNA-GEN-261217-3004', division: 'general', service: null, email: '', phone: '+212600000000' }));
ok('phone-only: internal sent, customer skipped', r.body.internal === 'sent' && r.body.customer === 'skipped' && sent.length === 1 && sent[0].subject.startsWith('[DnA Properties] New Enquiry'));

// test enquiries
sent = []; r = await call(rec({ reference: 'DNA-DIA-261217-3005', is_test: true }));
ok('test enquiry without DNA_TEST_EMAIL: nothing sent', sent.length === 0 && r.body.internal === 'skipped' && r.body.customer === 'skipped');
ENV = { ...baseEnv, DNA_TEST_EMAIL: 'test-inbox@example.com' }; sent = [];
r = await call(rec({ reference: 'DNA-DIA-261217-3006', is_test: true }));
ok('test enquiry with DNA_TEST_EMAIL: internal to test inbox with [TEST], no customer email', sent.length === 1 && sent[0].to[0] === 'test-inbox@example.com' && sent[0].subject.startsWith('[TEST] '));

// departmental inbox later, without code change
ENV = { ...baseEnv, DNA_NOTIFICATION_EMAIL_COMMERCIAL: 'commercial@dnadiaspora.com' }; sent = [];
r = await call(rec({ reference: 'DNA-COM-261217-3007', division: 'commercial', service: 'showrooms' }));
ok('optional departmental inbox override', sent[0].to[0] === 'commercial@dnadiaspora.com');
ENV = { ...baseEnv };

// retries: two provider errors then success
sent = []; resendScript = [500, 'net', 200, 200];
r = await call(rec({ reference: 'DNA-DIA-261217-3008' }));
const n8 = (await db.query("select kind,status,attempts from dna.notifications where reference='DNA-DIA-261217-3008' order by kind")).rows;
ok('retry after 500 and network error succeeds', r.status === 200 && n8.find((x) => x.kind === 'internal').attempts === 3 && n8.every((x) => x.status === 'sent'), JSON.stringify(n8));

// permanent failure is logged, webhook gets 502, later retry sends once
sent = []; resendScript = [422];
r = await call(rec({ reference: 'DNA-DIA-261217-3009', email: '' }));
const f9 = (await db.query("select status,last_error from dna.notifications where reference='DNA-DIA-261217-3009'")).rows[0];
ok('permanent failure logged and reported (502)', r.status === 502 && f9.status === 'failed' && f9.last_error.includes('422'));
const fails = (await db.query('select count(*)::int n from dna.notification_failures')).rows[0].n;
ok('failure visible in dna.notification_failures', fails >= 1);
sent = []; r = await call(rec({ reference: 'DNA-DIA-261217-3009', email: '' }));
ok('retry of failed notification sends exactly once', r.status === 200 && sent.length === 1);

// follow-up digest
sent = []; r = await call({ type: 'FOLLOWUP_DIGEST' });
ok('daily digest to Info@dnadiaspora.com', r.status === 200 && sent.length === 1 && sent[0].to[0] === 'Info@dnadiaspora.com' && sent[0].subject.includes('Follow-ups due'), sent[0] && sent[0].subject);
sent = []; r = await call({ type: 'FOLLOWUP_DIGEST' });
ok('digest not sent twice on the same day', sent.length === 0);

console.log(`\n${pass} passed, ${fail} failed`);
await db.end();
process.exit(fail ? 1 : 0);
