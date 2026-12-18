// Email templates for DnA Properties enquiries (internal alert + customer confirmation in EN / NL / FR).
// Pure functions: no network, no secrets. Tested with Node (node --experimental-strip-types).

export type Lang = 'en' | 'nl' | 'fr';
export type Enquiry = {
  reference: string; division: string; service?: string | null; lang?: string | null;
  name: string; email?: string | null; phone?: string | null; company?: string | null;
  details?: Record<string, unknown> | null; message?: string | null; preferred_contact?: string | null;
  page?: string | null; attribution?: Record<string, unknown> | null; is_test?: boolean; created_at?: string;
};

export const BRAND = {
  name: 'DnA Properties', tagline: 'Property & Business Solutions', email: 'Info@dnadiaspora.com',
  site: 'https://dnadiaspora.com/', phone: '+212 660 112 915', whatsapp: '212660112915',
  logo: 'https://dnadiaspora.com/assets/brand/logo-email.png',
  ink: '#0E3B43', sand: '#F4EDE3', clay: '#B3542F', brass: '#D4AF6A',
};

const DIVISION: Record<Lang, Record<string, string>> = {
  en: { diaspora: 'DnA Diaspora', commercial: 'DnA Commercial', corporate: 'DnA Corporate', general: 'DnA Properties' },
  nl: { diaspora: 'DnA Diaspora', commercial: 'DnA Commercial', corporate: 'DnA Corporate', general: 'DnA Properties' },
  fr: { diaspora: 'DnA Diaspora', commercial: 'DnA Commercial', corporate: 'DnA Corporate', general: 'DnA Properties' },
};
const SERVICE: Record<Lang, Record<string, string>> = {
  en: { acquire: 'Property acquisition', manage: 'Property management', care: 'Home care and inspections', works: 'Renovation and construction supervision', showrooms: 'Showrooms', 'retail-offices': 'Shops and offices', warehouses: 'Warehouses', industrial: 'Industrial premises', 'expat-housing': 'Expat and employee housing', relocation: 'Employee relocation', 'corporate-leases': 'Corporate leases', 'market-entry': 'Market entry', not_sure: 'Not sure yet' },
  nl: { acquire: 'Aankoop van vastgoed', manage: 'Vastgoedbeheer', care: 'Woningtoezicht en onderhoud', works: 'Toezicht op verbouwing en bouw', showrooms: 'Showrooms', 'retail-offices': 'Winkels en kantoren', warehouses: 'Magazijnen', industrial: 'Industriële panden', 'expat-housing': 'Huisvesting voor expats en medewerkers', relocation: 'Relocatie van medewerkers', 'corporate-leases': 'Bedrijfshuur', 'market-entry': 'Vestiging in Marokko', not_sure: 'Nog niet bekend' },
  fr: { acquire: 'Acquisition immobilière', manage: 'Gestion immobilière', care: 'Entretien et protection du bien', works: 'Construction et rénovation', showrooms: 'Showrooms', 'retail-offices': 'Commerces et bureaux', warehouses: 'Entrepôts', industrial: 'Locaux industriels', 'expat-housing': 'Logement des collaborateurs', relocation: 'Relocalisation des collaborateurs', 'corporate-leases': 'Baux et locations d’entreprise', 'market-entry': 'Implantation au Maroc', not_sure: 'Pas encore défini' },
};

