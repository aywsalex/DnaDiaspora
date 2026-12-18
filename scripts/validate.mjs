#!/usr/bin/env node
// Pre-deployment validation of the built website. Dependency-free (Node 20+).
// Usage: node scripts/validate.mjs dist            (production build)
//        node scripts/validate.mjs dist-staging --staging
// Exits 1 on any critical failure, which stops the GitHub Actions deployment.
import fs from 'node:fs';
import path from 'node:path';
import { scanFiles } from './secret-scan.mjs';

const DIR = process.argv[2] || 'dist';
const STAGING = process.argv.includes('--staging');
const ORIGIN = JSON.parse(fs.readFileSync(new URL('../config/site.config.json', import.meta.url), 'utf8')).production.origin.replace(/\/$/, '');
const OFFICIAL_EMAIL = 'info@dnadiaspora.com';
// Old company mailbox domain from before the DnA brand (pattern only; written so the address itself does not appear here)
const OBSOLETE = [/contessa[\W_]*management/i];

const errors = [];
const warn = [];
const fail = (check, msg) => errors.push(`[${check}] ${msg}`);
const passed = {};
const ok = (check) => { passed[check] = (passed[check] || 0) + 1; };

if (!fs.existsSync(DIR)) { console.error(`No build directory "${DIR}". Run the build first.`); process.exit(1); }
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(DIR).map((f) => path.relative(DIR, f).split(path.sep).join('/'));
const fileSet = new Set(files);

// 1. Required files and pages --------------------------------------------------
const REQUIRED = ['index.html', '404.html', 'robots.txt', 'sitemap.xml', '.nojekyll', 'assets/style.css', 'assets/app.js', 'assets/favicon.svg'];
const SERVICES = { diaspora: ['acquire', 'manage', 'care', 'works'], commercial: ['showrooms', 'retail-offices', 'warehouses', 'industrial'], corporate: ['expat-housing', 'relocation', 'corporate-leases', 'market-entry'] };
for (const lang of ['', 'nl/', 'fr/']) {
  REQUIRED.push(`${lang}index.html`, `${lang}contact/index.html`, `${lang}about/index.html`, `${lang}privacy/index.html`, `${lang}cookies/index.html`);
  for (const [d, list] of Object.entries(SERVICES)) {
    REQUIRED.push(`${lang}${d}/index.html`);
    for (const s of list) REQUIRED.push(`${lang}${d}/${s}/index.html`);
  }
}
REQUIRED.push('guides/index.html');
for (const f of new Set(REQUIRED)) (fileSet.has(f) ? ok('required files') : fail('required', `missing ${f}`));

// 2. Only public file types are published --------------------------------------
const PUBLIC = /\.(html|css|js|webp|png|svg|woff2|xml|txt|ico)$|^\.nojekyll$/;
for (const f of files) (PUBLIC.test(path.basename(f)) || f === '.nojekyll' ? ok('public file types') : fail('private file', `${f} must not be published`));

// 3. Secrets and obsolete contact details -------------------------------------
for (const [f, why] of scanFiles(files, DIR)) fail('secret', `${f}: ${why}`);
ok('secret scan');
const textFiles = files.filter((f) => /\.(html|js|css|txt|xml)$/.test(f));
for (const f of textFiles) {
  const t = fs.readFileSync(path.join(DIR, f), 'utf8');
  for (const re of OBSOLETE) if (re.test(t)) fail('obsolete email', `${f} contains ${re}`);
}
ok('obsolete email scan');

