// Author: Alamdar Hussain
import { Pool } from "pg";
import { SEED } from "./seed";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) console.warn("DATABASE_URL is not set.");

export const pool = new Pool({
  connectionString,
  ssl: connectionString && !connectionString.includes("localhost") ? { rejectUnauthorized: false } : false,
});

let ready;
export async function ensureDb() {
  if (!ready) {
    ready = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS applications (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL, company TEXT NOT NULL,
          source TEXT NOT NULL DEFAULT 'Other',
          status TEXT NOT NULL DEFAULT 'shortlisted',
          location TEXT NOT NULL DEFAULT '', salary TEXT NOT NULL DEFAULT '',
          stack TEXT NOT NULL DEFAULT '', url TEXT NOT NULL DEFAULT '',
          applied_date DATE, next_step TEXT NOT NULL DEFAULT '',
          notes TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`);
      // Additive migrations only — safe for existing records
      for (const col of [
        "priority TEXT NOT NULL DEFAULT 'medium'",
        "tags TEXT NOT NULL DEFAULT ''",
        "work_type TEXT NOT NULL DEFAULT ''",
        "deadline DATE",
        "contact_name TEXT NOT NULL DEFAULT ''",
        "contact_email TEXT NOT NULL DEFAULT ''",
      ]) {
        await pool.query(`ALTER TABLE applications ADD COLUMN IF NOT EXISTS ${col}`);
      }
      await pool.query(`
        CREATE TABLE IF NOT EXISTS activity_log (
          id SERIAL PRIMARY KEY,
          application_id INTEGER,
          action TEXT NOT NULL,
          detail TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`);

      // --- Modules (additive) ---
      await pool.query(`CREATE TABLE IF NOT EXISTS interviews (
        id SERIAL PRIMARY KEY, application_id INTEGER REFERENCES applications(id) ON DELETE CASCADE,
        round TEXT NOT NULL DEFAULT '', scheduled_at TIMESTAMPTZ, interviewer TEXT NOT NULL DEFAULT '',
        mode TEXT NOT NULL DEFAULT '', location TEXT NOT NULL DEFAULT '', feedback TEXT NOT NULL DEFAULT '',
        outcome TEXT NOT NULL DEFAULT '', prep_notes TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      await pool.query(`CREATE TABLE IF NOT EXISTS contacts (
        id SERIAL PRIMARY KEY, name TEXT NOT NULL, company TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '', linkedin TEXT NOT NULL DEFAULT '', role TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '', last_contacted DATE, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      await pool.query(`CREATE TABLE IF NOT EXISTS documents (
        id SERIAL PRIMARY KEY, name TEXT NOT NULL, type TEXT NOT NULL DEFAULT 'Other', url TEXT NOT NULL DEFAULT '',
        application_id INTEGER REFERENCES applications(id) ON DELETE SET NULL, notes TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      await pool.query(`CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY, title TEXT NOT NULL, due_date DATE, priority TEXT NOT NULL DEFAULT 'medium',
        done BOOLEAN NOT NULL DEFAULT false, application_id INTEGER REFERENCES applications(id) ON DELETE SET NULL,
        notes TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      await pool.query(`CREATE TABLE IF NOT EXISTS companies (
        id SERIAL PRIMARY KEY, name TEXT NOT NULL UNIQUE, website TEXT NOT NULL DEFAULT '', industry TEXT NOT NULL DEFAULT '',
        location TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      await pool.query(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '')`);
      // --- Advanced modules (additive) ---
      for (const col of ["self_score INTEGER","confidence INTEGER","questions_asked TEXT NOT NULL DEFAULT ''"]) {
        await pool.query(`ALTER TABLE interviews ADD COLUMN IF NOT EXISTS ${col}`);
      }
      await pool.query(`CREATE TABLE IF NOT EXISTS offers (
        id SERIAL PRIMARY KEY, application_id INTEGER REFERENCES applications(id) ON DELETE SET NULL,
        company TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', base_salary NUMERIC, currency TEXT NOT NULL DEFAULT 'AED',
        bonus NUMERIC, benefits TEXT NOT NULL DEFAULT '', work_type TEXT NOT NULL DEFAULT '', location TEXT NOT NULL DEFAULT '',
        visa TEXT NOT NULL DEFAULT '', deadline DATE, notes TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'considering',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      await pool.query(`CREATE TABLE IF NOT EXISTS alerts (
        id SERIAL PRIMARY KEY, title TEXT NOT NULL, company TEXT NOT NULL DEFAULT '', source TEXT NOT NULL DEFAULT 'Other',
        url TEXT NOT NULL DEFAULT '', stack TEXT NOT NULL DEFAULT '', match_score INTEGER, status TEXT NOT NULL DEFAULT 'pending',
        notes TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      await pool.query(`CREATE TABLE IF NOT EXISTS referrals (
        id SERIAL PRIMARY KEY, name TEXT NOT NULL, company TEXT NOT NULL DEFAULT '',
        application_id INTEGER REFERENCES applications(id) ON DELETE SET NULL, status TEXT NOT NULL DEFAULT 'asked',
        thanked BOOLEAN NOT NULL DEFAULT false, notes TEXT NOT NULL DEFAULT '', last_contacted DATE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      await pool.query(`CREATE TABLE IF NOT EXISTS learning_items (
        id SERIAL PRIMARY KEY, skill TEXT NOT NULL, resource TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'todo',
        notes TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      const docCount = await pool.query("SELECT COUNT(*)::int AS count FROM documents");
      if (docCount.rows[0].count === 0) {
        await pool.query("INSERT INTO documents (name,type,url,notes) VALUES ($1,'CV','','Primary CV used for applications'),($2,'Cover Letter','','Base cover letter, tailored per role')",
          ["Alamdar Hussain — CV", "Alamdar Hussain — Cover Letter"]);
      }
      for (const [k,v] of Object.entries({weeklyGoal:"10",skills:"React, Next.js, Node.js, TypeScript, Angular, Vue, Laravel, PHP, WordPress, Shopify, PostgreSQL, MongoDB, AWS, SEO",salaryExpectation:"can discuss",notice:"available immediately",location:"Dubai, UAE"})) {
        await pool.query("INSERT INTO settings (key,value) VALUES ($1,$2) ON CONFLICT (key) DO NOTHING",[k,v]);
      }
      const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM applications");
      if (rows[0].count === 0) {
        for (const a of SEED) {
          await pool.query(
            `INSERT INTO applications (title, company, source, status, location, salary, stack, url, applied_date, next_step, notes)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
            [a.title, a.company, a.source, a.status, a.location || "", a.salary || "", a.stack || "", a.url || "", a.appliedDate || null, a.nextStep || "", a.notes || ""]
          );
        }
      }
    })().catch((e) => { ready = null; throw e; });
  }
  return ready;
}

export async function logActivity(applicationId, action, detail = "") {
  try {
    await pool.query("INSERT INTO activity_log (application_id, action, detail) VALUES ($1,$2,$3)", [applicationId || null, action, String(detail).slice(0, 500)]);
  } catch { /* activity logging must never break main flow */ }
}

const d = (v) => (v ? new Date(v).toISOString().slice(0, 10) : "");
export function toClient(row) {
  return {
    id: row.id, title: row.title, company: row.company, source: row.source,
    status: row.status, location: row.location, salary: row.salary,
    stack: row.stack, url: row.url, appliedDate: d(row.applied_date),
    nextStep: row.next_step, notes: row.notes,
    priority: row.priority || "medium", tags: row.tags || "",
    workType: row.work_type || "", deadline: d(row.deadline),
    contactName: row.contact_name || "", contactEmail: row.contact_email || "",
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : "",
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : "",
  };
}
