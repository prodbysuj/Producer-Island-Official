"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "../../page.module.css";
import { formatCount } from "../../utils/formatters";
import MusicianCard from "./MusicianCard";

// The value used by the "All" chip. A plain string, kept in one place so a
// typo can't silently break the comparison.
const ALL = "all";

// Slider positions run 0..100 and map to subscriber counts on a log
// scale, so the low end (0–10K) gets as much drag room as the millions.
const DEFAULT_RANGE = [0, 100];
const FALLBACK_MAX_SUBS = 1_000_000;

function positionToSubs(position, maxSubs) {
  if (position <= 0) return 0;
  if (position >= 100) return maxSubs;
  const value = Math.expm1((position / 100) * Math.log1p(maxSubs));
  // Round to a tidy number so the readout doesn't show 13,847.
  const magnitude = 10 ** Math.max(0, Math.floor(Math.log10(value)) - 1);
  return Math.round(value / magnitude) * magnitude;
}

function subsToPosition(subs, maxSubs) {
  if (maxSubs <= 0 || subs <= 0) return 0;
  if (subs >= maxSubs) return 100;
  return (Math.log1p(subs) / Math.log1p(maxSubs)) * 100;
}

// Accepts what a person would actually type: "1200", "1,200", "1.2k", "3M".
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
    suffix === "k"
      ? 1_000
      : suffix === "m"
        ? 1_000_000
        : suffix === "b"
          ? 1_000_000_000
          : 1;
  return Math.max(0, Math.round(base * mult));
}

