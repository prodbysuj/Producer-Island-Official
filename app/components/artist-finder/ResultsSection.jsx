// The right-hand column of the Artist Finder: the musicians a scan found,
// plus the controls for filtering and sorting them.
"use client";

import { useMemo, useState } from "react";
import styles from "../../page.module.css";
import { MUSICIAN_TYPES } from "../../lib/youtube";
import MusicianCard from "./MusicianCard";

// Options for the "Type" dropdown: "All" first, then one per musician type.
// The "..." spreads the generated options into this array.
const TYPE_FILTERS = [
  { id: "all", label: "All" },
  ...MUSICIAN_TYPES.map(({ id, label }) => ({ id, label })),
];

// Options for the "Sort by" dropdown.
//   field - the property on a musician to compare
//   dir   - -1 for biggest first, 1 for smallest first
// "signals-desc" has no field/dir because it's handled as a special case.
const SORT_OPTIONS = [
  { value: "signals-desc", label: "Most matching terms" },
  { value: "subs-desc", label: "Subscribers: high to low", field: "subscribers", dir: -1 },
  { value: "subs-asc", label: "Subscribers: low to high", field: "subscribers", dir: 1 },
  { value: "views-desc", label: "Views: high to low", field: "views", dir: -1 },
  { value: "views-asc", label: "Views: low to high", field: "views", dir: 1 },
  { value: "videos-desc", label: "Videos: high to low", field: "videoCount", dir: -1 },
  { value: "videos-asc", label: "Videos: low to high", field: "videoCount", dir: 1 },
];

/**
 * The "most matching terms" option means something slightly different
 * depending on the type filter, so its label follows along:
 *   All      -> "Most flag terms"
 *   Producer -> "Most producer terms"
 */
function getSignalsSortLabel(typeFilter) {
  if (typeFilter === "all") return "Most flag terms";

  const type = TYPE_FILTERS.find((option) => option.id === typeFilter);

  return `Most ${type?.label.toLowerCase() ?? "category"} terms`;
}

/** How many keywords a musician matched, for the current type filter. */
function getSignalCount(musician, typeFilter) {
  if (typeFilter === "all") {
    return musician.matchedKeywords?.length ?? 0;
  }

  return musician.matchedCategoryKeywords?.[typeFilter]?.length ?? 0;
}

/** Returns a sorted copy of the musicians. Never edits the original list. */
function sortMusicians(musicians, sortValue, typeFilter) {
  // Special case: sort by how many keywords matched rather than a number
  // that came from YouTube.
  if (sortValue === "signals-desc") {
    return [...musicians].sort(
      (a, b) => getSignalCount(b, typeFilter) - getSignalCount(a, typeFilter)
    );
  }

  const option = SORT_OPTIONS.find((candidate) => candidate.value === sortValue);

  // Unknown option: leave the order alone.
  if (!option) return musicians;

  return [...musicians].sort((a, b) => {
    const aValue = Number(a[option.field]);
    const bValue = Number(b[option.field]);

    // Channels can hide their subscriber count, which leaves us without a
    // number. Those always sink to the bottom, whichever way we're sorting.
    const aIsMissing = !Number.isFinite(aValue);
    const bIsMissing = !Number.isFinite(bValue);

    if (aIsMissing && bIsMissing) return 0;
    if (aIsMissing) return 1;
    if (bIsMissing) return -1;

    // Multiplying by dir flips the result for ascending order.
    return (aValue - bValue) * option.dir;
  });
}

export default function ResultsSection({ musicians, running }) {
  const [sortBy, setSortBy] = useState("subs-desc");
  const [typeFilter, setTypeFilter] = useState("all");

  // Filter first, then sort. useMemo keeps the result until one of the three
  // values it depends on actually changes.
  const visible = useMemo(() => {
    let filtered = musicians;

    if (typeFilter !== "all") {
      filtered = musicians.filter((musician) =>
        musician.types?.includes(typeFilter)
      );
    }

    return sortMusicians(filtered, sortBy, typeFilter);
  }, [musicians, sortBy, typeFilter]);

  const hasResults = musicians.length > 0;

  /** The line shown when there are no cards to display. */
  function getEmptyMessage() {
    if (running) return "Scanning…";
    if (hasResults) return "No musicians match these filters.";
    return "Musicians flagged by the algorithm will appear here.";
  }

  return (
    <main className={styles.right}>
      {/* ===== Header: title + filter/sort controls ===== */}
      <div className={styles.resultsHeader}>
        <h2 className={styles.resultsTitle}>Musicians</h2>

        <div className={styles.resultsControls}>
          {/* The dropdowns are pointless before a scan has found anything.
              <>...</> is a fragment: it groups elements without adding a
              wrapper div to the page. */}
          {hasResults && (
            <>
              <label className={styles.sortControl}>
                <span className={styles.sortLabel}>Type</span>
                <select
                  className={styles.sortSelect}
                  value={typeFilter}
                  onChange={(event) => setTypeFilter(event.target.value)}
                >
                  {TYPE_FILTERS.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.sortControl}>
                <span className={styles.sortLabel}>Sort by</span>
                <select
                  className={styles.sortSelect}
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {/* Only this one option's label changes with the filter. */}
                      {option.value === "signals-desc"
                        ? getSignalsSortLabel(typeFilter)
                        : option.label}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          {/* --- Results count pill --- */}
          <span className={styles.resultsCount}>
            {hasResults
              ? `${visible.length} of ${musicians.length} shown`
              : "Run a scan to see results"}
          </span>
        </div>
      </div>

      {/* ===== Results: musician cards, or the empty state ===== */}
      <div className={styles.resultsList}>
        {visible.length === 0 ? (
          <div className={styles.empty}>{getEmptyMessage()}</div>
        ) : (
          visible.map((channel) => (
            <MusicianCard key={channel.channelId} channel={channel} />
          ))
        )}
      </div>
    </main>
  );
}
