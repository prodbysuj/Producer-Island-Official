// The row of category tabs above the stats table ("All", "Artists", ...).
//
// This component holds no state of its own. It is told which tab is active
// and calls onCategoryChange() when one is clicked; SearchStatsView owns the
// actual value. That pattern is called "lifting state up".

import styles from "./search-stats.module.css";

const ALL_CATEGORY = "all";

export default function SearchStatsCategoryTabs({
  categories,
  categoryOrder,
  activeCategory,
  onCategoryChange,
  allCount,
}) {
  const isAllActive = activeCategory === ALL_CATEGORY;

  return (
    // aria-label tells screen readers what this group of links is for.
    <nav className={styles.tabs} aria-label="Search term categories">
      {/* The "All" tab is separate because it isn't part of the data. */}
      <button
        type="button"
        className={`${styles.tab} ${isAllActive ? styles.tabActive : ""}`}
        onClick={() => onCategoryChange(ALL_CATEGORY)}
        aria-pressed={isAllActive}
      >
        All
        <span className={styles.tabCount}>{allCount}</span>
      </button>

      {/* Purely decorative divider, so it's hidden from screen readers. */}
      <span className={styles.tabDivider} aria-hidden="true" />

      {/* One tab per category, in the order the data defines. */}
      {categoryOrder.map((categoryKey) => {
        const category = categories[categoryKey];
        const isActive = categoryKey === activeCategory;

        return (
          // React needs a stable `key` to tell list items apart.
          <button
            key={categoryKey}
            type="button"
            className={`${styles.tab} ${isActive ? styles.tabActive : ""}`}
            onClick={() => onCategoryChange(categoryKey)}
            aria-pressed={isActive}
          >
            {category.label}
            <span className={styles.tabCount}>{category.rows.length}</span>
          </button>
        );
      })}
    </nav>
  );
}
