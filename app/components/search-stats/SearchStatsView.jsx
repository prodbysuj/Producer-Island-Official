// The whole /search-stats screen: category tabs on top, stats table below.
//
// "use client" marks this as a Client Component. It has to run in the
// browser because it uses useState to remember which tab is selected.
"use client";

import { useMemo, useState } from "react";
import SearchStatsCategoryTabs from "./SearchStatsCategoryTabs";
import SearchStatsHeader from "./SearchStatsHeader";
import SearchStatsTable from "./SearchStatsTable";
import styles from "./search-stats.module.css";

// The id of the "All" tab. Kept in a constant so a typo becomes an error
// instead of a tab that silently stops working.
const ALL_CATEGORY = "all";

export default function SearchStatsView({ stats }) {
  // `stats` is built on the server by computeSearchStats():
  //   categories    - { Artists: { label, rows }, Genres: { ... } }
  //   categoryOrder - the order the tabs should appear in
  const { categories, categoryOrder } = stats;

  // Which tab is selected. useState gives back the current value and a
  // function to change it; changing it re-renders this component.
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY);

  // Every row from every category, in tab order.
  // useMemo caches the result and only rebuilds it when `categories` or
  // `categoryOrder` change, so we don't redo this work on every render.
  const allRows = useMemo(() => {
    // flatMap builds a list per category, then flattens them into one list.
    return categoryOrder.flatMap((key) => categories[key].rows);
  }, [categories, categoryOrder]);

  // Pick the rows for the selected tab.
  let rows;
  if (activeCategory === ALL_CATEGORY) {
    rows = allRows;
  } else {
    // `?.` and `?? []` guard against an unknown category name.
    rows = categories[activeCategory]?.rows ?? [];
  }

  return (
    <div className={styles.page}>
      <SearchStatsHeader>
        <SearchStatsCategoryTabs
          categories={categories}
          categoryOrder={categoryOrder}
          activeCategory={activeCategory}
          // Passing the setter down lets a tab click update the state here.
          onCategoryChange={setActiveCategory}
          allCount={allRows.length}
        />
      </SearchStatsHeader>

      <SearchStatsTable rows={rows} />
    </div>
  );
}
