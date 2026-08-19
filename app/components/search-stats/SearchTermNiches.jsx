// The "Closest Niches" row that sits beside the average stats.
//
// These are the search terms whose tags most resemble the current term's,
// worked out by getClosestNiches() in app/lib/search-stats.js. Each chip
// links to that term's own stats page.

import Link from "next/link";
import styles from "./search-stats.module.css";

export default function SearchTermNiches({ niches }) {
  // No matches (or an unknown term): render nothing.
  if (!niches.length) return null;

  return (
    <section className={styles.nichesInline} aria-labelledby="closest-niches-heading">
      <h2 id="closest-niches-heading" className={styles.nichesTitle}>
        Closest Niches
      </h2>

      {/* Ordered list: the first chip is the closest match. */}
      <ol className={styles.nicheList}>
        {niches.map((niche) => (
          <li key={niche.slug} className={`${styles.tagItem} ${styles.nicheItem}`}>
            <Link
              href={`/search-stats/${niche.slug}`}
              className={styles.nicheLink}
            >
              {niche.term}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
