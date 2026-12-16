// Author: Alamdar Hussain
import { NextResponse } from "next/server";
import { pool, ensureDb } from "../../../../lib/db";
import { isAuthorized } from "../../../../lib/auth";
export const dynamic = "force-dynamic";
export async function GET(request) {
  try {
    if (!isAuthorized(request)) return NextResponse.json({error:"Unauthorized"},{status:401});
    await ensureDb();
    const tables = ["applications","interviews","contacts","documents","tasks","companies","offers","alerts","referrals","learning_items","activity_log"];
    const counts = {};
    for (const t of tables) counts[t] = (await pool.query(`SELECT COUNT(*)::int count FROM ${t}`)).rows[0].count;
    return NextResponse.json({ author:"Alamdar Hussain", counts, totalRecords:Object.values(counts).reduce((a,b)=>a+b,0),
      features:{ multiUser:false, teams:false, billing: Boolean(process.env.STRIPE_SECRET_KEY) },
      note:"Single-user admin usage. Multi-user/teams/billing architecture: docs/saas-roadmap.md" });
  } catch(e){ return NextResponse.json({error:String(e.message||e)},{status:500}); }
}
