// Author: Alamdar Hussain
import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function GET() {
  return NextResponse.json({
    gmail: "managed-by-muse",
    calendar: "ics-export",
    note: "Gmail reply detection runs in Muse automation outside this app; log replies manually in the AI / Integrations tab. Calendar events export via /api/calendar.ics",
  });
}
