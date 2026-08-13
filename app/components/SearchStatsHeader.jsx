import styles from "./search-stats.module.css";

export default function SearchStatsHeader({ children }) {
  return (
    <header className={styles.header}>
      <div className={styles.titleBlock}>
        <h1 className={styles.title}>Search Stats</h1>
      </div>

      {children}
    </header>
  );
}
