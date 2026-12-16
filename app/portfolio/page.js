// Author: Alamdar Hussain
import { pool, ensureDb } from "../../lib/db";
export const dynamic = "force-dynamic";
export const metadata = { title: "Alamdar Hussain — Senior Full Stack Developer", description: "Senior Full Stack Developer in Dubai, UAE. React, Next.js, Node.js, TypeScript, Laravel, PostgreSQL, AWS, SEO.", authors: [{ name: "Alamdar Hussain" }] };

export default async function Portfolio() {
  let total = 0, applied = 0;
  try {
    await ensureDb();
    const r = await pool.query("SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE status IN ('applied','interview','offer'))::int AS applied FROM applications");
    total = r.rows[0].total; applied = r.rows[0].applied;
  } catch { /* portfolio renders without stats */ }
  const skills = ["React", "Next.js", "Node.js", "TypeScript", "Angular", "Vue.js", "Laravel / PHP", "WordPress", "Shopify", "PostgreSQL", "MySQL", "MongoDB", "AWS", "SEO & Core Web Vitals"];
  return (
    <main style={{ maxWidth: 880, margin: "0 auto", padding: "48px 20px", fontFamily: "system-ui, sans-serif" }}>
      <p style={{ letterSpacing: 2, textTransform: "uppercase", opacity: 0.7 }}>Dubai, UAE · Remote · Hybrid · Contract</p>
      <h1 style={{ fontSize: 44, margin: "8px 0" }}>Alamdar Hussain</h1>
      <h2 style={{ fontWeight: 500, opacity: 0.85 }}>Senior Full Stack Developer</h2>
      <p>8+ years building web applications, dashboards, e-commerce platforms and APIs. Currently Senior Full Stack Developer at LEOS International LLC, Dubai (since February 2023); previously White &amp; Co Real Estate and Medicare MSO. Available immediately, no visa sponsorship needed, fluent in Arabic and English.</p>
      <h3>Core skills</h3>
      <p>{skills.map((s) => <span key={s} style={{ display: "inline-block", border: "1px solid #475569", borderRadius: 999, padding: "4px 12px", margin: "0 6px 8px 0" }}>{s}</span>)}</p>
      <h3>Job search at a glance</h3>
      <p>{total} roles tracked · {applied} applications submitted through this tracker.</p>
      <p><a href="https://www.linkedin.com/in/alamdar-developer" target="_blank" rel="noreferrer">LinkedIn</a> · <a href="https://github.com/Alamdar86" target="_blank" rel="noreferrer">GitHub</a></p>
      <p style={{ opacity: 0.6, marginTop: 40 }}>Author: Alamdar Hussain</p>
    </main>
  );
}
