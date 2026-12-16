# SaaS roadmap — multi-user, teams, billing

Author: Alamdar Hussain

Current state: single-user premium tracker (opt-in password auth), landing page at
`/welcome`, admin/usage at `GET /api/admin/stats`, integration status booleans at
`GET /api/integrations/status`. **No fake checkout, no fake multi-user.**

## Architecture to productise

1. **Identity**: NextAuth/Auth.js with Google OAuth (`GOOGLE_CLIENT_ID/SECRET`) or
   email magic links. Replace opt-in `ADMIN_PASSWORD` for SaaS tenants; keep
   `CRON_API_KEY` service auth for automation.
2. **Tenancy**: add `users`, `workspaces`, `workspace_members` tables; add
   `workspace_id` to every domain table (additive migration, backfill Alamdar's
   workspace), row-level checks in every API route, indexes on
   `(workspace_id, status)` etc. Roles: owner / member / viewer.
3. **Billing**: Stripe Checkout + Customer Portal + webhooks
   (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, price IDs in env). Plans:
   Free (1 workspace, core pipeline), Pro (AI, integrations, uploads, custom
   domain). Gate features server-side by subscription status; never trust client.
4. **Integrations**: Gmail/Calendar OAuth per user (tokens encrypted at rest),
   Vercel Blob per-workspace prefixes, Web Push VAPID, Resend email.
5. **Ops**: rate limiting, audit log (already have `activity_log`), backups,
   error tracking, privacy policy / terms, data export & deletion (GDPR-style).
6. **Marketing**: `/welcome` landing (live), SEO content, custom domain,
   OG images, analytics.

## Env vars (presence shown in Integrations tab, values never exposed)

`OPENAI_API_KEY`, `BLOB_READ_WRITE_TOKEN`, `GOOGLE_CLIENT_ID/SECRET`,
`WHATSAPP_TOKEN`, `RESEND_API_KEY`, `STRIPE_SECRET_KEY`, `CUSTOM_DOMAIN`,
`ADMIN_PASSWORD`, `CRON_API_KEY`, `DATABASE_URL`.
