"use client";
// Author: Alamdar Hussain
import { useEffect, useMemo, useState } from "react";

const today = () => new Date().toISOString().slice(0, 10);
async function api(path, method = "GET", body) {
  const r = await fetch(path, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
  return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) };
}
function useCollection(path, key) {
  const [items, setItems] = useState([]);
  async function reload() { const { data } = await api(path); setItems(data[key] || []); }
  useEffect(() => { reload(); }, []);
  return { items, reload };
}

const DEMAND_SKILLS = ["React","Next.js","Node","TypeScript","JavaScript","Angular","Vue","Laravel","PHP","WordPress","Shopify","PostgreSQL","MySQL","MongoDB","AWS","SEO","Express","Django","Firebase","Supabase","GraphQL","Docker","Kubernetes","Redis","Python","Java","Spring","Go","Rust","Tailwind","React Native","Flutter","CI/CD","Testing","Playwright","Kafka","Microservices"];
export function Skills({ apps, notify }) {
  const [settings, setSettings] = useState({});
  const { items: learning, reload } = useCollection("/api/learning", "learning");
  const [form, setForm] = useState({ skill: "", resource: "", status: "todo", notes: "" });
  useEffect(() => { api("/api/settings").then(({ data }) => setSettings(data.settings || {})); }, []);
  const mine = (settings.skills || "React, Next.js, Node.js, TypeScript, Angular, Vue, Laravel, PHP, WordPress, Shopify, PostgreSQL, MongoDB, AWS, SEO")
    .split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const has = (skill) => mine.some((m) => m.includes(skill.toLowerCase()) || skill.toLowerCase().includes(m.replace(".js", "")));
  const demand = useMemo(() => DEMAND_SKILLS.map((skill) => ({
    skill, count: apps.filter((a) => `${a.title} ${a.stack} ${a.tags}`.toLowerCase().includes(skill.toLowerCase())).length, have: has(skill),
  })).filter((d) => d.count > 0).sort((a, b) => b.count - a.count), [apps, settings]);
  const gaps = demand.filter((d) => !d.have);
  async function addLearning(skill) {
    const { ok, data } = await api("/api/learning", "POST", { skill, status: "todo", notes: "Seeded from skill-gap analysis of current pipeline (labelled seed — edit resource/notes)." });
    notify(ok ? `${skill} added to learning plan` : data.error || "Failed"); reload();
  }
  return (
    <div className="module-stack">
      <section className="panel module"><h3>Skill gap analysis</h3>
        <p className="meta">Demand = mentions across your {apps.length} tracked jobs (title/stack/tags). Your skills come from Settings. Gaps are demanded skills not in your list — prepare honest adjacent experience; never claim them on applications until learned.</p>
        <div className="dash">
          <div><h4>Your matched demand</h4>{demand.filter((d) => d.have).map((d) => <p className="meta" key={d.skill}><b>{d.skill}</b> — in {d.count} job{d.count > 1 ? "s" : ""} ✓</p>)}</div>
          <div><h4>Gaps to close</h4>{gaps.length ? gaps.map((d) => (
            <p className="meta" key={d.skill}><b>{d.skill}</b> — in {d.count} job{d.count > 1 ? "s" : ""}
              <button className="link" onClick={() => addLearning(d.skill)}>Add to learning plan</button></p>
          )) : <p className="meta">No gaps detected against tracked demand. 🎉</p>}</div>
        </div>
      </section>
      <section className="panel module"><h3>Learning plan ({learning.length})</h3>
        <form className="form" onSubmit={async (e) => { e.preventDefault(); const { ok, data } = await api("/api/learning", "POST", form); if (!ok) return notify(data.error || "Failed"); setForm({ skill: "", resource: "", status: "todo", notes: "" }); notify("Learning item added"); reload(); }}>
          <div className="grid2">
            <label>Skill<input required value={form.skill} onChange={(e) => setForm({ ...form, skill: e.target.value })} /></label>
            <label>Resource (course/docs URL)<input value={form.resource} onChange={(e) => setForm({ ...form, resource: e.target.value })} /></label>
            <label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="todo">To do</option><option value="learning">Learning</option><option value="done">Done</option></select></label>
            <label>Notes<input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
          </div><button type="submit">Add learning item</button>
        </form>
        <div className="module-list">{learning.map((l) => (
          <article className="card mini" key={l.id}><b>{l.skill}</b> <span className={`badge ${l.status === "done" ? "applied" : l.status === "learning" ? "interview" : "to_apply"}`}>{l.status}</span>
            <div className="meta">{l.resource && (l.resource.startsWith("http") ? <a href={l.resource} target="_blank" rel="noreferrer">{l.resource}</a> : l.resource)}{l.notes && <><br />{l.notes}</>}</div>
            <div className="row">
              <select value={l.status} onChange={async (e) => { await api("/api/learning", "PATCH", { id: l.id, status: e.target.value }); reload(); }}>
                <option value="todo">To do</option><option value="learning">Learning</option><option value="done">Done</option></select>
              <button className="ghost" onClick={async () => { if (confirm("Delete?")) { await api(`/api/learning?id=${l.id}`, "DELETE"); reload(); } }}>Delete</button>
            </div></article>
        ))}</div>
      </section>
    </div>
  );
}

