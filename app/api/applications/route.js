import { NextResponse } from "next/server";
import { pool, ensureDb, toClient } from "../../../lib/db";

export const dynamic = "force-dynamic";

const FIELDS = ["title", "company", "source", "status", "location", "salary", "stack", "url", "nextStep", "notes"];

export async function GET() {
  try {
    await ensureDb();
    const { rows } = await pool.query("SELECT * FROM applications ORDER BY id ASC");
    return NextResponse.json({ applications: rows.map(toClient) });
  } catch (error) {
    return NextResponse.json({ error: "Database unavailable. Set DATABASE_URL to a PostgreSQL connection string.", detail: String(error.message || error) }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await ensureDb();
    const body = await request.json();
    if (!body.title || !body.company) return NextResponse.json({ error: "Title and company are required" }, { status: 400 });
    const { rows } = await pool.query(
      `INSERT INTO applications (title, company, source, status, location, salary, stack, url, applied_date, next_step, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [body.title, body.company, body.source || "Other", body.status || "shortlisted", body.location || "", body.salary || "", body.stack || "", body.url || "", body.appliedDate || null, body.nextStep || "", body.notes || ""]
    );
    return NextResponse.json({ application: toClient(rows[0]) }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: String(error.message || error) }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    await ensureDb();
    const body = await request.json();
    if (!body.id) return NextResponse.json({ error: "id is required" }, { status: 400 });
    const sets = [];
    const values = [];
    const column = { nextStep: "next_step" };
    for (const field of FIELDS) {
      if (body[field] !== undefined) {
        values.push(body[field]);
        sets.push(`${column[field] || field} = $${values.length}`);
      }
    }
    if (body.appliedDate !== undefined) {
      values.push(body.appliedDate || null);
      sets.push(`applied_date = $${values.length}`);
    }
    if (!sets.length) return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    values.push(body.id);
    const { rows } = await pool.query(
      `UPDATE applications SET ${sets.join(", ")}, updated_at = now() WHERE id = $${values.length} RETURNING *`,
      values
    );
    if (!rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ application: toClient(rows[0]) });
  } catch (error) {
    return NextResponse.json({ error: String(error.message || error) }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    await ensureDb();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
    await pool.query("DELETE FROM applications WHERE id = $1", [id]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: String(error.message || error) }, { status: 500 });
  }
}
