"use client";

import { useMemo, useRef, useState } from "react";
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
  const [minSubs, setMinSubs] = useState("");
  const [maxSubs, setMaxSubs] = useState("");

  // Upper bound for the drag bar: the biggest subscriber count in the results.
  const sliderMax = useMemo(() => {
    const counts = musicians
      .map((m) => Number(m.subscribers))
      .filter(Number.isFinite);
    return Math.max(1000, ...counts);
  }, [musicians]);

  // The bar uses a log scale (0–100) so small channels aren't crammed
  // into the first pixel next to million-subscriber ones.
  const toPos = (value) =>
    (Math.log(value + 1) / Math.log(sliderMax + 1)) * 100;
  const toValue = (pos) =>
    roundNice(Math.exp((pos / 100) * Math.log(sliderMax + 1)) - 1);

  const minPos = minSubs === "" ? 0 : clamp(toPos(Number(minSubs)), 0, 100);
  const maxPos = maxSubs === "" ? 100 : clamp(toPos(Number(maxSubs)), 0, 100);

  function handleMinDrag(rawPos) {
    const pos = Math.min(Number(rawPos), maxPos);
    setMinSubs(pos <= 0 ? "" : String(toValue(pos)));
  }

  function handleMaxDrag(rawPos) {
    const pos = Math.max(Number(rawPos), minPos);
    setMaxSubs(pos >= 100 ? "" : String(toValue(pos)));
  }

  // One bar, two handles: on press, grab whichever handle is closest to
  // the pointer and drag it until release.
  const sliderRef = useRef(null);
  const draggingRef = useRef(null);

  function posFromPointer(e) {
    const rect = sliderRef.current.getBoundingClientRect();
    return clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
  }

  function handleSliderPointerDown(e) {
    const pos = posFromPointer(e);
    draggingRef.current =
      Math.abs(pos - minPos) <= Math.abs(pos - maxPos) ? "min" : "max";
    e.currentTarget.setPointerCapture(e.pointerId);
    handleSliderPointerMove(e);
  }

  function handleSliderPointerMove(e) {
    if (!draggingRef.current) return;
    const pos = posFromPointer(e);
    if (draggingRef.current === "min") handleMinDrag(pos);
    else handleMaxDrag(pos);
  }

  function handleSliderPointerUp() {
    draggingRef.current = null;
  }

  const visible = useMemo(() => {
    const min = minSubs === "" ? null : Number(minSubs);
    const max = maxSubs === "" ? null : Number(maxSubs);

    const filtered = musicians.filter((m) => {
      if (typeFilter !== "all" && !m.types?.includes(typeFilter)) return false;
      if (min === null && max === null) return true;
      const subs = Number(m.subscribers);
      // Channels with hidden subscriber counts are excluded when a range is set.
      if (!Number.isFinite(subs)) return false;
      if (min !== null && subs < min) return false;
      if (max !== null && subs > max) return false;
      return true;
    });
    return sortMusicians(filtered, sortBy, typeFilter);
  }, [musicians, sortBy, typeFilter, minSubs, maxSubs]);

  return (
    <main className={styles.right}>
      {/* ===== Header: title + filter/sort controls ===== */}
      <div className={styles.resultsHeader}>
        <h2 className={styles.resultsTitle}>Musicians</h2>

        <div className={styles.resultsControls}>
          {musicians.length > 0 && (
            <>
              {/* --- Type filter (All / Producer / Rapper / Singer) --- */}
              <div className={styles.sortControl}>
                <span className={styles.sortLabel}>Type</span>
                <div className={styles.typeButtons}>
                  {TYPE_FILTERS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`${styles.typeButton} ${
                        typeFilter === option.id ? styles.typeButtonActive : ""
                      }`}
                      onClick={() => setTypeFilter(option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              {/* --- Subscriber range: min input, drag bar, max input --- */}
              <div className={styles.sortControl}>
                <span className={styles.sortLabel}>Subs</span>
                <input
                  className={styles.rangeInput}
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={minSubs}
                  onChange={(e) => setMinSubs(e.target.value)}
                  aria-label="Minimum subscribers"
                />
                <div
                  className={styles.rangeSlider}
                  ref={sliderRef}
                  onPointerDown={handleSliderPointerDown}
                  onPointerMove={handleSliderPointerMove}
                  onPointerUp={handleSliderPointerUp}
                  aria-label="Subscriber range slider"
                >
                  <div className={styles.rangeSliderTrack} />
                  <div
                    className={styles.rangeSliderFill}
                    style={{
                      left: `${minPos}%`,
                      width: `${maxPos - minPos}%`,
                    }}
                  />
                  <div
                    className={styles.rangeSliderHandle}
                    style={{ left: `${minPos}%` }}
                  />
                  <div
                    className={styles.rangeSliderHandle}
                    style={{ left: `${maxPos}%` }}
                  />
                </div>
                <input
                  className={styles.rangeInput}
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={maxSubs}
                  onChange={(e) => setMaxSubs(e.target.value)}
                  aria-label="Maximum subscribers"
                />
                {/* --- Sort dropdown --- */}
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
              </div>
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
