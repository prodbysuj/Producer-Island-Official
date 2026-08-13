"use client";

import { useRouter } from "next/navigation";
import { formatAge } from "../lib/search-stats";
import { formatCount } from "../utils/formatters";
import styles from "./search-stats.module.css";

export default function SearchStatsTableRow({ row }) {
  const router = useRouter();
  const href = `/search-stats/${row.slug}`;

  function navigate() {
    router.push(href);
  }

  return (
    <tr
      className={`${styles.row} ${styles.rowClickable}`}
      onClick={navigate}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigate();
        }
      }}
      tabIndex={0}
      role="link"
      aria-label={`View stats for ${row.term}`}
    >
      <td className={styles.td}>
        <span className={styles.termName}>{row.term}</span>
      </td>
      <td className={`${styles.td} ${styles.num} ${styles.numMuted}`}>
        {formatAge(row.avgAgeDays)}
      </td>
      <td className={`${styles.td} ${styles.num}`}>
        {formatCount(row.avgSubCount)}
      </td>
      <td className={`${styles.td} ${styles.num}`}>
        {formatCount(row.avgComments)}
      </td>
      <td className={`${styles.td} ${styles.num}`}>
        {formatCount(row.avgLikes)}
      </td>
      <td className={`${styles.td} ${styles.num} ${styles.numHighlight}`}>
        {formatCount(row.avgViews)}
      </td>
    </tr>
  );
}
