"use client";

import { useMemo, useState } from "react";
import SearchStatsCategoryTabs from "./SearchStatsCategoryTabs";
import SearchStatsHeader from "./SearchStatsHeader";
import SearchStatsTable from "./SearchStatsTable";
import styles from "./search-stats.module.css";

const ALL_CATEGORY = "all";

export default function SearchStatsView({ stats }) {
  const { categories, categoryOrder } = stats;
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY);

  const allRows = useMemo(
    () => categoryOrder.flatMap((key) => categories[key].rows),
    [categories, categoryOrder]
  );

  const rows =
    activeCategory === ALL_CATEGORY
      ? allRows
      : (categories[activeCategory]?.rows ?? []);

  return (
    <div className={styles.page}>
      <SearchStatsHeader>
        <SearchStatsCategoryTabs
          categories={categories}
          categoryOrder={categoryOrder}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          allCount={allRows.length}
        />
      </SearchStatsHeader>

      <SearchStatsTable rows={rows} />
    </div>
  );
}
