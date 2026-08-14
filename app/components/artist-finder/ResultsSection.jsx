"use client";

import { useMemo, useRef, useState } from "react";
import styles from "../../page.module.css";
import { MUSICIAN_TYPES } from "../../lib/youtube";
import { formatCount } from "../../utils/formatters";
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

// Slider positions run 0..100 and map to subscriber counts on a log
// scale, so the low end (0–10K) gets as much drag room as the millions.
function positionToSubs(position, maxSubs) {
  if (position <= 0) return 0;
  if (position >= 100) return maxSubs;
  const value = Math.expm1((position / 100) * Math.log1p(maxSubs));
  // Snap to 2 significant figures so the readout shows clean numbers.
  const magnitude = 10 ** Math.max(0, Math.floor(Math.log10(value)) - 1);
  return Math.round(value / magnitude) * magnitude;
}

function SubscriberRangeSlider({ range, maxSubs, onChange }) {
  const [minPos, maxPos] = range;
  const minSubs = positionToSubs(minPos, maxSubs);
  const maxSubsValue = positionToSubs(maxPos, maxSubs);

  return (
    <div className={styles.subsFilter}>
      <span className={styles.sortLabel}>Subscribers</span>
      <div className={styles.rangeSlider}>
        <div className={styles.rangeTrack}>
          <div
            className={styles.rangeFill}
            style={{ left: `${minPos}%`, width: `${maxPos - minPos}%` }}
          />
        </div>
        <input
          type="range"
          className={styles.rangeThumb}
          min={0}
          max={100}
          value={minPos}
          // Keep the min handle grabbable when both handles sit at the far right.
          style={minPos > 90 ? { zIndex: 3 } : undefined}
          aria-label="Minimum subscribers"
          aria-valuetext={`${formatCount(minSubs)} subscribers`}
          onChange={(e) =>
            onChange([Math.min(Number(e.target.value), maxPos), maxPos])
          }
        />
        <input
          type="range"
          className={styles.rangeThumb}
          min={0}
          max={100}
          value={maxPos}
          aria-label="Maximum subscribers"
          aria-valuetext={`${formatCount(maxSubsValue)} subscribers`}
          onChange={(e) =>
            onChange([minPos, Math.max(Number(e.target.value), minPos)])
          }
        />
      </div>
      <span className={styles.rangeReadout}>
        {formatCount(minSubs)} – {formatCount(maxSubsValue)}
      </span>
    </div>
  );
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

function clamp(value, lo, hi) {
  return Math.min(Math.max(value, lo), hi);
}

// Round to 2 significant figures so dragged values look clean (e.g. 1300, not 1287).
function roundNice(value) {
  if (value < 100) return Math.round(value);
  const magnitude = 10 ** (Math.floor(Math.log10(value)) - 1);
  return Math.round(value / magnitude) * magnitude;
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
      {/* ===== Header: title + filter/sort controls ===== */}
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
          {/* --- Results count pill --- */}
          <span className={styles.resultsCount}>
            {musicians.length
              ? `${visible.length} of ${musicians.length} shown`
              : "Run a scan to see results"}
          </span>
        </div>
      </div>

      {/* ===== Results: musician cards, or empty state ===== */}
      <div className={styles.resultsList}>
        {visible.length === 0 ? (
          <div className={styles.empty}>
            {running
              ? "Scanning…"
              : musicians.length > 0
                ? "No musicians match these filters."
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
