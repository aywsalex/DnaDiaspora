// Static site builder for DnA Properties. Usage: node build.mjs <outDir> <prod|preview>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { CONTENT as BASE, CONTACT } from './content.mjs';
import { V2, SERVICE_DIVISION } from './content-v2.mjs';
import { V3 } from './content-v3.mjs';
import { SVC } from './content-v4.mjs';
import { FR, SVC_FR } from './content-fr.mjs';
import { GUIDES, GUIDE_LABELS } from './content-guides.mjs';
const CONTENT = Object.fromEntries(Object.entries(BASE).map(([l, c]) => [l, { ...c, ...V2[l], ...V3[l] }]));
// French = English deep-merged with FR overrides (arrays replaced), French spacing before ? ! : ;
const deepMerge = (a, b) => { if (Array.isArray(b) || typeof b !== 'object' || b === null) return b; const o = { ...a }; for (const k of Object.keys(b)) o[k] = (a && typeof a[k] === 'object' && !Array.isArray(a[k])) ? deepMerge(a[k], b[k]) : b[k]; return o; };
const frSpace = (v) => typeof v === 'string' ? v.replace(/ ([?!:;])/g, '\u00a0$1') : Array.isArray(v) ? v.map(frSpace) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, frSpace(x)])) : v;
CONTENT.fr = frSpace(deepMerge(CONTENT.en, FR));
SVC.fr = frSpace(SVC_FR);

const OUT = process.argv[2] || 'dist';
const MODE = process.argv[3] || 'prod'; // prod = custom domain, absolute links; staging = GitHub project URL, relative links, noindex; preview = Claude preview
if (!['prod', 'staging', 'preview'].includes(MODE)) throw new Error(`Unknown build mode "${MODE}" (use prod, staging or preview)`);
const LANGS = ['en', 'nl', 'fr'];
const OG_LOCALE = { en: 'en_GB', nl: 'nl_NL', fr: 'fr_FR' };
// Pages published per language (French: priority commercial/corporate set only)
const FR_KEYS = new Set(['home', 'diaspora', 'commercial', 'corporate', 'about', 'contact', 'privacy', 'cookies', 'credits',
  'diaspora-acquire', 'diaspora-manage', 'diaspora-care', 'diaspora-works',
  'commercial-showrooms', 'commercial-retail-offices', 'commercial-warehouses', 'commercial-industrial',
  'corporate-expat-housing', 'corporate-relocation', 'corporate-corporate-leases', 'corporate-market-entry']);
const hasPage = (lang, key) => key.startsWith('guide-') ? !!(GUIDES[key.slice(6)] || {})[lang] : key === 'guides' ? true : (lang !== 'fr' || FR_KEYS.has(key));
const langsFor = (key) => LANGS.filter((l) => hasPage(l, key));
const langFor = (lang, key) => (hasPage(lang, key) ? lang : 'en');
const LANG_PREFIX = { en: '', nl: 'nl/', fr: 'fr/' };
// One public configuration file for owner-editable values: config/site.config.json (see config/CONFIGURATION.md).
const CONFIG = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'config', 'site.config.json'), 'utf8'));
if (/service_role|sb_secret_/.test(JSON.stringify(CONFIG))) throw new Error('config/site.config.json must only contain public values (publishable key), never a secret key');
const SUPABASE = { url: CONFIG.supabase.url, key: CONFIG.supabase.publishableKey };
CONTACT.email = CONFIG.contactEmail;
const ORIGIN = CONFIG.production.origin.replace(/\/$/, '');
if (!/^https:\/\/[a-z0-9.-]+$/.test(ORIGIN)) throw new Error('production.origin must look like https://dnadiaspora.com');
// GitHub Pages cannot send custom HTTP headers, so the policies that work as <meta> tags are set here.
// HSTS, X-Frame-Options, X-Content-Type-Options and Permissions-Policy cannot be set this way (see DEPLOYMENT.md).
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://www.googletagmanager.com",
  `connect-src 'self' ${SUPABASE.url} https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com`,
  "img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com",
  "style-src 'self'",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  'upgrade-insecure-requests',
].join('; ');
const SECURITY_META = `<meta http-equiv="Content-Security-Policy" content="${CSP}">\n<meta name="referrer" content="strict-origin-when-cross-origin">\n`;

const PAGES = {
  home: '', diaspora: 'diaspora/', commercial: 'commercial/', corporate: 'corporate/',
  about: 'about/', contact: 'contact/', privacy: 'privacy/', cookies: 'cookies/', credits: 'credits/',
};
const DIVS = ['diaspora', 'commercial', 'corporate'];
// v8: one indexable page per service, e.g. /diaspora/acquire/
const SERVICES = [];
for (const d of DIVS) for (const sv of CONTENT.en[d].services) { PAGES[`${d}-${sv.id}`] = `${d}/${sv.id}/`; SERVICES.push([d, sv.id]); }
PAGES.guides = 'guides/';
for (const slug of Object.keys(GUIDES)) PAGES[`guide-${slug}`] = `guides/${slug}/`;
const guidesFor = (lang, d, sid) => Object.entries(GUIDES).filter(([, g]) => g[lang] && (!d || (g.service[0] === d && g.service[1] === sid)));
const NOINDEX = new Set(['cookies', 'credits']);
// Second link per area card: area → most relevant service page
const GEO_EXTRA = {
  en: { 'tanger-med': [['corporate', 'expat-housing', 'Staff housing near Tanger Med']], 'free-zone': [['corporate', 'market-entry', 'Set up in the Free Zone']], 'automotive-city': [['corporate', 'expat-housing', 'Employee housing near Automotive City']], 'tetouan-shore': [['corporate', 'expat-housing', 'Team housing near Tetouan Shore']] },
  nl: { 'tanger-med': [['corporate', 'expat-housing', 'Personeelshuisvesting bij Tanger Med']], 'free-zone': [['corporate', 'market-entry', 'Vestigen in de vrije zone']], 'automotive-city': [['corporate', 'expat-housing', 'Huisvesting bij Automotive City']], 'tetouan-shore': [['corporate', 'expat-housing', 'Huisvesting bij Tetouan Shore']] },
  fr: { 'tanger-med': [['corporate', 'expat-housing', 'Logement du personnel près de Tanger Med']], 'free-zone': [['corporate', 'market-entry', 'S’implanter en Zone Franche']], 'automotive-city': [['corporate', 'expat-housing', 'Logement près d’Automotive City']], 'tetouan-shore': [['corporate', 'expat-housing', 'Logement près de Tetouan Shore']] },
};
const ORG_ID = ORIGIN + '/#organization';
let MANIFEST = {};
// version stamps so CSS/JS can be cached for a year and still update on each release
import crypto from 'node:crypto';
const SRC_DIR = path.dirname(new URL(import.meta.url).pathname);
// Production only: staging and preview builds never contain a GA4 ID, so staging settings cannot leak into production and vice versa.
const SITE = MODE === 'prod' ? CONFIG.production : { ga4MeasurementId: '', bookingUrl: CONFIG.production.bookingUrl };
const BOOKING = /^https:\/\/\S+$/.test(SITE.bookingUrl || '') ? SITE.bookingUrl : '';
const BOOK_LABEL = { en: ['Book a consultation', 'Choose a time online'], nl: ['Plan een gesprek', 'Kies online een moment'], fr: ['Réserver un rendez-vous', 'Choisissez un créneau en ligne'] };
const GA4 = MODE === 'prod' ? (process.env.GA4_ID || SITE.ga4MeasurementId || '').trim() : '';
if (GA4 && !/^G-[A-Z0-9]{6,12}$/.test(GA4)) throw new Error('GA4 measurement ID must look like G-XXXXXXXXXX');
const CONSENT = {
  en: { text: GA4 ? 'May we count visits and clicks to improve this site? We use our own anonymous statistics and Google Analytics (cookies). Nothing is measured unless you agree. Your enquiry details are never used for this.' : 'May we count visits and clicks to improve this site? Our statistics are anonymous: no cookies, no IP address. Nothing is measured unless you agree.', yes: 'Accept statistics', no: 'Decline', more: 'Cookie policy', settings: 'Cookie settings' },
  nl: { text: GA4 ? 'Mogen wij bezoeken en klikken tellen om deze site te verbeteren? Wij gebruiken eigen anonieme statistieken en Google Analytics (cookies). Er wordt niets gemeten zonder uw akkoord. Uw aanvraaggegevens worden hier nooit voor gebruikt.' : 'Mogen wij bezoeken en klikken tellen om deze site te verbeteren? Onze statistieken zijn anoniem: geen cookies, geen IP-adres. Er wordt niets gemeten zonder uw akkoord.', yes: 'Statistieken accepteren', no: 'Weigeren', more: 'Cookiebeleid', settings: 'Cookie-instellingen' },
  fr: { text: GA4 ? 'Pouvons-nous compter les visites et les clics pour améliorer ce site ? Nous utilisons nos propres statistiques anonymes et Google Analytics (cookies). Rien n’est mesuré sans votre accord. Les informations de vos demandes ne sont jamais utilisées pour cela.' : 'Pouvons-nous compter les visites et les clics pour améliorer ce site ? Nos statistiques sont anonymes : pas de cookie, pas d’adresse IP. Rien n’est mesuré sans votre accord.', yes: 'Accepter les statistiques', no: 'Refuser', more: 'Politique de cookies', settings: 'Paramètres cookies' },
};

