"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "../../page.module.css";
import { MUSICIAN_TYPES } from "../../lib/youtube";
import { formatCount } from "../../utils/formatters";
import MusicianCard from "./MusicianCard";
import SidebarAd from "@/components/ads/SidebarAd";
import adStyles from "@/components/ads/SidebarAd.module.css";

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

const DEFAULT_RANGE = [0, 100];
const FALLBACK_MAX_SUBS = 1_000_000;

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
  const magnitude = 10 ** Math.max(0, Math.floor(Math.log10(value)) - 1);
  return Math.round(value / magnitude) * magnitude;
}

function subsToPosition(subs, maxSubs) {
  if (maxSubs <= 0 || subs <= 0) return 0;
  if (subs >= maxSubs) return 100;
  return (Math.log1p(subs) / Math.log1p(maxSubs)) * 100;
}

function parseSubsInput(raw) {
  const cleaned = String(raw).replace(/,/g, "").trim().toLowerCase();
  if (!cleaned) return null;
  const match = cleaned.match(/^(\d+(?:\.\d+)?)\s*([kmb])?$/);
  if (!match) {
    const n = Number(cleaned);
    return Number.isFinite(n) ? Math.max(0, Math.round(n)) : null;
  }
  const base = Number(match[1]);
  const suffix = match[2];
  const mult =
    suffix === "k" ? 1_000 : suffix === "m" ? 1_000_000 : suffix === "b" ? 1_000_000_000 : 1;
  return Math.max(0, Math.round(base * mult));
}

function SubscriberRangeSlider({ range, maxSubs, onChange }) {
  const [minPos, maxPos] = range;
  const minSubs = positionToSubs(minPos, maxSubs);
  const maxSubsValue = positionToSubs(maxPos, maxSubs);
  const [minDraft, setMinDraft] = useState(String(minSubs));
  const [maxDraft, setMaxDraft] = useState(String(maxSubsValue));
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    if (editing !== "min") setMinDraft(String(minSubs));
  }, [minSubs, editing]);

  useEffect(() => {
    if (editing !== "max") setMaxDraft(String(maxSubsValue));
  }, [maxSubsValue, editing]);

  function commitMin(raw) {
    const parsed = parseSubsInput(raw);
    if (parsed == null) {
      setMinDraft(String(minSubs));
      setEditing(null);
      return;
    }
    const capped = Math.min(parsed, maxSubsValue);
    const nextPos = Math.min(subsToPosition(capped, maxSubs), maxPos);
    onChange([nextPos, maxPos]);
    setMinDraft(String(positionToSubs(nextPos, maxSubs)));
    setEditing(null);
  }

  function commitMax(raw) {
    const parsed = parseSubsInput(raw);
    if (parsed == null) {
      setMaxDraft(String(maxSubsValue));
      setEditing(null);
      return;
    }
    const capped = Math.max(parsed, minSubs);
    const nextPos = Math.max(subsToPosition(capped, maxSubs), minPos);
    onChange([minPos, nextPos]);
    setMaxDraft(String(positionToSubs(nextPos, maxSubs)));
    setEditing(null);
  }

  return (
    <div className={styles.subsFilter}>
      <span className={styles.sortLabel}>Subscribers</span>
      <input
        className={styles.rangeInput}
        type="text"
        inputMode="numeric"
        aria-label="Minimum subscribers"
        value={minDraft}
        onFocus={() => setEditing("min")}
        onChange={(e) => setMinDraft(e.target.value)}
        onBlur={(e) => commitMin(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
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
      <input
        className={styles.rangeInput}
        type="text"
        inputMode="numeric"
        aria-label="Maximum subscribers"
        value={maxDraft}
        onFocus={() => setEditing("max")}
        onChange={(e) => setMaxDraft(e.target.value)}
        onBlur={(e) => commitMax(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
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
    if (aMissing && bMissing) return 0;
    if (aMissing) return 1;
    if (bMissing) return -1;
    return (aVal - bVal) * option.dir;
  });
}

export default function ResultsSection({ musicians, running }) {
  const [sortBy, setSortBy] = useState("subs-desc");
  const [typeFilter, setTypeFilter] = useState("all");
  const [subsRange, setSubsRange] = useState(DEFAULT_RANGE);

  const maxSubs = useMemo(() => {
    let peak = 0;
    for (const m of musicians) {
      const n = Number(m.subscribers);
      if (Number.isFinite(n) && n > peak) peak = n;
    }
    return Math.max(peak, FALLBACK_MAX_SUBS);
  }, [musicians]);

  useEffect(() => {
    setSubsRange(DEFAULT_RANGE);
  }, [musicians]);

  const visible = useMemo(() => {
    const [minPos, maxPos] = subsRange;
    const minSubs = positionToSubs(minPos, maxSubs);
    const maxSubsValue = positionToSubs(maxPos, maxSubs);

    const filtered = musicians.filter((m) => {
      if (typeFilter !== "all" && !m.types?.includes(typeFilter)) return false;
      const subs = Number(m.subscribers);
      if (!Number.isFinite(subs)) return minPos === 0;
      return subs >= minSubs && subs <= maxSubsValue;
    });

    return sortMusicians(filtered, sortBy, typeFilter);
  }, [musicians, sortBy, typeFilter, subsRange, maxSubs]);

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
              <SubscriberRangeSlider
                range={subsRange}
                maxSubs={maxSubs}
                onChange={setSubsRange}
              />
            </>
          )}
          <span className={styles.resultsCount}>
            {musicians.length
              ? `${visible.length} of ${musicians.length} shown`
              : "Run a scan to see results"}
          </span>
        </div>
      </div>

      <div className={styles.resultsWithAd}>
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
        <SidebarAd slot="YOUR_AD_SLOT_ID" className={adStyles.onDashboard} />
      </div>
    </main>
  );
}
