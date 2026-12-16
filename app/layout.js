import "./globals.css";

// Author: Alamdar Hussain
export const metadata = {
  title: "Job Application Tracker — Alamdar Hussain",
  description: "Premium remote, hybrid and contract job application tracker by Alamdar Hussain. Next.js + PostgreSQL on Vercel.",
  authors: [{ name: "Alamdar Hussain" }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <body>{children}</body>
    </html>
  );
}