const T = {
  en: {
    subject: (r: string) => `Your enquiry with DnA Properties: ${r}`,
    hello: (n: string) => `Dear ${n},`,
    thanks: 'Thank you for contacting DnA Properties. We have received your enquiry.',
    ref: 'Reference', division: 'Division', service: 'Service', summary: 'Your request',
    location: 'Location', budget: 'Budget / timeline', message: 'Requirements',
    nextTitle: 'What happens next',
    next: ['Our team reviews your request.', 'We contact you by email, phone or WhatsApp to discuss it.', 'Together we look at the options and possible next steps.'],
    keep: 'Please keep the reference above. To add information, simply reply to this email.',
    sign: 'Kind regards,', notYou: 'You receive this email because this address was entered in the enquiry form on dnadiaspora.com.',
  },
  nl: {
    subject: (r: string) => `Uw aanvraag bij DnA Properties: ${r}`,
    hello: (n: string) => `Beste ${n},`,
    thanks: 'Dank u voor uw bericht aan DnA Properties. Wij hebben uw aanvraag ontvangen.',
    ref: 'Referentie', division: 'Divisie', service: 'Dienst', summary: 'Uw aanvraag',
    location: 'Locatie', budget: 'Budget / planning', message: 'Wensen',
    nextTitle: 'Wat gebeurt er nu',
    next: ['Ons team bekijkt uw aanvraag.', 'Wij nemen contact met u op per e-mail, telefoon of WhatsApp.', 'Samen bekijken wij de mogelijkheden en de volgende stappen.'],
    keep: 'Bewaar de referentie hierboven. Wilt u iets toevoegen? Beantwoord dan deze e-mail.',
    sign: 'Met vriendelijke groet,', notYou: 'U ontvangt deze e-mail omdat dit adres is ingevuld in het aanvraagformulier op dnadiaspora.com.',
  },
  fr: {
    subject: (r: string) => `Votre demande auprès de DnA Properties : ${r}`,
    hello: (n: string) => `Bonjour ${n},`,
    thanks: 'Merci d’avoir contacté DnA Properties. Nous avons bien reçu votre demande.',
    ref: 'Référence', division: 'Division', service: 'Service', summary: 'Votre demande',
    location: 'Zone souhaitée', budget: 'Budget / calendrier', message: 'Besoin exprimé',
    nextTitle: 'Les prochaines étapes',
    next: ['Notre équipe étudie votre demande.', 'Nous vous contactons par e-mail, téléphone ou WhatsApp pour en parler.', 'Ensemble, nous examinons les options et les prochaines étapes possibles.'],
    keep: 'Conservez la référence ci-dessus. Pour compléter votre demande, répondez simplement à cet e-mail.',
    sign: 'Cordialement,', notYou: 'Vous recevez cet e-mail car cette adresse a été saisie dans le formulaire de demande sur dnadiaspora.com.',
  },
};

