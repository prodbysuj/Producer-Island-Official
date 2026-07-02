"use client";

import { useRef, useState } from "react";
import styles from "./page.module.css";
import {
  extractVideoId,
  getCommenterChannelIds,
  getChannelBaseInfo,
  enrichChannels,
  YouTubeApiError,
} from "./lib/youtube";

const MAX_COMMENTS = 1001;
const RECENT_UPLOADS = 20;

function formatCount(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

function formatApiError(err) {
  if (err.reason === "quotaExceeded") {
    return "Daily YouTube API quota exceeded. Try again tomorrow or use a key with higher quota.";
  }
  if (err.reason === "commentsDisabled") {
    return "Comments are disabled on this video.";
  }
  if (err.status === 403) {
    return `${err.message} — check that your API key is valid and YouTube Data API v3 is enabled.`;
  }
  if (err.status === 404) {
    return "Video not found. Double-check the URL or ID.";
  }
  return err.message;
}

function MusicianCard({ channel }) {
  return (
    <article className={styles.card}>
      <img
        className={styles.avatar}
        src={channel.profileImageUrl}
        alt=""
        loading="lazy"
        onError={(e) => {
          e.currentTarget.style.visibility = "hidden";
        }}
      />
      <div className={styles.cardBody}>
        <a
          className={styles.channelName}
          href={channel.url}
          target="_blank"
          rel="noreferrer"
        >
          {channel.name}
        </a>
        <p className={styles.meta}>
          {formatCount(channel.subscribers)} subscribers ·{" "}
          {formatCount(channel.videoCount)} videos
        </p>
        {channel.mostRecentTitle && (
          <p className={styles.upload}>
            <span className={styles.uploadLabel}>Latest:</span>{" "}
            {channel.mostRecentTitle}
          </p>
        )}
        {channel.topViewedTitle &&
          channel.topViewedTitle !== channel.mostRecentTitle && (
            <p className={styles.upload}>
              <span className={styles.uploadLabel}>Top viewed:</span>{" "}
              {channel.topViewedTitle}
            </p>
          )}
        {channel.matchedKeywords?.length > 0 && (
          <p className={styles.keywords}>
            {channel.matchedKeywords.slice(0, 4).join(", ")}
            {channel.matchedKeywords.length > 4 ? "…" : ""}
          </p>
        )}
      </div>
    </article>
  );
}

export default function Home() {
  const [apiKey, setApiKey] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [musicians, setMusicians] = useState([]);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const abortRef = useRef(null);

  const progressPct = progress.total
    ? Math.min(100, Math.round((progress.done / progress.total) * 100))
    : 0;

  async function handleGo(e) {
    e.preventDefault();
    setError("");
    setMusicians([]);
    setStatus("");
    setProgress({ done: 0, total: 0 });

    if (!apiKey.trim()) {
      setError("Enter your YouTube Data API key.");
      return;
    }

    let videoId;
    try {
      videoId = extractVideoId(videoUrl);
    } catch (err) {
      setError(err.message);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);

    try {
      setStatus(`Scanning comments on ${videoId}…`);
      const channelIds = await getCommenterChannelIds({
        apiKey,
        videoId,
        maxComments: MAX_COMMENTS,
        signal: controller.signal,
        onProgress: ({ scanned, uniqueChannels }) => {
          setStatus(
            `Scanned ${scanned} comments, found ${uniqueChannels} unique channels…`
          );
          setProgress({ done: scanned, total: MAX_COMMENTS });
        },
      });

      if (!channelIds.length) {
        setError(
          "No commenter channels found — comments may be disabled on this video."
        );
        return;
      }

      setStatus("Fetching channel profiles…");
      setProgress({ done: 0, total: channelIds.length });
      const baseInfo = await getChannelBaseInfo({
        apiKey,
        channelIds,
        onProgress: ({ done, total }) => {
          setStatus(`Fetched profiles for ${done}/${total} channels…`);
          setProgress({ done, total });
        },
      });

      setStatus("Screening uploads for musician signals…");
      setProgress({ done: 0, total: baseInfo.size });
      const results = await enrichChannels({
        apiKey,
        baseInfoMap: baseInfo,
        recentUploadsCount: RECENT_UPLOADS,
        signal: controller.signal,
        onProgress: ({ done, total }) => {
          setStatus(`Screened ${done}/${total} channels…`);
          setProgress({ done, total });
        },
      });

      const found = results.filter((c) => c.isMusician);
      setMusicians(found);
      setStatus(
        `Done — ${found.length} musician${found.length === 1 ? "" : "s"} found out of ${results.length} channels.`
      );
    } catch (err) {
      if (err.name === "AbortError") {
        setStatus("Scan stopped.");
      } else if (err instanceof YouTubeApiError) {
        setError(formatApiError(err));
      } else {
        setError(err.message || "Something went wrong during the scan.");
      }
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  }

  function handleStop() {
    abortRef.current?.abort();
  }

  return (
    <div className={styles.shell}>
      <aside className={styles.left}>
        <header className={styles.brand}>
          <h1 className={styles.title}>Artist Scraper</h1>
          <p className={styles.subtitle}>
            Find musicians in a video&apos;s comment section
          </p>
        </header>

        <form className={styles.form} onSubmit={handleGo}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="api-key">
              YouTube Data API key
            </label>
            <input
              id="api-key"
              className={styles.input}
              type="password"
              autoComplete="new-password"
              spellCheck={false}
              placeholder="AIzaSy..."
              value={apiKey}
              disabled={running}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <span className={styles.hint}>Kept in memory only, never saved</span>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="video-url">
              Video URL or ID
            </label>
            <input
              id="video-url"
              className={styles.input}
              type="text"
              placeholder="https://www.youtube.com/watch?v=..."
              value={videoUrl}
              disabled={running}
              onChange={(e) => setVideoUrl(e.target.value)}
            />
          </div>

          <div className={styles.actions}>
            {running ? (
              <button
                type="button"
                className={`${styles.btn} ${styles.btnStop}`}
                onClick={handleStop}
              >
                Stop
              </button>
            ) : (
              <button type="submit" className={styles.btn}>
                Go
              </button>
            )}
          </div>

          {(running || status || error) && (
            <div className={styles.readout}>
              {running && progress.total > 0 && (
                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressFill}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              )}
              {status && <p className={styles.status}>{status}</p>}
              {error && <p className={styles.error}>{error}</p>}
            </div>
          )}
        </form>

        <p className={styles.footerNote}>
          Calls the YouTube API directly from your browser. Your key never
          leaves this page.
        </p>
      </aside>

      <main className={styles.right}>
        <div className={styles.resultsHeader}>
          <h2 className={styles.resultsTitle}>Musicians</h2>
          <span className={styles.resultsCount}>
            {musicians.length
              ? `${musicians.length} found`
              : "Run a scan to see results"}
          </span>
        </div>

        <div className={styles.resultsList}>
          {musicians.length === 0 ? (
            <div className={styles.empty}>
              {running
                ? "Scanning…"
                : "Musicians flagged by the algorithm will appear here."}
            </div>
          ) : (
            musicians.map((channel) => (
              <MusicianCard key={channel.channelId} channel={channel} />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
