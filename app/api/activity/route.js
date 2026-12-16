// Author: Alamdar Hussain
import { NextResponse } from "next/server";
import { pool, ensureDb } from "../../../lib/db";
export const dynamic = "force-dynamic";
export async function GET(request) {
  try {
    await ensureDb();
    const id = new URL(request.url).searchParams.get("applicationId");
    const { rows } = id
      ? await pool.query("SELECT * FROM activity_log WHERE application_id = $1 ORDER BY created_at DESC LIMIT 100", [id])
      : await pool.query("SELECT * FROM activity_log ORDER BY created_at DESC LIMIT 100");
    return NextResponse.json({ activity: rows.map((r) => ({ id: r.id, applicationId: r.application_id, action: r.action, detail: r.detail, createdAt: new Date(r.created_at).toISOString() })) });
  } catch (error) {
    return NextResponse.json({ error: String(error.message || error) }, { status: 500 });
  }
}
