"use client";

import { useEffect, useMemo, useState } from "react";

const LABELS = { shortlisted: "Shortlisted", to_apply: "To apply", applied: "Applied", interview: "Interview", offer: "Offer", rejected: "Rejected" };
const EMPTY = { title: "", company: "", source: "LinkedIn", status: "shortlisted", location: "", salary: "", stack: "", url: "", appliedDate: "", nextStep: "", notes: "" };

export default function Home() {
  const [apps, setApps] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  async function load() {
    setLoading(true);
    const res = await fetch("/api/applications", { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Could not load applications");
    else { setApps(data.applications); setError(""); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const counts = useMemo(() => {
    const c = { total: apps.length };
    for (const k in LABELS) c[k] = apps.filter((a) => a.status === k).length;
    return c;
  }, [apps]);

  const filtered = apps.filter((a) => (!filter || a.status === filter) && (!search || JSON.stringify(a).toLowerCase().includes(search.toLowerCase())));

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  async function save(e) {
    e.preventDefault();
    const res = await fetch("/api/applications", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingId ? { id: editingId, ...form } : form),
    });
    if (!res.ok) { const d = await res.json(); setError(d.error || "Save failed"); return; }
    setShowForm(false); setEditingId(null); setForm(EMPTY); load();
  }

  async function setStage(app, status) {
    const appliedDate = status === "applied" && !app.appliedDate ? new Date().toISOString().slice(0, 10) : app.appliedDate;
    await fetch("/api/applications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: app.id, status, appliedDate }) });
    load();
  }

  async function remove(id) {
    if (!confirm("Remove this job?")) return;
    await fetch(`/api/applications?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <>
      <header>
        <h1>Job Application Tracker</h1>
        <div className="sub">Alamdar Hussain · Senior Full Stack Developer · Remote · Hybrid · Contract</div>
        <div className="sub">{counts.applied || 0} applications submitted · {counts.to_apply || 0} role ready to apply next · {counts.shortlisted || 0} shortlisted</div>
        <div className="sub">Next.js + PostgreSQL · Hosted on Vercel</div>
      </header>
      <section className="stats">
        {[["Total", counts.total], ["Shortlisted", counts.shortlisted], ["To apply", counts.to_apply], ["Applied", counts.applied], ["Interview", counts.interview], ["Offer", counts.offer]].map(([label, value]) => (
          <div className="stat" key={label}><b>{value || 0}</b><span>{label}</span></div>
        ))}
      </section>
      <div className="controls">
        <input placeholder="Search title, company, stack…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} style={{ flex: 1, minWidth: 200 }} />
        <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
          <option value="">All stages</option>
          {Object.entries(LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button onClick={() => { setEditingId(null); setForm(EMPTY); setShowForm(!showForm); }}>+ Add job</button>
      </div>
      <main>
        {error && <p className="error">{error}</p>}
        {loading && <p>Loading…</p>}
        {showForm && (
          <form className="form" onSubmit={save}>
            <h3>{editingId ? "Edit job" : "Add job"}</h3>
            {["title", "company", "location", "salary", "stack", "url", "nextStep"].map((field) => (
              <label key={field}>{field}<input value={form[field]} required={field === "title" || field === "company"} onChange={(e) => setForm({ ...form, [field]: e.target.value })} /></label>
            ))}
            <label>source<select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>{["LinkedIn", "Indeed", "Company site", "Referral", "Other"].map((s) => <option key={s}>{s}</option>)}</select></label>
            <label>stage<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{Object.entries(LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
            <label>applied date<input type="date" value={form.appliedDate} onChange={(e) => setForm({ ...form, appliedDate: e.target.value })} /></label>
            <label>notes<textarea rows="3" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
            <div className="row"><button type="submit">Save</button><button type="button" className="ghost" onClick={() => setShowForm(false)}>Cancel</button></div>
          </form>
        )}
        {rows.map((a) => (
          <article className="card" key={a.id}>
            <h3>{a.title}<span className={`badge ${a.status}`}>{LABELS[a.status]}</span></h3>
            <div className="meta">
              <b>{a.company}</b> · {a.source}{a.location ? ` · ${a.location}` : ""}{a.salary ? ` · ${a.salary}` : ""}<br />
              {a.stack && <>{a.stack}<br /></>}
              {a.appliedDate && <>Applied {a.appliedDate}<br /></>}
              {a.nextStep && <>Next: {a.nextStep}<br /></>}
              {a.notes && <>{a.notes}<br /></>}
              {a.url && <a href={a.url} target="_blank" rel="noreferrer">Open listing</a>}
            </div>
            <div className="row">
              <select value={a.status} onChange={(e) => setStage(a, e.target.value)}>
                {Object.entries(LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <button className="ghost" onClick={() => { setEditingId(a.id); setForm({ ...EMPTY, ...a }); setShowForm(true); }}>Edit</button>
              <button className="ghost" onClick={() => remove(a.id)}>Remove</button>
            </div>
          </article>
        ))}
        {!loading && !rows.length && <p>No jobs match.</p>}
        {filtered.length > PAGE_SIZE && (
          <nav className="pagination" aria-label="Pagination">
            <button className="ghost" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>← Prev</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button key={n} className={n === currentPage ? "page-active" : "ghost"} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button className="ghost" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>Next →</button>
            <span className="meta">Page {currentPage} of {totalPages} · {filtered.length} jobs</span>
          </nav>
        )}
      </main>
    </>
  );
}