const VER = Object.fromEntries(['style.css', 'app.js'].map((f) => [f, crypto.createHash('sha1').update(fs.readFileSync(path.join(SRC_DIR, 'assets', f))).digest('hex').slice(0, 8)]));
const LOGO = { w: 1623, h: 462, iw: 587 };

function photo(c, here, key, { sizes = '(min-width: 900px) 33vw, 40vw', cls = '', eager = false, place = false } = {}) {
  const m = MANIFEST[key];
  const alt = (m && m.alt && m.alt[c.lang]) || c.alt[key] || '';
  if (!m) return '';
  const srcset = m.widths.map((w) => `${rel(here, `assets/img/${key}-${w}.webp`)} ${w}w`).join(', ');
  const mid = m.widths[Math.min(1, m.widths.length - 1)];
  return `<div class="ph ${cls}"><img src="${rel(here, `assets/img/${key}-${mid}.webp`)}" srcset="${srcset}" sizes="${sizes}" alt="${esc(alt)}" width="${m.w}" height="${m.h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">${place && m.illustrative ? `<span class="ph-note">${{ nl: 'Illustratieve foto, niet deze locatie', fr: 'Photo d’illustration, pas ce lieu' }[c.lang] || 'Illustrative photo, not this location'}</span>` : ''}</div>`;
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pagePath = (lang, key) => LANG_PREFIX[lang] + PAGES[key];
const absUrl = (lang, key) => ORIGIN + '/' + pagePath(lang, key);

function rel(from, to) {
  if (MODE === 'prod') return '/' + to;
  const fromDir = from.split('/').filter(Boolean);
  const up = fromDir.length ? '../'.repeat(fromDir.length) : '';
  const target = to.endsWith('/') || to === '' ? to + 'index.html' : to;
  return up + target || 'index.html';
}

const waLink = (text) => `https://wa.me/${CONTACT.whatsapp}${text ? '?text=' + encodeURIComponent(text) : ''}`;

// ---------- icons ----------
const ICON = {
  diaspora: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 22 24 9l16 13"/><path d="M12 19v20h24V19"/><path d="M20 39V28a4 4 0 0 1 8 0v11"/></svg>',
  commercial: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 17h34l-3-8H10z"/><path d="M9 17v22h30V17"/><path d="M15 39V26h8v13"/><path d="M28 26h7v6h-7z"/></svg>',
  corporate: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 40V10h18v30"/><path d="M28 18h10v22"/><path d="M15 16h3M21 16h3M15 22h3M21 22h3M15 28h3M21 28h3"/><path d="M6 40h36"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.2.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 12 12 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.2Z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
};

// Decorative arch motif (original artwork) used as the visual signature
const ARCH = (variant = '') => `<svg class="arch ${variant}" viewBox="0 0 400 480" aria-hidden="true" focusable="false">
  <defs><pattern id="grid${variant}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0v20" fill="none" stroke="currentColor" stroke-opacity=".12"/></pattern></defs>
  <rect width="400" height="480" fill="url(#grid${variant})"/>
  <path d="M60 480V230a140 140 0 0 1 280 0v250" fill="none" stroke="currentColor" stroke-width="2"/>
  <path d="M95 480V240a105 105 0 0 1 210 0v240" fill="none" stroke="currentColor" stroke-opacity=".55"/>
  <path d="M130 480V250a70 70 0 0 1 140 0v230" fill="none" stroke="currentColor" stroke-opacity=".35"/>
  <circle cx="200" cy="120" r="6" fill="currentColor"/>
</svg>`;

// LCP: preload the first, above-the-fold photo of each page
function heroPreload(here, key) {
  let slot = key === 'home' ? 'hero' : DIVS.includes(key) ? key : null;
  if (!slot && key.includes('-') && DIVS.includes(key.split('-')[0])) { const sid = key.slice(key.indexOf('-') + 1); slot = MANIFEST[sid] ? sid : key.split('-')[0]; }
  const m = slot && MANIFEST[slot];
  if (!m) return '';
  const srcset = m.widths.map((w) => `${rel(here, `assets/img/${slot}-${w}.webp`)} ${w}w`).join(', ');
  return `<link rel="preload" as="image" type="image/webp" imagesrcset="${srcset}" imagesizes="${key === 'home' ? '100vw' : '(min-width: 900px) 45vw, 100vw'}" fetchpriority="high">\n`;
}

// ---------- layout ----------
function head(c, lang, key, title, description, extraLd = []) {
  const here = pagePath(lang, key);
  const alternates = langsFor(key).map((l) => `<link rel="alternate" hreflang="${l}" href="${absUrl(l, key)}">`).join('\n');
  const org = {
    '@context': 'https://schema.org', '@type': 'ProfessionalService', '@id': ORG_ID, name: 'DnA Properties',
    logo: ORIGIN + '/assets/brand/social-avatar.png', image: ORIGIN + '/assets/og-image.png',
    alternateName: ['DnA Diaspora', 'DnA Commercial', 'DnA Corporate'], url: ORIGIN + '/',
    slogan: c.positioning, email: CONTACT.email, telephone: CONTACT.phoneHref,
    address: { '@type': 'PostalAddress', addressLocality: 'Tangier', addressCountry: 'MA' },
    areaServed: ['Tangier', 'Tanger Med', 'Tangier Free Zone', 'Tanger Automotive City', 'Tetouan', 'Tetouan Shore', 'Northern Morocco'].map((n) => ({ '@type': 'Place', name: n })),
    knowsLanguage: ['nl', 'en', 'fr', 'ar'],
  };
  const ld = [org, ...extraLd].map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${MODE === 'preview' ? '<meta name="claude:search" content="Preview of the DnA Properties website: a premium green property and business consultancy site in English and Dutch. Visitors explore three divisions, DnA Diaspora, DnA Commercial and DnA Corporate, and send a short enquiry.">\n' : ''}<meta name="description" content="${esc(description)}">
${MODE === 'staging' ? '<meta name="robots" content="noindex, nofollow">\n' : NOINDEX.has(key) ? '<meta name="robots" content="noindex, follow">\n' : ''}${MODE === 'preview' ? '' : SECURITY_META}<link rel="canonical" href="${absUrl(lang, key)}">
${alternates}
<link rel="alternate" hreflang="x-default" href="${absUrl('en', key)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DnA Properties">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${absUrl(lang, key)}">
<meta property="og:locale" content="${OG_LOCALE[lang]}">
${langsFor(key).filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${OG_LOCALE[l]}">`).join('\n')}
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="DnA Properties">
<meta property="og:image" content="${ORIGIN}/assets/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0E3B43">
<link rel="icon" href="${rel(here, 'assets/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${rel(here, 'assets/apple-touch-icon.png')}">
<link rel="preload" href="${rel(here, 'assets/fonts/outfit-latin-700-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${rel(here, 'assets/fonts/outfit-latin-400-normal.woff2')}" as="font" type="font/woff2" crossorigin>
${heroPreload(here, key)}<link rel="stylesheet" href="${rel(here, 'assets/style.css')}?v=${VER['style.css']}">
${ld}
</head>`;
}

function header(c, lang, key) {
  const here = pagePath(lang, key);
  const L = (k) => rel(here, pagePath(langFor(lang, k), k));
  const divMenu = (d) => {
    const items = c[d].services.map((s) => `<li><a href="${L(`${d}-${s.id}`)}"${key === `${d}-${s.id}` ? ' aria-current="page"' : ''}>${esc(s.name)}<span>${esc(s.sub)}</span></a></li>`).join('');
    const inDiv = key === d || key.startsWith(d + '-');
    return `<li class="has-sub${inDiv ? ' is-current' : ''}">
      <div class="nav-row"><a href="${L(d)}"${key === d ? ' aria-current="page"' : ''}>${esc(c.divisions[d].name)}</a>
      <button class="sub-toggle" aria-expanded="false" aria-controls="sub-${d}"><span class="sr-only">${esc(c.divisions[d].name)}</span>${ICON.chevron}</button></div>
      <ul class="sub" id="sub-${d}"><li class="sub-head"><a href="${L(d)}">${esc(c.nav.overview)} · ${esc(c.divisions[d].for)}</a></li>${items}</ul>
    </li>`;
  };
  const other = lang === 'en' ? 'nl' : 'en';
  const cur = (k) => (key === k ? ' aria-current="page"' : '');
  return `<body data-lang="${lang}" data-page="${key}">
<a class="skip" href="#main">${esc(c.nav.skip)}</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="logo" href="${L('home')}" aria-label="DnA Properties, ${esc(c.nav.home)}">
      <img src="${rel(here, 'assets/brand/logo-primary.svg')}" alt="DnA Properties" width="${LOGO.w}" height="${LOGO.h}">
    </a>
    <button class="menu-toggle" aria-expanded="false" aria-controls="primary-nav"><span class="bars" aria-hidden="true"></span><span class="sr-only">${esc(c.nav.menu)}</span></button>
    <nav class="primary-nav" id="primary-nav" aria-label="Main">
      <ul class="nav-list">
        <li><div class="nav-row"><a href="${L('home')}"${cur('home')}>${esc(c.nav.home)}</a></div></li>
        ${DIVS.map(divMenu).join('')}
        <li><div class="nav-row"><a href="${L('about')}"${cur('about')}>${esc(c.nav.about)}</a></div></li>
        <li><div class="nav-row"><a href="${L('contact')}"${cur('contact')}>${esc(c.nav.contact)}</a></div></li>
      </ul>
      <div class="nav-actions">
        <div class="lang-switch" role="group" aria-label="${esc(c.nav.language)}">${LANGS.map((l) => l === lang ? `<span class="on" aria-current="true" lang="${l}">${l.toUpperCase()}</span>` : `<a href="${rel(here, pagePath(l, hasPage(l, key) ? key : 'home'))}" hreflang="${l}" lang="${l}" data-set-lang="${l}" aria-label="${esc(CONTENT[l].langName)}">${l.toUpperCase()}</a>`).join('')}</div>
        <a class="btn btn-primary btn-sm" href="${L('contact')}">${esc(c.nav.cta)}</a>
      </div>
    </nav>
  </div>
</header>
<main id="main">`;
}

function footer(c, lang, key) {
  const here = pagePath(lang, key);
  const L = (k) => rel(here, pagePath(langFor(lang, k), k));
  const divCol = DIVS.map((d) => `<div><h3><a href="${L(d)}">${esc(c.divisions[d].name)}</a></h3><ul>${c[d].services.map((s) => `<li><a href="${L(d)}#${s.id}">${esc(s.name)}</a></li>`).join('')}</ul></div>`).join('');
  return `</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-brand">
        <a class="logo logo-light" href="${L('home')}"><img src="${rel(here, 'assets/brand/logo-reverse.svg')}" alt="DnA Properties" width="${LOGO.w}" height="${LOGO.h}"></a>
        <p class="footer-tag">${esc(c.tagline)}</p>
        <p class="footer-pos">${esc(c.positioning)}</p>
        <p class="footer-note">${esc(c.footer.note)}</p>
      </div>
      <div class="footer-contact">
        <h3>${esc(c.footer.contactTitle)}</h3>
        <ul class="contact-list">
          <li><a href="tel:${CONTACT.phoneHref}" data-track="phone_click" data-source="footer">${ICON.phone}<span>${esc(CONTACT.phoneDisplay)}</span></a></li>
          <li><a href="mailto:${CONTACT.email}" data-track="email_click" data-source="footer">${ICON.mail}<span>${esc(CONTACT.email)}</span></a></li>
          ${BOOKING ? `<li><a href="${esc(BOOKING)}" target="_blank" rel="noopener" data-track="booking_click" data-source="contact">${ICON.check}<span><strong>${esc(BOOK_LABEL[lang][0])}</strong>${esc(BOOK_LABEL[lang][1])}</span></a></li>` : ''}
        <li><span class="plain">${ICON.pin}<span>${esc(c.city)}</span></span></li>
        </ul>
      </div>
    </div>
    <div class="footer-grid">${divCol}
      <div><h3>${esc(c.footer.companyTitle)}</h3><ul>
        <li><a href="${L('about')}">${esc(c.nav.about)}</a></li>
        <li><a href="${L('guides')}">${esc(GUIDE_LABELS[lang].index)}</a></li>
        <li><a href="${L('contact')}">${esc(c.nav.contact)}</a></li>
        <li><a href="${L('privacy')}">${esc(c.footer.privacy)}</a></li>
        <li><a href="${L('cookies')}">${esc(c.footer.cookies)}</a></li>
        <li><a href="${L('credits')}">${esc(c.credits.h1)}</a></li>
        <li><a href="#consent" data-consent-open>${esc(CONSENT[lang].settings)}</a></li>
      </ul></div>
    </div>
    <div class="footer-bottom">
      <span>© ${new Date().getFullYear()} DnA Properties</span>
      <span class="footer-langs">${LANGS.map((l) => `<a href="${rel(here, pagePath(l, hasPage(l, key) ? key : 'home'))}" hreflang="${l}" lang="${l}" data-set-lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${esc(CONTENT[l].langName)}</a>`).join('')}</span>
    </div>
  </div>
</footer>
${(() => { const kd = key.split('-')[0]; const ks = DIVS.includes(kd) ? key.slice(kd.length + 1) : ''; const dv = DIVS.includes(kd) ? kd : ''; return `<a class="sticky-wa" href="${waLink((ks && c.waService[ks]) || c.wa[dv || 'general'])}" target="_blank" rel="noopener" aria-label="${esc(c.common.stickyWa)}" data-track="whatsapp_click" data-division="${dv}" data-service="${ks}" data-source="sticky">`; })()}${ICON.wa}<span>${esc(c.common.stickyWa)}</span></a>
<div class="cookie-consent" id="consent" role="region" aria-label="${esc(CONSENT[lang].settings)}" hidden><p>${esc(CONSENT[lang].text)} <a href="${L('cookies')}">${esc(CONSENT[lang].more)}</a></p><div class="cookie-consent-btns"><button type="button" class="btn btn-primary" data-consent="yes">${esc(CONSENT[lang].yes)}</button><button type="button" class="btn btn-ghost" data-consent="no">${esc(CONSENT[lang].no)}</button></div></div>
${formI18n(c, lang, here)}
<script src="${rel(here, 'assets/app.js')}?v=${VER['app.js']}" defer></script>
</body>
</html>`;
}

function formI18n(c, lang, here) {
  const data = {
    lang, f: c.form, skip: c.next.skip, divisions: Object.fromEntries(DIVS.map((d) => [d, { ...c.divisions[d], services: c[d].services.map((s) => ({ id: s.id, name: s.name, sub: s.sub })) }])),
    d: c.demo.form, wa: c.wa, waService: c.waService, contact: CONTACT, ga4: GA4 || null, privacyUrl: rel(here, pagePath(lang, 'privacy')), supabase: SUPABASE,
  };
  return `<script type="application/json" id="dna-i18n">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

function crumbs(c, lang, key, label, parent) {
  const here = pagePath(lang, key);
  const trail = [['home', c.common.breadcrumbHome], ...(parent ? [parent] : []), [key, label]];
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map(([k, n], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: absUrl(lang, k) })) };
  const html = `<nav class="crumbs wrap" aria-label="Breadcrumb"><ol>${trail.map(([k, n], i) => i === trail.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${rel(here, pagePath(langFor(lang, k), k))}">${esc(n)}</a></li>`).join('')}</ol></nav>`;
  return { html, ld };
}

const enquiry = (division, service = '') => `<div class="enq" data-division="${division}"${service ? ` data-service="${service}"` : ''}><noscript><p>WhatsApp: <a href="${waLink()}">${CONTACT.phoneDisplay}</a> · Email: <a href="mailto:${CONTACT.email}">${CONTACT.email}</a></p></noscript></div>`;

const nextSteps = (c, ctx = 'general') => `<div class="next"><h3>${esc(c.next.title)}</h3><ol>${c.next.steps.map((t) => `<li>${esc(t.replace('{team}', c.form.teams[ctx] || c.form.teams.general))}</li>`).join('')}</ol><p class="next-privacy">${ICON.check}<span>${esc(c.next.privacy)}</span></p></div>`;

const quickContact = (c, ctx = 'general') => `<div class="quick">
  <h3>${esc(c.common.quickContact)}</h3><p>${esc(c.common.quickContactText)}</p>
  <div class="quick-btns">
    <a class="btn btn-wa" href="${waLink(c.wa[ctx] || c.wa.general)}" target="_blank" rel="noopener" data-track="whatsapp_click" data-division="${ctx === 'general' ? '' : ctx}" data-source="quick">${ICON.wa}${esc(c.common.whatsapp)}</a>
    <a class="btn btn-ghost" href="mailto:${CONTACT.email}" data-track="email_click" data-source="quick">${ICON.mail}${esc(c.common.email)}</a>
    <a class="btn btn-ghost" href="tel:${CONTACT.phoneHref}" data-track="phone_click" data-source="quick">${ICON.phone}${esc(c.common.call)}</a>
  </div>
