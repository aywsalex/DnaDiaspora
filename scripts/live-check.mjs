#!/usr/bin/env node
// Live production check. Runs after every deployment and once a day (monitor workflow).
// A failure fails the GitHub Actions run, and GitHub emails the repository owner.
// Usage: node scripts/live-check.mjs [base-url]   (default https://dnadiaspora.com; another base is for local testing)
// Env: RETRY_SECONDS (default 0) keeps retrying while GitHub's cache still serves the previous version.
import fs from 'node:fs';

const CONFIG = JSON.parse(fs.readFileSync(new URL('../config/site.config.json', import.meta.url), 'utf8'));
const ORIGIN = CONFIG.production.origin.replace(/\/$/, '');
const BASE = (process.argv[2] || ORIGIN).replace(/\/$/, '');
const RETRY_UNTIL = Date.now() + 1000 * Number(process.env.RETRY_SECONDS || 0);
const PRIORITY = ['/', '/nl/', '/fr/', '/diaspora/manage/', '/nl/diaspora/manage/', '/nl/diaspora/acquire/', '/fr/diaspora/manage/',
  '/commercial/warehouses/', '/fr/commercial/warehouses/', '/fr/commercial/showrooms/', '/corporate/expat-housing/', '/contact/', '/fr/contact/', '/nl/contact/'];

const get = async (path, tries = 3) => {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(BASE + path, { redirect: 'follow', headers: { 'user-agent': 'DnA-live-check/1.0' }, signal: AbortSignal.timeout(20000) });
      return { status: r.status, text: await r.text(), url: r.url };
    } catch (e) {
      if (i >= tries) return { status: 0, text: '', error: e.message };
      await new Promise((ok) => setTimeout(ok, 2000 * i));
    }
  }
};

async function run() {
  const problems = []; const notes = [];
  const robots = await get('/robots.txt');
  if (robots.status !== 200) problems.push(`robots.txt HTTP ${robots.status}`);
  else if (/^Disallow:\s*\/\s*$/m.test(robots.text)) problems.push('robots.txt blocks the whole site (staging build on the live domain?)');
  else if (!robots.text.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) problems.push('robots.txt has no Sitemap line');
  else notes.push('robots.txt allows crawling and lists the sitemap');

  const sm = await get('/sitemap.xml');
  const locs = [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (sm.status !== 200 || locs.length < 60) problems.push(`sitemap.xml HTTP ${sm.status} with ${locs.length} URLs (expected 66)`);
  else notes.push(`sitemap.xml: ${locs.length} URLs`);

  const paths = [...new Set([...PRIORITY, ...locs.map((u) => u.replace(ORIGIN, ''))])];
  let ok = 0;
  for (const path of paths) {
    const r = await get(path);
    const want = ORIGIN + path;
    const canonical = (r.text.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    const robotsMeta = (r.text.match(/<meta name="robots" content="([^"]+)"/) || [])[1] || '';
    const bad = [];
    if (r.status !== 200) bad.push(`HTTP ${r.status}${r.error ? ' ' + r.error : ''}`);
    else {
      if (/noindex/.test(robotsMeta)) bad.push(`meta robots "${robotsMeta}"`);
      if (canonical !== want) bad.push(`canonical ${canonical || 'missing'}`);
      if (!/<h1[\s>]/.test(r.text)) bad.push('no <h1>');
      if (/contact\/$/.test(path) && !/id="enquiry"/.test(r.text)) bad.push('no enquiry section');
    }
    if (bad.length) problems.push(`${path}: ${bad.join(', ')}`); else ok++;
  }
  notes.push(`${ok}/${paths.length} pages: HTTP 200, indexable, canonical correct, H1 present`);

  const missing = await get('/this-page-does-not-exist-' + Date.now() + '/');
  if (missing.status !== 404) problems.push(`unknown URL returned HTTP ${missing.status} instead of 404 (soft 404 risk)`);
  else notes.push('unknown URLs return a real 404');

  if (CONFIG.indexNowKey) {
    const k = await get(`/${CONFIG.indexNowKey}.txt`);
    if (k.status !== 200 || k.text.trim() !== CONFIG.indexNowKey) problems.push('IndexNow key file missing or wrong');
    else notes.push('IndexNow key file published');
  }

  // Backend reachable (no data written): the REST root answers without a key with 401/404, not a network error.
  try {
    const r = await fetch(CONFIG.supabase.url + '/rest/v1/', { signal: AbortSignal.timeout(15000) });
    notes.push(`Supabase reachable (HTTP ${r.status})`);
  } catch (e) { problems.push(`Supabase not reachable: ${e.message}`); }
  return { problems, notes };
}

let result;
for (;;) {
  result = await run();
  if (!result.problems.length || Date.now() > RETRY_UNTIL) break;
  console.log(`Not yet correct (${result.problems.length} problems), retrying in 30 s while the new version propagates...`);
  await new Promise((ok) => setTimeout(ok, 30000));
}
console.log(`Live check of ${BASE}`);
for (const n of result.notes) console.log('  ok   ' + n);
if (result.problems.length) {
  for (const p of result.problems) console.error('  FAIL ' + p);
  process.exit(1);
}
console.log('LIVE CHECK PASSED');
