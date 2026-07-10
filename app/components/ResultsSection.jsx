"use client";

import { useMemo, useState } from "react";
import styles from "../page.module.css";
import { MUSICIAN_TYPES } from "../lib/youtube";
import MusicianCard from "./MusicianCard";

const TYPE_FILTERS = [
  { id: "all", label: "All" },
  ...MUSICIAN_TYPES.map(({ id, label }) => ({ id, label })),
];

const SORT_OPTIONS = [
  { value: "signals-desc", label: "Most matching terms" },
  { value: "subs-desc", label: "Subscribers: high to low", field: "subscribers", dir: -1 },
  { value: "subs-asc", label: "Subscribers: low to high", field: "subscribers", dir: 1 },
  { value: "views-desc", label: "Views: high to low", field: "views", dir: -1 },
  { value: "views-asc", label: "Views: low to high", field: "views", dir: 1 },
  { value: "videos-desc", label: "Videos: high to low", field: "videoCount", dir: -1 },
  { value: "videos-asc", label: "Videos: low to high", field: "videoCount", dir: 1 },
];

function getSignalsSortLabel(typeFilter) {
  if (typeFilter === "all") return "Most flag terms";
  const type = TYPE_FILTERS.find((option) => option.id === typeFilter);
  return `Most ${type?.label.toLowerCase() ?? "category"} terms`;
}

function getSignalCount(musician, typeFilter) {
  if (typeFilter === "all") {
    return musician.matchedKeywords?.length ?? 0;
  }
  return musician.matchedCategoryKeywords?.[typeFilter]?.length ?? 0;
}

function sortMusicians(musicians, sortValue, typeFilter) {
  if (sortValue === "signals-desc") {
    return [...musicians].sort(
      (a, b) => getSignalCount(b, typeFilter) - getSignalCount(a, typeFilter)
    );
  }

  const option = SORT_OPTIONS.find((o) => o.value === sortValue);
  if (!option) return musicians;

  return [...musicians].sort((a, b) => {
    const aVal = Number(a[option.field]);
    const bVal = Number(b[option.field]);
    const aMissing = !Number.isFinite(aVal);
    const bMissing = !Number.isFinite(bVal);
    // Channels with hidden/unknown counts always sink to the bottom.
    if (aMissing && bMissing) return 0;
    if (aMissing) return 1;
    if (bMissing) return -1;
    return (aVal - bVal) * option.dir;
  });
}

export default function ResultsSection({ musicians, running }) {
  const [sortBy, setSortBy] = useState("subs-desc");
  const [typeFilter, setTypeFilter] = useState("all");

  const visible = useMemo(() => {
    const filtered =
      typeFilter === "all"
        ? musicians
        : musicians.filter((m) => m.types?.includes(typeFilter));
    return sortMusicians(filtered, sortBy, typeFilter);
  }, [musicians, sortBy, typeFilter]);

  return (
    <main className={styles.right}>
      <div className={styles.resultsHeader}>
        <h2 className={styles.resultsTitle}>Musicians</h2>

        <div className={styles.resultsControls}>
          {musicians.length > 0 && (
            <>
              <label className={styles.sortControl}>
                <span className={styles.sortLabel}>Type</span>
                <select
                  className={styles.sortSelect}
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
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
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.value === "signals-desc"
                        ? getSignalsSortLabel(typeFilter)
                        : option.label}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          <span className={styles.resultsCount}>
            {musicians.length
              ? `${visible.length} of ${musicians.length} shown`
              : "Run a scan to see results"}
          </span>
        </div>
      </div>

      <div className={styles.resultsList}>
        {visible.length === 0 ? (
          <div className={styles.empty}>
            {running
              ? "Scanning…"
              : musicians.length > 0
                ? "No musicians match this type."
                : "Musicians flagged by the algorithm will appear here."}
          </div>
        ) : (
          visible.map((channel) => (
            <MusicianCard key={channel.channelId} channel={channel} />
          ))
        )}
      </div>
    </main>
  );
}
