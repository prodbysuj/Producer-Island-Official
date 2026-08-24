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
import ScanBar from "../components/artist-finder/ScanBar";
import ApiKeyPanel from "../components/artist-finder/ApiKeyPanel";
import SettingsPanel from "../components/artist-finder/SettingsPanel";
import ProgressIndicator from "../components/artist-finder/ProgressIndicator";
import ResultsSection from "../components/artist-finder/ResultsSection";

const MAX_COMMENTS = 1001;
const RECENT_UPLOADS = 20;

export default function ArtistFinderClient() {
  const [apiKey, setApiKey] = useState("");
  const [apiKeyOpen, setApiKeyOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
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
      setApiKeyOpen(true);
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

  const sideRailOpen = apiKeyOpen || settingsOpen;

  return (
    <div
      className={`${styles.shell} ${sideRailOpen ? "" : styles.shellPanelClosed}`}
    >
      <form className={styles.controls} onSubmit={handleGo}>
        <div className={styles.sideRail}>
          <ApiKeyPanel
            apiKey={apiKey}
            setApiKey={setApiKey}
            running={running}
            open={apiKeyOpen}
            onToggle={() => setApiKeyOpen((open) => !open)}
          />

          <SettingsPanel
            open={settingsOpen}
            onToggle={() => setSettingsOpen((open) => !open)}
          />
        </div>

        <div className={styles.workspace}>
          <div className={styles.scanBar}>
            <Header />
            <ScanBar
              videoUrl={videoUrl}
              setVideoUrl={setVideoUrl}
              running={running}
              onStop={handleStop}
            />
          </div>

          <ResultsSection musicians={musicians} running={running} />

          {(videoOwner || status || error || running) && (
            <div className={styles.scanMeta}>
              {videoOwner && (
                <p className={styles.videoOwner}>
                  Video channel:{" "}
                  <a
                    href={`https://www.youtube.com/channel/${videoOwner.channelId}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {videoOwner.channelTitle || "Unknown channel"}
                  </a>
                  {" · "}excluded from results
                </p>
              )}
              <ProgressIndicator
                running={running}
                progress={progress}
                status={status}
                error={error}
              />
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
