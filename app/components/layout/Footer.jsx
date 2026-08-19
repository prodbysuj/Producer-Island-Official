// The footer used at the bottom of the home page and the blog pages.

import Link from "next/link";
import styles from "../../landing.module.css";

// Every link in the footer, in the order they appear.
const FOOTER_LINKS = [
  { href: "/terms-and-conditions", label: "Terms and Conditions" },
  { href: "https://discord.gg/yDV4ueSyJB", label: "Community" },
  { href: "https://www.linkedin.com/company/109883414", label: "LinkedIn" },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <span>Producer Island</span>
      <span className={styles.footerMuted}>Tools for the modern producer</span>

      {/* <Link> renders a normal <a> tag, so it works for the outside links
          here too — it just adds Next.js's faster navigation for the
          internal one. */}
      {FOOTER_LINKS.map((link) => (
        <Link key={link.href} href={link.href} className={styles.footerLink}>
          {link.label}
        </Link>
      ))}
    </footer>
  );
}
