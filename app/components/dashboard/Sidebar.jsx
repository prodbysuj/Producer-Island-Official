"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "../../page.module.css";

const LINKS = [
  { href: "/dashboard", label: "Finder", match: "exact" },
  { href: "/dashboard/settings", label: "Settings", match: "prefix" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className={styles.sideRail}>
      <div className={styles.sidebarHeader}>
        <p className={styles.sidebarEyebrow}>Tool</p>
        <p className={styles.sidebarTitle}>Dashboard</p>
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
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
