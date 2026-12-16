"use client";
// Author: Alamdar Hussain
import { useEffect, useState } from "react";
import { AdminStats } from "./advanced2";

const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = (v) => (v ? new Date(v).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "—");

function useCollection(path, key) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  async function reload() {
    const r = await fetch(path, { cache: "no-store" });
    const d = await r.json().catch(() => ({}));
    setItems(d[key] || []); setLoaded(true);
  }
  useEffect(() => { reload(); }, []);
  return { items, reload, loaded };
}

function CrudSection({ title, path, collectionKey, fields, empty, notify, apps, renderItem, extra }) {
  const { items, reload, loaded } = useCollection(path, collectionKey);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [show, setShow] = useState(false);
  async function save(e) {
    e.preventDefault();
    const payload = { ...form };
    if (payload.applicationId) payload.applicationId = Number(payload.applicationId);
    const r = await fetch(path, { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editing ? { id: editing, ...payload } : payload) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { notify(d.error || "Save failed"); return; }
    setShow(false); setEditing(null); setForm(empty); notify(`${title} saved`); reload();
  }
  async function remove(id) {
    if (!confirm("Delete this record?")) return;
    await fetch(`${path}?id=${id}`, { method: "DELETE" }); notify("Deleted"); reload();
  }
  return (
    <section className="panel module">
      <div className="row between"><h3>{title} ({items.length})</h3>
        <button onClick={() => { setEditing(null); setForm(empty); setShow(!show); }}>+ Add</button></div>
      {extra && extra(items, reload)}
      {show && (
        <form className="form" onSubmit={save}>
          <div className="grid2">
            {fields.map((f) => (
              <label key={f.name}>{f.label}
                {f.type === "select" ? (
                  <select value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}>
                    {f.options.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
                  </select>
                ) : f.type === "job" ? (
                  <select value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}>
                    <option value="">— No linked job —</option>
                    {apps.map((a) => <option key={a.id} value={a.id}>{a.title} · {a.company}</option>)}
                  </select>
                ) : f.type === "textarea" ? (
                  <textarea rows="3" value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
                ) : (
                  <input type={f.type || "text"} required={f.required} value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
                )}
              </label>
            ))}
          </div>
          <div className="row"><button type="submit">Save</button><button type="button" className="ghost" onClick={() => setShow(false)}>Cancel</button></div>
        </form>
      )}
      {!loaded && <p className="meta">Loading…</p>}
      {loaded && !items.length && <p className="meta">Nothing here yet — add your first record.</p>}
      <div className="module-list">
        {items.map((item) => (
          <article className="card mini" key={item.id}>
            {renderItem(item, reload)}
            <div className="row">
              <button className="ghost" onClick={() => { setEditing(item.id); setForm({ ...empty, ...item, scheduledAt: item.scheduledAt ? item.scheduledAt.slice(0, 16) : "" }); setShow(true); }}>Edit</button>
              <button className="ghost" onClick={() => remove(item.id)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

const jobLabel = (apps, id) => { const a = apps.find((x) => x.id === id); return a ? `${a.title} · ${a.company}` : ""; };

export function Interviews({ apps, notify }) {
  return <CrudSection title="Interviews" path="/api/interviews" collectionKey="interviews" notify={notify} apps={apps}
    empty={{ applicationId: "", round: "", scheduledAt: "", interviewer: "", mode: "Video", location: "", feedback: "", outcome: "Pending", prepNotes: "", selfScore: "", confidence: "", questionsAsked: "" }}
    fields={[
      { name: "applicationId", label: "Linked job", type: "job" },
      { name: "round", label: "Round", required: true },
      { name: "scheduledAt", label: "Scheduled", type: "datetime-local" },
      { name: "interviewer", label: "Interviewer" },
      { name: "mode", label: "Mode", type: "select", options: ["Video", "Phone", "On-site", "Technical test"] },
      { name: "location", label: "Location / link" },
      { name: "outcome", label: "Outcome", type: "select", options: ["Pending", "Passed", "Rejected", "Offer", "No-show"] },
      { name: "feedback", label: "Feedback", type: "textarea" },
      { name: "prepNotes", label: "Prep notes", type: "textarea" },
      { name: "selfScore", label: "Self score (1-10)", type: "number" },
      { name: "confidence", label: "Confidence (1-10)", type: "number" },
      { name: "questionsAsked", label: "Questions asked", type: "textarea" },
    ]}
    extra={(items) => { const scored = items.filter(i=>i.selfScore); const conf = items.filter(i=>i.confidence); return (scored.length||conf.length) ? <p className="meta">Interview scorecard averages: self-score {scored.length?(scored.reduce((a,i)=>a+Number(i.selfScore),0)/scored.length).toFixed(1):"—"}/10 · confidence {conf.length?(conf.reduce((a,i)=>a+Number(i.confidence),0)/conf.length).toFixed(1):"—"}/10 across {items.length} interview(s).</p> : null; }}
    renderItem={(i) => (<>
      <b>{i.round}</b> {i.scheduledAt && new Date(i.scheduledAt) > new Date() && <span className="badge interview">Upcoming</span>}
      <div className="meta">{jobLabel(apps, i.applicationId)}<br />{fmtDate(i.scheduledAt)} · {i.mode} {i.location}<br />
      {i.interviewer && <>With {i.interviewer}<br /></>}Outcome: {i.outcome}{(i.selfScore || i.confidence) && <><br />Scorecard: self {i.selfScore || '—'}/10 · confidence {i.confidence || '—'}/10</>}{i.questionsAsked && <><br />Questions asked: {i.questionsAsked}</>}
      {i.feedback && <><br />Feedback: {i.feedback}</>}{i.prepNotes && <><br />Prep: {i.prepNotes}</>}</div>
    </>)} />;
}

export function Contacts({ apps, notify }) {
  return <CrudSection title="Contacts / Recruiters" path="/api/contacts" collectionKey="contacts" notify={notify} apps={apps}
    empty={{ name: "", company: "", email: "", phone: "", linkedin: "", role: "", notes: "", lastContacted: "" }}
    fields={[
      { name: "name", label: "Name", required: true }, { name: "company", label: "Company" },
      { name: "role", label: "Role" }, { name: "email", label: "Email", type: "email" },
      { name: "phone", label: "Phone / WhatsApp" }, { name: "linkedin", label: "LinkedIn URL" },
      { name: "lastContacted", label: "Last contacted", type: "date" }, { name: "notes", label: "Notes", type: "textarea" },
    ]}
    renderItem={(c) => (<><b>{c.name}</b><div className="meta">{c.role} {c.company && `· ${c.company}`}<br />
      {c.email} {c.phone}<br />{c.linkedin && <a href={c.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
      {c.lastContacted && <> · Last contacted {c.lastContacted}</>}{c.notes && <><br />{c.notes}</>}</div></>)} />;
}

export function Documents({ apps, notify }) {
  return <CrudSection title="Documents" path="/api/documents" collectionKey="documents" notify={notify} apps={apps}
    empty={{ name: "", type: "CV", url: "", applicationId: "", notes: "" }}
    fields={[
      { name: "name", label: "Name", required: true },
      { name: "type", label: "Type", type: "select", options: ["CV", "Cover Letter", "Portfolio", "Certificate", "Other"] },
      { name: "url", label: "URL (optional)" }, { name: "applicationId", label: "Linked job", type: "job" },
      { name: "notes", label: "Notes", type: "textarea" },
    ]}
    extra={(items, reload) => (
      <div className="panel reminders"><b>Upload file</b>
        <p className="meta">Uses Vercel Blob if configured; otherwise you will see setup instructions and can add documents by URL below.</p>
        <input type="file" onChange={async (e) => {
          const file = e.target.files?.[0]; if (!file) return;
          const fd = new FormData(); fd.append("file", file);
          const r = await fetch("/api/upload", { method: "POST", body: fd });
          const d = await r.json().catch(() => ({}));
          if (!r.ok) { notify(d.error || "Upload failed"); return; }
          await fetch("/api/documents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: d.name || file.name, type: "Other", url: d.url, notes: "Uploaded via Vercel Blob" }) });
          notify("File uploaded and saved to Documents"); reload();
        }} />
      </div>
    )}
    renderItem={(d) => (<><b>{d.name}</b> <span className="badge match">{d.type}</span>
      <div className="meta">{jobLabel(apps, d.applicationId)}{d.notes && <><br />{d.notes}</>}
      {d.url ? <><br /><a href={d.url} target="_blank" rel="noreferrer">Open document</a></> : <><br />No URL yet — add a Drive/Docs link when ready.</>}</div></>)} />;
}

export function Tasks({ apps, notify }) {
  const stale = apps.filter((a) => a.status === "applied" && a.appliedDate && (Date.now() - new Date(a.appliedDate)) / 86400000 > 7);
  return <CrudSection title="Tasks / Reminders" path="/api/tasks" collectionKey="tasks" notify={notify} apps={apps}
    empty={{ title: "", dueDate: "", priority: "medium", applicationId: "", notes: "" }}
    fields={[
      { name: "title", label: "Title", required: true }, { name: "dueDate", label: "Due date", type: "date" },
      { name: "priority", label: "Priority", type: "select", options: [{ value: "high", label: "High" }, { value: "medium", label: "Medium" }, { value: "low", label: "Low" }] },
      { name: "applicationId", label: "Linked job", type: "job" }, { name: "notes", label: "Notes", type: "textarea" },
    ]}
    extra={(items, reload) => stale.length > 0 && (
      <div className="panel reminders"><b>Suggested follow-ups</b>
        {stale.map((a) => (
          <p className="meta" key={a.id}>{a.title} at {a.company} — applied {a.appliedDate}
            <button className="link" onClick={async () => {
              await fetch("/api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: `Follow up: ${a.title} at ${a.company}`, dueDate: today(), priority: "high", applicationId: a.id, notes: "No interview yet after 7+ days." }) });
              notify("Follow-up task created"); reload();
            }}>Create task</button></p>
        ))}</div>
    )}
    renderItem={(t, reload) => {
      const overdue = !t.done && t.dueDate && t.dueDate < today();
      const dueToday = !t.done && t.dueDate === today();
      return (<>
        <label className="task-title"><input type="checkbox" checked={Boolean(t.done)} onChange={async (e) => {
          await fetch("/api/tasks", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: t.id, done: e.target.checked }) }); reload();
        }} /> <b style={{ textDecoration: t.done ? "line-through" : "none" }}>{t.title}</b></label>
        {overdue && <span className="badge rejected">Overdue</span>}{dueToday && <span className="badge to_apply">Today</span>}
        {t.priority === "high" && <span className="badge high">High</span>}
        <div className="meta">{t.dueDate && <>Due {t.dueDate}<br /></>}{jobLabel(apps, t.applicationId)}{t.notes && <><br />{t.notes}</>}</div>
      </>);
    }} />;
}

export function Companies({ apps, notify }) {
  const grouped = {};
  apps.forEach((a) => { (grouped[a.company] = grouped[a.company] || []).push(a); });
  return (<>
    <section className="panel module"><h3>Companies from your pipeline ({Object.keys(grouped).length})</h3>
      <div className="module-list">{Object.entries(grouped).sort().map(([name, roles]) => (
        <article className="card mini" key={name}><b>{name}</b>
          <div className="meta">{roles.map((r) => <div key={r.id}>{r.title} <span className={`badge ${r.status}`}>{r.status.replace("_", " ")}</span></div>)}</div>
        </article>))}</div>
    </section>
    <CrudSection title="Company notes" path="/api/companies" collectionKey="companies" notify={notify} apps={apps}
      empty={{ name: "", website: "", industry: "", location: "", notes: "" }}
      fields={[{ name: "name", label: "Name", required: true }, { name: "website", label: "Website" },
        { name: "industry", label: "Industry" }, { name: "location", label: "Location" }, { name: "notes", label: "Notes", type: "textarea" }]}
      renderItem={(c) => (<><b>{c.name}</b><div className="meta">{c.industry} {c.location}<br />
        {c.website && <a href={c.website.startsWith("http") ? c.website : `https://${c.website}`} target="_blank" rel="noreferrer">{c.website}</a>}
        {c.notes && <><br />{c.notes}</>}</div></>)} />
  </>);
}

export function Analytics({ apps, notify }) {
  const [stats, setStats] = useState(null);
  useEffect(() => { fetch("/api/stats").then((r) => r.json()).then(setStats).catch(() => {}); }, []);
  if (!stats) return <section className="panel"><h3>Analytics</h3><p className="meta">Loading…</p></section>;
  const bar = (label, value, max) => (
    <div className="bar-row" key={label}><span>{label}</span>
      <div className="bar-track"><div className="bar-fill" style={{ width: `${max ? Math.max(4, (value / max) * 100) : 0}%` }} /></div><b>{value}</b></div>
  );
  const goalPct = stats.weeklyGoal ? Math.min(100, Math.round((stats.weeklyApplied / stats.weeklyGoal) * 100)) : 0;
  return (
    <div className="dash">
      <section className="panel"><h3>Weekly goal</h3>
        <p className="meta">{stats.weeklyApplied} applied in last 7 days · goal {stats.weeklyGoal} · {goalPct}%</p>
        <div className="bar-track big"><div className="bar-fill" style={{ width: `${goalPct}%` }} /></div>
        <p className="meta">Edit the goal in Settings.</p></section>
      <section className="panel"><h3>Conversion</h3>
        <p className="meta">Shortlisted → Applied: {stats.conversion?.shortlistedToApplied ?? 0}%<br />
        Applied base: {stats.conversion?.appliedBase ?? 0} · Responses: {stats.conversion?.responses ?? 0} · Offers: {stats.conversion?.offers ?? 0}<br />
        Response rate: {stats.responseRate}%</p></section>
      <section className="panel"><h3>By work type</h3>{(stats.byWorkType || []).map((r) => bar(r.work_type, r.count, stats.total))}</section>
      <section className="panel"><h3>Top stacks in pipeline</h3>{(stats.byStack || []).map((r) => bar(r.stack, r.count, stats.total))}</section>
      <section className="panel"><h3>Salary signals</h3>
        <p className="meta">{stats.salary?.listed ?? 0} roles list salary{stats.salary?.min ? ` · range seen ${stats.salary.min.toLocaleString()} – ${stats.salary.max.toLocaleString()} (mixed currencies/periods, indicative only)` : ""}</p></section>
      <section className="panel"><h3>By source</h3>{(stats.bySource || []).map((r) => bar(r.source, r.count, stats.total))}</section>
      <ScorecardPanel />
    </div>
  );
}
function ScorecardPanel() {
  const [items, setItems] = useState([]);
  useEffect(() => { fetch("/api/interviews").then(r=>r.json()).then(d=>setItems(d.interviews||[])).catch(()=>{}); }, []);
  const scored = items.filter(i=>i.selfScore), conf = items.filter(i=>i.confidence);
  return <section className="panel"><h3>Interview scorecard</h3>
    <p className="meta">{items.length} interview(s) logged · Avg self-score {scored.length?(scored.reduce((a,i)=>a+Number(i.selfScore),0)/scored.length).toFixed(1):"—"}/10 · Avg confidence {conf.length?(conf.reduce((a,i)=>a+Number(i.confidence),0)/conf.length).toFixed(1):"—"}/10<br/>Add scores in the Interviews tab after each round to track trends.</p></section>;
}

const SKILL_WORDS = ["React", "Next.js", "Node", "TypeScript", "Angular", "Vue", "Laravel", "PHP", "WordPress", "Shopify", "PostgreSQL", "MongoDB", "MySQL", "AWS", "SEO", "Django", "Firebase", "Supabase"];
function aiTexts(app) {
  const text = `${app.title} ${app.stack}`.toLowerCase();
  const hits = SKILL_WORDS.filter((s) => text.includes(s.toLowerCase()));
  const missing = SKILL_WORDS.filter((s) => !hits.includes(s)).slice(0, 5);
  return {
    hits,
    checklist: [
      `Mirror the exact title "${app.title}" in your CV headline for ${app.company}.`,
      `Move these matched skills to the top: ${hits.join(", ") || "React, Next.js, Node.js, TypeScript"}.`,
      "Lead with LEOS International (Feb 2023–present): dashboards, e-commerce, APIs, SEO/Core Web Vitals wins with numbers where you have them.",
      "Add one bullet per matched skill with a production outcome; remove unrelated tools for this application.",
      `Check gaps the listing may expect and prepare honest adjacent experience: ${missing.join(", ")}.`,
      "Footer facts: Dubai-based, available immediately, no visa sponsorship, Arabic fluent, salary open to discussion.",
    ].join("\n"),
    mock: [
      `Q: Tell me about yourself. A: Senior Full Stack Developer in Dubai, 8+ years, currently LEOS International since 2023, specialising in ${hits.slice(0, 3).join(", ") || "React, Next.js and Node.js"}.`,
      `Q: Why ${app.company}? A: Connect their product to your e-commerce/dashboard/API experience; name one thing you would improve in the first 90 days.`,
      `Q: Hardest production bug? A: Use a real LEOS/White & Co example — symptom, debugging, fix, prevention.`,
      `Q: How do you handle performance/SEO? A: Core Web Vitals, caching, image/JS budgets, SSR/SSG in Next.js, structured data.`,
      "Q: Availability & salary? A: Available immediately; salary open to discussion based on the full package.",
    ].join("\n\n"),
    followUp: `Subject: Following up — ${app.title} application\n\nDear ${app.company} Hiring Team,\n\nI hope you are well. I applied for the ${app.title} role${app.appliedDate ? ` on ${app.appliedDate}` : ""} and wanted to reiterate my strong interest. As a Senior Full Stack Developer based in Dubai (LEOS International, since 2023) with experience in ${hits.join(", ") || "React, Next.js, Node.js and Laravel"}, I believe I can contribute quickly, and I am available to start immediately.\n\nI would welcome a brief call at your convenience.\n\nKind regards,\nAlamdar Hussain\nlinkedin.com/in/alamdar-developer`,
    analysis: app.status === "rejected"
      ? `This role closed as rejected. Review: was the stack match (${hits.join(", ") || "weak"}) strong enough? Was location/eligibility explicit? Log any feedback in the job notes, keep the contact for future roles, and prioritise similar ${hits[0] || "full-stack"} roles with clearer remote/hybrid eligibility.`
      : `Current stage: ${app.status.replace("_", " ")}. Next best step: ${app.status === "applied" ? "send the follow-up email after 7 days and connect with the hiring team on LinkedIn." : app.status === "interview" ? "prepare mock Q&A below, research the company, and log feedback in Interviews after each round." : "tailor CV with the checklist, then apply while the posting is fresh."}`,
  };
}

export function AiModule({ apps, notify, refreshApps }) {
  const [jobId, setJobId] = useState("");
  const [integration, setIntegration] = useState(null);
  useEffect(() => { fetch("/api/integrations/status").then((r) => r.json()).then(setIntegration).catch(() => {}); }, []);
  const app = apps.find((a) => a.id === Number(jobId)) || apps[0];
  const copy = async (t, label) => { await navigator.clipboard.writeText(t); notify(`${label} copied`); };
  async function logReply() {
    if (!app) return;
    await fetch("/api/applications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: app.id, status: "interview", nextStep: "Email reply received — schedule interview" }) });
    notify(`${app.company} moved to Interview`); refreshApps && refreshApps();
  }
  if (!app) return <section className="panel"><h3>AI Assistant</h3><p className="meta">Add a job first.</p></section>;
  const t = aiTexts(app);
  return (
    <div className="module-stack">
      <section className="panel module"><h3>AI Assistant (template-based, your real background)</h3>
        <label>Job<select value={app.id} onChange={(e) => setJobId(e.target.value)}>
          {apps.map((a) => <option key={a.id} value={a.id}>{a.title} · {a.company}</option>)}</select></label>
        <p className="meta">Matched skills: {t.hits.join(", ") || "none detected"}</p>
        {[["Resume tailoring checklist", t.checklist], ["Mock interview Q&A", t.mock], ["Follow-up email", t.followUp], ["Next-step / rejection analysis", t.analysis]].map(([label, text]) => (
          <div key={label}><h4>{label}</h4><textarea readOnly rows={label.includes("email") || label.includes("Mock") ? 10 : 7} value={text} />
            <button className="ghost" onClick={() => copy(text, label)}>Copy</button></div>
        ))}
      </section>
      <section className="panel module"><h3>Gmail & Calendar integration</h3>
        <p className="meta">Gmail: <b>{integration?.gmail || "managed-by-muse"}</b> — reply detection runs in your Muse automation outside this app (no fake connection here). When Muse alerts you about a reply, log it here:</p>
        <div className="row"><button onClick={logReply}>Log email reply for {app.company} → Interview</button>
          <a className="button-link" href="/api/calendar.ics">Download calendar (.ics)</a></div>
        <p className="meta">Calendar export includes interviews, deadlines and open tasks.</p>
      </section>
    </div>
  );
}

export function Settings({ notify }) {
  const [settings, setSettings] = useState(null);
  useEffect(() => { fetch("/api/settings").then((r) => r.json()).then((d) => setSettings(d.settings || {})).catch(() => {}); }, []);
  if (!settings) return <section className="panel"><h3>Settings / Profile</h3><p className="meta">Loading…</p></section>;
  const fields = [["weeklyGoal", "Weekly application goal", "number"], ["skills", "Skills (comma separated)", "text"],
    ["salaryExpectation", "Salary expectation", "text"], ["notice", "Notice period", "text"], ["location", "Location", "text"]];
  async function save(e) {
    e.preventDefault();
    const r = await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ settings }) });
    if (r.ok) notify("Settings saved"); else notify("Save failed");
  }
  return (
    <div className="module-stack">
    <section className="panel module"><h3>Settings / Profile — Alamdar Hussain</h3>
      <form className="form" onSubmit={save}>
        {fields.map(([k, label, type]) => (
          <label key={k}>{label}<input type={type} value={settings[k] || ""} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} /></label>
        ))}
        <button type="submit">Save settings</button>
      </form>
      <p className="meta">Password protection: set ADMIN_PASSWORD + CRON_API_KEY in Vercel to enable login (see README). Public portfolio: <a href="/portfolio" target="_blank" rel="noreferrer">/portfolio</a> · Landing: <a href="/welcome" target="_blank" rel="noreferrer">/welcome</a></p>
    </section>
    <AdminStats notify={notify} />
    </div>
  );
}
