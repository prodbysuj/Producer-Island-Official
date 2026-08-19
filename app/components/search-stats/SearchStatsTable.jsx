// The sortable table of search terms on /search-stats.
//
// Runs in the browser ("use client") because clicking a column heading has
// to remember which column is sorted and in which direction.
"use client";

import { useMemo, useState } from "react";
import { sortSearchStatsRows } from "../../lib/search-stats";
import SearchStatsTableRow from "./SearchStatsTableRow";
import styles from "./search-stats.module.css";

// The table's columns, in display order.
//   key      - matches what sortSearchStatsRows() expects
//   label    - the text shown in the heading
//   sortable - false for "Term", which is only ever sorted as a tiebreaker
const COLUMNS = [
  { key: "term", label: "Term", sortable: false },
  { key: "avgAge", label: "Avg Age", sortable: true },
  { key: "avgSubCount", label: "Avg Sub Count", sortable: true },
  { key: "avgComments", label: "Avg Comments", sortable: true },
  { key: "avgViews", label: "Avg Views", sortable: true },
];

/**
 * Works out the aria-sort value for one heading. Screen readers announce
 * this so their users know how the table is currently ordered.
 *
 * Returning undefined leaves the attribute off the element entirely, which
 * is what we want for columns that can't be sorted.
 */
function getAriaSort(column, sort) {
  if (!column.sortable) return undefined;

  // Sortable, but some other column is the one being sorted right now.
  if (sort.key !== column.key) return "none";

  return sort.dir === "desc" ? "descending" : "ascending";
}

export default function SearchStatsTable({ rows }) {
  // Which column we're sorting by, and which way.
  // "desc" = biggest first, "asc" = smallest first.
  const [sort, setSort] = useState({ key: "avgViews", dir: "desc" });

  // Sorting a long list is real work, so useMemo caches the result until
  // either the rows or the chosen sort actually change.
  const sortedRows = useMemo(() => {
    return sortSearchStatsRows(rows, sort.key, sort.dir);
  }, [rows, sort]);

  /** Runs when a column heading is clicked. */
  function handleSort(key) {
    setSort((previous) => {
      // Clicking the column that's already sorted flips the direction.
      if (previous.key === key) {
        const flipped = previous.dir === "desc" ? "asc" : "desc";
        return { key, dir: flipped };
      }

      // A new column always starts biggest-first.
      return { key, dir: "desc" };
    });
  }

  const isEmpty = sortedRows.length === 0;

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
                      // Numeric columns are right-aligned by .thNum.
                      className={`${styles.th} ${column.sortable ? styles.thNum : ""}`}
                      scope="col"
                      aria-sort={getAriaSort(column, sort)}
                    >
                      {/* Sortable headings are buttons so they can be
                          clicked and reached with the keyboard. */}
                      {column.sortable ? (
                        <button
                          type="button"
                          className={`${styles.sortBtn} ${isSorted ? styles.sortBtnActive : ""}`}
                          onClick={() => handleSort(column.key)}
                        >
                          {column.label}

                          {/* The arrow only appears on the active column.
                              `a && b` renders b only when a is true. */}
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
              {isEmpty ? (
                <tr>
                  {/* colSpan stretches this one cell across every column. */}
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
