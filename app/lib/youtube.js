// YouTube Data API v3 — comment scraping, channel enrichment, musician scoring.
// Runs client-side with the user's own API key.

import {
  MUSICIAN_KEYWORDS,
  PRODUCER_KEYWORDS,
  RAPPER_KEYWORDS,
  SINGER_KEYWORDS,
  matchKeywords,
} from "./keywords";

const BASE = "https://www.googleapis.com/youtube/v3";

export class YouTubeApiError extends Error {
  constructor(message, { status, reason } = {}) {
    super(message);
    this.name = "YouTubeApiError";
    this.status = status;
    this.reason = reason;
  }
}

async function ytFetch(endpoint, params) {
  const url = new URL(`${BASE}/${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  });
  const res = await fetch(url.toString());
  let data = null;
  try {
    data = await res.json();
  } catch {
    // ignore parse failure
  }
  if (!res.ok) {
    const apiError = data?.error;
    const reason = apiError?.errors?.[0]?.reason;
    const message =
      apiError?.message || `YouTube API request failed (${res.status})`;
    throw new YouTubeApiError(message, { status: res.status, reason });
  }
  return data;
}

export function extractVideoId(input) {
  const text = (input || "").trim();
  if (!text) {
    throw new Error("Enter a YouTube video URL or ID.");
  }
  if (!text.includes("//") && !text.includes(" ")) {
    return text;
  }
  let url;
  try {
    url = new URL(text);
  } catch {
    throw new Error(`Could not extract a video ID from: ${input}`);
  }
  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");
  if (host === "youtu.be" && url.pathname) {
    return url.pathname.replace(/^\//, "");
  }
  if (host === "youtube.com") {
    const v = url.searchParams.get("v");
    if (v) return v;
  }
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length) return parts[parts.length - 1];
  throw new Error(`Could not extract a video ID from: ${input}`);
}

export async function getVideoOwner({ apiKey, videoId }) {
  const data = await ytFetch("videos", {
    key: apiKey,
    part: "snippet",
    id: videoId,
  });
  const snippet = data.items?.[0]?.snippet;
  if (!snippet?.channelId) return null;
  return {
    channelId: snippet.channelId,
    channelTitle: snippet.channelTitle || "",
    videoTitle: snippet.title || "",
  };
}

export async function getCommenterChannelIds({
  apiKey,
  videoId,
  maxComments,
  onProgress,
  signal,
}) {
  const channelIds = new Set();
  let pageToken;
  let scanned = 0;

  do {
    if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
    const data = await ytFetch("commentThreads", {
      key: apiKey,
      part: "snippet",
      videoId,
      maxResults: 100,
      textFormat: "plainText",
      pageToken,
    });

    for (const item of data.items || []) {
      const authorChannelId =
        item.snippet?.topLevelComment?.snippet?.authorChannelId?.value;
      scanned += 1;
      if (authorChannelId) channelIds.add(authorChannelId);
      if (scanned >= maxComments) break;
    }

    onProgress?.({ scanned, uniqueChannels: channelIds.size });
    pageToken = data.nextPageToken;
    if (scanned >= maxComments) break;
  } while (pageToken);

  return Array.from(channelIds);
}

export async function getChannelBaseInfo({ apiKey, channelIds, onProgress }) {
  const info = new Map();
  for (let i = 0; i < channelIds.length; i += 50) {
    const batch = channelIds.slice(i, i + 50);
    const data = await ytFetch("channels", {
      key: apiKey,
      part: "snippet,statistics,contentDetails",
      id: batch.join(","),
    });

    for (const item of data.items || []) {
      const videoCount =
        parseInt(item.statistics?.videoCount ?? "0", 10) || 0;
      if (videoCount <= 0) continue;
      const thumbs = item.snippet?.thumbnails || {};
      info.set(item.id, {
        channelId: item.id,
        name: item.snippet?.title || "(untitled channel)",
        subscribers: item.statistics?.subscriberCount ?? null,
        views: item.statistics?.viewCount ?? null,
        videoCount: item.statistics?.videoCount ?? null,
        url: `https://www.youtube.com/channel/${item.id}`,
        profileImageUrl:
          thumbs.high?.url || thumbs.medium?.url || thumbs.default?.url || "",
        uploadsPlaylistId:
          item.contentDetails?.relatedPlaylists?.uploads || null,
      });
    }
    onProgress?.({
      done: Math.min(i + 50, channelIds.length),
      total: channelIds.length,
    });
  }
  return info;
}

