import styles from "./search-stats.module.css";

export default function SearchTermTags({ tags }) {
  if (!tags.length) return null;

  const ranked = [...tags].sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    if (b.views !== a.views) return b.views - a.views;
    return a.tag.localeCompare(b.tag);
  });

  return (
    <section className={styles.tagsSection} aria-labelledby="popular-tags-heading">
      <div className={styles.tagsHeader}>
        <h2 id="popular-tags-heading" className={styles.tagsTitle}>
          Popular Tags
        </h2>
        <span className={styles.tagsMeta}>Most to least popular</span>
      </div>

      <ol className={styles.tagList}>
        {ranked.map((item) => (
          <li key={item.tag} className={styles.tagItem}>
            <span className={styles.tagLabel}>{item.tag}</span>
            <span className={styles.tagCount}>
              {item.count} {item.count === 1 ? "video" : "videos"}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
