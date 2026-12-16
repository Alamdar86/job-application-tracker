// Author: Alamdar Hussain
export const metadata = {
  title: "Job Application Tracker — Premium pipeline for serious job seekers | Alamdar Hussain",
  description: "Track remote, hybrid and contract applications with kanban, offers comparison, job alerts inbox, referrals, skill-gap analysis, AI cover letters, reports and PWA. Built by Alamdar Hussain, Senior Full Stack Developer.",
  authors: [{ name: "Alamdar Hussain" }],
  openGraph: {
    title: "Job Application Tracker by Alamdar Hussain",
    description: "Premium job pipeline: dashboard, kanban, offers, alerts, referrals, skills, timeline, reports, AI tools.",
    type: "website",
  },
};
const FEATURES = [
  ["Pipeline dashboard", "KPIs, funnel, response rate, top matches and weekly goal progress."],
  ["Kanban + List + Calendar + Timeline", "Drag jobs between stages, paginate, and see every date in one timeline."],
  ["Offers & negotiation", "Compare total compensation, calculate counter-offers, generate negotiation scripts."],
  ["Job Alerts inbox", "Review new matches and approve them into your pipeline without duplicates."],
  ["Referrals, contacts, interviews", "Track referrers, recruiters, rounds, feedback and interview scorecards."],
  ["Skill gap & learning plan", "See what your target jobs demand vs your skills, then close the gaps."],
  ["AI tools", "Cover letters, mock interviews, follow-up emails — grounded in your real background."],
  ["Reports, backup & data quality", "Printable weekly report, JSON backup/restore, duplicate detection."],
  ["PWA + bookmarklet", "Install it, save jobs in one click, get browser notifications."],
];
export default function Welcome() {
  return (
    <main className="welcome">
      <section className="hero welcome-hero">
        <div>
          <h1>Job Application Tracker</h1>
          <p className="sub">The premium pipeline for remote, hybrid and contract job seekers — built by Alamdar Hussain, Senior Full Stack Developer, Dubai.</p>
          <div className="row">
            <a className="button-link welcome-cta" href="/">Open the app</a>
            <a className="button-link" href="/portfolio">Author portfolio</a>
          </div>
        </div>
      </section>
      <section className="dash welcome-grid">
        {FEATURES.map(([title, text]) => (
          <article className="panel" key={title}><h3>{title}</h3><p className="meta">{text}</p></article>
        ))}
      </section>
      <section className="panel">
        <h3>Pricing</h3>
        <div className="dash">
          <div className="card mini"><b>Free</b><p className="meta">Personal tracker: pipeline, kanban, offers, alerts, reports, PWA. Current live app.</p></div>
          <div className="card mini"><b>Pro — coming soon</b><p className="meta">Multi-user accounts, teams, real AI, Gmail/Calendar sync, file uploads, custom domain. Pricing to be announced; no checkout is active yet.</p></div>
        </div>
        <p className="meta">Author: Alamdar Hussain · Next.js + PostgreSQL (Neon) · Hosted on Vercel</p>
      </section>
    </main>
  );
}
