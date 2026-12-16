// Author: Alamdar Hussain
import { NextResponse } from "next/server";
import { pool, ensureDb } from "../../../lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    await ensureDb();
    const byStatus = await pool.query("SELECT status, COUNT(*)::int AS count FROM applications GROUP BY status");
    const bySource = await pool.query("SELECT source, COUNT(*)::int AS count FROM applications GROUP BY source ORDER BY count DESC");
    const byDay = await pool.query("SELECT applied_date::text AS day, COUNT(*)::int AS count FROM applications WHERE applied_date IS NOT NULL GROUP BY applied_date ORDER BY applied_date");
    const total = await pool.query("SELECT COUNT(*)::int AS count FROM applications");
    const stages = Object.fromEntries(byStatus.rows.map((r) => [r.status, r.count]));
    const appliedBase = (stages.applied || 0) + (stages.interview || 0) + (stages.offer || 0) + (stages.rejected || 0);
    const responses = (stages.interview || 0) + (stages.offer || 0);
    return NextResponse.json({
      total: total.rows[0].count, byStatus: stages,
      bySource: bySource.rows, appliedPerDay: byDay.rows,
      responseRate: appliedBase ? Math.round((responses / appliedBase) * 100) : 0,
    });
  } catch (error) {
    return NextResponse.json({ error: String(error.message || error) }, { status: 500 });
  }
}
