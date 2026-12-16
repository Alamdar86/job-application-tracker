// Author: Alamdar Hussain
import { pool, ensureDb } from "../../../lib/db";
export const dynamic = "force-dynamic";
const esc = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
const dt = (v) => new Date(v).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
export async function GET() {
  await ensureDb();
  const events = [];
  const iv = await pool.query(`SELECT i.*, a.title, a.company FROM interviews i LEFT JOIN applications a ON a.id = i.application_id WHERE i.scheduled_at IS NOT NULL`);
  for (const r of iv.rows) events.push({ uid: `interview-${r.id}@alamdar-tracker`, start: r.scheduled_at, summary: `Interview: ${r.title || ""} at ${r.company || ""} (${r.round})`, desc: `${r.interviewer} ${r.mode} ${r.location} ${r.prep_notes}` });
  const dl = await pool.query("SELECT * FROM applications WHERE deadline IS NOT NULL AND status <> 'rejected'");
  for (const r of dl.rows) events.push({ uid: `deadline-${r.id}@alamdar-tracker`, start: r.deadline, summary: `Deadline: ${r.title} at ${r.company}`, desc: r.next_step });
  const tk = await pool.query("SELECT * FROM tasks WHERE due_date IS NOT NULL AND done = false");
  for (const r of tk.rows) events.push({ uid: `task-${r.id}@alamdar-tracker`, start: r.due_date, summary: `Task: ${r.title}`, desc: r.notes });
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Alamdar Hussain//Job Application Tracker//EN",
    ...events.flatMap((e) => ["BEGIN:VEVENT", `UID:${e.uid}`, `DTSTAMP:${dt(new Date())}`, `DTSTART:${dt(e.start)}`, `SUMMARY:${esc(e.summary)}`, `DESCRIPTION:${esc(e.desc)}`, "END:VEVENT"]),
    "END:VCALENDAR"].join("\r\n");
  return new Response(ics, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="job-tracker.ics"' } });
}
