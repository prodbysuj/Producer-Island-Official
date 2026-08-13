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

const MAX_COMMENTS = 1001;
const RECENT_UPLOADS = 20;

export default function ArtistFinder() {
  const [apiKey, setApiKey] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [musicians, setMusicians] = useState([]);
  const [videoOwner, setVideoOwner] = useState(null);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const abortRef = useRef(null);

  async function handleGo(e) {
    e.preventDefault();
    setError("");
    setMusicians([]);
    setVideoOwner(null);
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
      setStatus("Looking up the video's channel…");
      const owner = await getVideoOwner({ apiKey, videoId });
      setVideoOwner(owner);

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

      const channelIds = owner?.channelId
        ? allChannelIds.filter((id) => id !== owner.channelId)
        : allChannelIds;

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

      <ResultsSection musicians={musicians} running={running} />
    </div>
  );
}
