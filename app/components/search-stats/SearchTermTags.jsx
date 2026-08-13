import styles from "./search-stats.module.css";

export default function SearchTermTags({ tags }) {
  if (!tags.length) return null;

  return (
    <section className={styles.tagsSection} aria-labelledby="popular-tags-heading">
      <div className={styles.tagsHeader}>
        <h2 id="popular-tags-heading" className={styles.tagsTitle}>
          Popular Tags
        </h2>
        <span className={styles.tagsMeta}>
          Ranked by how often they appear on this term
        </span>
      </div>

      <ol className={styles.tagList}>
        {tags.map((item, index) => (
          <li key={item.tag} className={styles.tagItem}>
            <span className={styles.tagRank}>{index + 1}</span>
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
