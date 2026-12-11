// Two lists decide whether a channel is a musician and what we show about it.
//
//   keywords     — MAIN terms. Finding one of these is what flags a channel.
//
//   sideKeywords — SIDE terms: genres and descriptive words. These never flag
//                  a channel on their own, because reaction, playlist and
//                  gaming channels say "trap" or "chill" all the time. They
//                  are only counted once a main term has already matched.
//
// Both lists display identically in the dashboard's keyword bar.
//
// Matching is case-insensitive SUBSTRING matching, which has two consequences.
// Short terms are risky: "pop" matches "popular", "raw" matches "strawberry".
// And a term must not contain another term from either list, or one word in a
// title produces two chips.

export function matchKeywords(text, keywordList) {
  const normalized = (text || "").toLowerCase();
  return keywordList.filter((word) => normalized.includes(word.toLowerCase()));
}

export const keywords = [
  // Production / beat-selling
  "prod.",
  "type beat",
  "instrumental",
  "piano",
  "guitar",
  "visualizer",
  "freestyle",
  "remix",
  "cover",
  "acoustic",
  "acústico",
  "afrobeat",
  "reggaeton",
  "sertanejo",
  "punjabi",
];

export const sideKeywords = [
  // Genres.
  // "rap" is deliberately absent: it sits inside "trap", so every trap title
  // would produce both chips. "amapiano" is absent for the same reason, since
  // it contains the main term "piano".
  "hip hop",
  "trap",
  "drill",
  "r&b",
  "soul",
  "funk",
  "jazz",
  "blues",
  "gospel",
  "indie",
  "punk",
  "metal",
  "country",
  "classical",
  "orchestral",
  "boom bap",
  "lo-fi",
  "lofi",
  "phonk",
  "plugg",
  "hyperpop",
  "k-pop",
  "synthwave",
  "vaporwave",
  "house music",
  "afro house",
  "techno",
  "dubstep",
  "drum and bass",
  "garage",
  "dancehall",
  "grime",
  "jersey club",
  "bollywood",
  "salsa",
  "bachata",
  "cumbia",
  "corrido",

  // Descriptive words, the adjectives that fill out beat and song titles
  "melodic",
  "dark",
  "sad",
  "chill",
  "smooth",
  "hard",
  "aggressive",
  "ambient",
  "mellow",
  "upbeat",
  "uplifting",
  "dreamy",
  "moody",
  "gritty",
  "groovy",
  "bouncy",
  "hypnotic",
  "atmospheric",
  "cinematic",
  "epic",
  "emotional",
  "romantic",
  "energetic",
  "relaxing",
  "nostalgic",
  "ethereal",
  "haunting",
  "heavy",
  "deep",
  "slow",
  "bright",
  "warm",
  "hazy",
];