export async function getRecentUploads({
  apiKey,
  uploadsPlaylistId,
  maxItems,
}) {
  if (!uploadsPlaylistId) return [];
  try {
    const data = await ytFetch("playlistItems", {
      key: apiKey,
      part: "snippet,contentDetails",
      playlistId: uploadsPlaylistId,
      maxResults: Math.min(maxItems, 50),
    });
    return (data.items || [])
      .map((item) => ({
        videoId: item.contentDetails?.videoId,
        title: item.snippet?.title || "",
      }))
      .filter((v) => v.videoId);
  } catch {
    return [];
  }
}

export async function getTopViewedAmong({ apiKey, videoInfos }) {
  if (!videoInfos.length) return { title: "", views: null };
  try {
    const data = await ytFetch("videos", {
      key: apiKey,
      part: "statistics,snippet",
      id: videoInfos.map((v) => v.videoId).join(","),
    });
    let bestTitle = "";
    let bestViews = -1;
    const titleById = new Map(videoInfos.map((v) => [v.videoId, v.title]));
    for (const item of data.items || []) {
      const views = parseInt(item.statistics?.viewCount ?? "0", 10) || 0;
      const title = item.snippet?.title || titleById.get(item.id) || "";
      if (views > bestViews) {
        bestViews = views;
        bestTitle = title;
      }
    }
    return { title: bestTitle, views: bestViews < 0 ? null : bestViews };
  } catch {
    return { title: "", views: null };
  }
}

export const MUSICIAN_TYPES = [
  { id: "producer", label: "Producer", keywords: PRODUCER_KEYWORDS },
  { id: "rapper", label: "Rapper", keywords: RAPPER_KEYWORDS },
  { id: "singer", label: "Singer", keywords: SINGER_KEYWORDS },
];

const PRODUCER_KEYWORDS = [
  "prod",
  "type beat",
  "melodic",
  "piano",
  "guitar",
  "[free]",
  "(free)",
  "free for profit",
  "remix",
];

const RAPPER_KEYWORDS = [
  "official video",
  "official music video",
  "official audio",
  "lyrics",
  "visualizer",
  "freestyle",
  "feat",
  "ft.",
  "single",
  "album",
  "mixtape",
  "rap",
];

const SINGER_KEYWORDS = ["acoustic", "acústico", "cover"];

export const MUSICIAN_TYPES = [
  { id: "producer", label: "Producer", keywords: PRODUCER_KEYWORDS },
  { id: "rapper", label: "Rapper", keywords: RAPPER_KEYWORDS },
  { id: "singer", label: "Singer", keywords: SINGER_KEYWORDS },
];

function matchKeywords(text, keywords) {
  const normalized = (text || "").toLowerCase();
  return keywords.filter((word) => normalized.includes(word.toLowerCase()));
}

export function scoreMusicianSignal({
  name,
  mostRecentTitle,
  topViewedTitle,
}) {
  const text = `${name || ""} || ${mostRecentTitle || ""} || ${topViewedTitle || ""}`;

  const matchedKeywords = matchKeywords(text, MUSICIAN_KEYWORDS);
  const isMusician = matchedKeywords.length > 0;

  const types = [];
  const matchedCategoryKeywords = {};

  for (const type of MUSICIAN_TYPES) {
    const hits = matchKeywords(text, type.keywords);
    if (hits.length > 0) {
      types.push(type.id);
      matchedCategoryKeywords[type.id] = hits;
    }
  }

  return {
    isMusician,
    types,
    matchedKeywords,
    matchedCategoryKeywords,
    strength: Math.min(matchedKeywords.length, 5),
  };
}

async function runPool(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function next() {
    while (cursor < items.length) {
      const i = cursor++;
      results[i] = await worker(items[i], i);
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, next);
  await Promise.all(workers);
  return results;
}

export async function enrichChannels({
  apiKey,
  baseInfoMap,
  recentUploadsCount,
  concurrency = 4,
  onProgress,
  signal,
}) {
  const entries = Array.from(baseInfoMap.values());
  let done = 0;

  const results = await runPool(entries, concurrency, async (info) => {
    if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
    const recentUploads = await getRecentUploads({
      apiKey,
      uploadsPlaylistId: info.uploadsPlaylistId,
      maxItems: recentUploadsCount,
    });
    const mostRecentTitle = recentUploads[0]?.title || "";
    const { title: topViewedTitle } = await getTopViewedAmong({
      apiKey,
      videoInfos: recentUploads,
    });
    const musicianSignal = scoreMusicianSignal({
      name: info.name,
      mostRecentTitle,
      topViewedTitle,
    });
    done += 1;
    onProgress?.({ done, total: entries.length });
    return {
      ...info,
      mostRecentTitle,
      topViewedTitle,
      ...musicianSignal,
    };
  });

  return results;
}