</div>`;

// ---------- pages ----------
function divisionCards(c, lang, here, L) {
  return `<div class="dcards">${DIVS.map((d) => {
    const v = c.divisionsV2[d];
    return `<article class="dcard" id="card-${d}">
      <a class="dcard-img" href="${L(d)}" tabindex="-1" aria-hidden="true">${photo(c, here, d, { sizes: '(min-width: 900px) 30vw, 38vw' })}</a>
      <div class="dcard-body">
        <p class="label">${esc(c.who[d].label)}</p>
        <h3><a href="${L(d)}">${esc(c.divisions[d].name)}</a></h3>
        <p>${esc(v.value)}</p>
        <ul class="dcard-ex">${c.who[d].ex.map(([id, t]) => `<li><a href="${L('contact')}?division=${d}&service=${id}#enquiry" data-track="needs_select" data-division="${d}" data-service="${id}" data-source="card_example">${esc(t)}</a></li>`).join('')}</ul>
        <a class="btn btn-primary btn-block" href="${L('contact')}?division=${d}#enquiry" data-track="cta_click" data-division="${d}" data-source="division_card">${esc(v.primary)}</a>
        <a class="text-link" href="${L(d)}">${esc(v.secondary)}${ICON.arrow}</a>
      </div>
    </article>`;
  }).join('')}</div>`;
}

function serviceTiles(c, lang, here, L) {
  return DIVS.map((d) => `<div class="svc-group">
    <h3 class="svc-group-title"><a href="${L(d)}">${esc(c.divisions[d].name)}</a></h3>
    <div class="tiles">${c[d].services.map((s) => `<a class="tile" href="${L(d)}#${s.id}">${photo(c, here, s.id, { sizes: '(min-width: 1100px) 20vw, (min-width: 600px) 45vw, 90vw' })}<span class="tile-text"><strong>${esc(s.name)}</strong><span>${esc(s.sub)}</span></span></a>`).join('')}</div>
  </div>`).join('');
}

function homePage(c, lang) {
  const key = 'home';
  const here = pagePath(lang, key);
  const L = (k) => rel(here, pagePath(langFor(lang, k), k));
  const h = c.home, D = c.demo, n = c.needs;
  const geo = c.geoV2;
  const selector = `<div class="sel" data-needs>
    <div class="sel-tabs" role="tablist" aria-label="${esc(D.selector.title)}">${n.groups.map((g, i) => `<button type="button" role="tab" id="tab-${g.id}" aria-controls="panel-${g.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(c.divisions[g.division].name)}</button>`).join('')}</div>
    ${n.groups.map((g, i) => `<div role="tabpanel" id="panel-${g.id}" aria-labelledby="tab-${g.id}"${i === 0 ? '' : ' hidden'}><ul class="sel-list">
      ${g.items.map(([id, label, svc]) => `<li><a class="sel-row" href="#enquiry" data-pick-division="${g.division}" data-pick-service="${svc}" data-track="needs_select" data-division="${g.division}" data-service="${svc}"><span>${esc(label)}</span>${ICON.arrow}</a></li>`).join('')}
    </ul></div>`).join('')}
  </div>`;
  const webLd = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': ORIGIN + '/#website', url: ORIGIN + '/', name: 'DnA Properties', inLanguage: LANGS, publisher: { '@id': ORG_ID } };
  return head(c, lang, key, h.title, h.description, [webLd]) + header(c, lang, key) + `
