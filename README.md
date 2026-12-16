# Job Application Tracker

A full-stack job application tracker for Alamdar Hussain, Senior Full Stack Developer, covering remote, hybrid, and contract roles.

## Stack

- **Next.js** (App Router) — UI and API routes
- **PostgreSQL** — database, accessed with `pg`
- **Vercel** — hosting
- **GitHub** — source code

## Features

- Pipeline stages: Shortlisted → To apply → Applied → Interview → Offer / Rejected
- Search and filter by stage
- Add, edit, and remove jobs through `/api/applications`
- Applied dates, next steps, salary, stack, and listing links
- Database table is created automatically and seeded with 22 tracked roles, including 7 applications submitted on 16 Dec 2026, on first run

## Environment variables

Set this in Vercel (Project → Settings → Environment Variables) and locally in `.env.local`:

```bash
DATABASE_URL=postgresql://user:password@host:5432/database?sslmode=require
```

Any PostgreSQL provider works, for example Neon, Supabase, or Vercel Postgres.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Import this repository into Vercel, add `DATABASE_URL`, and deploy. Vercel detects Next.js automatically.

## Author

Alamdar Hussain
