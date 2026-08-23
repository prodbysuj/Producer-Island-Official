import styles from "../../page.module.css";

export default function Header() {
  return (
    <header className={styles.brand}>
      <h1 className={styles.title}>Artist Finder</h1>
    </header>
  );
}