<section class="hx">
  ${photo(c, here, 'hero', { sizes: '100vw', cls: 'hx-img', eager: true })}
  <div class="wrap hx-body">
    <p class="hx-eyebrow">${esc(D.hero.eyebrow)}</p>
    <h1>${esc(D.hero.h1)}</h1>
    <p class="hx-sub">${esc(D.hero.sub)}</p>
    <a class="btn btn-clay btn-lg" href="#help" data-track="cta_click" data-source="hero">${esc(D.hero.cta)} <span aria-hidden="true">↓</span></a>
  </div>
</section>
<section class="section-x" id="help">
  <div class="wrap">
    <header class="hx-head"><h2>${esc(D.help.title)}</h2><p>${esc(D.help.intro)}</p></header>
    <div class="hcards">${DIVS.map((d) => { const k = D.cards[d]; return `<article class="hcard" id="card-${d}">
      ${photo(c, here, d, { sizes: '(min-width: 900px) 14vw, 30vw', cls: 'hcard-img' })}
      <div class="hcard-body">
        <p class="kicker">${esc(c.divisions[d].name)}</p>
        <h3>${esc(k.label)}</h3>
        <p>${esc(k.text)}</p>
        <a class="btn btn-primary" href="#enquiry" data-pick-division="${d}" data-track="cta_click" data-division="${d}" data-source="division_card">${esc(k.primary)}${ICON.arrow}</a>
        <a class="u-link" href="${L(d)}">${esc(D.help.explore)} <span aria-hidden="true">→</span></a>
      </div>
    </article>`; }).join('')}</div>
  </div>
