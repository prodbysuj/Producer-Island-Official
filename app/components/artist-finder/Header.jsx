import styles from "../../page.module.css";

export default function Header() {
  return (
    <header className={styles.brand}>
      <h1 className={styles.title}>Artist Finder</h1>
      <p className={styles.subtitle}>
        Find musicians in a video&apos;s comment section
      </p>
    </header>
  );
}
