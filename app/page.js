"use client";
// Author: Alamdar Hussain

import { useEffect, useMemo, useState } from "react";
import { Interviews, Contacts, Documents, Tasks, Companies, Analytics, AiModule, Settings } from "./modules";
import { Offers, Alerts, Referrals } from "./advanced";
import { Skills, Timeline, Reports, Integrations } from "./advanced2";

const TABS = [["dashboard","Dashboard"],["list","List"],["kanban","Kanban"],["calendar","Calendar"],["offers","Offers"],["alerts","Alerts"],["referrals","Referrals"],["skills","Skills"],["timeline","Timeline"],["interviews","Interviews"],["contacts","Contacts"],["documents","Documents"],["tasks","Tasks"],["companies","Companies"],["analytics","Analytics"],["reports","Reports"],["ai","AI"],["integrations","Integrations"],["settings","Settings"]];

const LABELS = { shortlisted: "Shortlisted", to_apply: "To apply", applied: "Applied", interview: "Interview", offer: "Offer", rejected: "Rejected" };
const STAGES = Object.keys(LABELS);
const EMPTY = { title: "", company: "", source: "LinkedIn", status: "shortlisted", location: "", salary: "", stack: "", url: "", appliedDate: "", nextStep: "", notes: "", priority: "medium", tags: "", workType: "Remote", deadline: "", contactName: "", contactEmail: "" };
const SKILLS = ["React", "Next.js", "Node", "TypeScript", "JavaScript", "Angular", "Vue", "Laravel", "PHP", "WordPress", "Shopify", "PostgreSQL", "MySQL", "MongoDB", "AWS", "SEO", "Express", "Django", "Firebase", "Supabase", "REST", "MERN", "MEAN", "Webflow", "Wix", "Vercel", "Core Web Vitals"];
const PAGE_SIZE = 10;
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

function matchScore(app) {
  const text = `${app.title} ${app.stack} ${app.tags}`.toLowerCase();
  const hits = SKILLS.filter((s) => text.includes(s.toLowerCase()));
  if (!hits.length) return { score: 0, hits };
  return { score: Math.min(98, 45 + hits.length * 11), hits };
}
function coverLetter(app) {
  const { hits } = matchScore(app);
  const skills = hits.length ? hits.join(", ") : "React, Next.js, Node.js, TypeScript, Laravel and PostgreSQL";
  return `Dear ${app.company} Hiring Team,

I am excited to apply for the ${app.title} role. I am Alamdar Hussain, a Senior Full Stack Developer based in Dubai, UAE, currently at LEOS International LLC since February 2023, with 8+ years of experience building web applications, dashboards, e-commerce platforms and APIs.

Your role aligns closely with my experience in ${skills}. I have delivered production work across MERN/MEAN stacks, PHP/Laravel, WordPress and Shopify, with a strong focus on performance, SEO and Core Web Vitals.

I am available to start immediately, require no visa sponsorship, and I am fluent in Arabic and English. I would welcome the chance to discuss how I can contribute to ${app.company}.

Kind regards,
Alamdar Hussain
Senior Full Stack Developer · Dubai, UAE
linkedin.com/in/alamdar-developer`;
}
function interviewPrep(app) {
  const { hits } = matchScore(app);
  const topics = hits.length ? hits : ["React", "Node.js", "PostgreSQL"];
  return [
    `Walk me through a production ${topics[0]} project you led at LEOS International — architecture, trade-offs, results.`,
    ...topics.slice(0, 4).map((t) => `Deep-dive: how do you use ${t} in production? Performance, testing and deployment practices?`),
    "How do you optimise Core Web Vitals and SEO on a Next.js / WordPress site?",
    "Describe an e-commerce launch you contributed to (Shopify) and your exact role.",
    "How do you design REST APIs and database schemas (PostgreSQL/MySQL/MongoDB) for dashboards?",
    `Why ${app.company}, and why this ${app.title} role?`,
    "Availability: immediately. Salary: open to discussion. Visa: not needed. Arabic: fluent.",
  ];
}
function guessFromUrl(url) {
  try {
    const u = new URL(url);
    const slug = u.pathname.split("/").filter(Boolean).pop() || "";
    const words = slug.replace(/[-_]+/g, " ").replace(/\d+/g, "").trim();
    const source = u.hostname.includes("linkedin") ? "LinkedIn" : u.hostname.includes("indeed") ? "Indeed" : "Company site";
    let title = "", company = "";
    const at = words.match(/^(.*?)\s+at\s+(.+)$/i);
    if (at) { title = at[1]; company = at[2]; } else title = words;
    const cap = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase()).trim();
    return { title: cap(title), company: cap(company), source };
  } catch { return { title: "", company: "", source: "Other" }; }
}
const daysSince = (date) => (date ? Math.floor((Date.now() - new Date(date).getTime()) / 86400000) : null);