</section>
<section class="section-x" id="needs">
  <div class="wrap"><div class="panel">
    <h2>${esc(D.selector.title)}</h2>
    <p class="panel-intro">${esc(D.selector.intro)}</p>
    ${selector}
  </div></div>
</section>
<section class="section-x" id="sourcing">
  <div class="wrap src">
    ${photo(c, here, 'sourcing', { sizes: '(min-width: 900px) 50vw, 92vw', cls: 'src-img' })}
    <div class="src-body">
      <p class="kicker">${esc(D.sourcing.eyebrow)}</p>
      <h2>${esc(D.sourcing.title)}</h2>
      <p>${esc(D.sourcing.text)}</p>
      <a class="btn btn-primary" href="#enquiry" data-pick-division="" data-pick-focus="message" data-track="cta_click" data-source="sourcing">${esc(D.sourcing.cta)}</a>
    </div>
  </div>
</section>
<section class="section-x">
  <div class="wrap">
    <h2>${esc(D.how.title)}</h2>
    <ol class="howline">${D.how.steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
  </div>
</section>
<section class="section section-ink" id="where">
  <div class="wrap">
    <header class="section-head"><h2>${esc(geo.title)}</h2><p>${esc(geo.intro)}</p></header>
    <div class="places">${geo.items.map(([id, t, d, tags]) => `<article class="place" id="area-${id}">
      ${photo(c, here, id, { sizes: '(min-width: 1000px) 30vw, (min-width: 640px) 45vw, 92vw', cls: 'place-img', place: true })}
      <div class="place-body"><h3>${esc(t)}</h3><p>${esc(d)}</p><p class="place-tags">${esc(tags)}</p>${(() => { const [gd, gs, gl] = c.geoLinks[id];
        const main = gs ? `<a class="place-link" href="${L(`${gd}-${gs}`)}" data-track="cta_click" data-division="${gd}" data-service="${gs}" data-source="area">${esc(gl)}${ICON.arrow}</a>`
          : `<a class="place-link" href="${L('contact')}?location=${encodeURIComponent(t)}#enquiry" data-track="cta_click" data-source="area">${esc(gl)}${ICON.arrow}</a>`;
        const extra = (GEO_EXTRA[lang][id] || []).map(([xd, xs, xl]) => `<a class="place-link" href="${L(`${xd}-${xs}`)}" data-track="cta_click" data-division="${xd}" data-service="${xs}" data-source="area">${esc(xl)}${ICON.arrow}</a>`).join('');
        return `<div class="place-links">${main}${extra}</div>`; })()}</div>
    </article>`).join('')}</div>
  </div>
</section>
<section class="section-x" id="enquiry">
  <div class="wrap enquiry-grid">
    <div class="formcard">
      <p class="kicker">${esc(D.form.eyebrow)}</p>
      <h2>${esc(D.form.title)}</h2>
      <p>${esc(D.form.intro)}</p>
      ${enquiry('')}
    </div>
    <div class="eq-aside">${nextSteps(c)}</div>
  </div>
</section>
<section class="section-x section-faq">
  <div class="wrap faq-wrap">
    <h2>${esc(c.common.faq)}</h2>
    <div class="faq">${c.homeFaq.map(([q, a]) => `<details><summary>${esc(q)}${ICON.chevron}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</section>` + footer(c, lang, key);
}

function guidePage(c, lang, slug) {
  const key = `guide-${slug}`;
  const here = pagePath(lang, key);
  const L = (k) => rel(here, pagePath(langFor(lang, k), k));
  const g = GUIDES[slug], x = g[lang], G = GUIDE_LABELS[lang];
  const [d, sid] = g.service;
  const { html: crumb, ld } = crumbs(c, lang, key, x.h1, ['guides', G.index]);
  const artLd = { '@context': 'https://schema.org', '@type': 'Article', headline: x.h1, description: x.desc, inLanguage: lang, datePublished: g.date, dateModified: g.date, url: absUrl(lang, key), mainEntityOfPage: absUrl(lang, key), author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID }, about: { '@type': 'Service', name: SVC[lang] && SVC[lang][sid] && hasPage(lang, `${d}-${sid}`) ? SVC[lang][sid].h1 : SVC.en[sid].h1, url: absUrl(langFor(lang, `${d}-${sid}`), `${d}-${sid}`) } };
  const body = x.sections.map(([h, paras, list]) => `<h2>${esc(h)}</h2>${paras.map((t) => `<p>${esc(t)}</p>`).join('')}${list ? `<ul class="checks">${list.map((t) => `<li>${ICON.check}<span>${esc(t)}</span></li>`).join('')}</ul>` : ''}`).join('');
  const svcName = hasPage(lang, `${d}-${sid}`) ? SVC[lang][sid].h1 : SVC.en[sid].h1;
  return head(c, lang, key, x.title, x.desc, [ld, artLd]) + header(c, lang, key) + crumb + `
<article class="section guide">
  <div class="wrap narrow">
    <p class="kicker">${esc(c.divisions[d].name)} · ${esc(G.related)}</p>
    <h1>${esc(x.h1)}</h1>
    <p class="updated">${esc(G.updated)}: <time datetime="${g.date}">${g.date}</time></p>
    <p class="lead">${esc(x.intro)}</p>
    ${body}
    <aside class="guide-cta formcard">
      <p class="kicker">${esc(G.next)}</p>
      <h2>${esc(svcName)}</h2>
      <div class="btn-row"><a class="btn btn-primary" href="${L(`${d}-${sid}`)}#enquiry" data-track="cta_click" data-division="${d}" data-service="${sid}" data-source="guide">${esc(x.cta)}${ICON.arrow}</a></div>
    </aside>
    <h2 class="sources-h">${esc(G.sources)}</h2>
    <ul class="sources">${x.sources.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener" target="_blank">${esc(t)}</a></li>`).join('')}</ul>
  </div>
