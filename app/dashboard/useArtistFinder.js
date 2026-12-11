// This file holds all the logic for the dashboard — no markup at all.
// The matching markup lives in page.jsx.
//
// It's written as a "custom hook": a normal function whose name starts with
// `use`. That naming isn't decoration, it's how React knows the function is
// allowed to call other hooks like useState. A hook keeps the thinking in one
// file and the looks in another, so you can read either one on its own.
"use client";

import { useRef, useState } from "react";
import {
  extractVideoId,
  getVideoOwner,
  getCommenterChannelIds,
  getChannelBaseInfo,
  enrichChannels,
  YouTubeApiError,
} from "../lib/youtube";
import { formatApiError } from "../utils/formatters";
import { useYoutubeApiKey } from "../lib/youtubeApiKey";

// How many comments to read before stopping. Raising this finds more people
// but uses up more of your daily YouTube API quota.
const MAX_COMMENTS = 1001;

// How many recent videos to check per channel when deciding "is this a musician?"
const RECENT_UPLOADS = 20;

export function useArtistFinder() {
  // The key the user saved on the settings page.
  const { apiKey } = useYoutubeApiKey();

  // Each useState gives us a value plus a function to change it. Calling that
  // function redraws the screen with the new value. The word in useState(...)
  // is just the starting value: "" for empty text, [] for an empty list.
  const [videoUrl, setVideoUrl] = useState(""); // what's typed in the input box
  const [musicians, setMusicians] = useState([]); // the musicians we found
  const [videoOwner, setVideoOwner] = useState(null); // who posted the video
  const [running, setRunning] = useState(false); // is a scan happening now?
  const [status, setStatus] = useState(""); // friendly "what's happening" text
  const [error, setError] = useState(""); // red error message, if any
  const [progress, setProgress] = useState({ done: 0, total: 0 }); // for the bar

  // useRef is a box we can stash something in without redrawing the screen.
  // Here it holds the "stop button" for the scan that's currently running.
  const abortRef = useRef(null);

  // Runs when the user submits the form (clicks Go or presses Enter).
  async function handleGo(event) {
    // Browsers reload the page on form submit by default. This stops that.
    event.preventDefault();

    // Wipe anything left over from a previous scan.
    setError("");
    setMusicians([]);
    setVideoOwner(null);
    setStatus("");
    setProgress({ done: 0, total: 0 });

    // Check 1: do we have an API key? `.trim()` ignores stray spaces.
    if (!apiKey.trim()) {
      setError("Add a YouTube Data API key in Settings.");
      return; // `return` leaves the function early, so nothing below runs
    }

    // Check 2: is the pasted link a real YouTube URL?
    // extractVideoId throws an error if it can't find an ID, so we catch that
    // and show the message instead of letting the page crash.
    let videoId;
    try {
      videoId = extractVideoId(videoUrl);
    } catch (err) {
      setError(err.message);
      return;
    }

    // An AbortController lets us cancel the network requests partway through.
    // We save it so the Stop button can reach it later.
    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);

    try {
      // ----- Stage 1: who posted the video? -----
      setStatus("Looking up the video's channel…");
      const owner = await getVideoOwner({ apiKey, videoId });
      setVideoOwner(owner);

      // ----- Stage 2: collect everyone who commented -----
      setStatus(`Scanning comments on ${videoId}…`);
      const allChannelIds = await getCommenterChannelIds({
        apiKey,
        videoId,
        maxComments: MAX_COMMENTS,
        signal: controller.signal, // lets the Stop button cancel this
        // onProgress is called repeatedly as comments come in, so we can keep
        // the user informed. The { } in the arguments pulls two named values
        // out of the object it hands us.
        onProgress: ({ scanned, uniqueChannels }) => {
          setStatus(
            `Scanned ${scanned} comments, found ${uniqueChannels} unique channels…`,
          );
          setProgress({ done: scanned, total: MAX_COMMENTS });
        },
      });

      // The video's own channel often replies in its comments. Drop it, since
      // we're looking for the audience, not the uploader.
      let channelIds = allChannelIds;
      if (owner && owner.channelId) {
        channelIds = allChannelIds.filter((id) => id !== owner.channelId);
      }

      // An empty list almost always means comments are turned off.
      if (channelIds.length === 0) {
        setError(
          "No commenter channels found — comments may be disabled on this video.",
        );
        return;
      }

      // ----- Stage 3: look up each commenter's channel -----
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

      // ----- Stage 4: decide which channels are musicians -----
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

      // `.filter` keeps only the items that pass the test, so this builds a
      // new list holding just the channels flagged as musicians.
      const found = results.filter((channel) => channel.isMusician);
      setMusicians(found);

      // Say "1 musician" but "2 musicians".
      const label = found.length === 1 ? "musician" : "musicians";
      setStatus(
        `Done — ${found.length} ${label} found out of ${results.length} channels.`,
      );
    } catch (err) {
      // We land here if anything above went wrong. There are three cases,
      // and each deserves a different message.
      if (err.name === "AbortError") {
        // Not a real failure — the user pressed Stop.
        setStatus("Scan stopped.");
      } else if (err instanceof YouTubeApiError) {
        // YouTube refused us: bad key, quota used up, video is private, etc.
        setError(formatApiError(err));
      } else {
        // Something unexpected. Show its message, or a fallback if it has none.
        setError(err.message || "Something went wrong during the scan.");
      }
    } finally {
      // `finally` always runs, whether we succeeded or failed. That matters:
      // if we only reset this after a success, a single error would leave the
      // button stuck on "scanning" forever.
      setRunning(false);
      abortRef.current = null;
    }
  }

  // Runs when the user clicks Stop. Cancelling makes the `await` in handleGo
  // throw an AbortError, which the catch block above turns into "Scan stopped."
  function handleStop() {
    if (abortRef.current) {
      abortRef.current.abort();
    }
  }

  // Hand everything the markup needs back to page.jsx in one object.
  // Anything not listed here stays private to this file, which is the point:
  // page.jsx can't accidentally reach into the internals.
  return {
    videoUrl,
    setVideoUrl,
    musicians,
    videoOwner,
    running,
    status,
    error,
    progress,
    handleGo,
    handleStop,
  };
}
