// Author: Alamdar Hussain
import { NextResponse } from "next/server";
import { pool, ensureDb, toClient, logActivity } from "../../../lib/db";
import { isAuthorized } from "../../../lib/auth";

export const dynamic = "force-dynamic";

const STATUSES = ["shortlisted", "to_apply", "applied", "interview", "offer", "rejected"];
const PRIORITIES = ["high", "medium", "low"];
const COLUMN = {
  title: "title", company: "company", source: "source", status: "status",
  location: "location", salary: "salary", stack: "stack", url: "url",
  nextStep: "next_step", notes: "notes", priority: "priority", tags: "tags",
  workType: "work_type", contactName: "contact_name", contactEmail: "contact_email",
};
const unauthorized = () => NextResponse.json({ error: "Login required" }, { status: 401 });

export async function GET(request) {
  try {
    await ensureDb();
    const { searchParams } = new URL(request.url);
    const where = [], values = [];
    const add = (clause, value) => { values.push(value); where.push(clause.replace("?", `$${values.length}`)); };
    if (searchParams.get("status")) add("status = ?", searchParams.get("status"));
    if (searchParams.get("source")) add("source = ?", searchParams.get("source"));
    if (searchParams.get("priority")) add("priority = ?", searchParams.get("priority"));
    if (searchParams.get("workType")) add("work_type = ?", searchParams.get("workType"));
    if (searchParams.get("search")) {
      const q = `%${searchParams.get("search")}%`;
      values.push(q);
      where.push(`(title ILIKE $${values.length} OR company ILIKE $${values.length} OR stack ILIKE $${values.length} OR tags ILIKE $${values.length} OR notes ILIKE $${values.length})`);
    }
    const sql = `SELECT * FROM applications ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY id ASC`;
    const { rows } = await pool.query(sql, values);
    return NextResponse.json({ applications: rows.map(toClient) });
  } catch (error) {
    return NextResponse.json({ error: "Database unavailable. Set DATABASE_URL to a PostgreSQL connection string.", detail: String(error.message || error) }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    if (!isAuthorized(request)) return unauthorized();
    await ensureDb();
    const body = await request.json();
    if (!body.title?.trim() || !body.company?.trim()) return NextResponse.json({ error: "Title and company are required" }, { status: 400 });
    const status = body.status || "shortlisted";
    if (!STATUSES.includes(status)) return NextResponse.json({ error: `Invalid status. Use one of: ${STATUSES.join(", ")}` }, { status: 400 });
    const priority = PRIORITIES.includes(body.priority) ? body.priority : "medium";
    // Duplicate detection by URL or company+title
    let dup;
    if (body.url?.trim()) {
      dup = await pool.query("SELECT id FROM applications WHERE url = $1 AND url <> '' LIMIT 1", [body.url.trim()]);
    }
    if (!dup?.rows.length) {
      dup = await pool.query("SELECT id FROM applications WHERE lower(company) = lower($1) AND lower(title) = lower($2) LIMIT 1", [body.company.trim(), body.title.trim()]);
    }
    if (dup.rows.length) {
      return NextResponse.json({ error: "Duplicate: this job is already tracked. PATCH the existing record instead.", existingId: dup.rows[0].id }, { status: 409 });
    }
    const { rows } = await pool.query(
      `INSERT INTO applications (title, company, source, status, location, salary, stack, url, applied_date, next_step, notes, priority, tags, work_type, deadline, contact_name, contact_email)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) RETURNING *`,
      [body.title.trim(), body.company.trim(), body.source || "Other", status, body.location || "", body.salary || "", body.stack || "", body.url || "", body.appliedDate || null, body.nextStep || "", body.notes || "", priority, body.tags || "", body.workType || "", body.deadline || null, body.contactName || "", body.contactEmail || ""]
    );
    await logActivity(rows[0].id, "created", `${rows[0].title} at ${rows[0].company} (${status})`);
    return NextResponse.json({ application: toClient(rows[0]) }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: String(error.message || error) }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    if (!isAuthorized(request)) return unauthorized();
    await ensureDb();
    const body = await request.json();
    if (!body.id) return NextResponse.json({ error: "id is required" }, { status: 400 });
    if (body.status !== undefined && !STATUSES.includes(body.status)) return NextResponse.json({ error: `Invalid status. Use one of: ${STATUSES.join(", ")}` }, { status: 400 });
    if (body.priority !== undefined && !PRIORITIES.includes(body.priority)) return NextResponse.json({ error: "Invalid priority" }, { status: 400 });
    const before = await pool.query("SELECT * FROM applications WHERE id = $1", [body.id]);
    if (!before.rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const sets = [], values = [];
    for (const [field, col] of Object.entries(COLUMN)) {
      if (body[field] !== undefined) { values.push(body[field]); sets.push(`${col} = $${values.length}`); }
    }
    if (body.appliedDate !== undefined) { values.push(body.appliedDate || null); sets.push(`applied_date = $${values.length}`); }
    if (body.deadline !== undefined) { values.push(body.deadline || null); sets.push(`deadline = $${values.length}`); }
    if (!sets.length) return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    values.push(body.id);
    const { rows } = await pool.query(
      `UPDATE applications SET ${sets.join(", ")}, updated_at = now() WHERE id = $${values.length} RETURNING *`, values
    );
    const stageChanged = body.status && body.status !== before.rows[0].status;
    await logActivity(body.id, stageChanged ? "stage" : "updated",
      stageChanged ? `${before.rows[0].status} → ${body.status}` : `Updated ${rows[0].title} at ${rows[0].company}`);
    return NextResponse.json({ application: toClient(rows[0]) });
  } catch (error) {
    return NextResponse.json({ error: String(error.message || error) }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    if (!isAuthorized(request)) return unauthorized();
    await ensureDb();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
    const { rows } = await pool.query("DELETE FROM applications WHERE id = $1 RETURNING title, company", [id]);
    if (rows.length) await logActivity(id, "deleted", `${rows[0].title} at ${rows[0].company}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: String(error.message || error) }, { status: 500 });
  }
}
