// One clickable row in the search stats table.
//
// A <tr> can't contain a link that covers the whole row, so instead the row
// listens for clicks and navigates itself. The role/tabIndex/onKeyDown props
// below are what make that behave like a real link for keyboard and screen
// reader users.
"use client";

import { useRouter } from "next/navigation";
import { formatAge } from "../../lib/search-stats";
import { formatCount } from "../../utils/formatters";
import styles from "./search-stats.module.css";

export default function SearchStatsTableRow({ row }) {
  // useRouter lets us move to another page from code instead of from a link.
  const router = useRouter();

  const href = `/search-stats/${row.slug}`;

  function navigate() {
    router.push(href);
  }

  /** Enter or Space should activate the row, just like a real link. */
  function handleKeyDown(event) {
    if (event.key !== "Enter" && event.key !== " ") return;

    // Stop Space from scrolling the page down.
    event.preventDefault();
    navigate();
  }

  return (
    <tr
      className={`${styles.row} ${styles.rowClickable}`}
      onClick={navigate}
      onKeyDown={handleKeyDown}
      // tabIndex={0} puts the row in the normal Tab order.
      tabIndex={0}
      role="link"
      aria-label={`View stats for ${row.term}`}
    >
      <td className={styles.td}>
        <span className={styles.termName}>{row.term}</span>
      </td>

      {/* Each cell formats its raw number into something readable. */}
      <td className={`${styles.td} ${styles.num} ${styles.numMuted}`}>
        {formatAge(row.avgAgeDays)}
      </td>

      <td className={`${styles.td} ${styles.num}`}>
        {formatCount(row.avgSubCount)}
      </td>

      <td className={`${styles.td} ${styles.num}`}>
        {formatCount(row.avgComments)}
      </td>

      {/* Views is the headline number, so it gets the green highlight. */}
      <td className={`${styles.td} ${styles.num} ${styles.numHighlight}`}>
        {formatCount(row.avgViews)}
      </td>
    </tr>
  );
}
