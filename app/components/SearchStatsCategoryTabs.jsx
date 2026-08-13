import styles from "./search-stats.module.css";

const ALL_CATEGORY = "all";

export default function SearchStatsCategoryTabs({
  categories,
  categoryOrder,
  activeCategory,
  onCategoryChange,
  allCount,
}) {
  return (
    <nav className={styles.tabs} aria-label="Search term categories">
      <button
        type="button"
        className={`${styles.tab} ${activeCategory === ALL_CATEGORY ? styles.tabActive : ""}`}
        onClick={() => onCategoryChange(ALL_CATEGORY)}
        aria-pressed={activeCategory === ALL_CATEGORY}
      >
        All
        <span className={styles.tabCount}>{allCount}</span>
      </button>

      <span className={styles.tabDivider} aria-hidden="true" />

      {categoryOrder.map((key) => {
        const category = categories[key];
        const isActive = key === activeCategory;

        return (
          <button
            key={key}
            type="button"
            className={`${styles.tab} ${isActive ? styles.tabActive : ""}`}
            onClick={() => onCategoryChange(key)}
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
