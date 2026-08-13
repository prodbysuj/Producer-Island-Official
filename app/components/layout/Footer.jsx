import Link from "next/link";
import styles from "../../landing.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <span>Producer Island</span>
      <span className={styles.footerMuted}>Tools for the modern producer</span>
      <Link href="/terms-and-conditions" className={styles.footerLink}>
        Terms and Conditions
      </Link>
      <Link href="https://discord.gg/yDV4ueSyJB" className={styles.footerLink}>
        Community
      </Link>
      <Link href="https://www.linkedin.com/company/109883414" className={styles.footerLink}>
        LinkedIn
      </Link>
    </footer>
  );
}
