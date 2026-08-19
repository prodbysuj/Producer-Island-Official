// The navigation bar shown at the top of every page (added in app/layout.js).
//
// Runs in the browser ("use client") because it reads the current URL in
// order to highlight the link you're on.
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#tools", label: "Tools" }, // jumps to a section of the home page
  { href: "/blog", label: "Blog" },
];

export default function Navbar() {
  // The path of the page being viewed, e.g. "/blog" or "/search-stats".
  const pathname = usePathname();

  /**
   * Should this link be shown as the current page?
   *
   * "/" has to match exactly, otherwise it would light up everywhere, since
   * every path starts with a slash. Other links also match their sub-pages,
   * so /blog/my-post still highlights "Blog".
   */
  function isLinkActive(href) {
    if (href === "/") return pathname === "/";

    return pathname.startsWith(href);
  }

  return (
    <header className={styles.navbar}>
      <div className={styles.inner}>
        {/* Logo + name, linking home. */}
        <Link href="/" className={styles.brand}>
          <Image
            src="/logo-v2.png"
            // Decorative: "Producer Island" is spelled out right next to it.
            alt=""
            width={28}
            height={28}
            className={styles.logo}
            // `priority` loads this immediately instead of lazily, since
            // it's visible the moment the page opens.
            priority
          />
          <span className={styles.brandText}>Producer Island</span>
        </Link>

        <nav className={styles.links}>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`${styles.link} ${isLinkActive(link.href) ? styles.active : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* A plain <a>, not <Link>: this leaves the site entirely. */}
        <a
          href="https://discord.gg/yDV4ueSyJB"
          target="_blank"
          rel="noreferrer"
          className={styles.community}
        >
          Join Our Community
        </a>
      </div>
    </header>
  );
}
