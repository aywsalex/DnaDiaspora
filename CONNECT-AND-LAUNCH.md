# CONNECT AND LAUNCH: DnA Properties website

Website: https://dnadiaspora.com/ · Email: Info@dnadiaspora.com · Repository: `dnadiaspora` (private)

The website is finished and tested. This guide covers only connecting your accounts, approving and checking.
You never need to edit website code. The only values you type in are the ones your accounts generate
(GitHub name, Google and GitHub verification records, Resend key, GA4 ID). Each one goes in one place, listed in
`config/CONFIGURATION.md`.

**Keep the current website (dnadiaspora.netlify.app) running** until step 8 is complete. Until step 5 nothing you do
changes what visitors see or how your email works.

Your GitHub account: `aywsalex` · repository: `aywsalex/dnadiaspora` (already created) · staging address: https://aywsalex.github.io/dnadiaspora/

---

## Step 1 — GitHub (about 30 minutes)

1. **Account and plan.** Sign in or create an account: https://github.com/signup. A *private* repository can publish
   a GitHub Pages site only on a paid plan (GitHub Pro for a personal account, Team for an organisation). Compare plans:
   https://github.com/pricing. On Pro/Team, GitHub's "required reviewers" approval button is only for public repositories,
   so your approval control is: only you can change the `main` branch (point 7), and production only goes live when you
   switch `PAGES_TARGET` (step 5).
