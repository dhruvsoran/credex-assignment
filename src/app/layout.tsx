import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { SITE_NAME, siteUrl } from "@/lib/site";
import "./globals.css";

const archivo = localFont({
  src: "../../assets/fonts/archivo-variable.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  variable: "--font-archivo",
  display: "swap",
});

const description =
  "Describe your LLM workload and see what it costs, which cheaper models fit, and what caching, batch and routing would save. Free, no login.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE_NAME}: find out what your LLM bill should be`, template: `%s | ${SITE_NAME}` },
  description,
  openGraph: { siteName: SITE_NAME, type: "website", title: "Stop paying frontier prices to tag tickets", description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#e9eef2" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="site-head">
          <div className="wrap">
            <Link href="/" className="brand">
              {SITE_NAME}
            </Link>
            <span className="by">by Meterline</span>
            <Link href="/method">Prices and method</Link>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-foot">
          <div className="wrap">
            <span>Meterline is a fictional company, created for a hiring assignment.</span>
            <Link href="/method">Prices and method</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
