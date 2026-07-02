export function formatCount(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export function formatApiError(err) {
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
