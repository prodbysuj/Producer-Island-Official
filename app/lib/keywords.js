// MUSICIAN_KEYWORDS flags a channel as a musician.
// PRODUCER_KEYWORDS / RAPPER_KEYWORDS / SINGER_KEYWORDS assign categories only —
// a musician can match several categories, or none.

export function matchKeywords(text, keywords) {
  const normalized = (text || "").toLowerCase();
  return keywords.filter((word) => normalized.includes(word.toLowerCase()));
}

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
  'remix',
];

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

export const SINGER_KEYWORDS = [
  "acoustic",
  "acústico",
  "cover",
];
