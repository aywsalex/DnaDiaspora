# OWNER CHECKLIST

Everything here is account access, approval or a live check. No website development is left.
Step numbers refer to CONNECT-AND-LAUNCH.md.

| # | Action | Step | Done |
|---|---|---|---|
| 1 | GitHub account + paid plan that allows Pages on a private repository (Pro or Team) | 1.1 | ☐ |
| 2 | Upload `repository/` into the existing private repository `aywsalex/dnadiaspora` | 1.2–1.3 | ☐ |
| 3 | Settings → Pages → Source: GitHub Actions; run workflow | 1.4–1.6 | ☐ |
| 4 | Protect `main` and the `github-pages` environment | 1.7 | ☐ |
| 5 | Review the staging site on phone and computer | 1.8–1.9 | ☐ |
| 6 | Supabase: staging test enquiry, backup, approve + apply migrations 01 and 02 | 2.1–2.4 | ☐ |
| 7 | Deploy notification function, set secrets, Vault secret | 2.5–2.7 | ☐ |
| 8 | Confirm Info@dnadiaspora.com sends and receives | 3.1 | ☐ |
| 9 | Resend: add domain, DNS records in Squarespace, Verified, API key into Supabase | 3.2–3.4 | ☐ |
| 10 | Apply migration 03; test notifications | 3.5–3.6 | ☐ |
| 11 | DMARC monitoring record (`p=none`) | 3.7 | ☐ |
| 12 | GitHub domain verification TXT + custom domain | 4 | ☐ |
| 13 | **Approve and do the DNS cutover** (Netlify records → GitHub records; mail untouched); then run the workflow (production build is chosen automatically) | 5.1–5.5 | ☐ |
| 14 | Propagation, Enforce HTTPS, root + www, email still works | 5.6–5.9 | ☐ |
| 15 | Search Console: verify, sitemap, request indexing | 6 | ☐ |
| 16 | GA4: measurement ID into GitHub variable, key event `generate_lead` | 7 | ☐ |
| 17 | Final launch tests, launch approval | 8 | ☐ |
| 18 | Two weeks later: close the old Netlify site (keep Squarespace domain and Google Workspace) | ROLLBACK 3 | ☐ |
| 19 | Content decisions: the three pricing/commission claims, booking link, Google Business Profile | STATUS.md | ☐ |