</article>` + footer(c, lang, key);
}

function guidesIndex(c, lang) {
  const key = 'guides';
  const here = pagePath(lang, key);
  const L = (k) => rel(here, pagePath(langFor(lang, k), k));
  const G = GUIDE_LABELS[lang];
  const { html: crumb, ld } = crumbs(c, lang, key, G.index);
  const items = guidesFor(lang).map(([slug, g]) => `<li><a class="sel-row" href="${L(`guide-${slug}`)}"><span>${esc(g[lang].h1)}<small>${esc(c.divisions[g.service[0]].name)}</small></span>${ICON.arrow}</a></li>`).join('');
  return head(c, lang, key, G.indexTitle, G.indexDesc, [ld]) + header(c, lang, key) + crumb + `
<section class="section">
  <div class="wrap narrow">
    <h1>${esc(G.indexH1)}</h1>
    <p class="lead">${esc(G.indexIntro)}</p>
    <ul class="sel-list guides-list">${items}</ul>
  </div>
</section>` + footer(c, lang, key);
}

function servicePage(c, lang, d, sid) {
  const key = `${d}-${sid}`;
  const here = pagePath(lang, key);
  const L = (k) => rel(here, pagePath(langFor(lang, k), k));
  const S = SVC[lang], x = S[sid], base = c[d].services.find((s) => s.id === sid), lb = S.labels;
  const { html: crumb, ld } = crumbs(c, lang, key, base.name, [d, c.divisions[d].name]);
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: x.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  const svcLd = { '@context': 'https://schema.org', '@type': 'Service', name: x.h1, serviceType: base.sub, description: x.desc, url: absUrl(lang, key), provider: { '@id': ORG_ID }, areaServed: S.area[d], availableLanguage: ['en', 'nl', 'fr', 'ar'] };
  const related = x.related.map((r) => { const rd = SERVICE_DIVISION[r]; const rb = c[rd].services.find((s) => s.id === r); return `<li><a class="sel-row" href="${L(`${rd}-${r}`)}"><span>${esc(hasPage(lang, `${rd}-${r}`) ? SVC[lang][r].h1 : `${SVC.en[r].h1} (${c.common.englishOnly || 'English'})`)}<small>${esc(c.divisions[rd].name)} · ${esc(rb.sub)}</small></span>${ICON.arrow}</a></li>`; }).join('');
  return head(c, lang, key, x.title, x.desc, [ld, faqLd, svcLd]) + header(c, lang, key) + crumb + `
<section class="div-hero">
  <div class="wrap div-hero-grid">
    <div class="div-hero-copy">
      <p class="label">${esc(c.divisions[d].name)} · ${esc(base.sub)}</p>
      <h1>${esc(x.h1)}</h1>
      <p class="lead">${esc(x.intro)}</p>
      <div class="btn-row"><a class="btn btn-primary" href="#enquiry" data-service="${sid}" data-track="cta_click" data-division="${d}" data-source="service_page">${esc(c.svcCta[sid])}${ICON.arrow}</a></div>
    </div>
    ${photo(c, here, sid, { sizes: '(min-width: 900px) 45vw, 100vw', cls: 'div-hero-img', eager: true }) || photo(c, here, d, { sizes: '(min-width: 900px) 45vw, 100vw', cls: 'div-hero-img', eager: true })}
  </div>
</section>
<section class="section section-white">
  <div class="wrap two-col">
    <div><h2>${esc(lb.forYou)}</h2><ul class="checks big">${x.forYou.map((a) => `<li>${ICON.check}<span>${esc(a)}</span></li>`).join('')}</ul></div>
    <div><h2>${esc(lb.includes)}</h2><p>${esc(base.text)}</p><ul class="checks">${base.items.map((it) => `<li>${ICON.check}<span>${esc(it)}</span></li>`).join('')}</ul></div>
  </div>
