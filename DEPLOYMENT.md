# DEPLOYMENT: technical reference

The owner's step-by-step instructions are in **CONNECT-AND-LAUNCH.md**. This file explains how deployment works.

## Architecture

```
GitHub repository (private) ── push to main ──▶ GitHub Actions ──▶ GitHub Pages (static files)
   source/  config/  scripts/                 secret scan              https://dnadiaspora.com/
                                              build (prod|staging)         │  enquiry form + statistics (HTTPS, publishable key)
                                              validate (blocks on fail)    ▼
                                              upload + deploy          Supabase project ziczsslkzkudxaueqizn
                                                                         dna_submit_enquiry / dna_track (public RPC)
                                                                         dna.enquiries (no public read access)
                                                                         ── trigger (pg_net) ──▶ Edge Function notify-enquiry ──▶ Resend ──▶ Info@dnadiaspora.com / customer
DNS: Squarespace (registrar + DNS). Mail: Google Workspace (MX smtp.google.com), never touched by the website.
```

## Builds

| Command | Output | Use |
|---|---|---|
| `node source/build.mjs dist prod` | absolute links for `production.origin`, CSP + referrer meta, indexable, sitemap (66 URLs), GA4 only if an ID is set | live site |
| `node source/build.mjs dist staging` | relative links (work under `/dnadiaspora/`), every page `noindex, nofollow`, `robots.txt` disallow all, GA4 ID ignored | `aywsalex.github.io/dnadiaspora/` |
| `node source/build.mjs <dir> preview` | relative links, no CSP | Claude preview only |

Requirements: Node 20+ (CI uses 22), Python 3 with Pillow 13.0.0 (the build converts `source/photos/` to responsive WebP).
All owner-set values: `config/site.config.json` (public) and `config/secrets.template.env` (server-side). See `config/CONFIGURATION.md`.

## Workflow `.github/workflows/deploy-pages.yml`

| # | Step | Fails the run when |
|---|---|---|
| 1 | `actions/checkout@v6` | – |
| 2 | `actions/setup-node@v6` (Node 22), `actions/setup-python@v6` (3.12), Pillow 13.0.0 | install fails |
| 3 | `scripts/secret-scan.mjs` on every tracked file | a Supabase secret/service-role key, Resend key, GitHub token, private key, DB URL with password, Google API key, or a committed `.env` is found |
| 4 | build: `prod` when the Pages address is dnadiaspora.com (read with `configure-pages`), otherwise `staging`; `GA4_MEASUREMENT_ID` variable passed to production only | build error, invalid GA4 ID, secret key placed in the public config |
| 5 | `scripts/validate.mjs` | missing required page (home, contact, about, privacy, cookies, 3 divisions, 12 services × 3 languages, guides, 404); file type that must not be public; secret; old company email; bad doctype/`lang`/`<title>`; missing description; canonical ≠ own URL; duplicate title/description; broken internal link, image, CSS, JS or `#anchor`; invalid JSON-LD or wrong email in it; non-reciprocal hreflang / missing x-default; sitemap URL without page, noindex in sitemap, indexable page missing from sitemap; wrong robots.txt; production page with noindex or without CSP; staging page without noindex or loading assets from the production domain |
| 6 | secret scan on the built `dist/` | as step 3 |
| 7 | `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5` (includes `.nojekyll`) | not on pull requests |
| 8 | `actions/deploy-pages@v5`, environment `github-pages` | only on `main`, never on pull requests |

Approval control (private repository on GitHub Pro/Team): environment `github-pages` limited to branch `main`, a
ruleset on `main`, and production chosen only when the custom domain dnadiaspora.com is set in Pages. After each production deployment `scripts/live-check.mjs` checks the live site (robots, sitemap, all 66 pages indexable with correct canonical, real 404, IndexNow key, backend reachable) and fails the run if anything is wrong; `.github/workflows/monitor.yml` repeats it daily. Deployments also notify Bing/IndexNow of the sitemap URLs. "Required reviewers"
is available only on public repositories (or Enterprise).

Fault-detection proof: `tests-evidence/15_validator_blocks_faults.txt` (6 injected faults → exit code 1, deployment stopped).

## What GitHub Pages cannot do

| Server feature | GitHub Pages | Consequence and mitigation |
|---|---|---|
| HTTP → HTTPS 301 | yes, after *Enforce HTTPS* | none |
| `www` → apex redirect | yes, when `www` CNAME → `aywsalex.github.io` and the custom domain is the apex | none |
| `/page` → `/page/` | yes (GitHub redirects folder URLs) | none |
| `/page/index.html` → `/page/` 301 | **no** | both load. Canonical tags, every internal link and the sitemap use `/page/`, so search engines consolidate on it. This is not a redirect; no JavaScript or meta-refresh redirect is used |
| Custom 404 with status 404 | yes (`404.html`) | none |
| Custom HTTP headers (HSTS policy of your choice, X-Frame-Options, X-Content-Type-Options, Permissions-Policy, CSP header) | **no** | Content-Security-Policy and Referrer-Policy are set as `<meta>` tags. A meta CSP protects scripts, connections, images, styles and fonts, but it is **not** equivalent to a header: it cannot set `frame-ancestors` (clickjacking), and HSTS/nosniff/Permissions-Policy are not possible at all. After HTTPS is on, check what GitHub sends: `curl -sI https://dnadiaspora.com/`. If these headers become a requirement, a CDN in front of GitHub Pages can add them (separate decision) |
| Cache rules (HTML no-cache, assets 1 year) | GitHub sets a short cache (about 10 minutes) for everything | CSS/JS URLs carry `?v=<hash>`, so changes show within minutes |
| gzip/brotli | yes | none |
| Server code (PHP/Node/Python), `.htaccess`, nginx | **no** | not needed: the site is static; the form talks to Supabase directly; email runs in a Supabase Edge Function. `docs/legacy-server/` keeps tested Apache/nginx rules for a future move |

Legacy URLs: the current live site on the same domain is a one-page site (`/` with `#` anchors). `/` stays the home page,
so no redirects are needed. If Search Console later lists other old URLs, add a page or leave them as 404.

## Supabase

- Website → Supabase: HTTPS calls to `/rest/v1/rpc/dna_submit_enquiry` and `/rest/v1/rpc/dna_track` with the
  publishable key. Supabase's REST API accepts browser calls from any origin, so no CORS or allowed-origin setting is
  needed for dnadiaspora.com or github.io. The site uses no Supabase Auth, so Site URL and redirect URLs are not used.
- Security, verified in production on 17 Dec 2026: the public role has no access to schema `dna`; it can only call the two
  functions (validation, honeypot, duplicate submission check, 8 per hour per IP). RLS is on with no policies (deny-all).
- Migrations: `supabase/migrations/` (01 follow-up pipeline, 02 notification log, 03 webhook + retry + digest). Not applied.
- Function: `supabase/functions/notify-enquiry/` (`index.ts` entry, `handler.ts` logic, `templates.ts` EN/NL/FR emails).

## Everyday updates

1. Change texts in `source/content*.mjs` (or a value in `config/site.config.json`) on GitHub (pencil icon) or locally.
2. Commit to `main`. Actions runs. Green ✓ = live within ~1 minute; red ✗ = nothing changed online, open the run to see why.
3. After an approved change: GitHub → Releases → Draft a new release → tag `v11` (later `v12`, …).
4. History of deployments: repository → Deployments (right column) or Actions.
5. Undo: ROLLBACK.md.

Local check before committing: `npm run check` (secret scan + production build + validation).