function Preloader({ leaving }) {
  return (
    <div className={`preloader${leaving ? " preloader-leaving" : ""}`} role="status" aria-label="Loading Job Application Tracker" aria-hidden={leaving}>
      <div className="preloader-glow" aria-hidden="true" />
      <div className="preloader-inner">
        <div className="orbit-stage" aria-hidden="true">
          <span className="orbit-ring ring-1"><span className="orbit-dot dot-1" /></span>
          <span className="orbit-ring ring-2"><span className="orbit-dot dot-2" /></span>
          <span className="orbit-ring ring-3"><span className="orbit-dot dot-3" /></span>
          <span className="orbit-core">
            <svg viewBox="0 0 64 64" width="44" height="44" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="preloader-grad" x1="0" y1="0" x2="64" y2="64">
                  <stop offset="0%" stopColor="#38bdf8" /><stop offset="55%" stopColor="#818cf8" /><stop offset="100%" stopColor="#e879f9" />
                </linearGradient>
              </defs>
              <rect x="8" y="20" width="48" height="34" rx="8" stroke="url(#preloader-grad)" strokeWidth="4" />
              <path d="M22 20v-4a6 6 0 0 1 6-6h8a6 6 0 0 1 6 6v4" stroke="url(#preloader-grad)" strokeWidth="4" strokeLinecap="round" />
              <path d="M8 34h48" stroke="url(#preloader-grad)" strokeWidth="4" />
              <circle cx="32" cy="37" r="5" fill="url(#preloader-grad)" />
            </svg>
          </span>
        </div>
        <div className="preloader-wordmark">Job Application <span>Tracker</span></div>
        <div className="preloader-author">Alamdar Hussain</div>
        <div className="preloader-bar" aria-hidden="true"><span /></div>
        <div className="preloader-status">Loading your pipeline…</div>
      </div>
    </div>
  );
}