</section>
<section class="section section-sand">
  <div class="wrap two-col">
    <div><h2>${esc(lb.practical)}</h2><ol class="practical">${x.practical.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></div>
    <div><h2>${esc(lb.area)}</h2><p>${esc(S.area[d])}</p><p><a class="u-link" href="${L('home')}#where">${esc(c.geoV2.title)} <span aria-hidden="true">→</span></a></p></div>
  </div>
</section>
<section class="section section-ink">
  <div class="wrap">
    <header class="section-head"><h2>${esc(lb.process)}</h2></header>
    <ol class="steps">${c[d].process.map(([t, s]) => `<li><h3>${esc(t)}</h3><p>${esc(s)}</p></li>`).join('')}</ol>
  </div>
</section>
<section class="section-x section-faq">
  <div class="wrap faq-wrap">
    <h2>${esc(lb.faq)}</h2>
    <div class="faq">${x.faq.map(([q, a]) => `<details><summary>${esc(q)}${ICON.chevron}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</section>
<section class="section-x" id="enquiry">
  <div class="wrap enquiry-grid">
    <div class="formcard"><p class="kicker">${esc(c.demo.form.eyebrow)}</p><h2>${esc(c.svcCta[sid])}</h2><p>${esc(c.demo.form.intro)}</p>${enquiry(d, sid)}</div>
    <div class="eq-aside">${nextSteps(c, d)}</div>
  </div>
</section>
<section class="section-x">
  <div class="wrap">
    <h2>${esc(lb.related)}</h2>
    <ul class="sel-list related">${guidesFor(lang, d, sid).map(([slug, g]) => `<li><a class="sel-row" href="${L(`guide-${slug}`)}"><span>${esc(g[lang].h1)}<small>${esc(GUIDE_LABELS[lang].related)}</small></span>${ICON.arrow}</a></li>`).join('')}${related}</ul>
    <p><a class="u-link" href="${L(d)}">${esc(lb.backTo.replace('{division}', c.divisions[d].name))} <span aria-hidden="true">→</span></a></p>
  </div>
</section>` + footer(c, lang, key);
}

function divisionPage(c, lang, d) {
  const key = d;
  const here = pagePath(lang, key);
  const L = (k) => rel(here, pagePath(langFor(lang, k), k));
  const p = c[d];
  const v = c.divisionsV2[d];
  const { html: crumb, ld } = crumbs(c, lang, key, c.divisions[d].name);
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  const svcLd = { '@context': 'https://schema.org', '@type': 'Service', name: c.divisions[d].name, provider: { '@id': ORG_ID }, areaServed: 'Northern Morocco',
    hasOfferCatalog: { '@type': 'OfferCatalog', name: c.common.services, itemListElement: p.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: `${s.name} · ${s.sub}`, description: s.text, url: absUrl(lang, `${d}-${s.id}`) } })) } };
  const services = p.services.map((s) => `<article class="svc" id="${s.id}">
    ${photo(c, here, s.id, { sizes: '(min-width: 800px) 45vw, 92vw', cls: 'svc-img' })}
    <div class="svc-body">
      <p class="label">${esc(s.sub)}</p>
      <h3>${esc(s.name)}</h3>
      <p>${esc(s.text)}</p>
      <ul class="checks">${s.items.map((it) => `<li>${ICON.check}<span>${esc(it)}</span></li>`).join('')}</ul>
      <div class="svc-actions">
        <a class="btn btn-primary" href="#enquiry" data-service="${s.id}" data-track="cta_click" data-division="${d}" data-source="service">${esc(c.svcCta[s.id])}</a>
        <a class="u-link" href="${L(`${d}-${s.id}`)}">${esc(hasPage(lang, `${d}-${s.id}`) ? SVC[lang][s.id].h1 : `${SVC.en[s.id].h1} (${c.common.englishOnly})`)} <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </article>`).join('');
  const cross = p.cross ? `<div class="cross"><h3>${esc(p.crossTitle)}</h3><ul>${p.cross.map((x) => `<li>${ICON.check}<span>${esc(x)}</span></li>`).join('')}</ul></div>` : '';
  const note = d !== 'diaspora' ? `<p class="adviser-note">${esc(c.common.adviserNote)}</p>` : '';
  const slogan = d === 'diaspora' ? `<p class="slogan">${esc(c.diasporaSlogan)}</p>` : '';
  return head(c, lang, key, p.title, p.description, [ld, faqLd, svcLd]) + header(c, lang, key) + crumb + `
<section class="div-hero">
  <div class="wrap div-hero-grid">
    <div class="div-hero-copy">
      <p class="label">${esc(p.eyebrow)}</p>
      <h1>${esc(p.h1)}</h1>
      ${slogan}
      <p class="lead">${esc(p.lead)}</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="#enquiry">${esc(v.primary)}${ICON.arrow}</a>
      </div>
    </div>
    ${photo(c, here, d, { sizes: '(min-width: 900px) 45vw, 100vw', cls: 'div-hero-img', eager: true })}
  </div>
  <nav class="svc-jump wrap" aria-label="${esc(c.common.services)}">${p.services.map((s) => `<a href="#${s.id}">${esc(s.name)}</a>`).join('')}</nav>
</section>
<section class="section section-white">
  <div class="wrap two-col">
    <div><h2>${esc(c.common.whoFor)}</h2><ul class="checks big">${p.audience.map((a) => `<li>${ICON.check}<span>${esc(a)}</span></li>`).join('')}</ul></div>
    <div><h2>${esc(c.common.challenges)}</h2><dl class="challenges">${p.challenges.map(([t, s]) => `<div><dt>${esc(t)}</dt><dd>${esc(s)}</dd></div>`).join('')}</dl></div>
  </div>
</section>
<section class="section section-sand" id="services">
  <div class="wrap">
    <header class="section-head"><h2>${esc(c.common.services)}</h2></header>
    <div class="svc-list">${services}</div>
    ${cross}${note}
  </div>
</section>
<section class="section section-ink">
  <div class="wrap">
    <header class="section-head"><h2>${esc(c.common.process)}</h2></header>
    <ol class="steps">${p.process.map(([t, s]) => `<li><h3>${esc(t)}</h3><p>${esc(s)}</p></li>`).join('')}</ol>
  </div>
</section>
<section class="section section-white">
  <div class="wrap faq-wrap">
    <h2>${esc(c.common.faq)}</h2>
    <div class="faq">${p.faq.map(([q, a]) => `<details><summary>${esc(q)}${ICON.chevron}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</section>
<section class="section section-sand" id="enquiry">
  <div class="wrap enquiry-grid">
    <div class="formcard"><p class="kicker">${esc(c.demo.form.eyebrow)}</p><h2>${esc(p.formTitle)}</h2><p>${esc(c.demo.form.intro)}</p>
    ${enquiry(d)}</div>
    <div class="eq-aside">${nextSteps(c, d)}</div>
  </div>
</section>` + footer(c, lang, key);
}

function aboutPage(c, lang) {
  const key = 'about';
  const here = pagePath(lang, key);
  const L = (k) => rel(here, pagePath(langFor(lang, k), k));
  const a = c.about;
  const { html: crumb, ld } = crumbs(c, lang, key, c.nav.about);
  return head(c, lang, key, a.title, a.description, [ld]) + header(c, lang, key) + crumb + `
<section class="page-hero">
  <div class="wrap narrow"><p class="eyebrow">${esc(a.eyebrow)}</p><h1>${esc(a.h1)}</h1><p class="lead">${esc(a.lead)}</p></div>
</section>
<section class="section section-sand">
  <div class="wrap two-col">
    <div class="vm"><h2>${esc(a.visionTitle)}</h2><p>${esc(a.vision)}</p></div>
    <div class="vm"><h2>${esc(a.missionTitle)}</h2><p>${esc(a.mission)}</p></div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <header class="section-head"><h2>${esc(a.modelTitle)}</h2><p>${esc(a.model)}</p></header>
    <div class="model">
      <div class="model-parent"><img src="${rel(here, 'assets/brand/logo-reverse.svg')}" alt="DnA Properties" width="${LOGO.w}" height="${LOGO.h}" loading="lazy"><span>${esc(c.tagline)}</span></div>
      <div class="model-divs">${DIVS.map((d) => `<a class="model-div" href="${L(d)}">${ICON[d]}<strong>${esc(c.divisions[d].name)}</strong><span>${esc(a.roles[d])}</span></a>`).join('')}</div>
      <div class="model-base">${c.home.platform.map(([t]) => `<span>${esc(t)}</span>`).join('')}</div>
    </div>
  </div>
</section>
<section class="section section-sand">
  <div class="wrap">
    <header class="section-head"><h2>${esc(a.valuesTitle)}</h2></header>
    <div class="commit-grid">${a.values.map(([t, s]) => `<div class="commit"><span class="tick">${ICON.check}</span><h3>${esc(t)}</h3><p>${esc(s)}</p></div>`).join('')}</div>
  </div>
</section>
<!-- Founder and team profiles: publish only with verified biographies and photographs (brief §20). Component: .team-grid > .person -->
<section class="section section-ink final">
  <div class="wrap final-inner"><h2>${esc(c.home.finalTitle)}</h2><p>${esc(c.home.finalText)}</p>
    <div class="btn-row center"><a class="btn btn-clay" href="${L('contact')}">${esc(c.nav.cta)}${ICON.arrow}</a></div>
  </div>
</section>` + footer(c, lang, key);
}

function contactPage(c, lang) {
  const key = 'contact';
  const k = c.contact;
  const { html: crumb, ld } = crumbs(c, lang, key, c.nav.contact);
  return head(c, lang, key, k.title, k.description, [ld]) + header(c, lang, key) + crumb + `
<section class="page-hero">
  <div class="wrap narrow"><p class="eyebrow">${esc(k.eyebrow)}</p><h1>${esc(k.h1)}</h1><p class="lead">${esc(k.lead)}</p></div>
