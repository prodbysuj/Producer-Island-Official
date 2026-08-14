import Link from "next/link";
import styles from "./search-stats.module.css";

export default function SearchTermNiches({ niches }) {
  if (!niches.length) return null;

  return (
    <section className={styles.nichesInline} aria-labelledby="closest-niches-heading">
      <h2 id="closest-niches-heading" className={styles.nichesTitle}>
        Closest Niches
      </h2>

      <ol className={styles.nicheList}>
        {niches.map((item) => (
          <li key={item.slug} className={`${styles.tagItem} ${styles.nicheItem}`}>
            <Link href={`/search-stats/${item.slug}`} className={styles.nicheLink}>
              {item.term}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
