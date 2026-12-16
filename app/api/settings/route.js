// Author: Alamdar Hussain
import { NextResponse } from "next/server";
import { pool, ensureDb } from "../../../lib/db";
import { isAuthorized } from "../../../lib/auth";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    await ensureDb();
    const { rows } = await pool.query("SELECT key, value FROM settings");
    return NextResponse.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
  } catch (e) { return NextResponse.json({ error: String(e.message || e) }, { status: 500 }); }
}
export async function PUT(request) {
  try {
    if (!isAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    await ensureDb();
    const body = await request.json();
    const entries = Object.entries(body.settings || body).filter(([k]) => /^[a-zA-Z]+$/.test(k));
    for (const [k, v] of entries) {
      await pool.query("INSERT INTO settings (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [k, String(v)]);
    }
    const { rows } = await pool.query("SELECT key, value FROM settings");
    return NextResponse.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
  } catch (e) { return NextResponse.json({ error: String(e.message || e) }, { status: 500 }); }
}