export function Timeline({ apps, notify }) {
  const { items: interviews } = useCollection("/api/interviews", "interviews");
  const { items: tasks } = useCollection("/api/tasks", "tasks");
  const job = (id) => { const a = apps.find((x) => x.id === id); return a ? `${a.title} · ${a.company}` : ""; };
  const events = [
    ...apps.filter((a) => a.appliedDate).map((a) => ({ date: a.appliedDate, icon: "📨", label: `Applied — ${a.title} at ${a.company}`, kind: "applied" })),
    ...apps.filter((a) => a.deadline).map((a) => ({ date: a.deadline, icon: "⏳", label: `Deadline — ${a.title} at ${a.company}`, kind: "deadline" })),
    ...interviews.filter((i) => i.scheduledAt).map((i) => ({ date: String(i.scheduledAt).slice(0, 10), icon: "🎤", label: `Interview (${i.round}) — ${job(i.applicationId)}`, kind: "interview" })),
    ...tasks.filter((t) => t.dueDate).map((t) => ({ date: t.dueDate, icon: t.done ? "✅" : "📌", label: `Task — ${t.title}`, kind: "task" })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <section className="panel module"><h3>Timeline ({events.length} events)</h3>
      <div className="timeline">{events.map((e, i) => (
        <div className={`timeline-item ${e.date >= today() ? "future" : ""}`} key={i}>
          <span className="timeline-date">{e.date}</span><span className="timeline-dot" aria-hidden="true" />
          <span>{e.icon} {e.label} {e.date >= today() && <span className="badge interview">Upcoming</span>}</span>
        </div>
      ))}</div>
      {!events.length && <p className="meta">No dated events yet.</p>}
    </section>
  );
}

export function Reports({ apps, notify, refreshApps }) {
  const [report, setReport] = useState(null);
  const [importText, setImportText] = useState("");
  useEffect(() => { api("/api/report").then(({ data }) => setReport(data)); }, []);
  const dupGroups = useMemo(() => {
    const map = {};
    apps.forEach((a) => {
      const k1 = a.url ? `url:${a.url.toLowerCase()}` : null;
      const k2 = `ct:${a.company.toLowerCase()}|${a.title.toLowerCase()}`;
      [k1, k2].filter(Boolean).forEach((k) => { (map[k] = map[k] || []).push(a); });
    });
    const seen = new Set(); const groups = [];
    Object.values(map).forEach((g) => {
      const ids = [...new Set(g.map((x) => x.id))].sort().join(",");
      if (g.length > 1 && new Set(g.map((x) => x.id)).size > 1 && !seen.has(ids)) { seen.add(ids); groups.push([...new Map(g.map((x) => [x.id, x])).values()]); }
    });
    return groups;
  }, [apps]);
  const missing = ["url", "salary", "stack", "workType", "appliedDate"].map((f) => [f, apps.filter((a) => !a[f] && !(f === "appliedDate" && ["shortlisted", "to_apply"].includes(a.status))).length]);
  async function downloadBackup() {
    const { data } = await api("/api/backup");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = `job-tracker-backup-${today()}.json`; a.click(); notify("Backup downloaded");
  }
  async function importBackup(mode) {
    let parsed;
    try { parsed = JSON.parse(importText); } catch { notify("Paste valid backup JSON first"); return; }
    if (mode === "replace" && !confirm("REPLACE ALL DATA with this backup? This deletes current records first. Are you absolutely sure?")) return;
    const { ok, data } = await api("/api/backup", "POST", { ...parsed, mode, confirm: mode === "replace" ? "REPLACE ALL DATA" : undefined });
    notify(ok ? `Import complete (${data.mode}): ${JSON.stringify(data.summary)}` : data.error || "Import failed");
    if (ok) refreshApps && refreshApps();
  }
  return (
    <div className="module-stack">
      <section className="panel module print-area"><h3>Weekly report — Alamdar Hussain</h3>
        {report ? <>
          <p className="meta">Generated {new Date(report.generatedAt).toLocaleString()} · Total jobs {report.total} · Applied last 7 days {report.weeklyApplied} · Response rate {report.responseRate}%</p>
          <div className="dash">
            <div><h4>Pipeline</h4>{Object.entries(report.byStatus || {}).map(([k, v]) => <p className="meta" key={k}>{k.replace("_", " ")}: <b>{v}</b></p>)}</div>
            <div><h4>Interviews & tasks</h4><p className="meta">Interviews: {report.interviews?.count} · Avg self-score {Number(report.interviews?.avg_score || 0).toFixed(1)}/10 · Avg confidence {Number(report.interviews?.avg_confidence || 0).toFixed(1)}/10<br />
              Tasks open {report.tasks?.open} · done {report.tasks?.done} · overdue {report.tasks?.overdue}<br />Offers tracked: {report.offers}</p></div>
            <div><h4>Top companies</h4>{(report.topCompanies || []).map((c) => <p className="meta" key={c.company}>{c.company}: {c.count}</p>)}</div>
            <div><h4>Alerts inbox</h4>{Object.entries(report.alerts || {}).length ? Object.entries(report.alerts).map(([k, v]) => <p className="meta" key={k}>{k}: {v}</p>) : <p className="meta">No alerts yet.</p>}</div>
          </div>
        </> : <p className="meta">Loading report…</p>}
        <div className="row no-print"><button onClick={() => window.print()}>Print / save PDF</button>
          <button className="ghost" onClick={downloadBackup}>Download backup JSON</button></div>
      </section>
      <section className="panel module no-print"><h3>Restore / import backup</h3>
        <p className="meta">Default import is additive upsert by id — it never deletes. Replace mode wipes first and needs explicit confirmation.</p>
        <textarea rows="6" placeholder="Paste backup JSON here…" value={importText} onChange={(e) => setImportText(e.target.value)} />
        <div className="row"><button onClick={() => importBackup("additive")}>Import (additive, safe)</button>
          <button className="ghost danger" onClick={() => importBackup("replace")}>Replace all data…</button></div>
      </section>
      <section className="panel module no-print"><h3>Data quality</h3>
        <p className="meta">Missing fields: {missing.map(([f, n]) => `${f}: ${n}`).join(" · ")}</p>
        {dupGroups.length ? dupGroups.map((g, i) => (
          <div key={i} className="card mini"><b>Possible duplicates</b>
            {g.map((a) => <p className="meta" key={a.id}>#{a.id} {a.title} · {a.company} · {a.status} {a.url}
              <button className="link" onClick={async () => { if (confirm(`Delete duplicate #${a.id} (${a.title} at ${a.company})? Keep the others.`)) { await api(`/api/applications?id=${a.id}`, "DELETE"); notify("Duplicate removed"); refreshApps && refreshApps(); } }}>Delete this copy</button></p>)}
          </div>
        )) : <p className="meta">No duplicates detected (same URL or company+title). ✓</p>}
      </section>
    </div>
  );
}

export function Integrations({ apps, notify }) {
  const [status, setStatus] = useState(null);
  const [aiJob, setAiJob] = useState("");
  const [aiOut, setAiOut] = useState(null);
  const bookmarklet = `javascript:window.open('https://job-application-tracker-umber-gamma.vercel.app/?importUrl='+encodeURIComponent(location.href),'_blank')`;
  useEffect(() => { api("/api/integrations/status").then(({ data }) => setStatus(data)); }, []);
  const app = apps.find((a) => a.id === Number(aiJob)) || apps[0];
  async function generate(type) {
    if (!app) return;
    const { data } = await api("/api/ai/generate", "POST", { type, context: { title: app.title, company: app.company, stack: app.stack } });
    setAiOut(data); notify(data.mode === "ai" ? "AI generated" : "Template generated (add OPENAI_API_KEY for real AI)");
  }
  async function enableNotifications() {
    if (!("Notification" in window)) { notify("Notifications not supported in this browser"); return; }
    const perm = await Notification.requestPermission();
    if (perm !== "granted") { notify("Notification permission not granted"); return; }
    const due = apps.filter((a) => a.deadline && a.deadline <= today() && a.status !== "rejected");
    const stale = apps.filter((a) => a.status === "applied" && a.appliedDate && (Date.now() - new Date(a.appliedDate)) / 86400000 > 7);
    const body = `${stale.length} follow-up(s) due, ${due.length} deadline(s) today/overdue. Open your tracker for details.`;
    try {
      const reg = await navigator.serviceWorker?.ready;
      if (reg?.showNotification) await reg.showNotification("Job Application Tracker", { body, icon: "/icon.svg" });
      else new Notification("Job Application Tracker", { body });
    } catch { new Notification("Job Application Tracker", { body }); }
    notify("Notifications enabled — test notification sent");
  }
  const labels = { gmail: "Gmail", googleCalendar: "Google Calendar", linkedin: "LinkedIn", indeed: "Indeed", whatsapp: "WhatsApp", emailNotifications: "Email notifications", push: "Push notifications", ai: "AI API (OpenAI)", blobUpload: "File upload (Vercel Blob)", customDomain: "Custom domain", stripe: "Stripe billing (SaaS)", auth: "Password auth" };
  return (
    <div className="module-stack">
      <section className="panel module"><h3>Integrations</h3>
        <p className="meta">Honest status — green means working now, amber means scaffold/setup needed. No fake connections.</p>
        <div className="dash">{status?.integrations && Object.entries(status.integrations).map(([k, v]) => (
          <div className="card mini" key={k}><b>{labels[k] || k}</b> <span className={`badge ${v.configured ? "applied" : "to_apply"}`}>{v.status}</span>
            <p className="meta">{v.setup}</p></div>
        ))}</div>
        <div className="row"><button onClick={enableNotifications}>Enable browser notifications</button>
          <a className="button-link" href="/api/calendar.ics">Download calendar (.ics)</a>
          <a className="button-link" href="/welcome" target="_blank" rel="noreferrer">Landing page</a>
          <a className="button-link" href="/portfolio" target="_blank" rel="noreferrer">Portfolio</a></div>
      </section>
      <section className="panel module"><h3>AI generate (real API if key set, template fallback)</h3>
        {app ? <>
          <label>Job<select value={app.id} onChange={(e) => setAiJob(e.target.value)}>{apps.map((a) => <option key={a.id} value={a.id}>{a.title} · {a.company}</option>)}</select></label>
          <div className="row"><button onClick={() => generate("cover-letter")}>Generate cover letter</button>
            <button className="ghost" onClick={() => generate("mock-interview")}>Generate mock interview</button></div>
          {aiOut && <><p className="meta">Mode: <b>{aiOut.mode}</b>{aiOut.note ? ` — ${aiOut.note}` : ""}</p>
            <textarea readOnly rows="12" value={aiOut.text} />
            <button className="ghost" onClick={async () => { await navigator.clipboard.writeText(aiOut.text); notify("Copied"); }}>Copy</button></>}
        </> : <p className="meta">Add a job first.</p>}
      </section>
      <section className="panel module"><h3>Browser bookmarklet — 1-click save job</h3>
        <p className="meta">Drag this link to your bookmarks bar, then click it on any LinkedIn/Indeed/company job page. It opens your tracker with the job URL prefilled for import. Full extension guide: <code>docs/extension.md</code> in the repo.</p>
        <p><a className="button-link" href={bookmarklet} onClick={(e) => e.preventDefault()}>📌 Save to Job Tracker</a></p>
        <textarea readOnly rows="3" value={bookmarklet} />
        <button className="ghost" onClick={async () => { await navigator.clipboard.writeText(bookmarklet); notify("Bookmarklet code copied"); }}>Copy bookmarklet code</button>
      </section>
    </div>
  );
}

export function AdminStats({ notify }) {
  const [stats, setStats] = useState(null);
  useEffect(() => { api("/api/admin/stats").then(({ data }) => setStats(data)); }, []);
  if (!stats) return null;
  return (
    <section className="panel module"><h3>Admin / usage</h3>
      {stats.error ? <p className="meta">{stats.error}</p> : <>
        <p className="meta">Total records: <b>{stats.totalRecords}</b> · Multi-user: {String(stats.features?.multiUser)} · Teams: {String(stats.features?.teams)} · Billing configured: {String(stats.features?.billing)}</p>
        <div className="dash">{Object.entries(stats.counts || {}).map(([k, v]) => <p className="meta" key={k}>{k}: <b>{v}</b></p>)}</div>
        <p className="meta">{stats.note} Landing: <a href="/welcome" target="_blank" rel="noreferrer">/welcome</a></p>
      </>}
    </section>
  );
}
