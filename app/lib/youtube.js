// Everything that talks to the YouTube Data API v3 for the Artist Finder tool.
//
// The job, end to end:
//   1. read the commenters off a video          -> getCommenterChannelIds()
//   2. look up each commenter's channel         -> getChannelBaseInfo()
//   3. read each channel's recent uploads and
//      guess whether they make music            -> enrichChannels()
//
// All of this runs in the visitor's own browser using an API key they typed
// in, so the key is never sent to our server.

import {
  MUSICIAN_KEYWORDS,
  PRODUCER_KEYWORDS,
  RAPPER_KEYWORDS,
  SINGER_KEYWORDS,
  matchKeywords,
} from "./keywords";

// Every endpoint below hangs off this address, e.g. `${BASE}/videos`.
const BASE = "https://www.googleapis.com/youtube/v3";

// YouTube lets us ask about at most 50 channels or videos in one request.
const MAX_IDS_PER_REQUEST = 50;

/**
 * A custom error type so callers can tell "YouTube said no" apart from an
 * ordinary bug. `extends Error` means it still behaves like a normal error.
 */
export class YouTubeApiError extends Error {
  constructor(message, { status, reason } = {}) {
    // super() hands the message to the built-in Error so err.message works.
    super(message);

    this.name = "YouTubeApiError";
    this.status = status; // HTTP status number, e.g. 403
    this.reason = reason; // Google's short code, e.g. "quotaExceeded"
  }
}

/**
 * Makes one request to the YouTube API and returns the parsed JSON body.
 * Throws a YouTubeApiError when the API rejects the request.
 *
 * `params` is a plain object of query-string values, for example:
 *   { key: apiKey, part: "snippet", id: videoId }
 */
async function ytFetch(endpoint, params) {
  const url = new URL(`${BASE}/${endpoint}`);

  // Attach each parameter to the URL, skipping empty ones so we don't send
  // things like "?pageToken=" on the very first page.
  for (const [key, value] of Object.entries(params)) {
    const isEmpty = value === undefined || value === null || value === "";
    if (isEmpty) continue;

    url.searchParams.set(key, value);
  }

  const response = await fetch(url.toString());

  // Read the body as JSON. Error responses are usually JSON too, which is
  // where the useful "reason" lives, so we parse before checking for errors.
  let data = null;
  try {
    data = await response.json();
  } catch {
    // Body wasn't JSON at all (rare). Leave `data` as null and carry on.
  }

  // response.ok is true for status codes 200–299.
  if (!response.ok) {
    // `?.` is optional chaining: stop and give undefined instead of crashing
    // if any step of the path is missing.
    const apiError = data?.error;
    const reason = apiError?.errors?.[0]?.reason;
    const message =
      apiError?.message || `YouTube API request failed (${response.status})`;

    throw new YouTubeApiError(message, { status: response.status, reason });
  }

  return data;
}

/**
 * Pulls the video ID out of whatever the user pasted in.
 *
 * Handles:
 *   dQw4w9WgXcQ                                  (already just an ID)
 *   https://youtu.be/dQw4w9WgXcQ                 (short link)
 *   https://www.youtube.com/watch?v=dQw4w9WgXcQ  (normal link)
 *   https://www.youtube.com/shorts/dQw4w9WgXcQ   (any /path/ID style link)
 */
