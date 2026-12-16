import "./globals.css";

// Author: Alamdar Hussain
export const metadata = {
  title: "Job Application Tracker — Alamdar Hussain",
  description: "Premium remote, hybrid and contract job application tracker by Alamdar Hussain. Next.js + PostgreSQL on Vercel.",
  authors: [{ name: "Alamdar Hussain" }],
  manifest: "/manifest.json",
  icons: { icon: "/icon.svg" },
};

export const viewport = { themeColor: "#0f172a", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <body>{children}</body>
    </html>
  );
}
