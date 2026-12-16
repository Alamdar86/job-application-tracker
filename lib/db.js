import { Pool } from "pg";
import { SEED } from "./seed";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.warn("DATABASE_URL is not set. Add a PostgreSQL connection string in Vercel Environment Variables.");
}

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
          title TEXT NOT NULL,
          company TEXT NOT NULL,
          source TEXT NOT NULL DEFAULT 'Other',
          status TEXT NOT NULL DEFAULT 'shortlisted',
          location TEXT NOT NULL DEFAULT '',
          salary TEXT NOT NULL DEFAULT '',
          stack TEXT NOT NULL DEFAULT '',
          url TEXT NOT NULL DEFAULT '',
          applied_date DATE,
          next_step TEXT NOT NULL DEFAULT '',
          notes TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`);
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
    })();
  }
  return ready;
}

export function toClient(row) {
  return {
    id: row.id,
    title: row.title,
    company: row.company,
    source: row.source,
    status: row.status,
    location: row.location,
    salary: row.salary,
    stack: row.stack,
    url: row.url,
    appliedDate: row.applied_date ? new Date(row.applied_date).toISOString().slice(0, 10) : "",
    nextStep: row.next_step,
    notes: row.notes,
  };
}
