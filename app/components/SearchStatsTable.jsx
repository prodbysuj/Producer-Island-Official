"use client";

import { useMemo, useState } from "react";
import { sortSearchStatsRows } from "../lib/search-stats";
import SearchStatsTableRow from "./SearchStatsTableRow";
import styles from "./search-stats.module.css";

const COLUMNS = [
  { key: "term", label: "Term", sortable: false },
  { key: "avgAge", label: "Avg Age", sortable: true },
  { key: "avgSubCount", label: "Avg Sub Count", sortable: true },
  { key: "avgComments", label: "Avg Comments", sortable: true },
  { key: "avgLikes", label: "Avg Likes", sortable: true },
  { key: "avgViews", label: "Avg Views", sortable: true },
];

export default function SearchStatsTable({ rows }) {
  const [sort, setSort] = useState({ key: "avgViews", dir: "desc" });

  const sortedRows = useMemo(
    () => sortSearchStatsRows(rows, sort.key, sort.dir),
    [rows, sort]
  );

  function handleSort(key) {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "desc" ? "asc" : "desc" }
        : { key, dir: "desc" }
    );
  }

  return (
    <div className={styles.tableWrap}>
      <div className={styles.tablePanel}>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead className={styles.thead}>
              <tr>
                {COLUMNS.map((column) => {
                  const isSorted = sort.key === column.key;

                  return (
                    <th
                      key={column.key}
                      className={`${styles.th} ${column.sortable ? styles.thNum : ""}`}
                      scope="col"
                      aria-sort={
                        column.sortable
                          ? isSorted
                            ? sort.dir === "desc"
                              ? "descending"
                              : "ascending"
                            : "none"
                          : undefined
                      }
                    >
                      {column.sortable ? (
                        <button
                          type="button"
                          className={`${styles.sortBtn} ${isSorted ? styles.sortBtnActive : ""}`}
                          onClick={() => handleSort(column.key)}
                        >
                          {column.label}
                          {isSorted && (
                            <span className={styles.sortArrow} aria-hidden="true">
                              {sort.dir === "desc" ? "↓" : "↑"}
                            </span>
                          )}
                        </button>
                      ) : (
                        column.label
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {sortedRows.length === 0 ? (
                <tr>
                  <td className={styles.empty} colSpan={COLUMNS.length}>
                    No search terms in this category.
                  </td>
                </tr>
              ) : (
                sortedRows.map((row) => (
                  <SearchStatsTableRow key={row.term} row={row} />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
