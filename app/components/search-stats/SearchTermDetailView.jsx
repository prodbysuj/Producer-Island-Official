// The page shown for one search term, e.g. /search-stats/drake-type-beat.
//
// Layout, top to bottom:
//   back link -> category + title -> average stats | closest niches
//   -> popular tags

import Link from "next/link";
import { formatAge } from "../../lib/search-stats";
import { formatCount } from "../../utils/formatters";
import SearchTermNiches from "./SearchTermNiches";
import SearchTermTags from "./SearchTermTags";
import styles from "./search-stats.module.css";

/**
 * One labelled number in the stats row.
 *
 * All four boxes look the same apart from their text, so they share this
 * small component instead of repeating the same markup four times.
 * `highlight` turns the value green for the headline stat.
 */
function DetailStat({ label, value, highlight = false }) {
  const valueClassName = highlight
    ? `${styles.detailStatValue} ${styles.numHighlight}`
    : styles.detailStatValue;

  return (
    <div className={styles.detailStat}>
      <span className={styles.detailStatLabel}>{label}</span>
      <span className={valueClassName}>{value}</span>
    </div>
  );
}

export default function SearchTermDetailView({ detail }) {
  // `detail` comes from getTermDetail() in app/lib/search-stats.js.
  const { term, categoryLabel, stats, tags, niches } = detail;

  return (
    <div className={styles.page}>
      <header className={styles.detailHeader}>
        {/* <Link> is Next.js's version of <a>: it swaps the page in without
            a full browser reload. */}
        <Link href="/search-stats" className={styles.backLink}>
          ← Search Stats
        </Link>

        <div className={styles.detailTitleBlock}>
          <span className={styles.detailCategory}>{categoryLabel}</span>
          <h1 className={styles.title}>{term}</h1>
        </div>

        {/* Averages on the left, closest niches on the right. */}
        <div className={styles.detailMetaRow}>
          <div className={styles.detailStats}>
            <DetailStat label="Avg Age" value={formatAge(stats.avgAgeDays)} />
            <DetailStat
              label="Avg Sub Count"
              value={formatCount(stats.avgSubCount)}
            />
            <DetailStat
              label="Avg Comments"
              value={formatCount(stats.avgComments)}
            />
            <DetailStat
              label="Avg Views"
              value={formatCount(stats.avgViews)}
              highlight
            />
          </div>

          <SearchTermNiches niches={niches} />
        </div>
      </header>

      <SearchTermTags tags={tags} />
    </div>
  );
}