export default function Home() {
  const [apps, setApps] = useState([]);
  const [view, setView] = useState("dashboard");
  const [theme, setTheme] = useState("dark");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [workFilter, setWorkFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [sort, setSort] = useState("date");
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState("");
  const [selected, setSelected] = useState(null);
  const [activity, setActivity] = useState([]);
  const [importUrl, setImportUrl] = useState("");
  const [auth, setAuth] = useState({ authRequired: false, loggedIn: true });
  const [password, setPassword] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkStage, setBulkStage] = useState("applied");
  const [preloader, setPreloader] = useState("show"); // show | leaving | done
  const [palette, setPalette] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [showHelp, setShowHelp] = useState(false);

  function notify(msg) { setToast(msg); setTimeout(() => setToast(""), 3200); }

  async function load() {
    const res = await fetch("/api/applications", { cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setError(data.error || "Could not load applications");
    else { setApps(data.applications || []); setError(""); }
    setLoading(false);
  }
  useEffect(() => {
    const failsafe = setTimeout(() => setPreloader((s) => (s === "show" ? "leaving" : s)), 2500);
    return () => clearTimeout(failsafe);
  }, []);
  useEffect(() => {
    if (loading) return;
    const minWait = setTimeout(() => setPreloader((s) => (s === "show" ? "leaving" : s)), 900);
    return () => clearTimeout(minWait);
  }, [loading]);
  useEffect(() => {
    if (preloader !== "leaving") return;
    const done = setTimeout(() => setPreloader("done"), 650);
    return () => clearTimeout(done);
  }, [preloader]);
  useEffect(() => {
    const saved = localStorage.getItem("tracker-theme") || "dark";
    setTheme(saved); document.documentElement.dataset.theme = saved;
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    fetch("/api/auth/status").then((r) => r.json()).then(setAuth).catch(() => {});
    load();
    const params = new URLSearchParams(window.location.search);
    const iu = params.get("importUrl");
    if (iu) {
      const guess = guessFromUrl(iu);
      setEditingId(null); setForm({ ...EMPTY, url: iu, ...guess }); setShowForm(true); setView("list");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);
  useEffect(() => {
    let pendingG = false;
    function onKey(e) {
      const tag = (e.target.tagName || "").toLowerCase();
      const typing = ["input","textarea","select"].includes(tag) || e.target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((v) => !v); setPaletteQuery(""); setPaletteIndex(0); return; }
      if (e.key === "Escape") { setPalette(false); setShowHelp(false); setSelected(null); return; }
      if (typing) return;
      if (e.key === "?") { setShowHelp((v) => !v); return; }
      if (e.key === "/") { e.preventDefault(); setView("list"); setTimeout(() => document.querySelector(".controls input")?.focus(), 50); return; }
      if (e.key.toLowerCase() === "n") { setEditingId(null); setForm(EMPTY); setShowForm(true); setView("list"); return; }
      if (pendingG) {
        pendingG = false;
        const map = { d:"dashboard", l:"list", k:"kanban", c:"calendar", o:"offers", a:"alerts", r:"referrals", s:"skills", t:"timeline", i:"interviews", e:"reports", g:"integrations" };
        if (map[e.key.toLowerCase()]) setView(map[e.key.toLowerCase()]);
        return;
      }
      if (e.key.toLowerCase() === "g") { pendingG = true; setTimeout(() => { pendingG = false; }, 900); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next); localStorage.setItem("tracker-theme", next);
    document.documentElement.dataset.theme = next;
  }
  async function login(e) {
    e.preventDefault();
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    if (res.ok) { setAuth({ authRequired: true, loggedIn: true }); notify("Welcome back, Alamdar"); load(); }
    else setError("Incorrect password");
  }

  const counts = useMemo(() => {
    const c = { total: apps.length };
    for (const k of STAGES) c[k] = apps.filter((a) => a.status === k).length;
    return c;
  }, [apps]);
  const appliedBase = (counts.applied || 0) + (counts.interview || 0) + (counts.offer || 0) + (counts.rejected || 0);
  const responseRate = appliedBase ? Math.round((((counts.interview || 0) + (counts.offer || 0)) / appliedBase) * 100) : 0;
  const sources = useMemo(() => [...new Set(apps.map((a) => a.source).filter(Boolean))], [apps]);

  const filtered = useMemo(() => {
    let rows = apps.filter((a) =>
      (!filter || a.status === filter) &&
      (!sourceFilter || a.source === sourceFilter) &&
      (!workFilter || (a.workType || "").toLowerCase() === workFilter.toLowerCase() || (a.location || "").toLowerCase().includes(workFilter.toLowerCase())) &&
      (!priorityFilter || (a.priority || "medium") === priorityFilter) &&
      (!search || JSON.stringify(a).toLowerCase().includes(search.toLowerCase())));
    const by = {
      date: (x, y) => (y.appliedDate || y.createdAt || "").localeCompare(x.appliedDate || x.createdAt || ""),
      company: (x, y) => x.company.localeCompare(y.company),
      priority: (x, y) => (PRIORITY_RANK[x.priority || "medium"] - PRIORITY_RANK[y.priority || "medium"]),
      match: (x, y) => matchScore(y).score - matchScore(x).score,
    };
    return [...rows].sort(by[sort] || by.date);
  }, [apps, search, filter, sourceFilter, workFilter, priorityFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const followUps = apps.filter((a) => a.status === "applied" && daysSince(a.appliedDate) > 7);
  const upcoming = apps.filter((a) => a.deadline && daysSince(a.deadline) <= 0 && daysSince(a.deadline) >= -14 && a.status !== "rejected")
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  const perDay = useMemo(() => {
    const map = {};
    apps.forEach((a) => { if (a.appliedDate) map[a.appliedDate] = (map[a.appliedDate] || 0) + 1; });
    return Object.entries(map).sort().slice(-14);
  }, [apps]);
  const maxDay = Math.max(1, ...perDay.map(([, n]) => n));

  async function save(e) {
    e.preventDefault();
    const res = await fetch("/api/applications", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingId ? { id: editingId, ...form } : form),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || "Save failed"); notify(data.error || "Save failed"); return; }
    setShowForm(false); setEditingId(null); setForm(EMPTY); notify(editingId ? "Job updated" : "Job added"); load();
  }
  async function setStage(app, status) {
    const appliedDate = status === "applied" && !app.appliedDate ? new Date().toISOString().slice(0, 10) : app.appliedDate;
    setApps((prev) => prev.map((a) => (a.id === app.id ? { ...a, status, appliedDate } : a)));
    const res = await fetch("/api/applications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: app.id, status, appliedDate }) });
    if (!res.ok) { notify("Could not update stage"); load(); return; }
    notify(`${app.company} → ${LABELS[status]}`); load();
  }
  async function remove(id) {
    if (!confirm("Remove this job?")) return;
    await fetch(`/api/applications?id=${id}`, { method: "DELETE" });
    setSelected(null); notify("Job removed"); load();
  }
  async function openDetail(app) {
    setSelected(app); setActivity([]);
    const res = await fetch(`/api/activity?applicationId=${app.id}`);
    const data = await res.json().catch(() => ({}));
    setActivity(data.activity || []);
  }
  function exportCsv() {
    const head = ["title", "company", "source", "status", "workType", "priority", "location", "salary", "stack", "tags", "appliedDate", "deadline", "nextStep", "contactName", "contactEmail", "url", "notes"];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [head.join(","), ...filtered.map((a) => head.map((h) => esc(a[h])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "job-applications-alamdar-hussain.csv"; a.click();
    notify("CSV exported");
  }
  function doImport() {
    if (!importUrl.trim()) return;
    const guess = guessFromUrl(importUrl.trim());
    setEditingId(null);
    setForm({ ...EMPTY, url: importUrl.trim(), ...guess });
    setShowForm(true); setView("list"); setImportUrl("");
    notify("Imported from URL — check title/company, then save");
  }
  async function bulkApply() {
    for (const id of selectedIds) {
      const app = apps.find((a) => a.id === id);
      if (app) await setStage(app, bulkStage);
    }
    setSelectedIds([]); notify(`Moved ${selectedIds.length} jobs to ${LABELS[bulkStage]}`);
  }
  const copy = async (text, label) => { await navigator.clipboard.writeText(text); notify(`${label} copied`); };

  if (auth.authRequired && !auth.loggedIn) {
    return (
      <>
      {preloader !== "done" && <Preloader leaving={preloader === "leaving"} />}
      <main className="login-wrap">
        <form className="form login" onSubmit={login}>
          <h1>Job Application Tracker</h1>
          <p className="meta">Alamdar Hussain · Private dashboard</p>
          {error && <p className="error">{error}</p>}
          <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
          <button type="submit">Login</button>
        </form>
      </main>
      </>
    );
  }

  const bar = (label, value, max) => (
    <div className="bar-row" key={label}>
      <span>{label}</span>
      <div className="bar-track"><div className="bar-fill" style={{ width: `${max ? Math.max(4, (value / max) * 100) : 0}%` }} /></div>
      <b>{value}</b>
    </div>
  );

  return (
    <>
      {preloader !== "done" && <Preloader leaving={preloader === "leaving"} />}
      <header className="hero">
        <div className="hero-main">
          <span className="logo-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V5a3 3 0 0 1 3-3h0a3 3 0 0 1 3 3v2M3 13h18"/></svg></span>
          <div className="hero-text">
            <h1>Job Application Tracker</h1>
            <div className="sub">Alamdar Hussain · Senior Full Stack Developer · Remote · Hybrid · Contract</div>
            <div className="sub hero-summary">{counts.applied || 0} submitted · {counts.interview || 0} interviews · {counts.to_apply || 0} ready to apply · {counts.shortlisted || 0} shortlisted · Response rate {responseRate}%</div>
          </div>
        </div>
        <div className="hero-actions">
          <button className="ghost" aria-label="Toggle theme" onClick={toggleTheme}>{theme === "dark" ? "☀" : "🌙"}<span className="btn-label"> {theme === "dark" ? "Light" : "Dark"}</span></button>
          <button className="ghost" aria-label="Search commands" onClick={() => { setPalette(true); setPaletteQuery(""); setPaletteIndex(0); }}>⌘K<span className="btn-label"> Search</span></button>
          <button className="ghost" aria-label="Export CSV" onClick={exportCsv}>⇩<span className="btn-label"> Export CSV</span></button>
          <button className="add-job" onClick={() => { setEditingId(null); setForm(EMPTY); setShowForm(!showForm); setView("list"); }}>+ Add job</button>
        </div>
      </header>

      <nav className="tabs" aria-label="Modules">
        {TABS.map(([v, l]) => (
          <button key={v} className={view === v ? "tab-active" : "ghost"} onClick={() => setView(v)}>{l}</button>
        ))}
        <span className="import-box">
          <input placeholder="Paste LinkedIn / Indeed job URL to import…" value={importUrl} onChange={(e) => setImportUrl(e.target.value)} />
          <button className="ghost" onClick={doImport}>Import</button>
        </span>
      </nav>

      <section className="stats">
        {[["Total", counts.total], ["Shortlisted", counts.shortlisted], ["To apply", counts.to_apply], ["Applied", counts.applied], ["Interview", counts.interview], ["Offer", counts.offer], ["Response rate", `${responseRate}%`]].map(([label, value]) => (
          <div className="stat" key={label}><b>{value || 0}</b><span>{label}</span></div>
        ))}
      </section>

      {(followUps.length > 0 || upcoming.length > 0) && (
        <section className="panel reminders">
          <h3>⏰ Follow-ups & deadlines</h3>
          {followUps.map((a) => <p key={a.id} className="meta">Follow up: <b>{a.title}</b> at {a.company} — applied {daysSince(a.appliedDate)} days ago, no interview yet. <button className="link" onClick={() => openDetail(a)}>Open</button></p>)}
          {upcoming.map((a) => <p key={a.id} className="meta">Deadline {a.deadline}: <b>{a.title}</b> at {a.company}. <button className="link" onClick={() => openDetail(a)}>Open</button></p>)}
        </section>
      )}

      {["dashboard","list","kanban","calendar"].includes(view) && (
      <div className="controls">
        <input placeholder="Search title, company, stack, tags…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="search-input" />
        <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
          <option value="">All stages</option>{STAGES.map((s) => <option key={s} value={s}>{LABELS[s]}</option>)}
        </select>
        <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
          <option value="">All sources</option>{sources.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={workFilter} onChange={(e) => setWorkFilter(e.target.value)}>
          <option value="">All work types</option><option>Remote</option><option>Hybrid</option><option>Contract</option>
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="">All priorities</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="date">Sort: newest applied</option><option value="company">Sort: company</option>
          <option value="priority">Sort: priority</option><option value="match">Sort: match score</option>
        </select>
      </div>
      )}

      <main>
        {error && <p className="error">{error}</p>}
        {loading && <div className="skeleton-wrap">{[1, 2, 3].map((i) => <div className="skeleton" key={i} />)}</div>}

        {showForm && (
          <form className="form" onSubmit={save}>
            <h3>{editingId ? "Edit job" : "Add job"}</h3>
            <div className="grid2">
              {["title", "company", "location", "salary", "stack", "url", "nextStep", "tags", "contactName", "contactEmail"].map((field) => (
                <label key={field}>{field}<input value={form[field]} required={field === "title" || field === "company"} onChange={(e) => setForm({ ...form, [field]: e.target.value })} /></label>
              ))}
              <label>source<select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>{["LinkedIn", "Indeed", "Company site", "Referral", "Other"].map((s) => <option key={s}>{s}</option>)}</select></label>
              <label>stage<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{STAGES.map((s) => <option key={s} value={s}>{LABELS[s]}</option>)}</select></label>
              <label>work type<select value={form.workType} onChange={(e) => setForm({ ...form, workType: e.target.value })}>{["Remote", "Hybrid", "Contract", "On-site"].map((s) => <option key={s}>{s}</option>)}</select></label>
              <label>priority<select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label>
              <label>applied date<input type="date" value={form.appliedDate} onChange={(e) => setForm({ ...form, appliedDate: e.target.value })} /></label>
              <label>deadline<input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></label>
            </div>
            <label>notes<textarea rows="3" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
            <div className="row"><button type="submit">Save</button><button type="button" className="ghost" onClick={() => setShowForm(false)}>Cancel</button></div>
          </form>
        )}

        {view === "dashboard" && !loading && (
          <div className="dash">
            <section className="panel"><h3>Pipeline funnel</h3>{STAGES.map((s) => bar(LABELS[s], counts[s] || 0, counts.total))}</section>
            <section className="panel"><h3>By source</h3>{sources.map((s) => bar(s, apps.filter((a) => a.source === s).length, counts.total))}</section>
            <section className="panel"><h3>Applications per day</h3>{perDay.length ? perDay.map(([d, n]) => bar(d, n, maxDay)) : <p className="meta">No applied dates yet.</p>}</section>
            <section className="panel"><h3>Top matches for Alamdar</h3>
              {[...apps].sort((a, b) => matchScore(b).score - matchScore(a).score).slice(0, 5).map((a) => (
                <p className="meta" key={a.id}><b>{matchScore(a).score}%</b> {a.title} · {a.company} <span className={`badge ${a.status}`}>{LABELS[a.status]}</span></p>
              ))}
            </section>
          </div>
        )}

        {view === "kanban" && (
          <div className="kanban">
            {STAGES.map((stage) => (
              <section key={stage} className="kanban-col"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { const id = Number(e.dataTransfer.getData("text/plain")); const app = apps.find((a) => a.id === id); if (app && app.status !== stage) setStage(app, stage); }}>
                <h3>{LABELS[stage]} ({filtered.filter((a) => a.status === stage).length})</h3>
                {filtered.filter((a) => a.status === stage).map((a) => (
                  <article key={a.id} className="card mini" draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", String(a.id))} onClick={() => openDetail(a)}>
                    <b>{a.title}</b><div className="meta">{a.company} · {matchScore(a).score}% match</div>
                    <div className="meta">{a.workType || a.location} {a.priority === "high" ? "· 🔥 High" : ""}</div>
                  </article>
                ))}
              </section>
            ))}
          </div>
        )}

        {view === "calendar" && (
          <section className="panel">
            <h3>Calendar — applied dates, deadlines & follow-ups</h3>
            {[...apps].filter((a) => a.appliedDate || a.deadline).sort((a, b) => (a.deadline || a.appliedDate).localeCompare(b.deadline || b.appliedDate)).map((a) => (
              <p className="meta" key={a.id}>
                {a.appliedDate && <>📨 Applied {a.appliedDate} </>}{a.deadline && <>⏳ Deadline {a.deadline} </>}
                — <b>{a.title}</b> at {a.company} <span className={`badge ${a.status}`}>{LABELS[a.status]}</span>
              </p>
            ))}
            {!apps.some((a) => a.appliedDate || a.deadline) && <p className="meta">No dates yet.</p>}
          </section>
        )}

        {view === "list" && (
          <>
            {selectedIds.length > 0 && (
              <div className="row panel">
                <span>{selectedIds.length} selected</span>
                <select value={bulkStage} onChange={(e) => setBulkStage(e.target.value)}>{STAGES.map((s) => <option key={s} value={s}>{LABELS[s]}</option>)}</select>
                <button onClick={bulkApply}>Move selected</button>
                <button className="ghost" onClick={() => setSelectedIds([])}>Clear</button>
              </div>
            )}
            {rows.map((a) => {
              const m = matchScore(a);
              return (
                <article className="card" key={a.id}>
                  <h3>
                    <input type="checkbox" checked={selectedIds.includes(a.id)} onChange={(e) => setSelectedIds(e.target.checked ? [...selectedIds, a.id] : selectedIds.filter((x) => x !== a.id))} />{" "}
                    <button className="link title-link" onClick={() => openDetail(a)}>{a.title}</button>
                    <span className={`badge ${a.status}`}>{LABELS[a.status]}</span>
                    <span className="badge match">{m.score}% match</span>
                    {a.priority === "high" && <span className="badge high">🔥 High</span>}
                  </h3>
                  <div className="meta">
                    <b>{a.company}</b> · {a.source}{a.workType ? ` · ${a.workType}` : ""}{a.location ? ` · ${a.location}` : ""}{a.salary ? ` · ${a.salary}` : ""}<br />
                    {a.stack && <>{a.stack}<br /></>}
                    {a.tags && <>Tags: {a.tags}<br /></>}
                    {a.appliedDate && <>Applied {a.appliedDate}<br /></>}
                    {a.deadline && <>Deadline {a.deadline}<br /></>}
                    {a.contactName && <>Contact: {a.contactName} {a.contactEmail}<br /></>}
                    {a.nextStep && <>Next: {a.nextStep}<br /></>}
                    {a.notes && <>{a.notes}<br /></>}
                    {a.url && <a href={a.url} target="_blank" rel="noreferrer">Open listing</a>}
                  </div>
                  <div className="row">
                    <select value={a.status} onChange={(e) => setStage(a, e.target.value)}>{STAGES.map((s) => <option key={s} value={s}>{LABELS[s]}</option>)}</select>
                    <button className="ghost" onClick={() => openDetail(a)}>Details</button>
                    <button className="ghost" onClick={() => { setEditingId(a.id); setForm({ ...EMPTY, ...a }); setShowForm(true); }}>Edit</button>
                    <button className="ghost" onClick={() => remove(a.id)}>Remove</button>
                  </div>
                </article>
              );
            })}
            {!loading && !rows.length && <p>No jobs match. Try clearing filters or add a job.</p>}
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
          </>
        )}
        {view === "interviews" && <Interviews apps={apps} notify={notify} />}
        {view === "contacts" && <Contacts apps={apps} notify={notify} />}
        {view === "documents" && <Documents apps={apps} notify={notify} />}
        {view === "tasks" && <Tasks apps={apps} notify={notify} />}
        {view === "companies" && <Companies apps={apps} notify={notify} />}
        {view === "analytics" && <Analytics apps={apps} notify={notify} />}
        {view === "ai" && <AiModule apps={apps} notify={notify} refreshApps={load} />}
        {view === "offers" && <Offers apps={apps} notify={notify} />}
        {view === "alerts" && <Alerts apps={apps} notify={notify} refreshApps={load} />}
        {view === "referrals" && <Referrals apps={apps} notify={notify} />}
        {view === "skills" && <Skills apps={apps} notify={notify} />}
        {view === "timeline" && <Timeline apps={apps} notify={notify} />}
        {view === "reports" && <Reports apps={apps} notify={notify} refreshApps={load} />}
        {view === "integrations" && <Integrations apps={apps} notify={notify} />}
        {view === "settings" && <Settings notify={notify} />}
      </main>

      {selected && (
        <div className="drawer-backdrop" onClick={() => setSelected(null)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <button className="ghost close" onClick={() => setSelected(null)}>✕</button>
            <h2>{selected.title}</h2>
            <p className="meta"><b>{selected.company}</b> · {selected.source} · {selected.workType || selected.location}<br />
              {selected.salary}<br />{selected.stack}<br />
              {selected.appliedDate && <>Applied {selected.appliedDate}<br /></>}
              {selected.deadline && <>Deadline {selected.deadline}<br /></>}
              {selected.contactName && <>Contact: {selected.contactName} {selected.contactEmail}<br /></>}
              {selected.nextStep && <>Next: {selected.nextStep}<br /></>}
              {selected.notes}<br />
              {selected.url && <a href={selected.url} target="_blank" rel="noreferrer">Open listing</a>}</p>
            <h3>Match score: {matchScore(selected).score}%</h3>
            <p className="meta">Matched skills: {matchScore(selected).hits.join(", ") || "none detected in stack/title"}</p>
            <div className="row">
              <select value={selected.status} onChange={(e) => { setStage(selected, e.target.value); setSelected({ ...selected, status: e.target.value }); }}>{STAGES.map((s) => <option key={s} value={s}>{LABELS[s]}</option>)}</select>
              <button className="ghost" onClick={() => { setEditingId(selected.id); setForm({ ...EMPTY, ...selected }); setShowForm(true); setSelected(null); setView("list"); }}>Edit</button>
              <button className="ghost" onClick={() => remove(selected.id)}>Remove</button>
            </div>
            <h3>Tailored cover letter</h3>
            <textarea readOnly rows="12" value={coverLetter(selected)} />
            <button onClick={() => copy(coverLetter(selected), "Cover letter")}>Copy cover letter</button>
            <h3>Interview prep</h3>
            <ol className="meta">{interviewPrep(selected).map((q, i) => <li key={i}>{q}</li>)}</ol>
            <button className="ghost" onClick={() => copy(interviewPrep(selected).join("\n"), "Interview prep")}>Copy prep questions</button>
            <h3>Activity timeline</h3>
            {activity.length ? activity.map((x) => <p className="meta" key={x.id}>{new Date(x.createdAt).toLocaleString()} — {x.action}: {x.detail}</p>) : <p className="meta">No activity recorded yet for this job.</p>}
          </aside>
        </div>
      )}

      
      {palette && (() => {
        const q = paletteQuery.toLowerCase();
        const actions = [
          ...TABS.map(([v,l]) => ({ label: `Go to ${l}`, hint: "tab", run: () => setView(v) })),
          { label: "Add new job", hint: "action · n", run: () => { setEditingId(null); setForm(EMPTY); setShowForm(true); setView("list"); } },
          { label: "Export CSV", hint: "action", run: exportCsv },
          { label: "Toggle light/dark", hint: "action", run: toggleTheme },
          { label: "Keyboard shortcuts help", hint: "?", run: () => setShowHelp(true) },
          ...apps.map((a) => ({ label: `${a.title} · ${a.company}`, hint: LABELS[a.status], run: () => openDetail(a) })),
        ].filter((x) => !q || x.label.toLowerCase().includes(q)).slice(0, 12);
        return (
          <div className="palette-backdrop" onClick={() => setPalette(false)}>
            <div className="palette" role="dialog" aria-label="Command palette" onClick={(e) => e.stopPropagation()}>
              <input autoFocus placeholder="Search jobs, tabs, actions… (↑↓ Enter, Esc)" value={paletteQuery}
                onChange={(e) => { setPaletteQuery(e.target.value); setPaletteIndex(0); }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setPaletteIndex((i) => Math.min(actions.length - 1, i + 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setPaletteIndex((i) => Math.max(0, i - 1)); }
                  if (e.key === "Enter" && actions[paletteIndex]) { actions[paletteIndex].run(); setPalette(false); }
                }} />
              <div className="palette-list">
                {actions.map((a, i) => (
                  <button key={a.label + i} className={i === paletteIndex ? "palette-item active" : "palette-item"}
                    onMouseEnter={() => setPaletteIndex(i)} onClick={() => { a.run(); setPalette(false); }}>
                    <span>{a.label}</span><span className="meta">{a.hint}</span>
                  </button>
                ))}
                {!actions.length && <p className="meta">No matches.</p>}
              </div>
            </div>
          </div>
        );
      })()}
      {showHelp && (
        <div className="palette-backdrop" onClick={() => setShowHelp(false)}>
          <div className="palette help" role="dialog" aria-label="Keyboard shortcuts" onClick={(e) => e.stopPropagation()}>
            <h3>Keyboard shortcuts</h3>
            <p className="meta">Ctrl/⌘+K — command palette<br />? — this help · Esc — close<br />n — new job · / — focus search<br />
            g then d/l/k/c/o/a/r/s/t/i/e — Dashboard/List/Kanban/Calendar/Offers/Alerts/Referrals/Skills/Timeline/Interviews/Reports</p>
            <button onClick={() => setShowHelp(false)}>Close</button>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
