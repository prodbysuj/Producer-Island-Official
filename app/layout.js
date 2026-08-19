// The root layout: the outermost shell every page on the site renders inside.
//
// Whatever page the visitor lands on arrives here as `children`, so anything
// added around it (the navbar, fonts, global CSS) applies site-wide.

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/layout/Navbar";

// next/font downloads these at build time and serves them from our own
// domain, so there's no request to Google when someone visits.
// `variable` exposes each font as a CSS custom property that the stylesheets
// refer to as var(--font-geist-sans).
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"], // only ship the Latin characters
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Default page metadata. Individual pages can override any of this by
// exporting their own `metadata` object.
export const metadata = {
  // metadataBase turns relative URLs like "/logo-v2.png" into absolute ones
  // for social previews. Set NEXT_PUBLIC_SITE_URL in production so those
  // point at the real domain instead of the deployment's default address.
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : undefined,
  title: "Producer Island",
  description:
    "The toolkit for producers who move fast — find talent, mine data, and build your next record.",
};

export default function RootLayout({ children }) {
  return (
    // This is the real <html> tag of the page. lang="en" tells browsers and
    // screen readers the site is in English.
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        {/* The navbar is outside {children}, so it shows on every page. */}
        <Navbar />
        {children}
      </body>
    </html>
  );
}
