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
    const byWork = await pool.query("SELECT COALESCE(NULLIF(work_type,''),'Unspecified') AS work_type, COUNT(*)::int AS count FROM applications GROUP BY 1 ORDER BY count DESC");
    const stacks = await pool.query("SELECT stack FROM applications WHERE stack <> ''");
    const stackMap = {};
    for (const r of stacks.rows) for (const s of r.stack.split(/[·,\/]/).map(x=>x.trim()).filter(Boolean)) stackMap[s]=(stackMap[s]||0)+1;
    const byStack = Object.entries(stackMap).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([stack,count])=>({stack,count}));
    const salaries = await pool.query("SELECT salary FROM applications WHERE salary <> ''");
    const nums = salaries.rows.flatMap(r => (r.salary.match(/[\d,]+/g)||[]).map(x=>parseInt(x.replace(/,/g,''))).filter(n=>n>100));
    const weekly = await pool.query("SELECT COUNT(*)::int AS count FROM applications WHERE applied_date >= CURRENT_DATE - INTERVAL '7 days'");
    const goalRow = await pool.query("SELECT value FROM settings WHERE key='weeklyGoal'");
    const weeklyGoal = parseInt(goalRow.rows[0]?.value || '10') || 10;
    return NextResponse.json({
      byWorkType: byWork.rows, byStack,
      salary: { listed: salaries.rows.length, min: nums.length?Math.min(...nums):null, max: nums.length?Math.max(...nums):null },
      weeklyApplied: weekly.rows[0].count, weeklyGoal,
      conversion: { appliedBase, responses, offers: stages.offer||0,
        shortlistedToApplied: (stages.shortlisted||0)+appliedBase ? Math.round(appliedBase/((stages.shortlisted||0)+appliedBase)*100) : 0 },
      total: total.rows[0].count, byStatus: stages,
      bySource: bySource.rows, appliedPerDay: byDay.rows,
      responseRate: appliedBase ? Math.round((responses / appliedBase) * 100) : 0,
    });
  } catch (error) {
    const byWork = await pool.query("SELECT COALESCE(NULLIF(work_type,''),'Unspecified') AS work_type, COUNT(*)::int AS count FROM applications GROUP BY 1 ORDER BY count DESC");
    const stacks = await pool.query("SELECT stack FROM applications WHERE stack <> ''");
    const stackMap = {};
    for (const r of stacks.rows) for (const s of r.stack.split(/[·,\/]/).map(x=>x.trim()).filter(Boolean)) stackMap[s]=(stackMap[s]||0)+1;
    const byStack = Object.entries(stackMap).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([stack,count])=>({stack,count}));
    const salaries = await pool.query("SELECT salary FROM applications WHERE salary <> ''");
    const nums = salaries.rows.flatMap(r => (r.salary.match(/[\d,]+/g)||[]).map(x=>parseInt(x.replace(/,/g,''))).filter(n=>n>100));
    const weekly = await pool.query("SELECT COUNT(*)::int AS count FROM applications WHERE applied_date >= CURRENT_DATE - INTERVAL '7 days'");
    const goalRow = await pool.query("SELECT value FROM settings WHERE key='weeklyGoal'");
    const weeklyGoal = parseInt(goalRow.rows[0]?.value || '10') || 10;
    return NextResponse.json({
      byWorkType: byWork.rows, byStack,
      salary: { listed: salaries.rows.length, min: nums.length?Math.min(...nums):null, max: nums.length?Math.max(...nums):null },
      weeklyApplied: weekly.rows[0].count, weeklyGoal,
      conversion: { appliedBase, responses, offers: stages.offer||0,
        shortlistedToApplied: (stages.shortlisted||0)+appliedBase ? Math.round(appliedBase/((stages.shortlisted||0)+appliedBase)*100) : 0 }, error: String(error.message || error) }, { status: 500 });
  }
}
