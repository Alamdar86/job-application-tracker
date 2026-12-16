// Author: Alamdar Hussain
import { NextResponse } from "next/server";
import { pool, ensureDb } from "../../../lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    await ensureDb();
    const q = async (sql) => (await pool.query(sql)).rows;
    const [byStatus, weekly, interviews, tasks, offers, alerts, topCompanies] = await Promise.all([
      q("SELECT status, COUNT(*)::int count FROM applications GROUP BY status"),
      q("SELECT COUNT(*)::int count FROM applications WHERE applied_date >= CURRENT_DATE - INTERVAL '7 days'"),
      q("SELECT COUNT(*)::int count, COALESCE(AVG(self_score),0)::float avg_score, COALESCE(AVG(confidence),0)::float avg_confidence FROM interviews"),
      q("SELECT COUNT(*) FILTER (WHERE done)::int done, COUNT(*) FILTER (WHERE NOT done)::int open, COUNT(*) FILTER (WHERE NOT done AND due_date < CURRENT_DATE)::int overdue FROM tasks"),
      q("SELECT COUNT(*)::int count FROM offers"),
      q("SELECT status, COUNT(*)::int count FROM alerts GROUP BY status"),
      q("SELECT company, COUNT(*)::int count FROM applications GROUP BY company ORDER BY count DESC LIMIT 5"),
    ]);
    const stages = Object.fromEntries(byStatus.map(r=>[r.status,r.count]));
    const total = Object.values(stages).reduce((a,b)=>a+b,0);
    const appliedBase=(stages.applied||0)+(stages.interview||0)+(stages.offer||0)+(stages.rejected||0);
    return NextResponse.json({
      generatedAt:new Date().toISOString(), author:"Alamdar Hussain", total, byStatus:stages,
      weeklyApplied:weekly[0].count, responseRate:appliedBase?Math.round(((stages.interview||0)+(stages.offer||0))/appliedBase*100):0,
      interviews:interviews[0], tasks:tasks[0], offers:offers[0].count,
      alerts:Object.fromEntries(alerts.map(r=>[r.status,r.count])), topCompanies,
    });
  } catch(e){ return NextResponse.json({error:String(e.message||e)},{status:500}); }
}