</section>
<section class="section section-tint" id="enquiry">
  <div class="wrap enquiry-grid">
    <div>
      <h2>${esc(k.quickTitle)}</h2>
      <ul class="contact-cards">
        <li><a href="${waLink(c.wa.general)}" target="_blank" rel="noopener" data-track="whatsapp_click" data-source="contact">${ICON.wa}<span><strong>${esc(c.common.whatsapp)}</strong>${esc(CONTACT.phoneDisplay)}</span></a></li>
        <li><a href="mailto:${CONTACT.email}" data-track="email_click" data-source="contact">${ICON.mail}<span><strong>${esc(c.common.email)}</strong>${esc(CONTACT.email)}</span></a></li>
        <li><a href="tel:${CONTACT.phoneHref}" data-track="phone_click" data-source="contact">${ICON.phone}<span><strong>${esc(c.common.call)}</strong>${esc(CONTACT.phoneDisplay)}</span></a></li>
        <li><span class="plain">${ICON.pin}<span><strong>${esc(k.location)}</strong>${esc(c.city)}</span></span></li>
      </ul>
      ${nextSteps(c)}
    </div>
    <div class="formcard"><p class="kicker">${esc(c.demo.form.eyebrow)}</p><h2>${esc(k.formTitle)}</h2><p>${esc(c.demo.form.intro)}</p>${enquiry('')}</div>
  </div>
</section>` + footer(c, lang, key);
}

function legalPage(c, lang, key) {
  const p = c[key];
  const here = pagePath(lang, key);
  const { html: crumb, ld } = crumbs(c, lang, key, p.h1);
  const fill = (s) => esc(s).replace('{email}', `<a href="mailto:${CONTACT.email}">${CONTACT.email}</a>`)
    .replace({ nl: 'cookiebeleid', fr: 'politique de cookies' }[lang] || 'cookie policy', (m) => `<a href="${rel(here, pagePath(lang, 'cookies'))}">${m}</a>`);
  return head(c, lang, key, p.title, p.description, [ld]) + header(c, lang, key) + crumb + `
<section class="section legal">
  <div class="wrap narrow">
    <h1>${esc(p.h1)}</h1><p class="updated">${esc(p.updated)}</p>
    ${(key === 'privacy' ? [...p.sections.slice(0, -1), c.privacyAnalytics, p.sections[p.sections.length - 1]] : p.sections).map(([t, s]) => `<h2>${esc(t)}</h2><p>${fill(s)}</p>`).join('')}
  </div>
</section>` + footer(c, lang, key);
}

function creditsPage(c, lang) {
  const key = 'credits';
  const t = c.credits;
  const { html: crumb, ld } = crumbs(c, lang, key, t.h1);
  const rows = Object.entries(MANIFEST).map(([k, m]) => `<li><strong>${esc((m.alt && m.alt[lang]) || c.alt[k] || k)}</strong><span>${esc(m.credit || '')}${m.where ? ' · ' + esc(m.where) : ''}${m.illustrative ? ' · ' + esc(t.illustrative) : ''}</span>${m.source ? `<a href="${esc(m.source)}" rel="noopener" target="_blank">${esc(t.view)}</a>` : ''}</li>`).join('');
  return head(c, lang, key, t.title, t.description, [ld]) + header(c, lang, key) + crumb + `
<section class="section legal"><div class="wrap narrow"><h1>${esc(t.h1)}</h1><p>${esc(t.intro)}</p><ul class="credits">${rows || `<li>${esc(t.none)}</li>`}</ul></div></section>` + footer(c, lang, key);
}

function notFoundPage(c, lang) {
  const key = 'home';
  const nf = c.notFound;
  // 404 is served from any depth, so always use absolute links in prod
  return head(c, lang, key, nf.title, nf.text).replace('<link rel="canonical"', '<meta name="robots" content="noindex"><link rel="x-canonical"') + header(c, lang, key) + `
<section class="page-hero"><div class="wrap narrow"><h1>${esc(nf.h1)}</h1><p class="lead">${esc(nf.text)}</p>
<div class="btn-row"><a class="btn btn-primary" href="${rel('', '')}">${esc(nf.home)}</a><a class="btn btn-ghost" href="${rel('', 'contact/')}">${esc(c.nav.contact)}</a></div></div></section>` + footer(c, lang, key);
}

// ---------- write ----------
function write(file, html) {
  const full = path.join(OUT, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
execSync(`python3 ${path.join(path.dirname(new URL(import.meta.url).pathname), 'images.py')} ${OUT}`, { stdio: 'inherit' });
MANIFEST = JSON.parse(fs.readFileSync(path.join(OUT, 'assets/img/manifest.json'), 'utf8'));
for (const lang of LANGS) {
  const c = CONTENT[lang];
  const out = (key, html) => { if (hasPage(lang, key)) write(pagePath(lang, key) + 'index.html', html); };
  out('home', homePage(c, lang));
  for (const d of DIVS) if (hasPage(lang, d)) out(d, divisionPage(c, lang, d));
  for (const [d, sid] of SERVICES) if (hasPage(lang, `${d}-${sid}`)) out(`${d}-${sid}`, servicePage(c, lang, d, sid));
  out('guides', guidesIndex(c, lang));
  for (const slug of Object.keys(GUIDES)) if (hasPage(lang, `guide-${slug}`)) out(`guide-${slug}`, guidePage(c, lang, slug));
  out('about', aboutPage(c, lang));
  out('contact', contactPage(c, lang));
  out('privacy', legalPage(c, lang, 'privacy'));
  out('cookies', legalPage(c, lang, 'cookies'));
  out('credits', creditsPage(c, lang));
}
write('404.html', notFoundPage(CONTENT.en, 'en'));

// assets
fs.cpSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'assets'), path.join(OUT, 'assets'), { recursive: true });
{ // light CSS minification (comments + whitespace); source stays readable in src/assets/style.css
  const cssPath = path.join(OUT, 'assets/style.css');
  const min = fs.readFileSync(cssPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};:,>])\s*/g, '$1').replace(/;}/g, '}').trim();
  fs.writeFileSync(cssPath, min);
}

// GitHub Pages: no Jekyll processing (harmless with the Actions deployment, required for branch deployment).
if (MODE !== 'preview') write('.nojekyll', '');

// robots + sitemap
// IndexNow ownership file (production only): lets Bing and other IndexNow engines verify our update pings.
if (MODE === 'prod' && /^[a-f0-9]{32}$/.test(CONFIG.indexNowKey || '')) write(`${CONFIG.indexNowKey}.txt`, CONFIG.indexNowKey);
write('robots.txt', MODE === 'staging'
  ? '# DnA Properties staging copy: not for search engines. Production: https://dnadiaspora.com/\nUser-agent: *\nDisallow: /\n'
  : `# DnA Properties\nUser-agent: *\nAllow: /\nDisallow: /*?test=1\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
const today = new Date().toISOString().slice(0, 10);
const urls = Object.keys(PAGES).filter((k) => !NOINDEX.has(k)).map((key) => langsFor(key).map((lang) => `  <url>\n    <loc>${absUrl(lang, key)}</loc>\n    <lastmod>${today}</lastmod>\n${langsFor(key).map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${absUrl(l, key)}"/>`).join('\n')}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${absUrl('en', key)}"/>\n  </url>`).join('\n')).join('\n');
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`);

// The image manifest is a build input only; it is not published.
if (MODE !== 'preview') fs.rmSync(path.join(OUT, 'assets/img/manifest.json'), { force: true });

console.log(`Built ${MODE} site into ${OUT}`);