export function extractVideoId(input) {
  const text = (input || "").trim();

  if (!text) {
    throw new Error("Enter a YouTube video URL or ID.");
  }

  // No "//" and no spaces means this can't be a URL, so treat it as an ID.
  if (!text.includes("//") && !text.includes(" ")) {
    return text;
  }

  let url;
  try {
    url = new URL(text);
  } catch {
    // `new URL` throws when the text isn't a valid address.
    throw new Error(`Could not extract a video ID from: ${input}`);
  }

  // Treat www.youtube.com and m.youtube.com as plain youtube.com.
  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");

  // Short links put the ID straight after the slash: youtu.be/VIDEO_ID
  if (host === "youtu.be" && url.pathname) {
    return url.pathname.replace(/^\//, "");
  }

  // Normal watch links keep it in the "v" query parameter.
  if (host === "youtube.com") {
    const videoId = url.searchParams.get("v");
    if (videoId) return videoId;
  }

  // Anything else (/shorts/ID, /embed/ID, ...): take the last path piece.
  // filter(Boolean) drops the empty strings that split() leaves behind.
  const pathParts = url.pathname.split("/").filter(Boolean);
  if (pathParts.length > 0) {
    return pathParts[pathParts.length - 1];
  }

  throw new Error(`Could not extract a video ID from: ${input}`);
}

/**
 * Looks up who uploaded a video, so we can leave them out of the results.
 * Returns null when the video (or its channel) can't be found.
 */
export async function getVideoOwner({ apiKey, videoId }) {
  const data = await ytFetch("videos", {
    key: apiKey,
    part: "snippet", // "snippet" = title, description, channel, thumbnails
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

/**
 * Reads a video's comments and returns the channel ID of everyone who
 * commented, with duplicates removed.
 *
 * The API hands back comments 100 at a time along with a `nextPageToken`
 * for the following page, so this keeps looping until it runs out of pages
 * or hits `maxComments`.
 *
 * `onProgress` (optional) is called after each page so the UI can update.
 * `signal` (optional) lets the Stop button cancel a scan mid-way.
 */
export async function getCommenterChannelIds({
  apiKey,
  videoId,
  maxComments,
  onProgress,
  signal,
}) {
  // A Set automatically ignores duplicates, which is exactly what we want
  // when the same person comments five times.
  const channelIds = new Set();

  let pageToken;
  let scanned = 0;

  do {
    // The user pressed Stop.
    if (signal?.aborted) {
      throw new DOMException("Cancelled", "AbortError");
    }

    const data = await ytFetch("commentThreads", {
      key: apiKey,
      part: "snippet",
      videoId,
      maxResults: 100, // the most the API allows per page
      textFormat: "plainText",
      pageToken, // undefined on the first loop, which asks for page 1
    });

    for (const item of data.items || []) {
      const authorChannelId =
        item.snippet?.topLevelComment?.snippet?.authorChannelId?.value;

      scanned += 1;

      if (authorChannelId) {
        channelIds.add(authorChannelId);
      }

      if (scanned >= maxComments) break;
    }

    // `?.()` calls the function only if one was actually passed in.
    onProgress?.({ scanned, uniqueChannels: channelIds.size });

    pageToken = data.nextPageToken;

    if (scanned >= maxComments) break;
  } while (pageToken); // no token left = that was the last page

  return Array.from(channelIds);
}

/**
 * Looks up the profile of every channel ID given.
 *
 * Returns a Map of channelId -> channel details. Channels with no public
 * uploads are left out, since there's nothing for us to judge them on.
 */
export async function getChannelBaseInfo({ apiKey, channelIds, onProgress }) {
  const channelsById = new Map();

  // Walk the list 50 at a time, because that's the API's limit per request.
  for (let start = 0; start < channelIds.length; start += MAX_IDS_PER_REQUEST) {
    const batch = channelIds.slice(start, start + MAX_IDS_PER_REQUEST);

    const data = await ytFetch("channels", {
      key: apiKey,
      part: "snippet,statistics,contentDetails",
      id: batch.join(","), // the API wants "id1,id2,id3"
    });

    for (const item of data.items || []) {
      // Counts arrive as text ("42"), so parse before comparing.
      // The `|| 0` catches NaN when the field is missing entirely.
      const videoCount = parseInt(item.statistics?.videoCount ?? "0", 10) || 0;

      // Skip channels that have never uploaded anything.
      if (videoCount <= 0) continue;

      const thumbnails = item.snippet?.thumbnails || {};

      channelsById.set(item.id, {
        channelId: item.id,
        name: item.snippet?.title || "(untitled channel)",
        subscribers: item.statistics?.subscriberCount ?? null,
        views: item.statistics?.viewCount ?? null,
        videoCount: item.statistics?.videoCount ?? null,
        url: `https://www.youtube.com/channel/${item.id}`,
        // Best available picture size, largest first.
        profileImageUrl:
          thumbnails.high?.url ||
          thumbnails.medium?.url ||
          thumbnails.default?.url ||
          "",
        // Every channel has a hidden playlist holding all of its uploads.
        uploadsPlaylistId: item.contentDetails?.relatedPlaylists?.uploads || null,
      });
    }

    // Never report more than the total, even on the last partial batch.
    onProgress?.({
      done: Math.min(start + MAX_IDS_PER_REQUEST, channelIds.length),
      total: channelIds.length,
    });
  }

  return channelsById;
}

/**
 * Lists a channel's newest uploads (newest first).
 * Returns an empty list on any failure — one broken channel shouldn't stop
 * a scan that's working through hundreds of them.
 */
export async function getRecentUploads({ apiKey, uploadsPlaylistId, maxItems }) {
  if (!uploadsPlaylistId) return [];

  try {
    const data = await ytFetch("playlistItems", {
      key: apiKey,
      part: "snippet,contentDetails",
      playlistId: uploadsPlaylistId,
      maxResults: Math.min(maxItems, MAX_IDS_PER_REQUEST),
    });

    const uploads = (data.items || []).map((item) => ({
      videoId: item.contentDetails?.videoId,
      title: item.snippet?.title || "",
    }));

    // Drop entries whose video has been deleted or made private.
    return uploads.filter((upload) => upload.videoId);
  } catch {
    return [];
  }
}

/**
 * Given a list of videos, finds the single most-viewed one.
 * Returns { title: "", views: null } when that can't be worked out.
 */
export async function getTopViewedAmong({ apiKey, videoInfos }) {
  if (!videoInfos.length) return { title: "", views: null };

  try {
    const data = await ytFetch("videos", {
      key: apiKey,
      part: "statistics,snippet",
      id: videoInfos.map((video) => video.videoId).join(","),
    });

    // Fallback titles, in case the response is missing a snippet.
    const titleById = new Map(
      videoInfos.map((video) => [video.videoId, video.title])
    );

    let bestTitle = "";
    let bestViews = -1; // starts below 0 so even a 0-view video can win

    for (const item of data.items || []) {
      const views = parseInt(item.statistics?.viewCount ?? "0", 10) || 0;
      const title = item.snippet?.title || titleById.get(item.id) || "";

      if (views > bestViews) {
        bestViews = views;
        bestTitle = title;
      }
    }

    return {
      title: bestTitle,
      views: bestViews < 0 ? null : bestViews,
    };
  } catch {
    return { title: "", views: null };
  }
}

// The labels a musician can be tagged with, and the words that trigger each.
// A channel can end up with several of these, or none.
export const MUSICIAN_TYPES = [
  { id: "producer", label: "Producer", keywords: PRODUCER_KEYWORDS },
  { id: "rapper", label: "Rapper", keywords: RAPPER_KEYWORDS },
  { id: "singer", label: "Singer", keywords: SINGER_KEYWORDS },
];

/**
 * Decides whether a channel looks like a musician's, based on its name and
 * the titles of its notable uploads.
 *
 * Returns:
 *   isMusician              - true when any musician keyword matched
 *   types                   - e.g. ["producer", "rapper"]
 *   matchedKeywords         - every musician keyword that matched
 *   matchedCategoryKeywords - which words triggered each type
 *   strength                - 0–5 confidence, from the number of matches
 */
export function scoreMusicianSignal({ name, mostRecentTitle, topViewedTitle }) {
  // Glue the three pieces of text together and search them all at once.
  // The "||" separators stop the end of one title accidentally forming a
  // keyword with the start of the next.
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
    // Cap it at 5 so the score stays on a predictable scale.
    strength: Math.min(matchedKeywords.length, 5),
  };
}

/**
 * Runs `worker` over every item, but only `limit` at a time.
 *
 * Doing all of them at once would fire hundreds of requests and get us rate
 * limited; doing them one by one would be painfully slow. So we start a few
 * "workers" that each take the next unclaimed item until the list runs out.
 */
async function runPool(items, limit, worker) {
  const results = new Array(items.length);

  // Shared between the workers: the next index nobody has claimed yet.
  let nextIndex = 0;

  async function processNextItem() {
    while (nextIndex < items.length) {
      // Read the current value, then move the marker on for everyone else.
      const index = nextIndex;
      nextIndex += 1;

      results[index] = await worker(items[index], index);
    }
  }

  // Never start more workers than there are items to process.
  const workerCount = Math.min(limit, items.length);
  const workers = [];

  for (let i = 0; i < workerCount; i += 1) {
    workers.push(processNextItem());
  }

  // Wait until every worker has run out of items.
  await Promise.all(workers);

  return results;
}

/**
 * Takes the basic channel profiles and adds the musician verdict to each:
 * newest upload, most-viewed upload, and the keyword scoring.
 */
export async function enrichChannels({
  apiKey,
  baseInfoMap,
  recentUploadsCount,
  concurrency = 4,
  onProgress,
  signal,
}) {
  const channels = Array.from(baseInfoMap.values());
  let done = 0;

  return runPool(channels, concurrency, async (channel) => {
    if (signal?.aborted) {
      throw new DOMException("Cancelled", "AbortError");
    }

    const recentUploads = await getRecentUploads({
      apiKey,
      uploadsPlaylistId: channel.uploadsPlaylistId,
      maxItems: recentUploadsCount,
    });

    // The playlist is newest-first, so item 0 is the latest upload.
    const mostRecentTitle = recentUploads[0]?.title || "";

    // Renamed while unpacking: the returned property is `title`, but
    // `topViewedTitle` is clearer once it's mixed in with everything else.
    const { title: topViewedTitle } = await getTopViewedAmong({
      apiKey,
      videoInfos: recentUploads,
    });

    const musicianSignal = scoreMusicianSignal({
      name: channel.name,
      mostRecentTitle,
      topViewedTitle,
    });

    done += 1;
    onProgress?.({ done, total: channels.length });

    // "..." copies all the properties of an object into this new one.
    return {
      ...channel,
      mostRecentTitle,
      topViewedTitle,
      ...musicianSignal,
    };
  });
}
