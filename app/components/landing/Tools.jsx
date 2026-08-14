import Link from "next/link";
import styles from "../../landing.module.css";

export default function Tools() {
  return (
    <section id="tools" className={styles.tools}>
      <h2 className={styles.sectionTitle}>Tools</h2>
      <div className={styles.toolGrid}>
        <Link href="/artist-finder" className={styles.toolCard}>
          <div className={styles.toolHeader}>
            <h3 className={styles.toolName}>Artist Finder</h3>
            <span className={styles.toolBadge}>Live</span>
          </div>
          <p className={styles.toolTagline}>
            Discover musicians hiding in YouTube comments
          </p>
          <p className={styles.toolDescription}>
            Scan any video&apos;s comment section, screen every
            commenter&apos;s channel, and surface the ones that are actually
            making music.
          </p>
          <span className={styles.toolLink}>Open tool →</span>
        </Link>

        <Link href="/search-stats" className={styles.toolCard}>
          <div className={styles.toolHeader}>
            <h3 className={styles.toolName}>Search Term Stats</h3>
            <span className={styles.toolBadge}>Live</span>
          </div>
          <p className={styles.toolTagline}>
            Market-style stats for YouTube type-beat search terms
          </p>
          <p className={styles.toolDescription}>
            Browse average age, channel size, and engagement metrics across
            mainstream artists, subgenres, moods, and more.
          </p>
          <span className={styles.toolLink}>Open tool →</span>
        </Link>
      </div>
    </section>
  );
}
