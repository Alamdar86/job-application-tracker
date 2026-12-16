# Job Application Tracker — Premium

Author: **Alamdar Hussain**

A premium full-stack job application tracker for Alamdar Hussain, Senior Full Stack Developer, covering remote, hybrid, and contract roles. Integrated with automated daily job applying.

Live: https://job-application-tracker-umber-gamma.vercel.app/

## Stack

- **Next.js** (App Router) — UI and API routes
- **PostgreSQL** (Neon) — accessed with `pg`, additive migrations, auto-seed
- **Vercel** — hosting · **GitHub** — source

## Premium features (Tier 1 + Tier 2)

- Views: **Dashboard** (KPIs, pipeline funnel, by-source and applied-per-day charts, response rate, top matches), **List** (pagination 10/page, bulk stage change), **Kanban** (drag & drop between stages), **Calendar** (applied dates, deadlines, follow-ups)
- Premium design: gradient hero, light/dark toggle (persisted), toasts, skeleton loaders, responsive/mobile
- Advanced filters: search, stage, source, work type, priority; sort by date/company/priority/match score
- Job fields: priority, tags, work type, deadline, contact name/email, salary, stack, next step, notes
- Job detail drawer: match score vs Alamdar's skills, tailored cover-letter generator (copy), interview-prep generator, activity timeline
- Follow-up reminders: applied >7 days with no interview, upcoming deadlines
- Import by pasting a LinkedIn/Indeed job URL; export CSV
- Backend: activity log, `/api/stats`, validation, duplicate detection (409 with existing id), server-side search/filter params
- Opt-in auth (see below)


## Modules (all added 17 Dec 2026)

Tabs: Dashboard · List · Kanban · Calendar · **Interviews** · **Contacts/Recruiters** · **Documents** (URL-based, seeded CV + cover letter records) · **Tasks/Reminders** (overdue/today, one-click follow-up tasks from stale applications) · **Companies** (pipeline grouped by company + company notes) · **Analytics** (weekly goal progress, conversion, work type, top stacks, salary signals) · **AI** (resume tailoring checklist, mock interview Q&A, follow-up email, next-step/rejection analysis — template-based on Alamdar's real background; Gmail reply logging; calendar .ics export) · **Settings/Profile** (weekly goal, skills, salary "can discuss", notice "available immediately", Dubai).

APIs: CRUD `/api/interviews`, `/api/contacts`, `/api/documents`, `/api/tasks`, `/api/companies`; `GET/PUT /api/settings`; `GET /api/integrations/status` (Gmail is managed by Muse automation outside the app — no fake in-app Gmail connection); `GET /api/calendar.ics`; extended `GET /api/stats`.

PWA: `public/manifest.json`, `public/icon.svg`, `public/sw.js` (shell cache, API never cached) — installable. Public portfolio at `/portfolio` (summary + counts only, no private notes/contacts).


## Advanced modules (Pack 1 fully built)

Tabs now also include **Offers** (comparison table, annualised total-comp calculator, best-offer highlight, salary-negotiation calculator + script generator), **Alerts** (Job Alerts inbox — approve to To apply/Applied without duplicates, reject), **Referrals** (thank-you tracking + message generator), **Skills** (skill-gap analysis vs Settings skills + learning plan CRUD), **Timeline** (applied/deadlines/interviews/tasks merged), **Reports** (weekly report JSON + printable view, backup export/import with additive-upsert default and confirmed replace mode, data-quality duplicates/missing fields + merge-delete), plus **Ctrl/⌘+K command palette**, keyboard shortcuts (`?` help, `n` new job, `/` search, `g`+key tab switching), and interview **scorecard** (self-score/confidence/questions-asked + averages in Interviews & Analytics).

APIs: CRUD `/api/offers`, `/api/alerts`, `/api/referrals`, `/api/learning`; `GET /api/report`; `GET/POST /api/backup`.

## Pack 2 integrations (honest scaffolds, no fake connections)

**Integrations** tab with status cards from `GET /api/integrations/status` (env-presence booleans only, never values): Gmail (managed by Muse automation), Google Calendar (ICS export now, OAuth scaffold), LinkedIn/Indeed (URL import/bookmarklet/alerts), WhatsApp, email notifications, push (browser Notification API + service worker, working client-side), AI API (`POST /api/ai/generate` — real OpenAI call if `OPENAI_API_KEY` set, grounded template fallback otherwise), file upload (`POST /api/upload` — Vercel Blob if `BLOB_READ_WRITE_TOKEN` set, clear 501 setup message otherwise; Documents tab upload button), custom domain, Stripe, auth. Bookmarklet + `?importUrl=` prefill + `public/extension/` install page + `docs/extension.md`.

## Pack 3 SaaS scaffold

Landing page `/welcome` (SEO metadata, features, Free/Pro pricing placeholder — no checkout), admin/usage `GET /api/admin/stats` (counts across tables, auth-gated when `ADMIN_PASSWORD` set, shown in Settings), architecture in `docs/saas-roadmap.md`. Multi-user/teams/billing are documented, not faked.

## API (cron-compatible)

`GET/POST/PATCH/DELETE /api/applications` with fields `title, company, source, status, location, salary, stack, url, appliedDate, nextStep, notes` (+ optional `priority, tags, workType, deadline, contactName, contactEmail`). Statuses: `shortlisted, to_apply, applied, interview, offer, rejected`. GET returns `{ applications: [...] }`; optional query params `search, status, source, priority, workType`.
Also: `GET /api/stats`, `GET /api/activity?applicationId=`, `POST /api/auth/login`, `GET /api/auth/status`.

## Environment variables

```bash
DATABASE_URL=postgresql://user:password@host:5432/database?sslmode=require
ADMIN_PASSWORD=   # optional — set in Vercel to enable password protection
CRON_API_KEY=     # optional — required for cron mutations when ADMIN_PASSWORD is set (x-api-key header)
```

Auth is **opt-in**: with no `ADMIN_PASSWORD`, the app and API are open exactly as before, so automated applying keeps working. Once `ADMIN_PASSWORD` is set in Vercel, the UI shows a login screen and mutations require the login cookie or `x-api-key: <CRON_API_KEY>` — update the applying automation to send that header at the same time.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Import this repository into Vercel, add `DATABASE_URL` (Neon Postgres), and deploy. Vercel detects Next.js automatically; pushes to `main` auto-deploy.

## Author

Alamdar Hussain
