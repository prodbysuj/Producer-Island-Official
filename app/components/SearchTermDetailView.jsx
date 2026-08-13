import Link from "next/link";
import { formatAge } from "../lib/search-stats";
import { formatCount } from "../utils/formatters";
import SearchTermVideoTable from "./SearchTermVideoTable";
import styles from "./search-stats.module.css";

export default function SearchTermDetailView({ detail }) {
  const { term, categoryLabel, stats, videos } = detail;

  return (
    <div className={styles.page}>
      <header className={styles.detailHeader}>
        <Link href="/search-stats" className={styles.backLink}>
          ← Search Stats
        </Link>

        <div className={styles.detailTitleBlock}>
          <span className={styles.detailCategory}>{categoryLabel}</span>
          <h1 className={styles.title}>{term}</h1>
        </div>

        <div className={styles.detailStats}>
          <div className={styles.detailStat}>
            <span className={styles.detailStatLabel}>Avg Age</span>
            <span className={styles.detailStatValue}>
              {formatAge(stats.avgAgeDays)}
            </span>
          </div>
          <div className={styles.detailStat}>
            <span className={styles.detailStatLabel}>Avg Sub Count</span>
            <span className={styles.detailStatValue}>
              {formatCount(stats.avgSubCount)}
            </span>
          </div>
          <div className={styles.detailStat}>
            <span className={styles.detailStatLabel}>Avg Comments</span>
            <span className={styles.detailStatValue}>
              {formatCount(stats.avgComments)}
            </span>
          </div>
          <div className={styles.detailStat}>
            <span className={styles.detailStatLabel}>Avg Likes</span>
            <span className={styles.detailStatValue}>
              {formatCount(stats.avgLikes)}
            </span>
          </div>
          <div className={styles.detailStat}>
            <span className={styles.detailStatLabel}>Avg Views</span>
            <span className={`${styles.detailStatValue} ${styles.numHighlight}`}>
              {formatCount(stats.avgViews)}
            </span>
          </div>
        </div>
      </header>

      <SearchTermVideoTable videos={videos} />
    </div>
  );
}
