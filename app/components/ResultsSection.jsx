"use client";

import { useMemo, useState } from "react";
import styles from "../page.module.css";
import MusicianCard from "./MusicianCard";

const SORT_OPTIONS = [
  { value: "subs-desc", label: "Subscribers: high to low", field: "subscribers", dir: -1 },
  { value: "subs-asc", label: "Subscribers: low to high", field: "subscribers", dir: 1 },
  { value: "views-desc", label: "Views: high to low", field: "views", dir: -1 },
  { value: "views-asc", label: "Views: low to high", field: "views", dir: 1 },
  { value: "videos-desc", label: "Videos: high to low", field: "videoCount", dir: -1 },
  { value: "videos-asc", label: "Videos: low to high", field: "videoCount", dir: 1 },
];

function sortMusicians(musicians, sortValue) {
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

  const sorted = useMemo(
    () => sortMusicians(musicians, sortBy),
    [musicians, sortBy]
  );

  return (
    <main className={styles.right}>
      <div className={styles.resultsHeader}>
        <h2 className={styles.resultsTitle}>Musicians</h2>

        <div className={styles.resultsControls}>
          {musicians.length > 0 && (
            <label className={styles.sortControl}>
              <span className={styles.sortLabel}>Sort by</span>
              <select
                className={styles.sortSelect}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <span className={styles.resultsCount}>
            {musicians.length
              ? `${musicians.length} found`
              : "Run a scan to see results"}
          </span>
        </div>
      </div>

      <div className={styles.resultsList}>
        {sorted.length === 0 ? (
          <div className={styles.empty}>
            {running
              ? "Scanning…"
              : "Musicians flagged by the algorithm will appear here."}
          </div>
        ) : (
          sorted.map((channel) => (
            <MusicianCard key={channel.channelId} channel={channel} />
          ))
        )}
      </div>
    </main>
  );
}
