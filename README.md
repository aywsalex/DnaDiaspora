# dnadiaspora

Website of **DnA Properties** (Property & Business Solutions, Tangier): https://dnadiaspora.com/ · Info@dnadiaspora.com
Three divisions (DnA Diaspora, DnA Commercial, DnA Corporate), 12 services, English / Dutch / French, guides,
enquiry form stored in Supabase, consent-based statistics.

| Folder | Contents | Published? |
|---|---|---|
| `source/` | Site generator (`build.mjs`), all texts (`content*.mjs`), CSS/JS, fonts, logo, original photos + licence notes, image pipeline (`images.py`) | Built into `dist/` |
| `dist/` | Generated website (not committed; built by GitHub Actions) | **Yes**: the only public folder |
| `scripts/` | `validate.mjs` (pre-deployment checks), `secret-scan.mjs` | No |
| `.github/workflows/deploy-pages.yml` | Build → validate → deploy to GitHub Pages | No |
| `supabase/functions/notify-enquiry/` | Email notification Edge Function (Resend) + `.env.example` | No (deployed to Supabase separately) |
| `supabase/migrations/` | Database changes prepared for approval (not applied) | No |
| `tests/` | Playwright/Node test scripts used for the evidence | No |
| `tests-evidence/` | Test results (v10 and GitHub Pages round) | No |
| `config/` | `site.config.json` (all public settings), `secrets.template.env` (server-side secret names), `CONFIGURATION.md` | Public settings are built into the site; secrets never |
| `docs/legacy-server/` | Tested Apache/nginx rules, for reference if the host ever changes | No |

## Commands (Node 20+, Python 3 with Pillow)
```
npm run build            # production build into dist/ (absolute links for dnadiaspora.com)
npm run build:staging    # staging build (relative links, noindex) for <account>.github.io/<repo>/
npm run validate         # checks dist/: pages, links, canonicals, hreflang, sitemap, JSON-LD, emails, secrets
npm run check            # secret scan + production build + validation (same as CI)
```
Configuration: `config/site.config.json` and the GitHub variable `GA4_MEASUREMENT_ID` (the staging/production build is chosen automatically from the Pages address) (see `config/CONFIGURATION.md`).

Public values in the site: Supabase URL and the **publishable** key only. Service-role keys, Resend keys, webhook
secrets and database passwords are never stored here; CI fails if one appears.

Supabase project: `ziczsslkzkudxaueqizn` (internal name "Contessa's Project"; DnA data is in schema `dna`).

Start with **CONNECT-AND-LAUNCH.md** (owner steps). Also: OWNER-CHECKLIST.md, DEPLOYMENT.md (technical reference), DNS-CONFIGURATION.md, ROLLBACK.md, TEST-REPORT.md, STATUS.md.
