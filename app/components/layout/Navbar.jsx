"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#tools", label: "Tools" },
  { href: "/blog", label: "Blog" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className={styles.navbar}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          <Image
            src="/logo-v2.png"
            alt=""
            width={28}
            height={28}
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
        </nav>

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