function SubscriberRangeSlider({ range, maxSubs, onChange }) {
  const [minPos, maxPos] = range;
  const minSubs = positionToSubs(minPos, maxSubs);
  const maxSubsValue = positionToSubs(maxPos, maxSubs);

  // Drafts let you type freely without the slider fighting you on each
  // keystroke. They're only committed on blur or Enter.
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
    // Don't let the low end overtake the high end.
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
        {/* Two range inputs stacked on one track make the two handles.
            The z-index nudge keeps the min handle grabbable at the far end,
            where the two would otherwise sit on top of each other. */}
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

// Orders the results by subscriber count, the only measure we sort on.
// `direction` is -1 for high-to-low and 1 for low-to-high.
function sortMusicians(musicians, direction) {
  // `[...musicians]` copies the list first, because .sort() would otherwise
  // rearrange the original array that was passed in.
  return [...musicians].sort((a, b) => {
    const aVal = Number(a.subscribers);
    const bVal = Number(b.subscribers);
    // Some channels hide their subscriber count, so push those to the bottom
    // instead of letting the missing values scramble the order.
    const aMissing = !Number.isFinite(aVal);
    const bMissing = !Number.isFinite(bVal);
    if (aMissing && bMissing) return 0;
    if (aMissing) return 1;
    if (bMissing) return -1;
    return (aVal - bVal) * direction;
  });
}

// Tallies how many channels matched each keyword, then orders them by how
// common they are. Only keywords that actually turned up get counted, so
// terms nothing matched never reach the bar.
function countKeywords(musicians) {
  const counts = new Map();

  for (const musician of musicians) {
    // matchedTerms holds main and side terms together, which is what the
    // chips show. Side terms are only ever present on a flagged channel.
    for (const keyword of musician.matchedTerms || []) {
      counts.set(keyword, (counts.get(keyword) || 0) + 1);
    }
  }

  // A Map isn't a list, so spread it into entries we can sort.
  // Equal counts fall back to alphabetical order to keep the bar stable.
  return [...counts.entries()]
    .map(([keyword, count]) => ({ keyword, count }))
    .sort((a, b) => b.count - a.count || a.keyword.localeCompare(b.keyword));
}

export default function ResultsSection({ musicians, running }) {
  // Which keyword chip is selected. "all" means no keyword filtering.
  const [activeKeyword, setActiveKeyword] = useState(ALL);

  // Which way round to order subscriber counts.
  const [sortDir, setSortDir] = useState(-1);

  // The subscriber window, held as two slider positions (0..100).
  const [subsRange, setSubsRange] = useState(DEFAULT_RANGE);

  // useMemo recalculates only when the list actually changes, rather than on
  // every redraw.
  const keywordCounts = useMemo(() => countKeywords(musicians), [musicians]);

  // The slider's top end follows the biggest channel in the results, with a
  // floor so a scan full of tiny channels still gives a usable scale.
  const maxSubs = useMemo(() => {
    let peak = 0;
    for (const m of musicians) {
      const n = Number(m.subscribers);
      if (Number.isFinite(n) && n > peak) peak = n;
    }
    return Math.max(peak, FALLBACK_MAX_SUBS);
  }, [musicians]);

  // A handle on the scrolling strip of chips, so the arrows can move it.
  const trackRef = useRef(null);

  // Whether the strip is wider than its container, and how far along we are.
  // These drive the arrows: they stay hidden when everything fits, and the
  // one pointing at the end you've reached is greyed out.
  const [canScroll, setCanScroll] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  // useCallback keeps this the same function between redraws, which matters
  // because the effect below lists it as a dependency.
  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    // scrollWidth is the full width of all the chips; clientWidth is how much
    // of it is visible. The 1px slack absorbs fractional pixel rounding.
    setCanScroll(track.scrollWidth > track.clientWidth + 1);
    setAtStart(track.scrollLeft <= 1);
    setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 1);
  }, []);

  // Re-measure when the chips change and whenever the window is resized,
  // since either can change whether the strip overflows.
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    // Returning a function tells React how to clean up, so the listener is
    // removed when this component goes away.
    return () => window.removeEventListener("resize", measure);
  }, [measure, keywordCounts.length]);

  // Slides the strip by most of one visible width. Moving slightly less than
  // a full width leaves a chip or two in view so you don't lose your place.
  function scrollTrack(direction) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * track.clientWidth * 0.8,
      behavior: "smooth",
    });
  }

  // A fresh scan brings a different set of keywords and a different subscriber
  // spread, so clear both filters rather than leaving the user staring at an
  // empty list narrowed by settings from the previous run.
  useEffect(() => {
    setActiveKeyword(ALL);
    setSubsRange(DEFAULT_RANGE);
  }, [musicians]);

  const visible = useMemo(() => {
    const [minPos, maxPos] = subsRange;
    const minSubs = positionToSubs(minPos, maxSubs);
    const maxSubsValue = positionToSubs(maxPos, maxSubs);

    const filtered = musicians.filter((m) => {
      if (activeKeyword !== ALL && !m.matchedTerms?.includes(activeKeyword)) {
        return false;
      }
      const subs = Number(m.subscribers);
      // Channels hiding their count only survive while the slider is untouched
      // at the bottom, so they aren't silently dropped by default.
      if (!Number.isFinite(subs)) return minPos === 0;
      return subs >= minSubs && subs <= maxSubsValue;
    });

    return sortMusicians(filtered, sortDir);
  }, [musicians, activeKeyword, subsRange, maxSubs, sortDir]);

  return (
    <main className={styles.right}>
      {/* The keyword bar: "All" first, then every term that was found,
          most common first. Click one to narrow the list to channels
          matching that term. */}
      {keywordCounts.length > 0 && (
        <div className={styles.keywordBar}>
          {/* The arrows only appear when the chips overflow one line. */}
          {canScroll && (
            <button
              type="button"
              className={styles.keywordArrow}
              onClick={() => scrollTrack(-1)}
              disabled={atStart}
              aria-label="Show previous keywords"
            >
              ‹
            </button>
          )}

          {/* onScroll keeps the arrows in step when you drag or swipe the
              strip directly instead of clicking. */}
          <div
            className={styles.keywordTrack}
            ref={trackRef}
            onScroll={measure}
          >
            <button
              type="button"
              className={
                activeKeyword === ALL
                  ? `${styles.keywordChip} ${styles.keywordChipActive}`
                  : styles.keywordChip
              }
              onClick={() => setActiveKeyword(ALL)}
            >
              All
              <span className={styles.keywordChipCount}>
                {musicians.length}
              </span>
            </button>

            {keywordCounts.map(({ keyword, count }) => (
              <button
                key={keyword}
                type="button"
                className={
                  activeKeyword === keyword
                    ? `${styles.keywordChip} ${styles.keywordChipActive}`
                    : styles.keywordChip
                }
                onClick={() => setActiveKeyword(keyword)}
              >
                {keyword}
                <span className={styles.keywordChipCount}>{count}</span>
              </button>
            ))}
          </div>

          {canScroll && (
            <button
              type="button"
              className={styles.keywordArrow}
              onClick={() => scrollTrack(1)}
              disabled={atEnd}
              aria-label="Show more keywords"
            >
              ›
            </button>
          )}
        </div>
      )}

      {/* Subscriber slider on the left, sort controls on the right. */}
      {musicians.length > 0 && (
        <div className={styles.controlsRow}>
          <div className={styles.controlsGroup}>
            <SubscriberRangeSlider
              range={subsRange}
              maxSubs={maxSubs}
              onChange={setSubsRange}
            />
          </div>

          <div className={styles.controlsGroup}>
            <label className={styles.sortControl}>
              <span className={styles.sortLabel}>Sort</span>
              {/* Stored as a number but select values are always strings,
                  so convert on the way in and out. */}
              <select
                className={styles.sortSelect}
                value={String(sortDir)}
                onChange={(e) => setSortDir(Number(e.target.value))}
              >
                <option value="-1">High to low</option>
                <option value="1">Low to high</option>
              </select>
            </label>
          </div>
        </div>
      )}

      <div className={styles.resultsWithAd}>
        <div className={styles.resultsList}>
          {visible.length === 0 ? (
            <div className={styles.empty}>
              {running
                ? "Scanning…"
                : musicians.length > 0
                  ? "No channels match these filters."
                  : "Musicians flagged by the algorithm will appear here."}
            </div>
          ) : (
            visible.map((channel) => (
              <MusicianCard key={channel.channelId} channel={channel} />
            ))
          )}
        </div>
      </div>
    </main>
  );
}