2. **Install GitHub Desktop** (simplest way to upload everything, including hidden files): https://desktop.github.com
3. **Upload into your existing repository `aywsalex/dnadiaspora`.** Unzip the package.
   - *GitHub Desktop:* File → **Clone repository** → `aywsalex/dnadiaspora` → choose a folder. Copy **everything inside**
     the package's `repository/` folder **except the hidden `.git` folder** into that clone (including `.github`,
     `.gitignore`, `.env.example`). In GitHub Desktop: summary "DnA Properties website v10" → **Commit to main** → **Push origin**.
   - *Terminal (keeps the package's history and the `v10` tag), only if the repository is still empty:*
     `cd repository && git remote add origin https://github.com/aywsalex/dnadiaspora.git && git push -u origin main --tags`
   - If the repository already has files (e.g. a README created by GitHub), use the GitHub Desktop way.
4. **Enable GitHub Pages through Actions.** Repository → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
   Docs: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
5. **Set the variable for staging.** Settings → **Secrets and variables → Actions → Variables** → New repository variable:
   `PAGES_TARGET` = `staging`. (No GitHub *secrets* are needed. The site contains only public values.)
6. **Run the deployment.** Repository → **Actions** → "Deploy DnA Properties" → **Run workflow** (branch `main`).
   If the first automatic run failed because Pages was not yet enabled, simply run it again.
   Green ✓ = published. Red ✗ = nothing was published; open the run and the failed step shows the reason
   (ROLLBACK.md section 2).
7. **Protect production.** Settings → **Environments → github-pages → Deployment branches and tags → Selected → `main`**.
   Settings → **Branches → Add branch ruleset** for `main`: block force pushes and deletion.
8. **Open the staging address.** `https://aywsalex.github.io/dnadiaspora/`
   (also shown in Settings → Pages and in the Actions run). It is hidden from Google (noindex + robots.txt), never loads
   Google Analytics, and every enquiry sent from it is stored as a test.
9. **Review staging (phone and computer).** Click through: home; Diaspora / Commercial / Corporate; the 12 services;
   EN · NL · FR switcher; guides; a wrong address such as `…/dnadiaspora/xyz/` (DnA 404 page).

## Step 2 — Supabase (about 30 minutes, after your approvals)

Project: https://supabase.com/dashboard/project/ziczsslkzkudxaueqizn (internal name "Contessa's Project"; DnA uses schema `dna`).
The website already talks to this project with the public (publishable) key. Nothing to configure for the site itself.

1. **Backend check (no change):** SQL editor → `select count(*), count(*) filter (where is_test) from dna.enquiries;`
2. **Browser test enquiry from staging.** On the staging site open *Contact*, choose *DnA Commercial → Warehouses*,
   name `TEST staging`, your own email, send. Expect a reference `DNA-COM-…`. SQL editor:
   `select reference, division, service, is_test, created_at from dna.enquiries order by created_at desc limit 3;`
   → your row, `is_test = true`. A double click on Send still creates only one row.
3. **Take a backup first.** Dashboard → Database → Backups (or Project Settings → Backups, depending on plan).
4. **Approve and apply migrations** (files in `repository/supabase/migrations/`, each opened in the SQL editor → Run):
   - `20261217_01_follow_up_pipeline.sql`: follow-up date, next action, department, proposal status, rules for
     qualified / won (revenue required) / lost (reason required), follow-up work list. Safe any time.
   - `20261217_02_notifications.sql`: email delivery log and once-only sending. Safe any time.
   - `20261217_03_webhook_and_digest.sql`: apply **only at the end of step 3**.
5. **Notification function.** Either ask Claude to deploy it for you through the Supabase connection (after your approval), or
   use the Supabase CLI (https://supabase.com/docs/guides/local-development/cli/getting-started):
   ```
   npx supabase login
   npx supabase functions deploy notify-enquiry --no-verify-jwt --project-ref ziczsslkzkudxaueqizn
   ```
   (run inside `repository/`; the function checks its own secret, hence `--no-verify-jwt`).
6. **Function secrets.** Dashboard → Edge Functions → **Secrets** (docs: https://supabase.com/docs/guides/functions/secrets).
   Copy the names from `repository/config/secrets.template.env`. The email values are pre-filled. You add:
   `RESEND_API_KEY` (step 3) and `NOTIFY_WEBHOOK_SECRET` (make 32 random characters, e.g. from a password manager).
   Optional `DNA_TEST_EMAIL` = your own address if you want internal alerts for test enquiries.
7. **Webhook secret in Vault** (same value as `NOTIFY_WEBHOOK_SECRET`), SQL editor, once:
   `select vault.create_secret('PASTE-THE-SAME-SECRET', 'notify_webhook_secret');`

## Step 3 — Email delivery (Resend) and Info@dnadiaspora.com (about 45 minutes + DNS waiting)

Your mailbox stays on **Google Workspace**. Resend only *sends* the automatic emails, from a separate `send` subdomain.

1. **Check the mailbox works:** send an email from a personal address to Info@dnadiaspora.com, then reply from it.
   Both must arrive. Decide who reads this inbox every working day.
2. **Resend account:** https://resend.com → **Domains → Add domain** → `dnadiaspora.com`
   (docs: https://resend.com/docs/dashboard/domains/introduction).
3. **Add Resend's records in Squarespace** (https://account.squarespace.com/domains → dnadiaspora.com → DNS → Custom records):
   exactly the records Resend shows. They sit on the hosts `send` (MX + TXT, or CNAMEs on newer accounts) and
   `resend._domainkey` (TXT). Do **not** change the root MX (`smtp.google.com`) or the root SPF. Wait until Resend shows **Verified**.
4. **API key:** Resend → **API Keys → Create** → permission *Sending access*, domain `dnadiaspora.com`
   (https://resend.com/api-keys). Paste it only into Supabase secret `RESEND_API_KEY` (step 2.6). Never in GitHub or the website.
5. **Switch on automatic emails:** apply migration `20261217_03_webhook_and_digest.sql` (project reference is already filled in).
6. **Test, from the staging site, one enquiry per language** with your own email address:
   - EN on `…/dnadiaspora/contact/`, NL on `…/nl/contact/`, FR on `…/fr/contact/`.
   - Staging enquiries are tests: the customer confirmation is not sent, and the internal alert is sent only to `DNA_TEST_EMAIL`
     with `[TEST]` in the subject. To test the real customer emails, wait for step 5 and use the live site (step 8).
   - SQL editor: `select reference, kind, status, attempts, last_error from dna.notifications order by created_at desc;`
     and `select * from dna.notification_failures;` (must be empty).
7. **DMARC (recommended, monitoring only):** see DNS-CONFIGURATION.md section 5. Add it after Resend is verified.

## Step 4 — GitHub custom domain (about 15 minutes + DNS waiting)

1. **Verify the domain** (protects against takeover): GitHub → your profile picture → **Settings → Pages → Add a domain** →
   `dnadiaspora.com`. (For an organisation: the organisation's Settings → Pages.) GitHub shows a TXT record:
   host `_github-pages-challenge-aywsalex`, value = a code. Docs:
   https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages
2. Add that TXT record in Squarespace (host part only, not `.dnadiaspora.com`), wait a few minutes, click **Verify**.
   Keep the record forever.
3. **Custom domain on the repository:** repository → Settings → Pages → **Custom domain** → `dnadiaspora.com` → Save.
   The DNS check will show an error until step 5; that is expected. No CNAME file is needed.

## Step 5 — Squarespace DNS cutover (about 15 minutes + up to a few hours)

Full record list and rollback: DNS-CONFIGURATION.md. Squarespace: https://account.squarespace.com/domains →
dnadiaspora.com → **DNS** (Squarespace help: search "Adding custom DNS records" at https://support.squarespace.com).

1. **Back up:** screenshot every DNS record (scroll through all sections, including "Squarespace Defaults" if shown).
2. **Delete only the two Netlify website records:** A `@` → `75.2.60.5` and CNAME `www` → `dnadiaspora.netlify.app`.
3. **Add** A `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`;
   AAAA `@` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`;
   CNAME `www` → `aywsalex.github.io`.
4. **Do not touch** MX `smtp.google.com`, TXT `v=spf1 include:_spf.google.com ~all`, TXT `google._domainkey`,
   the GitHub / Google / Resend verification records, or the nameservers.
5. **Switch GitHub to the production build:** repository → Settings → Variables → `PAGES_TARGET` = `production` →
   Actions → Run workflow. (The production build uses absolute links for dnadiaspora.com, so the github.io address
   will look unstyled from now on; that is expected.)
6. **Check propagation:** https://dns.google/resolve?name=dnadiaspora.com&type=A shows the four `185.199.x.153`;
   `…name=www.dnadiaspora.com&type=CNAME` shows `aywsalex.github.io.`; `…name=dnadiaspora.com&type=MX` still `1 smtp.google.com.`
7. **HTTPS:** repository → Settings → Pages: when the DNS check is green, tick **Enforce HTTPS** (GitHub: "It can take up to 24 hours
   before this option is available"). Docs: https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https
8. **Check in a browser:** https://dnadiaspora.com/ (padlock), https://www.dnadiaspora.com/ → goes to https://dnadiaspora.com/,
   http://dnadiaspora.com/ → https.
9. **Email still works:** repeat step 3.1 (send to and reply from Info@dnadiaspora.com).

## Step 6 — Google Search Console (about 20 minutes)

1. https://search.google.com/search-console → **Add property → Domain** → `dnadiaspora.com` (if a verified property already exists, use it).
2. Google shows a TXT record `google-site-verification=…`. In Squarespace add TXT, host `@`, that value
   (it sits next to the SPF record; that is fine). Click **Verify**. Help: https://support.google.com/webmasters/answer/9008080
3. **Sitemaps** → submit `https://dnadiaspora.com/sitemap.xml` (66 URLs; status should become "Success").
4. **URL inspection** → paste each URL → **Request indexing**:
   `/`, `/nl/`, `/fr/`, `/diaspora/`, `/commercial/`, `/corporate/`, `/diaspora/manage/`, `/nl/diaspora/manage/`,
   `/nl/diaspora/acquire/`, `/fr/diaspora/manage/`, `/fr/commercial/showrooms/`, `/fr/commercial/warehouses/`,
   `/commercial/warehouses/`, `/corporate/expat-housing/`, `/fr/corporate/market-entry/`.
5. **Monitor:** after 1–2 weeks *Indexing → Pages* (why any page is not indexed) and *Performance* (queries, pages, countries).
   Look for queries with impressions but few clicks: those page titles are the first to improve.

## Step 7 — Google Analytics 4 (about 15 minutes)

1. https://analytics.google.com → Admin → **Create property** "DnA Properties" → **Web** data stream →
   `https://dnadiaspora.com` → copy the **Measurement ID** `G-XXXXXXXXXX`.
2. GitHub → repository → Settings → Variables → New variable `GA4_MEASUREMENT_ID` = that ID → Actions → **Run workflow**.
   (Nothing else to edit. The ID is used only by the production build, and only after a visitor accepts statistics.)
3. **Verify consent:** open https://dnadiaspora.com/ in a private window: the cookie banner appears; GA4 → Reports → **Realtime**
   shows nothing until you click *Accept statistics*, then shows your visit.
4. **Key event:** GA4 → Admin → Events → mark **generate_lead** as key event. Do *not* mark `whatsapp_click`, `email_click`
   or `phone_click` (contact clicks are not leads).
5. **Verify conversions:** GA4 → Reports → **Realtime** (event count by event name; DebugView also works if you use the
   Google Analytics Debugger browser extension), then in a new private window send one enquiry on the live site *without* `?test=1` (it becomes a real lead row you can delete afterwards) → exactly one `generate_lead`.
   Refresh the success page: no second one.
6. **Test traffic:** any visit opened once with `?test=1` (e.g. `https://dnadiaspora.com/?test=1`) is excluded from GA4 and
   Supabase statistics for that browser session, and its enquiries are stored as tests. Optional: GA4 → Data streams →
   Configure tag settings → **Define internal traffic** with your office IP.
7. Link GA4 and Search Console: GA4 → Admin → **Product links → Search Console links**.

## Step 8 — Final commercial launch tests (about 45 minutes)

| Test | How | Pass when |
|---|---|---|
| Website reachable | https://dnadiaspora.com/, /nl/, /fr/ on phone and computer | padlock, page loads, no errors |
| Navigation | menu, division cards, service rows, footer links, language switcher on 3 pages | every click opens the right page in the same language |
| All languages | open each division page in EN, NL, FR | texts in the right language, same layout |
| Enquiry: Diaspora | `/diaspora/manage/?test=1` → form → send | reference `DNA-DIA-…`, success message |
| Enquiry: Commercial | `/fr/commercial/warehouses/?test=1` | `DNA-COM-…`, French success message |
| Enquiry: Corporate | `/nl/corporate/expat-housing/?test=1` | `DNA-CRP-…`, Dutch success message |
| Supabase storage | SQL: `select reference, division, service, lang, is_test from dna.enquiries order by created_at desc limit 5;` | 3 rows, correct division/service/language, `is_test = true` |
| Duplicate prevention | double-click Send; then refresh the success page | one row per enquiry |
| Real customer emails | in a **new private window** (so no earlier `?test=1` applies), one enquiry per language with your own email | Info@ gets `[DnA …] New … Enquiry — DNA-…`; you get the confirmation in EN / NL / FR; *Reply* goes to Info@dnadiaspora.com; not in spam |
| Official email | footer and contact page email links | open Info@dnadiaspora.com |
| WhatsApp | WhatsApp buttons on home, a service page, the contact page | opens +212 660 112 915 with a pre-filled message |
| SEO indexability | Search Console URL inspection on 3 service pages | "URL is available to Google"; canonical = the same URL |
| Structured data | https://search.google.com/test/rich-results on `/diaspora/manage/` | Breadcrumbs, FAQ and Organization detected, no errors |
| Conversion tracking | GA4 Realtime during a real (non-test) enquiry after accepting statistics | one `generate_lead`, no name/email/phone in parameters |
| Clean-up | delete the real-type test rows (`delete from dna.enquiries where reference in (…)`) or set `is_test = true` | reports show only real customers |

When all pass: give your launch approval, keep the old Netlify site for two more weeks, then close it (ROLLBACK.md).
If anything fails: ROLLBACK.md has the fix or the way back for each part.
