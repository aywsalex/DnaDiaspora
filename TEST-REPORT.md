# TEST REPORT: 17 December 2026

All results below come from tests run in the build environment on the final code (local servers and a local
headless browser). Raw output is in `tests-evidence/`. Tests that need your accounts or the internet are listed
separately at the end as **post-connection tests**. They have not been run, and nothing here claims they passed.

How the live situation was imitated: the **production build** was served under the real hostname `dnadiaspora.com`
inside the test browser, the way GitHub Pages serves it (folder → `index.html`, unknown path → `404.html` with status 404).
The **staging build** was served under the project path `/dnadiaspora/`, the way GitHub serves a repository
before the custom domain is connected. Calls to Supabase and Google were answered locally unless stated otherwise.

## Automated checks (run on every GitHub push)

| Test | Build | Result | Evidence |
|---|---|---|---|
| Validator: required pages, public-only files, canonicals, hreflang, sitemap, robots, JSON-LD, internal links/images/CSS/JS/anchors, metadata, emails, secrets | production | **pass**: 73 HTML pages, 5,337 links and asset references, 314 anchors, 72 canonicals, 192 reciprocal hreflang pairs, 66 sitemap URLs, 241 JSON-LD blocks, 136 mailto links all Info@dnadiaspora.com | 10 |
| Same validator, staging rules (noindex everywhere, robots disallow all, no production-domain assets) | staging | **pass** | 10 |
| Validator blocks bad builds (6 planted faults: broken link, old company email, fake secret key, `.htaccess`, missing page, wrong canonical) | test copy | **pass**: all 6 detected, exit code 1 → deployment stopped | 15 |
| Secret scan of repository and built site | both | **pass**: 0 credentials; a planted key and a real-looking `RESEND_API_KEY=` value are detected | 11 |
| Workflow steps in a fresh clone (staging and production targets) + `actionlint` | both | **pass** | 11 |

## Website

| Test | Build | Result | Evidence |
|---|---|---|---|
| Every page at 390, 768 and 1440 px: HTTP status, horizontal overflow, fonts/styles, images, console errors | production (real hostname, consent given, test GA4 ID) | **pass**: 72 pages × 3 widths; 404 page returns 404 | 13 |
| Every page at 390, 768 and 1440 px under `/dnadiaspora/`, plus all 309 distinct internal links fetched | staging | **pass**: no broken links/images, no root-absolute references, no CSP violations, no console errors | 12 |
| Content-Security-Policy does not break the site: 0 violations; Supabase statistics and Google Analytics load only after consent | production | **pass** | 13 |
| Language switching / hreflang on a service in EN, NL, FR; service preset in the form | staging | **pass** | 12 |
| Six customer scenarios (Diaspora manage/acquire, Commercial showrooms/warehouses, Corporate expat-housing/market-entry): reach the right form preset in ≤2 taps, consent required, WhatsApp text correct | staging | **pass** 6/6 | 22 |
| French form: preset, French validation messages, French success message, French WhatsApp text, payload language | staging | **pass** | 23 |
| Accessibility, axe-core WCAG 2.2 A/AA, every page incl. 404 | staging | **pass**: 73/73 at 390 px and 73/73 at 1440 px | 19 |
| Cookie banner accessibility and visibility EN/FR/NL | production with GA4 | **pass** | 18 |
| SEO structure (titles ≤ limit, descriptions, no duplicates, JSON-LD types, organisation email) | production | **pass**: 0 errors; 72 ProfessionalService, 69 BreadcrumbList, 45 FAQPage, 45 Service, 6 Article, 3 WebSite | 16 |
| Images: 239 `<img>`, 0 without alt text; 90 responsive WebP with `srcset`; below-the-fold images lazy; hero preloaded with high priority on 49 pages | production | **pass** | this report |
| Lighthouse lab (home, `/fr/diaspora/`, `/commercial/warehouses/`) | staging | performance 97–100 mobile, 100 desktop; accessibility 100; best practices 100; mobile LCP 1.7–2.4 s, CLS ≤ 0.018. SEO 69 only because staging is deliberately `noindex` | 24 |

## Tracking and conversions (production build, real hostname)

| Test | Result | Evidence |
|---|---|---|
| Nothing measured before consent; after consent GA4 loads with Consent Mode (default denied → granted) and the landing page is recorded | **pass** | 17 |
| One new enquiry = exactly one `generate_lead`; double click, refresh after success, duplicate server response, failed submission and network retry never add a second conversion | **pass** | 17 |
| No name, email, phone or message in analytics | **pass** | 17 |
| Withdrawal deletes GA cookies and stops measurement | **pass** | 17 |
| Test sessions (`?test=1`), localhost and non-production hosts: no statistics, no GA, enquiries marked `is_test` | **pass** | 17 |
| Email click tracked but not counted as a lead; all mailto links Info@dnadiaspora.com | **pass** | 17 |
| Channel attribution: gclid → google_ads, paid UTM → paid, newsletter UTM → campaign, Facebook → social, Google/Bing → organic, other site → referral, none → direct | **pass** 8/8 | 26 |

## Backend

| Test | Where | Result | Evidence |
|---|---|---|---|
| `dna_submit_enquiry` as the public role: reference `DNA-COM-261217-1014` created; same submission repeated → same reference (`duplicate: true`) | **production Supabase** (test record, `is_test = true`) | **pass** | 14 |
| Public role cannot read, update or delete `dna.enquiries` | production Supabase | **pass** | 14 |
| Migrations 01 + 02 on a local copy of the `dna` schema: existing row kept, department filled, new-lead defaults, qualified needs owner, proposal stage, won needs revenue, lost needs reason, invalid proposal status refused, follow-up list shows real open leads only, once-only email claim, failed → retry once, sent → never again, public role refused | local PostgreSQL 16 | **pass** 18/18 | 21 |
| Notification function: secret check (missing/weak/wrong), method/content-type/payload validation, internal alert to Info@ with division subject, customer confirmation EN/NL/FR with reference and requirements, reply-to, HTML escaping, no promises, repeated webhook sends nothing, phone-only lead, test routing, departmental override, retries after 500/network error, 422 logged as failed, daily digest once | local, provider simulated | **pass** 33/33 | 20 |
| Rendered customer confirmations EN / NL / FR | templates | see image | 25 |

## Post-connection tests (not run: they need your accounts or the internet)

| Test | Why not run here | Procedure |
|---|---|---|
| Browser enquiry over the internet into Supabase | this environment's network blocks supabase.co (the form correctly showed its error message, no false success) | CONNECT-AND-LAUNCH 2.2 |
| GitHub Actions run on GitHub, Pages deployment, staging URL | needs your repository | CONNECT-AND-LAUNCH 1.6–1.9 |
| Domain verification, DNS cutover, HTTPS certificate, www redirect, actual response headers | needs GitHub + Squarespace | steps 4–5 |
| Real email delivery (Resend → Info@ and customer inboxes), spam placement, SPF/DKIM/DMARC pass | needs Resend + DNS | step 3 and step 8 |
| Google Workspace mail before/after cutover | needs your mailbox | steps 3.1 and 5.9 |
| Search Console verification, sitemap processing, indexing | needs Google account | step 6 |
| GA4 Realtime / key event with your measurement ID | needs GA4 property | step 7 |
| Final acceptance (all three divisions live, emails, duplicate prevention, conversions) | needs all of the above | step 8 |
