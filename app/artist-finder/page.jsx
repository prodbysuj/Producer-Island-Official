// Route: /artist-finder
//
// Paste a YouTube video link, and this scans the comment section to find
// commenters whose own channels look like musicians'.
//
// This component owns all the state and runs the scan; the pieces it renders
// (ScanForm, ResultsSection) just display what they're given.
"use client";

import { useRef, useState } from "react";
import styles from "../page.module.css";
import {
  extractVideoId,
  getVideoOwner,
  getCommenterChannelIds,
  getChannelBaseInfo,
  enrichChannels,
  YouTubeApiError,
} from "../lib/youtube";
import { formatApiError } from "../utils/formatters";
import Header from "../components/artist-finder/Header";
import ScanForm from "../components/artist-finder/ScanForm";
import ResultsSection from "../components/artist-finder/ResultsSection";

// How many comments to read at most. Each one costs API quota, so this is
// the main dial for "how deep should a scan go".
const MAX_COMMENTS = 1001;

// How many of each channel's newest uploads to inspect when judging whether
// they make music.
const RECENT_UPLOADS = 20;

export default function ArtistFinder() {
  // --- Form inputs -------------------------------------------------------
  const [apiKey, setApiKey] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  // --- Scan results ------------------------------------------------------
  const [musicians, setMusicians] = useState([]);
  const [videoOwner, setVideoOwner] = useState(null);

  // --- Scan progress -----------------------------------------------------
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState(""); // friendly "what's happening now"
  const [error, setError] = useState("");
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  // useRef holds a value that survives re-renders WITHOUT causing one when
  // it changes. Perfect for the controller the Stop button needs to reach.
  const abortRef = useRef(null);

  /** Turns whatever went wrong into a message worth showing the user. */
  function reportError(err) {
    // The user pressed Stop — not really an error.
    if (err.name === "AbortError") {
      setStatus("Scan stopped.");
      return;
    }

    // YouTube rejected the request (bad key, quota used up, ...).
    if (err instanceof YouTubeApiError) {
      setError(formatApiError(err));
      return;
    }

    setError(err.message || "Something went wrong during the scan.");
  }

  /** Runs when the form is submitted. */
  async function handleGo(event) {
    // Stop the browser reloading the page, which is its default for forms.
    event.preventDefault();

    // Clear anything left over from a previous scan.
    setError("");
    setMusicians([]);
    setVideoOwner(null);
    setStatus("");
    setProgress({ done: 0, total: 0 });

    if (!apiKey.trim()) {
      setError("Enter your YouTube Data API key.");
      return;
    }

    // extractVideoId throws when the input isn't a usable link or ID.
    let videoId;
    try {
      videoId = extractVideoId(videoUrl);
    } catch (err) {
      setError(err.message);
      return;
    }

    // An AbortController is the standard way to cancel async work. We keep
    // it in the ref so handleStop() can reach it while the scan is running.
    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);

    try {
      // --- Step 1: who uploaded the video? -------------------------------
      // We look this up so we can leave the uploader out of the results.
      setStatus("Looking up the video's channel…");
      const owner = await getVideoOwner({ apiKey, videoId });
      setVideoOwner(owner);

      // --- Step 2: collect everyone who commented ------------------------
      setStatus(`Scanning comments on ${videoId}…`);
      const allChannelIds = await getCommenterChannelIds({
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

      // Drop the uploader: they're not a discovery.
      let channelIds = allChannelIds;
      if (owner?.channelId) {
        channelIds = allChannelIds.filter((id) => id !== owner.channelId);
      }

      if (channelIds.length === 0) {
        setError(
          "No commenter channels found — comments may be disabled on this video."
        );
        return; // the `finally` block below still tidies up
      }

      // --- Step 3: fetch each commenter's channel profile ----------------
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

      // --- Step 4: read their uploads and score them ---------------------
      setStatus("Screening uploads for musician signals…");
      setProgress({ done: 0, total: baseInfo.size });
      const screenedChannels = await enrichChannels({
        apiKey,
        baseInfoMap: baseInfo,
        recentUploadsCount: RECENT_UPLOADS,
        signal: controller.signal,
        onProgress: ({ done, total }) => {
          setStatus(`Screened ${done}/${total} channels…`);
          setProgress({ done, total });
        },
      });

      // --- Step 5: keep only the musicians -------------------------------
      const found = screenedChannels.filter((channel) => channel.isMusician);
      setMusicians(found);

      const plural = found.length === 1 ? "" : "s";
      setStatus(
        `Done — ${found.length} musician${plural} found out of ${screenedChannels.length} channels.`
      );
    } catch (err) {
      reportError(err);
    } finally {
      // `finally` runs whether the scan succeeded, failed, or was cancelled,
      // so the UI can never get stuck in the "running" state.
      setRunning(false);
      abortRef.current = null;
    }
  }

  /** Cancels an in-progress scan. */
  function handleStop() {
    // `?.` so nothing happens if no scan is running.
    abortRef.current?.abort();
  }

  return (
    <div className={styles.shell}>
      {/* Left column: title, the form, and a privacy note. */}
      <aside className={styles.left}>
        <Header />

        <ScanForm
          apiKey={apiKey}
          setApiKey={setApiKey}
          videoUrl={videoUrl}
          setVideoUrl={setVideoUrl}
          videoOwner={videoOwner}
          running={running}
          onSubmit={handleGo}
          onStop={handleStop}
          progress={progress}
          status={status}
          error={error}
        />

        <p className={styles.footerNote}>
          Calls the YouTube API directly from your browser. Your key never
          leaves this page.
        </p>
      </aside>

      {/* Right column: the musicians we found. */}
      <ResultsSection musicians={musicians} running={running} />
    </div>
  );
}
