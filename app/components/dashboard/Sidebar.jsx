"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "../../page.module.css";

const LINKS = [
  { href: "/dashboard", label: "Comment Scraper", short: "CS", match: "exact" },
  { href: "/dashboard/search-finder", label: "Search Finder", short: "SF", match: "prefix" },
  { href: "/dashboard/settings", label: "Settings", short: "S", match: "prefix" },
];

export default function Sidebar({ open = true, onToggle }) {
  const pathname = usePathname();

  return (
    <aside className={`${styles.sideRail} ${open ? "" : styles.sideRailCollapsed}`}>
      <div className={styles.sidebarHeader}>
        {open && (
          <div>
            <p className={styles.sidebarEyebrow}>Tool</p>
            <p className={styles.sidebarTitle}>Dashboard</p>
          </div>
        )}
        <button
          type="button"
          className={styles.sidebarToggle}
          onClick={onToggle}
          aria-expanded={open}
          aria-label={open ? "Minimize sidebar" : "Expand sidebar"}
          title={open ? "Minimize sidebar" : "Expand sidebar"}
        >
          {open ? "‹" : "›"}
        </button>
      </div>
      <nav className={styles.sidebarNav} aria-label="Dashboard">
        {LINKS.map((link) => {
          const active =
            link.match === "exact"
              ? pathname === link.href
              : pathname === link.href || pathname.startsWith(`${link.href}/`);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`${styles.sidebarLink} ${active ? styles.sidebarLinkActive : ""}`}
              aria-current={active ? "page" : undefined}
              title={link.label}
            >
              {open ? link.label : link.short}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
