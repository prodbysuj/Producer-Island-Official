"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/artist-finder", label: "Artist Finder" },
  { href: "https://discord.gg/yDV4ueSyJB", label: "Community" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className={styles.navbar}>
      <Link href="/" className={styles.brand}>
        <Image
          src="/logo-v2.png"
          alt=""
          width={32}
          height={32}
          className={styles.logo}
          priority
        />
        <span className={styles.brandText}>Producer Island</span>
      </Link>

      <nav className={styles.links}>
        {NAV_LINKS.map((link) => {
          const isActive =
            link.href === "/"
              ? pathname === "/"
              : pathname.startsWith(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`${styles.link} ${isActive ? styles.active : ""}`}
            >
              {link.label}
            </Link>
          );
        })}
        <a
          href="https://discord.gg/yDV4ueSyJB"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.link}
        >
          Community
        </a>
      </nav>
    </header>
  );
}
