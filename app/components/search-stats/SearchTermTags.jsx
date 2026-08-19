// The "Popular Tags" chips at the bottom of a search term page.
//
// Each chip shows a tag and how many of the term's videos use it, ordered
// from most used to least used.

import styles from "./search-stats.module.css";

export default function SearchTermTags({ tags }) {
  // Returning null renders nothing at all — no empty heading left behind.
  if (!tags.length) return null;

  // rankTagsByPopularity() already sorted these, but sorting again here
  // means this component is correct no matter who passes the list in.
  // [...tags] copies first so we never reorder the caller's array.
  const rankedTags = [...tags].sort((a, b) => {
    if (a.count !== b.count) return b.count - a.count; // most used first
    if (a.views !== b.views) return b.views - a.views; // then most viewed
    return a.tag.localeCompare(b.tag); // then A–Z
  });

  return (
    // aria-labelledby points at the heading's id, so screen readers announce
    // this section as "Popular Tags".
    <section className={styles.tagsSection} aria-labelledby="popular-tags-heading">
      <div className={styles.tagsHeader}>
        <h2 id="popular-tags-heading" className={styles.tagsTitle}>
          Popular Tags
        </h2>
        <span className={styles.tagsMeta}>Most to least popular</span>
      </div>

      {/* <ol> rather than <ul> because the order carries meaning here. */}
      <ol className={styles.tagList}>
        {rankedTags.map((item) => (
          <li key={item.tag} className={styles.tagItem}>
            <span className={styles.tagLabel}>{item.tag}</span>
            <span className={styles.tagCount}>
              {/* "1 video" but "3 videos". */}
              {item.count} {item.count === 1 ? "video" : "videos"}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
