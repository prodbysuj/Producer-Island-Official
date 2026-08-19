// Small helpers that turn raw values into text a person can read on screen.
// "Formatting" just means: take data, return a nice-looking string.

/**
 * Shortens a big number so it fits in a table cell.
 *
 *   formatCount(842)      -> "842"
 *   formatCount(1500)     -> "1.5K"
 *   formatCount(2300000)  -> "2.3M"
 *   formatCount(undefined)-> "—"
 */
export function formatCount(value) {
  // The data sometimes gives us numbers ("1500") as text, so convert first.
  const count = Number(value);

  // Number.isFinite() is false for NaN and Infinity. That happens when the
  // value was missing or wasn't really a number, so we show a dash instead
  // of printing the word "NaN" to the user.
  if (!Number.isFinite(count)) {
    return "—";
  }

  // A million or more -> show it in millions with one decimal place.
  if (count >= 1000000) {
    const millions = count / 1000000;
    return `${millions.toFixed(1)}M`;
  }

  // A thousand or more -> show it in thousands with one decimal place.
  if (count >= 1000) {
    const thousands = count / 1000;
    return `${thousands.toFixed(1)}K`;
  }

  // Small enough to print as-is.
  return String(count);
}

/**
 * Turns a YouTube API error into a sentence the user can act on.
 *
 * The error object comes from YouTubeApiError in app/lib/youtube.js and has:
 *   - reason:  a short code from Google, e.g. "quotaExceeded"
 *   - status:  the HTTP status number, e.g. 403 or 404
 *   - message: Google's own (often vague) description
 */
export function formatApiError(err) {
  // Every YouTube API key gets a daily budget. This is by far the most
  // common failure, so it gets its own friendly explanation.
  if (err.reason === "quotaExceeded") {
    return "Daily YouTube API quota exceeded. Try again tomorrow or use a key with higher quota.";
  }

  if (err.reason === "commentsDisabled") {
    return "Comments are disabled on this video.";
  }

  // 403 = "forbidden": the request was understood but not allowed.
  if (err.status === 403) {
    return `${err.message} — check that your API key is valid and YouTube Data API v3 is enabled.`;
  }

  // 404 = "not found".
  if (err.status === 404) {
    return "Video not found. Double-check the URL or ID.";
  }

  // Anything we didn't plan for: just show whatever the API told us.
  return err.message;
}
