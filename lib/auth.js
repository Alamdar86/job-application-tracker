// Author: Alamdar Hussain
// Opt-in auth: if ADMIN_PASSWORD is not set, the app is open (as before,
// so the automated applying cron keeps working unauthenticated).
// If set, mutations require a login cookie OR x-api-key = CRON_API_KEY.
import crypto from "crypto";

export const authRequired = () => Boolean(process.env.ADMIN_PASSWORD);

export function sessionToken() {
  return crypto.createHmac("sha256", process.env.ADMIN_PASSWORD || "").update("job-tracker-session").digest("hex");
}

export function isAuthorized(request) {
  if (!authRequired()) return true;
  const apiKey = request.headers.get("x-api-key");
  if (process.env.CRON_API_KEY && apiKey && apiKey === process.env.CRON_API_KEY) return true;
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/(?:^|;\s*)tracker_session=([^;]+)/);
  return Boolean(match && match[1] === sessionToken());
}
