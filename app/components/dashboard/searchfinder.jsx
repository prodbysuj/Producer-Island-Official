"use client";

import { useRef, useState } from "react";
import styles from "../../page.module.css";
import { useYoutubeApiKey } from "../../lib/youtubeApiKey";
import ScanBar from "./ScanBar";
import ProgressIndicator from "./ProgressIndicator";
import ResultsSection from "./ResultsSection";

const BASE_URL = "https://www.googleapis.com/youtube/v3";

// Shorts are 3 minutes or less. Anything longer is treated as not a Short.
const SHORT_MAX_SECONDS = 180;

async function yt(apiKey, endpoint, params, signal) {
    const query = new URLSearchParams({ key: apiKey, ...params });
    const response = await fetch(`${BASE_URL}/${endpoint}?${query}`, { signal });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error?.message ?? "YouTube API request failed");
    }
    return data;
}

// Converts an ISO 8601 duration such as "PT1H2M3S" into seconds.
function parseDuration(iso) {
    const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 0;
    const hours = Number(match[1] ?? 0);
    const minutes = Number(match[2] ?? 0);
    const seconds = Number(match[3] ?? 0);
    return hours * 3600 + minutes * 60 + seconds;
}

// Keeps the first result for each channel and drops later ones from the same channel.
function removeRepeatChannels(items) {
    const seenChannelIds = new Set();
    return items.filter((item) => {
        if (seenChannelIds.has(item.channel_id)) return false;
        seenChannelIds.add(item.channel_id);
        return true;
    });
}

// Credits: search.list 100, videos.list 1, channels.list 1. Total 102 per search.
export async function searchYoutube(apiKey, searchTerm, signal) {
    // 1. First 50 videos for the search term
    const searchResponse = await yt(apiKey, "search", {
        q: searchTerm,
        type: "video",
        part: "snippet",
        maxResults: "50",
    }, signal);
    const videoIds = (searchResponse.items ?? []).map((item) => item.id.videoId);
    if (!videoIds.length) return [];

    // 2. Durations, so Shorts can be removed
    const videosResponse = await yt(apiKey, "videos", {
        id: videoIds.join(","),
        part: "snippet,contentDetails,statistics",
    }, signal);
    const longVideos = (videosResponse.items ?? [])
        .filter((video) => parseDuration(video.contentDetails.duration) > SHORT_MAX_SECONDS)
        .map((video) => ({
            video_id: video.id,
            title: video.snippet.title,
            url: `https://www.youtube.com/watch?v=${video.id}`,
            views: parseInt(video.statistics?.viewCount ?? "0", 10),
            channel_id: video.snippet.channelId,
        }));
    if (!longVideos.length) return [];

    // 3. Channel details for the channels of those videos
    const channelIds = [...new Set(longVideos.map((video) => video.channel_id))];
    const channelsResponse = await yt(apiKey, "channels", {
        id: channelIds.join(","),
        part: "snippet,statistics",
    }, signal);
    const channelsById = new Map((channelsResponse.items ?? []).map((c) => [c.id, c]));

    return longVideos.map((video) => {
        const channel = channelsById.get(video.channel_id);
        return {
            ...video,
            channel: {
                title: channel?.snippet?.title,
                profile_pic: channel?.snippet?.thumbnails?.default?.url,
                subscribers: parseInt(channel?.statistics?.subscriberCount ?? "0", 10),
                views: parseInt(channel?.statistics?.viewCount ?? "0", 10),
                videoCount: parseInt(channel?.statistics?.videoCount ?? "0", 10),
                url: `https://www.youtube.com/channel/${video.channel_id}`,
            },
        };
    });
}

// Maps a search result onto the channel shape that MusicianCard and
// ResultsSection already draw.
function toChannelCard(item) {
    return {
        channelId: item.channel_id,
        name: item.channel.title,
        url: item.channel.url,
        profileImageUrl: item.channel.profile_pic,
        subscribers: item.channel.subscribers,
        views: item.channel.views,
        videoCount: item.channel.videoCount,
        mostRecentTitle: item.title,
    };
}

export default function SearchFinder() {
    const { apiKey } = useYoutubeApiKey();

    const [searchTerm, setSearchTerm] = useState("");
    const [channels, setChannels] = useState([]);
    const [running, setRunning] = useState(false);
    const [status, setStatus] = useState("");
    const [error, setError] = useState("");

    // Holds the controller for the search that is running, so Stop can cancel it.
    const abortRef = useRef(null);

    async function handleSearch(event) {
        event.preventDefault();
        setError("");
        setStatus("");
        setChannels([]);

        if (!apiKey.trim()) {
            setError("Add a YouTube Data API key in Settings.");
            return;
        }
        if (!searchTerm.trim()) {
            setError("Enter a search term.");
            return;
        }

        const controller = new AbortController();
        abortRef.current = controller;
        setRunning(true);
        setStatus("Searching YouTube…");

        try {
            const results = removeRepeatChannels(
                await searchYoutube(apiKey, searchTerm, controller.signal)
            );
            setChannels(results.map(toChannelCard));
            const label = results.length === 1 ? "channel" : "channels";
            setStatus(`Done — ${results.length} ${label} found.`);
        } catch (err) {
            if (err.name === "AbortError") {
                setStatus("Search stopped.");
            } else {
                setError(err.message || "Something went wrong during the search.");
            }
        } finally {
            setRunning(false);
            abortRef.current = null;
        }
    }

    function handleStop() {
        if (abortRef.current) {
            abortRef.current.abort();
        }
    }

    return (
        <>
            <form className={styles.scanBar} onSubmit={handleSearch}>
                <ScanBar
                    videoUrl={searchTerm}
                    setVideoUrl={setSearchTerm}
                    running={running}
                    onStop={handleStop}
                    label="Search term"
                    placeholder="Enter search terms you are looking for a channel under"
                />
            </form>

            <ResultsSection musicians={channels} running={running} />

            {(status || error || running) && (
                <div className={styles.scanMeta}>
                    <ProgressIndicator
                        running={running}
                        progress={{ done: 0, total: 0 }}
                        status={status}
                        error={error}
                    />
                </div>
            )}
        </>
    );
}
