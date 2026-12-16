"use client";
// Author: Alamdar Hussain
import { useEffect, useMemo, useState } from "react";

const today = () => new Date().toISOString().slice(0, 10);
const num = (v) => Number(v) || 0;
const money = (v, c = "") => `${c} ${num(v).toLocaleString()}`.trim();
async function api(path, method = "GET", body) {
  const r = await fetch(path, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
  const d = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, data: d };
}
function useCollection(path, key) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  async function reload() { const { data } = await api(path); setItems(data[key] || []); setLoaded(true); }
  useEffect(() => { reload(); }, []);
  return { items, reload, loaded };
}
function GenericCrud({ title, path, collectionKey, fields, empty, notify, apps, renderItem, extra, transform }) {
  const { items, reload, loaded } = useCollection(path, collectionKey);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [show, setShow] = useState(false);
  async function save(e) {
    e.preventDefault();
    let payload = { ...form };
    if (payload.applicationId) payload.applicationId = Number(payload.applicationId);
    if (transform) payload = transform(payload);
    const { ok, data } = await api(path, editing ? "PATCH" : "POST", editing ? { id: editing, ...payload } : payload);
    if (!ok) { notify(data.error || "Save failed"); return; }
    setShow(false); setEditing(null); setForm(empty); notify(`${title} saved`); reload();
  }
  async function remove(id) { if (!confirm("Delete this record?")) return; await api(`${path}?id=${id}`, "DELETE"); notify("Deleted"); reload(); }
  return (
    <section className="panel module">
      <div className="row between"><h3>{title} ({items.length})</h3>
        <button onClick={() => { setEditing(null); setForm(empty); setShow(!show); }}>+ Add</button></div>
      {extra && extra(items, reload)}
      {show && (
        <form className="form" onSubmit={save}><div className="grid2">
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
              ) : f.type === "checkbox" ? (
                <input type="checkbox" checked={Boolean(form[f.name])} onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })} />
              ) : f.type === "textarea" ? (
                <textarea rows="3" value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
              ) : (
                <input type={f.type || "text"} required={f.required} value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
              )}
            </label>
          ))}
        </div><div className="row"><button type="submit">Save</button><button type="button" className="ghost" onClick={() => setShow(false)}>Cancel</button></div></form>
      )}
      {!loaded && <p className="meta">Loading…</p>}
      {loaded && !items.length && <p className="meta">Nothing here yet — add your first record.</p>}
      <div className="module-list">
        {items.map((item) => (
          <article className="card mini" key={item.id}>
            {renderItem(item, reload)}
            <div className="row">
              <button className="ghost" onClick={() => { setEditing(item.id); setForm({ ...empty, ...item, deadline: item.deadline ? String(item.deadline).slice(0, 10) : "", lastContacted: item.lastContacted ? String(item.lastContacted).slice(0, 10) : "" }); setShow(true); }}>Edit</button>
              <button className="ghost" onClick={() => remove(item.id)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
const jobLabel = (apps, id) => { const a = apps.find((x) => x.id === id); return a ? `${a.title} · ${a.company}` : ""; };

export function Offers({ apps, notify }) {
  const [calc, setCalc] = useState({ current: "", target: "", counter: "", company: "", title: "" });
  const annual = (o) => num(o.baseSalary) * 12 + num(o.bonus);
  const uplift = calc.current && calc.counter ? Math.round(((num(calc.counter) - num(calc.current)) / num(calc.current)) * 100) : 0;
  const script = `Dear ${calc.company || "[Company]"} team,\n\nThank you for the offer for ${calc.title || "the role"}. I am very excited about joining and contributing as a Senior Full Stack Developer — I bring 8+ years of experience, currently at LEOS International in Dubai since 2023, across React, Next.js, Node.js, TypeScript, Laravel, Shopify/WordPress, PostgreSQL and AWS, and I can start immediately with no visa sponsorship needed.\n\nBased on the scope of the role and market rates for senior full-stack roles, I was hoping we could meet at ${calc.counter ? money(calc.counter) + " per month" : "[target]"}${calc.target ? ` (my target range is around ${money(calc.target)})` : ""}. I am flexible on the overall package structure — base, bonus, remote/hybrid flexibility and review timeline all matter to me — and I would love to find terms that work for both sides.\n\nThank you again for considering me. I look forward to your thoughts.\n\nKind regards,\nAlamdar Hussain`;
  return (
    <div className="module-stack">
      <GenericCrud title="Offers" path="/api/offers" collectionKey="offers" notify={notify} apps={apps}
        empty={{ applicationId: "", company: "", title: "", baseSalary: "", currency: "AED", bonus: "", benefits: "", workType: "Remote", location: "", visa: "", deadline: "", notes: "", status: "considering" }}
        transform={(p) => ({ ...p, baseSalary: p.baseSalary === "" ? null : Number(p.baseSalary), bonus: p.bonus === "" ? null : Number(p.bonus) })}
        fields={[
          { name: "company", label: "Company", required: true }, { name: "title", label: "Title" },
          { name: "applicationId", label: "Linked job", type: "job" },
          { name: "baseSalary", label: "Base salary (monthly)", type: "number" },
          { name: "currency", label: "Currency", type: "select", options: ["AED", "USD", "EUR", "GBP", "SAR"] },
          { name: "bonus", label: "Annual bonus", type: "number" },
          { name: "workType", label: "Work type", type: "select", options: ["Remote", "Hybrid", "Contract", "On-site"] },
          { name: "location", label: "Location" }, { name: "visa", label: "Visa / sponsorship" },
          { name: "deadline", label: "Decision deadline", type: "date" },
          { name: "status", label: "Status", type: "select", options: ["considering", "negotiating", "accepted", "declined", "expired"] },
          { name: "benefits", label: "Benefits", type: "textarea" }, { name: "notes", label: "Notes", type: "textarea" },
        ]}
        extra={(items) => items.length > 0 && (() => {
          const best = [...items].sort((a, b) => annual(b) - annual(a))[0];
          return (
            <div className="table-wrap"><h4>Comparison — total compensation (annualised: monthly base × 12 + annual bonus)</h4>
              <table className="compare"><thead><tr><th>Company</th><th>Title</th><th>Monthly base</th><th>Annual bonus</th><th>Total / year</th><th>Work</th><th>Visa</th><th>Status</th></tr></thead>
                <tbody>{[...items].sort((a, b) => annual(b) - annual(a)).map((o) => (
                  <tr key={o.id} className={o.id === best.id ? "best-offer" : ""}>
                    <td>{o.company} {o.id === best.id && <span className="badge offer">Best total</span>}</td><td>{o.title}</td>
                    <td>{money(o.baseSalary, o.currency)}</td><td>{money(o.bonus, o.currency)}</td><td><b>{money(annual(o), o.currency)}</b></td>
                    <td>{o.workType} {o.location}</td><td>{o.visa || "—"}</td><td>{o.status}</td>
                  </tr>))}</tbody></table>
              <p className="meta">Currencies are not converted — compare within the same currency, and weigh benefits, visa, flexibility and growth alongside cash.</p></div>
          );
        })()}
        renderItem={(o) => (<><b>{o.company}</b> — {o.title} <span className="badge offer">{o.status}</span>
          <div className="meta">{jobLabel(apps, o.applicationId)}<br />Base {money(o.baseSalary, o.currency)}/mo · Bonus {money(o.bonus, o.currency)}/yr · <b>Total {money(annual(o), o.currency)}/yr</b><br />
          {o.workType} {o.location} {o.visa && `· Visa: ${o.visa}`}{o.deadline && <><br />Decision deadline: {String(o.deadline).slice(0, 10)}</>}
          {o.benefits && <><br />Benefits: {o.benefits}</>}{o.notes && <><br />{o.notes}</>}</div></>)} />
      <section className="panel module"><h3>Salary negotiation calculator & script</h3>
        <div className="grid2">
          {[["company", "Company"], ["title", "Role title"], ["current", "Offered / current monthly"], ["target", "Target monthly"], ["counter", "Counter monthly"]].map(([k, label]) => (
            <label key={k}>{label}<input type={["current", "target", "counter"].includes(k) ? "number" : "text"} value={calc[k]} onChange={(e) => setCalc({ ...calc, [k]: e.target.value })} /></label>
          ))}
        </div>
        <p className="meta">Counter vs offered: <b>{uplift}% uplift</b>{calc.counter ? ` · Annualised counter: ${money(num(calc.counter) * 12)}` : ""}{calc.target && calc.counter ? ` · Gap to target: ${money(num(calc.target) - num(calc.counter))}/mo` : ""}</p>
        <textarea readOnly rows="11" value={script} />
        <button className="ghost" onClick={async () => { await navigator.clipboard.writeText(script); notify("Negotiation script copied"); }}>Copy script</button>
      </section>
    </div>
  );
}

export function Alerts({ apps, notify, refreshApps }) {
  async function approve(alert, status) {
    const { ok, status: code, data } = await api("/api/applications", "POST", {
      title: alert.title, company: alert.company || "Unknown", source: alert.source || "Other",
      status, url: alert.url || "", stack: alert.stack || "", workType: "Remote",
      appliedDate: status === "applied" ? today() : "", notes: `Approved from Job Alerts inbox. ${alert.notes || ""}`.trim(),
      nextStep: status === "applied" ? "Wait for response / follow up in 7 days" : "Apply",
    });
    if (!ok && code !== 409) { notify(data.error || "Could not create application"); return; }
    await api("/api/alerts", "PATCH", { id: alert.id, status: code === 409 ? "approved" : status === "applied" ? "applied" : "approved" });
    notify(code === 409 ? "Already tracked — alert marked approved" : `Added to pipeline as ${status === "applied" ? "Applied" : "To apply"}`);
    refreshApps && refreshApps();
  }
  return <GenericCrud title="Job Alerts Inbox" path="/api/alerts" collectionKey="alerts" notify={notify} apps={apps}
    empty={{ title: "", company: "", source: "LinkedIn", url: "", stack: "", matchScore: "", status: "pending", notes: "" }}
    transform={(p) => ({ ...p, matchScore: p.matchScore === "" ? null : Number(p.matchScore) })}
    fields={[
      { name: "title", label: "Title", required: true }, { name: "company", label: "Company" },
      { name: "source", label: "Source", type: "select", options: ["LinkedIn", "Indeed", "Company site", "Referral", "Other"] },
      { name: "url", label: "URL" }, { name: "stack", label: "Stack" },
      { name: "matchScore", label: "Match score %", type: "number" },
      { name: "status", label: "Status", type: "select", options: ["pending", "approved", "rejected", "applied"] },
      { name: "notes", label: "Notes", type: "textarea" },
    ]}
    extra={(items) => <p className="meta">{items.filter((i) => i.status === "pending").length} pending review. Approving creates a pipeline job without duplicates. Muse's daily applying can drop new matches here for your approval.</p>}
    renderItem={(a, reload) => (<><b>{a.title}</b> <span className={`badge ${a.status === "pending" ? "to_apply" : a.status === "rejected" ? "rejected" : "applied"}`}>{a.status}</span>
      {a.matchScore != null && <span className="badge match">{a.matchScore}% match</span>}
      <div className="meta">{a.company} · {a.source}<br />{a.stack}{a.notes && <><br />{a.notes}</>}{a.url && <><br /><a href={a.url} target="_blank" rel="noreferrer">Open listing</a></>}</div>
      {a.status === "pending" && <div className="row">
        <button onClick={async () => { await approve(a, "to_apply"); reload(); }}>Approve → To apply</button>
        <button className="ghost" onClick={async () => { await approve(a, "applied"); reload(); }}>Approve → Applied</button>
        <button className="ghost" onClick={async () => { await api("/api/alerts", "PATCH", { id: a.id, status: "rejected" }); notify("Alert rejected"); reload(); }}>Reject</button>
      </div>}</>)} />;
}

export function Referrals({ apps, notify }) {
  return <GenericCrud title="Referrals" path="/api/referrals" collectionKey="referrals" notify={notify} apps={apps}
    empty={{ name: "", company: "", applicationId: "", status: "asked", thanked: false, notes: "", lastContacted: "" }}
    fields={[
      { name: "name", label: "Referrer name", required: true }, { name: "company", label: "Company" },
      { name: "applicationId", label: "Linked job", type: "job" },
      { name: "status", label: "Status", type: "select", options: ["asked", "agreed", "submitted", "interviewing", "hired", "declined"] },
      { name: "thanked", label: "Thanked", type: "checkbox" },
      { name: "lastContacted", label: "Last contacted", type: "date" }, { name: "notes", label: "Notes", type: "textarea" },
    ]}
    renderItem={(r, reload) => (<><b>{r.name}</b> <span className="badge match">{r.status}</span>
      {r.thanked ? <span className="badge applied">Thanked ✓</span> : <span className="badge to_apply">Thank-you pending</span>}
      <div className="meta">{r.company}<br />{jobLabel(apps, r.applicationId)}
      {r.lastContacted && <><br />Last contacted {String(r.lastContacted).slice(0, 10)}</>}{r.notes && <><br />{r.notes}</>}</div>
      {!r.thanked && <div className="row"><button className="ghost" onClick={async () => {
        const text = `Hi ${r.name}, thank you so much for referring me${r.company ? ` at ${r.company}` : ""}. I really appreciate you putting my name forward — please let me know if I can return the favour. I will keep you posted on how it goes.\n\nWarm regards,\nAlamdar Hussain`;
        await navigator.clipboard.writeText(text); notify("Thank-you message copied");
      }}>Copy thank-you message</button>
      <button className="ghost" onClick={async () => { await api("/api/referrals", "PATCH", { id: r.id, thanked: true, lastContacted: today() }); notify("Marked thanked"); reload(); }}>Mark thanked</button></div>}</>)} />;
}
