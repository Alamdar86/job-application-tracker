// Author: Alamdar Hussain
import { NextResponse } from "next/server";
import { pool, ensureDb } from "../../../lib/db";
import { isAuthorized } from "../../../lib/auth";
export const dynamic = "force-dynamic";
const TABLES = ["applications","interviews","contacts","documents","tasks","companies","offers","alerts","referrals","learning_items","activity_log"];
export async function GET() {
  try {
    await ensureDb();
    const data = {};
    for (const t of TABLES) data[t] = (await pool.query(`SELECT * FROM ${t} ORDER BY id`)).rows;
    data.settings = (await pool.query("SELECT * FROM settings ORDER BY key")).rows;
    return NextResponse.json({ author:"Alamdar Hussain", exportedAt:new Date().toISOString(), version:2, data });
  } catch(e){ return NextResponse.json({error:String(e.message||e)},{status:500}); }
}
// Import: default additive upsert by id (never deletes). mode=replace requires confirm="REPLACE ALL DATA".
export async function POST(request) {
  try {
    if (!isAuthorized(request)) return NextResponse.json({error:"Unauthorized"},{status:401});
    await ensureDb();
    const body = await request.json();
    const data = body.data || body;
    if (!data || typeof data !== "object") return NextResponse.json({error:"Invalid backup JSON"},{status:400});
    const replace = body.mode === "replace";
    if (replace && body.confirm !== "REPLACE ALL DATA") return NextResponse.json({error:'Replace mode requires confirm: "REPLACE ALL DATA"'},{status:400});
    const client = await pool.connect();
    const summary = {};
    try {
      await client.query("BEGIN");
      // Column whitelist per table from information_schema (prevents arbitrary columns)
      for (const t of TABLES) {
        const rows = Array.isArray(data[t]) ? data[t] : [];
        if (!rows.length && !replace) { summary[t]=0; continue; }
        const cols = (await client.query("SELECT column_name FROM information_schema.columns WHERE table_name=$1",[t])).rows.map(r=>r.column_name);
        if (replace) await client.query(`DELETE FROM ${t}`);
        let n=0;
        for (const row of rows) {
          const use = Object.keys(row).filter(c=>cols.includes(c));
          if (!use.length) continue;
          const vals = use.map(c=>row[c]);
          const placeholders = use.map((_,i)=>`$${i+1}`).join(",");
          const updates = use.filter(c=>c!=="id").map(c=>`${c}=EXCLUDED.${c}`).join(",");
          const conflict = use.includes("id") && updates ? `ON CONFLICT (id) DO UPDATE SET ${updates}` : use.includes("id") ? "ON CONFLICT (id) DO NOTHING" : "";
          await client.query(`INSERT INTO ${t} (${use.join(",")}) VALUES (${placeholders}) ${conflict}`, vals);
          n++;
        }
        summary[t]=n;
        await client.query(`SELECT setval(pg_get_serial_sequence($1,'id'), COALESCE((SELECT MAX(id) FROM ${t}),1))`,[t]).catch(()=>{});
      }
      if (Array.isArray(data.settings)) {
        for (const s of data.settings) if (s.key) await client.query("INSERT INTO settings(key,value) VALUES($1,$2) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value",[s.key,String(s.value??"")]);
        summary.settings=data.settings.length;
      }
      await client.query("COMMIT");
    } catch(e){ await client.query("ROLLBACK"); throw e; } finally { client.release(); }
    return NextResponse.json({ ok:true, mode: replace?"replace":"additive-upsert", summary });
  } catch(e){ return NextResponse.json({error:String(e.message||e)},{status:500}); }
}
