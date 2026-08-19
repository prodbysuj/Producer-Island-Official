// Page title for /search-stats.
//
// Anything placed inside <SearchStatsHeader>...</SearchStatsHeader> arrives
// here as the `children` prop and is rendered under the title. That's how
// the category tabs end up inside this header.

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