export const langOf = (l?: string | null): Lang => (l === 'nl' || l === 'fr' ? l : 'en');
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
const clip = (s: unknown, n: number) => { const t = String(s ?? '').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
const detail = (e: Enquiry, k: string) => (e.details && typeof e.details[k] === 'string' ? (e.details[k] as string) : '');
export const serviceName = (lang: Lang, s?: string | null) => (s ? SERVICE[lang][s] || s : SERVICE[lang].not_sure);
export const divisionName = (lang: Lang, d: string) => DIVISION[lang][d] || DIVISION[lang].general;

function shell(lang: Lang, inner: string) {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:${BRAND.sand};font-family:Outfit,Segoe UI,Helvetica,Arial,sans-serif;color:${BRAND.ink}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.sand};padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:${BRAND.ink};padding:22px 28px"><img src="${BRAND.logo}" width="150" alt="DnA Properties" style="display:block;border:0"><div style="color:${BRAND.brass};font-size:12px;letter-spacing:.14em;text-transform:uppercase;margin-top:8px">${BRAND.tagline}</div></td></tr>
<tr><td style="padding:28px;font-size:16px;line-height:1.55">${inner}</td></tr>
<tr><td style="background:${BRAND.sand};padding:18px 28px;font-size:13px;line-height:1.5;color:#3F5F65">
<strong>${BRAND.name}</strong> · ${BRAND.tagline}<br>
<a href="mailto:${BRAND.email}" style="color:${BRAND.ink}">${BRAND.email}</a> · <a href="${BRAND.site}" style="color:${BRAND.ink}">dnadiaspora.com</a> · ${BRAND.phone}</td></tr>
</table></td></tr></table></body></html>`;
}

const row = (k: string, v: string) => v ? `<tr><td style="padding:6px 12px 6px 0;color:#3F5F65;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;vertical-align:top">${esc(v)}</td></tr>` : '';

export function customerEmail(e: Enquiry) {
  const lang = langOf(e.lang), t = T[lang];
  const loc = detail(e, 'location'), bud = detail(e, 'budget_timeline'), msg = clip(e.message, 1200);
  const rows = row(t.ref, e.reference) + row(t.division, divisionName(lang, e.division)) + row(t.service, serviceName(lang, e.service))
    + row(t.location, loc) + row(t.budget, bud) + row(t.message, msg);
  const html = shell(lang, `<p style="margin:0 0 14px">${esc(t.hello(e.name))}</p>
<p style="margin:0 0 18px">${esc(t.thanks)}</p>
<h2 style="font-size:17px;margin:0 0 6px">${esc(t.summary)}</h2>
<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:15px;margin:0 0 20px">${rows}</table>
<h2 style="font-size:17px;margin:0 0 6px">${esc(t.nextTitle)}</h2>
<ol style="margin:0 0 18px;padding-left:20px">${t.next.map((x) => `<li style="margin:4px 0">${esc(x)}</li>`).join('')}</ol>
<p style="margin:0 0 18px">${esc(t.keep)}</p>
<p style="margin:0">${esc(t.sign)}<br><strong>${BRAND.name}</strong></p>
<p style="margin:22px 0 0;font-size:12px;color:#3F5F65">${esc(t.notYou)}</p>`);
  const text = [t.hello(e.name), '', t.thanks, '', `${t.ref}: ${e.reference}`, `${t.division}: ${divisionName(lang, e.division)}`, `${t.service}: ${serviceName(lang, e.service)}`,
    loc ? `${t.location}: ${loc}` : null, bud ? `${t.budget}: ${bud}` : null, msg ? `${t.message}: ${msg}` : null, '', t.nextTitle, ...t.next.map((x, i) => `${i + 1}. ${x}`), '', t.keep, '', t.sign, BRAND.name,
    `${BRAND.tagline} · ${BRAND.email} · ${BRAND.site}`].filter((x) => x !== null).join('\n');
  return { subject: t.subject(e.reference), html, text };
}

const INTERNAL_SUBJECT: Record<string, string> = { diaspora: '[DnA Diaspora] New Property Enquiry', commercial: '[DnA Commercial] New Commercial Enquiry', corporate: '[DnA Corporate] New Corporate Enquiry', general: '[DnA Properties] New Enquiry' };

export function internalEmail(e: Enquiry) {
  const lang: Lang = 'en';
  const subject = `${e.is_test ? '[TEST] ' : ''}${INTERNAL_SUBJECT[e.division] || INTERNAL_SUBJECT.general} — ${e.reference}`;
  const a = e.attribution || {};
  const fields: [string, string][] = [
    ['Reference', e.reference], ['Division', divisionName(lang, e.division)], ['Service', serviceName(lang, e.service)], ['Language', String(e.lang || 'en').toUpperCase()],
    ['Name', e.name], ['Email', e.email || ''], ['Phone / WhatsApp', e.phone || ''], ['Company', e.company || ''],
    ['Location', detail(e, 'location')], ['Budget / timeline', detail(e, 'budget_timeline')], ['Category', detail(e, 'category')],
    ['Requirements', clip(e.message, 4000)], ['Preferred contact', e.preferred_contact || ''],
    ['Channel', String(a.channel || '')], ['Landing page', String(a.landing || '')], ['Form page', e.page || ''], ['Received', e.created_at || ''],
  ];
  const html = shell(lang, `<p style="margin:0 0 14px"><strong>${esc(subject)}</strong>${e.is_test ? '<br><span style="color:#B3542F">Test enquiry: no customer email was sent.</span>' : ''}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:15px;margin:0 0 16px">${fields.map(([k, v]) => row(k, v)).join('')}</table>
<p style="margin:0">Next: contact the customer, then set the status, owner, next action and follow-up date in <code>dna.enquiries</code>.</p>`);
  const text = [subject, '', ...fields.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), '', 'Next: contact the customer, then update status, owner, next action and follow-up date in dna.enquiries.'].join('\n');
  return { subject, html, text };
}

export function digestEmail(rows: Enquiry[] & { next_follow_up?: string; status?: string; assigned_to?: string; next_action?: string }[], today: string) {
  const subject = `[DnA Properties] Follow-ups due — ${today} (${rows.length})`;
  const items = rows.map((r: any) => `<tr><td style="padding:6px 10px 6px 0">${esc(r.reference)}</td><td style="padding:6px 10px 6px 0">${esc(r.status)}</td><td style="padding:6px 10px 6px 0">${esc(r.next_follow_up || '')}</td><td style="padding:6px 10px 6px 0">${esc(r.assigned_to || 'unassigned')}</td><td style="padding:6px 0">${esc(r.next_action || '')}</td></tr>`).join('');
  const html = shell('en', `<p style="margin:0 0 12px"><strong>${rows.length} lead(s) need follow-up.</strong></p>
<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px"><tr><th align="left">Reference</th><th align="left">Status</th><th align="left">Due</th><th align="left">Owner</th><th align="left">Next action</th></tr>${items}</table>`);
  const text = [subject, '', ...rows.map((r: any) => `${r.reference} · ${r.status} · due ${r.next_follow_up || '-'} · ${r.assigned_to || 'unassigned'} · ${r.next_action || ''}`)].join('\n');
  return { subject, html, text };
}
