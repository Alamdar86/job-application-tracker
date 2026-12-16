// Author: Alamdar Hussain
// Reports presence booleans only — never secret values.
import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function GET() {
  const has = (k) => Boolean(process.env[k]);
  return NextResponse.json({
    gmail: "managed-by-muse",
    calendar: "ics-export",
    note: "Gmail reply detection runs in Muse automation outside this app; log replies manually. Calendar exports via /api/calendar.ics",
    integrations: {
      gmail: { status: "managed-by-muse", configured: true, setup: "Handled by Muse automation; log replies in AI tab." },
      googleCalendar: { status: has("GOOGLE_CLIENT_ID") ? "configured" : "ics-export-only", configured: has("GOOGLE_CLIENT_ID"), setup: "Two-way sync needs Google OAuth: set GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET in Vercel. ICS export works now." },
      linkedin: { status: "import-by-url", configured: false, setup: "No public LinkedIn jobs API for personal use; use URL import / bookmarklet / Alerts inbox. Daily applying runs via Muse." },
      indeed: { status: "import-by-url", configured: false, setup: "Use URL import / bookmarklet / Alerts inbox. Daily applying runs via Muse." },
      whatsapp: { status: has("WHATSAPP_TOKEN") ? "configured" : "not-configured", configured: has("WHATSAPP_TOKEN"), setup: "Needs WhatsApp Business API: set WHATSAPP_TOKEN + WHATSAPP_PHONE_ID in Vercel." },
      emailNotifications: { status: has("RESEND_API_KEY") || has("SMTP_HOST") ? "configured" : "not-configured", configured: has("RESEND_API_KEY") || has("SMTP_HOST"), setup: "Set RESEND_API_KEY (or SMTP_HOST/USER/PASS) in Vercel." },
      push: { status: "client-side", configured: true, setup: "Browser Notification API works from Integrations tab (local). Web Push needs VAPID keys for server push." },
      ai: { status: has("OPENAI_API_KEY") ? "configured" : "template-fallback", configured: has("OPENAI_API_KEY"), setup: "Set OPENAI_API_KEY in Vercel (optional OPENAI_MODEL). Until then templates are used." },
      blobUpload: { status: has("BLOB_READ_WRITE_TOKEN") ? "configured" : "not-configured", configured: has("BLOB_READ_WRITE_TOKEN"), setup: "Vercel Storage: create Blob store, connect project, redeploy." },
      customDomain: { status: has("CUSTOM_DOMAIN") ? "configured" : "vercel-subdomain", configured: has("CUSTOM_DOMAIN"), setup: "Attach a domain in Vercel Settings > Domains." },
      stripe: { status: has("STRIPE_SECRET_KEY") ? "configured" : "not-configured", configured: has("STRIPE_SECRET_KEY"), setup: "SaaS billing scaffold only — docs/saas-roadmap.md. No checkout active." },
      auth: { status: has("ADMIN_PASSWORD") ? "password-enabled" : "open-opt-in", configured: has("ADMIN_PASSWORD"), setup: "Set ADMIN_PASSWORD + CRON_API_KEY in Vercel to enable login." },
    },
  });
}
