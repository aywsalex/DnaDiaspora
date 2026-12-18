# Rollback guide

## 1. Bad website change (site is live on GitHub Pages)
Fastest: GitHub → Actions → open the last **green** run before the bad change → **Re-run all jobs**. It redeploys that version.
Clean: revert the commit and push.
```
git revert <bad-commit>        # or: git revert HEAD
git push
```
To a tagged release: `git checkout v10 -- source scripts && git commit -m "Restore v10 site" && git push`.
Every stable version is a Git tag (`v10`, later `v11`, `v12`).

## 2. Deployment fails
Nothing is published when any step fails; the previous version stays online. Open Actions → failed run → red step:
- *Secret scan* → a key or password was committed. Remove it, **rotate it** at its provider (it is in Git history), push again.
- *Validate website* → the log lists each broken link, missing page, canonical or sitemap problem.
- *Deploy* → usually Pages not set to "GitHub Actions" (CONNECT-AND-LAUNCH step 1.4) or the environment branch rule.

## 3. Domain problems after the cutover → return to the previous website
In Squarespace DNS (DNS-CONFIGURATION.md section 6):
1. Delete the four GitHub A records, the four AAAA records and the `www` CNAME to `aywsalex.github.io`.
2. Add back A `@` → `75.2.60.5` and CNAME `www` → `dnadiaspora.netlify.app`.
3. Leave MX, SPF, DKIM and all verification TXT records unchanged.
Visitors return to the old site as DNS caches expire (old TTL 4 hours). This works only while the current hosting
account for dnadiaspora.netlify.app is kept: do not close it until phase E is complete and the new site has run for
at least two weeks. Keep the Squarespace domain registration and the Google Workspace subscription in all cases.

## 4. GitHub Pages no longer usable (e.g. GitHub objects to commercial use)
The `dist/` folder from any build is a complete static website. It can be uploaded unchanged to any static host or to
Apache/nginx (`docs/legacy-server/` holds the tested redirect and header rules). Then point the DNS records at that host.
Choosing another host needs your approval.

## 5. Disable Google Analytics quickly
GitHub → Settings → Variables → delete `GA4_MEASUREMENT_ID` (and keep `production.ga4MeasurementId` empty in
`config/site.config.json`) → Actions → Run workflow. The site then loads no Google script and shows the "anonymous
statistics" banner text. The site's own consent-based statistics and the enquiry form keep working.

## 6. Disable automatic notification emails
- Pause everything: Supabase → Edge Functions → Secrets → delete `RESEND_API_KEY`. Enquiries keep being stored, but
  no email is sent or retried for enquiries that arrive during the pause. Afterwards list them with
  `select reference, name, email, phone, created_at from dna.enquiries where created_at > '<pause start>' order by created_at;`
  and contact those customers directly.
- Stop the database from calling the function: `drop trigger if exists enquiries_notify on dna.enquiries;`
  and `select cron.unschedule('dna-notify-retry'); select cron.unschedule('dna-followup-digest');`
- Re-enable: re-apply `20261217_03_webhook_and_digest.sql`.

## 7. Database migrations
Each migration adds columns/tables/functions; none deletes data. Take a backup first (Supabase → Database → Backups).
- 03 (webhook and schedules): `drop trigger if exists enquiries_notify on dna.enquiries; select cron.unschedule('dna-notify-retry'); select cron.unschedule('dna-followup-digest');`
- 02 (notifications): `drop view if exists dna.notification_failures; drop function if exists public.dna_notification_claim(text,text,text); drop function if exists public.dna_notification_result(text,text,text,text,text,int); drop table if exists dna.notifications;`
- 01 (follow-up): `drop trigger if exists enquiries_lead_rules on dna.enquiries;` (the added columns can stay; they are optional).
Object names checked against the migration files; dna_track keeps working either way (01 only adds the booking_click event). Run rollback SQL only with approval.

## 8. Email delivery problems
1. `select * from dna.notification_failures;` shows the failed message and the provider's error.
2. Resend → Domains: still **Verified**? Resend → Logs: bounced / blocked?
3. Enquiries are always stored first; a failed email never loses an enquiry. Failed sends retry every 15 minutes (migration 03).
5. Google Workspace mail (Info@ inbox) is independent of the website and of Resend; if it stops, check that MX/SPF/DKIM were not changed.
