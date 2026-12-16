// Author: Alamdar Hussain
import { NextResponse } from "next/server";
import { pool, ensureDb, logActivity } from "./db";
import { isAuthorized } from "./auth";

const camel = (s) => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
export function rowOut(row) {
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    out[camel(k)] = v instanceof Date ? v.toISOString() : v;
    if (/_date$|last_contacted|^deadline$/.test(k) && v) out[camel(k)] = new Date(v).toISOString().slice(0, 10);
  }
  return out;
}

// fields: { clientName: "db_column" } ; required: [clientName]
export function makeCrud({ table, key, fields, required = [], order = "id DESC" }) {
  const cols = Object.entries(fields);
  async function GET() {
    try {
      await ensureDb();
      const { rows } = await pool.query(`SELECT * FROM ${table} ORDER BY ${order}`);
      return NextResponse.json({ [key]: rows.map(rowOut) });
    } catch (e) { return NextResponse.json({ error: String(e.message || e) }, { status: 500 }); }
  }
  async function POST(request) {
    try {
      if (!isAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      await ensureDb();
      const body = await request.json();
      for (const r of required) if (!String(body[r] ?? "").trim()) return NextResponse.json({ error: `${r} is required` }, { status: 400 });
      const use = cols.filter(([c]) => body[c] !== undefined && body[c] !== "");
      if (!use.length) return NextResponse.json({ error: "Nothing to create" }, { status: 400 });
      const { rows } = await pool.query(
        `INSERT INTO ${table} (${use.map(([, d]) => d).join(",")}) VALUES (${use.map((_, i) => `$${i + 1}`).join(",")}) RETURNING *`,
        use.map(([c]) => body[c]));
      await logActivity(body.applicationId || null, `${table}_created`, body.title || body.name || body.round || "");
      return NextResponse.json({ item: rowOut(rows[0]) }, { status: 201 });
    } catch (e) { return NextResponse.json({ error: String(e.message || e) }, { status: 500 }); }
  }
  async function PATCH(request) {
    try {
      if (!isAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      await ensureDb();
      const body = await request.json();
      if (!body.id) return NextResponse.json({ error: "id is required" }, { status: 400 });
      const use = cols.filter(([c]) => body[c] !== undefined);
      if (!use.length) return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
      const sets = use.map(([, d], i) => `${d} = $${i + 1}`);
      const { rows } = await pool.query(
        `UPDATE ${table} SET ${sets.join(",")} WHERE id = $${use.length + 1} RETURNING *`,
        [...use.map(([c, d]) => (body[c] === "" && /date|_at$|application_id|salary|bonus|score|confidence/.test(d) ? null : body[c])), body.id]);
      if (!rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
      return NextResponse.json({ item: rowOut(rows[0]) });
    } catch (e) { return NextResponse.json({ error: String(e.message || e) }, { status: 500 }); }
  }
  async function DELETE(request) {
    try {
      if (!isAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      await ensureDb();
      const id = new URL(request.url).searchParams.get("id");
      if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
      await pool.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
      return NextResponse.json({ ok: true });
    } catch (e) { return NextResponse.json({ error: String(e.message || e) }, { status: 500 }); }
  }
  return { GET, POST, PATCH, DELETE };
}
