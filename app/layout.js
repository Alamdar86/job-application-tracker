import "./globals.css";

export const metadata = {
  title: "Job Application Tracker — Alamdar Hussain",
  description: "Remote, hybrid and contract job application tracker built with Next.js and PostgreSQL.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
