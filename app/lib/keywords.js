// Word lists used to guess whether a YouTube channel belongs to a musician.
//
// How the two kinds of lists differ:
//   - MUSICIAN_KEYWORDS decides the yes/no question "is this a musician?".
//   - PRODUCER / RAPPER / SINGER lists only add labels on top of that.
//     A musician can match several of those labels, or none of them.
//
// The check is a plain "does this text contain the word" search, so keep the
// entries lower case and specific enough that they don't match random videos.

/**
 * Returns every keyword from `keywords` that appears somewhere in `text`.
 *
 *   matchKeywords("FREE Drake Type Beat", ["type beat", "cover"])
 *   -> ["type beat"]
 *
 * The comparison ignores capitalisation, so "Type Beat" matches "type beat".
 */
export function matchKeywords(text, keywords) {
  // `text || ""` protects us when text is null/undefined: we search an
  // empty string instead of crashing.
  const haystack = (text || "").toLowerCase();

  // .filter() keeps only the keywords where the test below is true.
  return keywords.filter((word) => haystack.includes(word.toLowerCase()));
}

// If a channel's name or video titles contain ANY of these, we treat the
// channel as a musician.
export const MUSICIAN_KEYWORDS = [
  "prod.",
  "type beat",
  "official video",
  "official audio",
  "lyrics",
  "visualizer",
  "freestyle",
  "remix",
  "acoustic",
  "acústico",
  "cover",
  "instrumental",
  "feat",
  "ft.",
  "single",
  "album",
  "out now",
  "mixtape",
  "rap",
  "hip hop",
  "trap",
  "drill",
  "r&b",
  "sertanejo",
  "punjabi",
  "afrobeat",
  "reggaeton",
  "melodic",
  "piano",
  "guitar",
  "soundcloud",
  "spotify",
  "apple music",
  "stream",
  "music",
  "beats",
  "studio",
  "official",
];

// Signals that someone makes beats rather than performs on them.
export const PRODUCER_KEYWORDS = [
  "prod.",
  "type beat",
  "melodic",
  "piano",
  "guitar",
  "[FREE]",
  "(free)",
  "(Free)",
  "free for profit",
  "remix",
];

// Signals of a rapper: release-style titles and streaming call-outs.
export const RAPPER_KEYWORDS = [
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
  "soundcloud",
  "spotify",
  "apple music",
];

// Signals of a singer. Deliberately short: covers and acoustic sets are the
// clearest giveaways that a channel is vocal-led.
export const SINGER_KEYWORDS = ["acoustic", "acústico", "cover"];