// 4. Per-page HTML checks -----------------------------------------------------
const html = files.filter((f) => f.endsWith('.html'));
const pages = {};
const urlOf = (f) => ORIGIN + '/' + f.replace(/index\.html$/, '');
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`)); return m ? m[1] : null; };
const titles = new Map(); const descs = new Map();
for (const f of html) {
  const t = fs.readFileSync(path.join(DIR, f), 'utf8');
  const p = { f, t, url: urlOf(f), ids: new Set([...t.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])) };
  pages[p.url] = p;
  if (!/^<!DOCTYPE html>/i.test(t)) fail('html', `${f}: no doctype`);
  if (!/<html lang="(en|nl|fr)"/.test(t)) fail('html', `${f}: missing or unexpected html lang`);
  const tt = [...t.matchAll(/<title>([^<]*)<\/title>/g)];
  if (tt.length !== 1) fail('html', `${f}: ${tt.length} <title> elements`);
  if ((t.match(/<html/g) || []).length !== 1 || !/<\/html>\s*$/.test(t)) fail('html', `${f}: malformed document`);
  const robots = (t.match(/<meta name="robots" content="([^"]+)"/) || [])[1] || '';
  p.noindex = /noindex/.test(robots);
  p.canonical = (t.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  p.alternates = Object.fromEntries([...t.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
  const desc = (t.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (f !== '404.html') {
    if (!desc) fail('meta', `${f}: no meta description`);
    if (!p.canonical) fail('canonical', `${f}: no canonical`);
    else if (p.canonical !== p.url) fail('canonical', `${f}: canonical ${p.canonical} is not ${p.url}`);
    else ok('canonical');
    if (!p.noindex) {
      const title = tt[0]?.[1];
      if (titles.has(title)) fail('meta', `duplicate title "${title}" on ${f} and ${titles.get(title)}`); else titles.set(title, f);
      if (descs.has(desc)) fail('meta', `duplicate description on ${f} and ${descs.get(desc)}`); else descs.set(desc, f);
    }
  }
  if (STAGING && !/<meta name="robots" content="noindex, nofollow">/.test(t)) fail('staging', `${f}: staging page without noindex, nofollow`);
  if (!STAGING && /noindex, nofollow/.test(t)) fail('robots', `${f}: production page marked noindex, nofollow`);
  if (!STAGING && f !== '404.html' && !/http-equiv="Content-Security-Policy"/.test(t)) fail('security', `${f}: no Content-Security-Policy meta`);
  // mailto targets must be the official address
  for (const m of t.matchAll(/href="mailto:([^"?]+)/g)) (m[1].toLowerCase() === OFFICIAL_EMAIL ? ok('mailto = Info@dnadiaspora.com') : fail('email', `${f}: mailto ${m[1]}`));
  // JSON-LD parses
  for (const m of t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const o = JSON.parse(m[1]);
      if (o['@context'] !== 'https://schema.org') fail('json-ld', `${f}: @context ${o['@context']}`);
      if (o.email && o.email.toLowerCase() !== OFFICIAL_EMAIL) fail('json-ld', `${f}: email ${o.email}`);
      ok('json-ld blocks');
    } catch (e) { fail('json-ld', `${f}: invalid JSON (${e.message})`); }
  }
}

// 5. Internal links and asset references --------------------------------------
const resolve = (from, href) => {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean) return { file: from, hash: href.split('#')[1] };
  let target;
  if (clean.startsWith(ORIGIN + '/')) target = clean.slice(ORIGIN.length + 1);
  else if (clean.startsWith('/')) target = clean.slice(1);
  else if (/^[a-z]+:/i.test(clean) || clean.startsWith('//')) return null;
  else target = path.posix.normalize(path.posix.join(path.posix.dirname(from), clean));
  if (target === '' || target.endsWith('/')) target += 'index.html';
  return { file: target, hash: href.includes('#') ? href.split('#')[1] : null };
};
for (const p of Object.values(pages)) {
  const refs = [...p.t.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const m of p.t.matchAll(/\ssrcset="([^"]+)"/g)) refs.push(...m[1].split(',').map((s) => s.trim().split(/\s+/)[0]));
  for (const ref of refs) {
    if (ref.startsWith('#') && ref.length > 1) { (p.ids.has(ref.slice(1)) ? ok('in-page anchors') : fail('anchor', `${p.f}: #${ref.slice(1)} not found`)); continue; }
    if (/^(https?:)?\/\//.test(ref) && !ref.startsWith(ORIGIN)) continue; // external
    const r = resolve(p.f, ref);
    if (!r) continue;
    if (!fileSet.has(r.file)) { fail('link', `${p.f} -> ${ref} (no ${r.file})`); continue; }
    ok('internal links and assets');
    if (r.hash && r.file.endsWith('.html')) {
      const target = pages[urlOf(r.file)];
      if (target && !target.ids.has(r.hash)) fail('anchor', `${p.f} -> ${ref}: #${r.hash} not on target`);
    }
  }
  if (STAGING && /\s(?:src|srcset)="https:\/\/dnadiaspora\.com\//.test(p.t)) fail('staging', `${p.f}: asset loaded from production domain`);
}

// 6. Hreflang reciprocity -----------------------------------------------------
for (const p of Object.values(pages)) {
  if (p.f === '404.html' || p.noindex) continue;
  const alts = p.alternates;
  if (!alts['x-default']) fail('hreflang', `${p.f}: no x-default`);
  for (const [lang, href] of Object.entries(alts)) {
    if (lang === 'x-default') continue;
    const other = pages[href];
    if (!other) { fail('hreflang', `${p.f}: ${lang} -> ${href} does not exist`); continue; }
    if (!Object.values(other.alternates).includes(p.url)) fail('hreflang', `${p.f}: ${href} does not link back`);
    else ok('hreflang pairs');
  }
}

// 7. Sitemap --------------------------------------------------------------------
const sm = fs.readFileSync(path.join(DIR, 'sitemap.xml'), 'utf8');
if (!sm.startsWith('<?xml') || !/<urlset[^>]*sitemaps\.org\/schemas\/sitemap\/0\.9/.test(sm)) fail('sitemap', 'not a valid urlset');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (new Set(locs).size !== locs.length) fail('sitemap', 'duplicate <loc> entries');
for (const loc of locs) {
  const p = pages[loc];
  if (!p) fail('sitemap', `${loc} has no page`);
  else if (p.noindex && !STAGING) fail('sitemap', `${loc} is noindex`);
  else if (p.canonical !== loc) fail('sitemap', `${loc} canonical differs`);
  else ok('sitemap URLs');
}
for (const p of Object.values(pages)) if (p.f !== '404.html' && !p.noindex && !locs.includes(p.url)) fail('sitemap', `${p.url} missing from sitemap`);

// 8. robots.txt -------------------------------------------------------------------
const robots = fs.readFileSync(path.join(DIR, 'robots.txt'), 'utf8');
if (STAGING) (/^Disallow: \/$/m.test(robots) ? ok('robots.txt') : fail('robots', 'staging robots.txt must disallow everything'));
else {
  if (/^Disallow: \/\s*$/m.test(robots)) fail('robots', 'production robots.txt blocks the whole site');
  if (!robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) fail('robots', 'no Sitemap line');
  ok('robots.txt');
}

// Report --------------------------------------------------------------------------
console.log(`Validated ${DIR} (${STAGING ? 'staging' : 'production'}): ${files.length} files, ${html.length} HTML pages, ${locs.length} sitemap URLs.`);
for (const [k, n] of Object.entries(passed)) console.log(`  ok  ${k}: ${n}`);
for (const w of warn) console.log(`  warn ${w}`);
if (errors.length) {
  console.error(`\nVALIDATION FAILED: ${errors.length} problem(s)`);
  for (const e of errors.slice(0, 200)) console.error('  ' + e);
  process.exit(1);
}
console.log('\nAll checks passed.');
