// Everything the "Search Stats" pages need in order to turn raw YouTube data
// into numbers, labels, and rankings.
//
// The raw data lives in app/lib/youtube-type-beats-by-category.js and is
// shaped like this:
//
//   {
//     metadata: { total_categories: 3, total_search_terms: 70, ... },
//     categories: {
//       Artists: {
//         "drake type beat": [ { title, views, subscribers, tags, ... }, ... ],
//         "future type beat": [ ... ],
//       },
//       Genres: { ... },
//     }
//   }
//
// Read that as three layers: a CATEGORY holds many SEARCH TERMS, and each
// search term holds the list of VIDEOS that showed up when it was searched.
// Every function below walks some part of that structure.

// How many milliseconds are in a single day. Pulled out as a named constant
// so the date maths below reads as "milliseconds / MS_PER_DAY".
const MS_PER_DAY = 1000 * 60 * 60 * 24;

// ---------------------------------------------------------------------------
// Reading individual videos
// ---------------------------------------------------------------------------

/**
 * Turns an upload date from the data into a real JavaScript Date.
 *
 * Dates arrive in one of two shapes depending on how they were collected:
 *   "2026-08-10T18:35:15Z"  (ISO format, straight from the YouTube API)
 *   "20260810"              (8 digits: year, month, day)
 *
 * Returns null when the value is missing or can't be understood.
 */
function parsePublishedAt(value) {
  if (!value) return null;

  // Regular expression breakdown for /^\d{8}$/ :
  //   ^      start of the text
  //   \d{8}  exactly eight digits in a row
  //   $      end of the text
  const isEightDigitDate = typeof value === "string" && /^\d{8}$/.test(value);

  if (isEightDigitDate) {
    const year = Number(value.slice(0, 4)); // "2026"
    const month = Number(value.slice(4, 6)); // "08"
    const day = Number(value.slice(6, 8)); // "10"

    // JavaScript numbers months from 0, so August (8) has to become 7.
    return new Date(year, month - 1, day);
  }

  const date = new Date(value);

  // An unreadable string still produces a Date object, but its internal time
  // is NaN. That is how we detect "this wasn't a real date".
  if (Number.isNaN(date.getTime())) return null;

  return date;
}

/** Whole days between two dates. Never negative. */
function daysBetween(from, to) {
  const milliseconds = to.getTime() - from.getTime();
  const days = Math.round(milliseconds / MS_PER_DAY);

  // A date in the future would give a negative number; call that 0 days old.
  return Math.max(0, days);
}

/**
 * How many days ago a video was uploaded, or null when it has no usable date.
 *
 * `referenceDate` is "now" by default, but the caller can pass a fixed date
 * so that tests always get the same answer.
 */
function getVideoAgeDays(video, referenceDate = new Date()) {
  // `??` means "use the left side unless it is null or undefined".
  const uploaded = parsePublishedAt(video.published_at ?? video.upload_date);

  if (!uploaded) return null;

  return daysBetween(uploaded, referenceDate);
}

// The data was gathered at different times and uses two spellings for the
// same numbers. These three getters hide that mess from the rest of the file:
// each one prefers the newer name and falls back to the older one.
function videoViews(video) {
  return video.views ?? video.view_count;
}

function videoSubscribers(video) {
  return video.subscribers ?? video.subscriber_count;
}

function videoComments(video) {
  return video.comments ?? video.comment_count;
}

/**
 * Averages a list of numbers, skipping anything that isn't usable.
 * Returns null when nothing in the list could be averaged.
 */
function average(values) {
  let total = 0;
  let howMany = 0;

  for (const value of values) {
    // Skipped on purpose: Number(null) is 0, and counting missing data as
    // zero would drag every average down.
    if (value === null || value === undefined) continue;

    const number = Number(value);
    if (!Number.isFinite(number)) continue;

    total += number;
    howMany += 1;
  }

  if (howMany === 0) return null;

  return total / howMany;
}

// ---------------------------------------------------------------------------
// Text formatting
// ---------------------------------------------------------------------------

/**
 * Turns a category key from the data into a human title.
 *
 *   formatCategoryLabel("instrument")  -> "Instrument"
 *   formatCategoryLabel("hip_hop")     -> "Hip Hop"
 */
export function formatCategoryLabel(key) {
  const words = key.split("_");

  const capitalizedWords = words.map((word) => {
    const firstLetter = word.charAt(0).toUpperCase();
    const restOfWord = word.slice(1);
    return firstLetter + restOfWord;
  });

  return capitalizedWords.join(" ");
}

/**
 * Describes an age in days using the largest unit that still reads well.
 *
 *   formatAge(0)    -> "Today"
 *   formatAge(3)    -> "3d"
 *   formatAge(45)   -> "1.5mo"
 *   formatAge(null) -> "—"
 */
export function formatAge(days) {
  if (days === null || days === undefined || !Number.isFinite(days)) return "—";

  if (days === 0) return "Today";
  if (days === 1) return "1 day";
  if (days < 7) return `${Math.round(days)}d`; // days
  if (days < 30) return `${(days / 7).toFixed(1)}w`; // weeks
  if (days < 365) return `${(days / 30).toFixed(1)}mo`; // months

  return `${(days / 365).toFixed(1)}y`; // years
}

/**
 * Turns a search term into the URL-safe "slug" used by /search-stats/[slug].
 *
 *   termToSlug("R&B Type Beat") -> "rb-type-beat"
 */
export function termToSlug(term) {
  return (
    term
      .toLowerCase()
      .trim()
      // Delete anything that is not a letter, number, underscore, space or
      // dash. (\w = word character, \s = whitespace, ^ inside [] = "not".)
      .replace(/[^\w\s-]/g, "")
      // Replace each run of spaces with one dash. (+ means "one or more".)
      .replace(/\s+/g, "-")
  );
}

// ---------------------------------------------------------------------------
// Walking the whole data set
// ---------------------------------------------------------------------------

/**
 * Lists the slug of every search term in the data.
 *
 * Next.js calls this (via generateStaticParams) to learn which
 * /search-stats/[slug] pages it should build ahead of time.
 */
export function getAllTermSlugs(data) {
  const slugs = [];

  // Object.values() gives us each category's contents, ignoring its name.
  for (const termsInCategory of Object.values(data.categories)) {
    // Object.entries() gives us [name, value] pairs, so here: term + videos.
    for (const [term, videos] of Object.entries(termsInCategory)) {
      // Categories can hold stray non-video values; only keep real lists.
      if (!Array.isArray(videos)) continue;

      slugs.push({ slug: termToSlug(term) });
    }
  }

  return slugs;
}

/**
 * Ranks the tags used by a group of videos, most popular first.
 *
 * Returns a list of { tag, count, views } where:
 *   tag   - the tag text, in the capitalisation it was first seen in
 *   count - how many of these videos use it
 *   views - the combined views of those videos
 */
export function rankTagsByPopularity(videos) {
  // Map keys are the lower-cased tag, so "Type Beat" and "type beat" are
  // treated as the same tag instead of two separate entries.
  const statsByTag = new Map();

  for (const video of videos) {
    if (!Array.isArray(video.tags)) continue;

    const views = videoViews(video) ?? 0;

    // Some videos list the same tag twice. A Set remembers what we've
    // already seen so one video can only add 1 to a tag's count.
    const seenInThisVideo = new Set();

    for (const rawTag of video.tags) {
      if (typeof rawTag !== "string") continue;

      const tag = rawTag.trim();
      if (tag === "") continue;

      const key = tag.toLowerCase();
      if (seenInThisVideo.has(key)) continue;
      seenInThisVideo.add(key);

      const existing = statsByTag.get(key);

      if (existing) {
        existing.count += 1;
        existing.views += views;
      } else {
        statsByTag.set(key, { tag, count: 1, views });
      }
    }
  }

  // Array.from() copies the Map's values into a normal array we can sort.
  const rankedTags = Array.from(statsByTag.values());

  // A sort function returns a negative number to put `a` first, a positive
  // number to put `b` first, and 0 to leave the pair as-is.
  rankedTags.sort((a, b) => {
    // Used by the most videos wins.
    if (a.count !== b.count) return b.count - a.count;

    // Same usage? The tag on the bigger videos wins.
    if (a.views !== b.views) return b.views - a.views;

    // Still tied: alphabetical, so the order never shuffles between loads.
    return a.tag.localeCompare(b.tag);
  });

  return rankedTags;
}

/**
 * A lookup of "lower-cased tag -> how many of these videos use it".
 * This is the shape the similarity maths below wants to work with.
 */
function countTagsPerVideo(videos) {
  const counts = new Map();

  for (const rankedTag of rankTagsByPopularity(videos)) {
    counts.set(rankedTag.tag.toLowerCase(), rankedTag.count);
  }

  return counts;
}

/** Flattens the whole data set into one flat list of search terms. */
function collectTerms(data) {
  const terms = [];

  for (const [categoryKey, termsInCategory] of Object.entries(data.categories)) {
    for (const [term, videos] of Object.entries(termsInCategory)) {
      if (!Array.isArray(videos)) continue;

      terms.push({
        term,
        slug: termToSlug(term),
        categoryKey,
        categoryLabel: formatCategoryLabel(categoryKey),
        tags: countTagsPerVideo(videos),
      });
    }
  }

  return terms;
}

// ---------------------------------------------------------------------------
// Finding the search terms most similar to a given one
// ---------------------------------------------------------------------------

/**
 * Converts "tag -> how many videos used it" into "tag -> weight".
 *
 * The weight is usage multiplied by importance, so a tag that only a couple
 * of search terms use counts for far more than one everybody uses.
 */
function weighTags(tagCounts, importanceByTag) {
  const weights = new Map();

  for (const [tag, count] of tagCounts) {
    const importance = importanceByTag.get(tag) ?? 0;
    weights.set(tag, count * importance);
  }

  return weights;
}

/**
 * Cosine similarity between two weighted tag lists.
 *
 * Picture each search term as an arrow whose direction is decided by its
 * tags. This returns 1 when two arrows point the same way (near-identical
 * tag mixes) and 0 when they share no tags at all.
 */
function tagSimilarity(weightsA, weightsB) {
  let dotProduct = 0;
  let sumOfSquaresA = 0;
  let sumOfSquaresB = 0;

  for (const weight of weightsA.values()) {
    sumOfSquaresA += weight * weight;
  }

  for (const [tag, weight] of weightsB) {
    sumOfSquaresB += weight * weight;

    // Only tags present in BOTH lists add to the dot product, which is what
    // makes the score go up when two terms overlap.
    const weightInA = weightsA.get(tag);
    if (weightInA !== undefined) {
      dotProduct += weightInA * weight;
    }
  }

  // A term with no usable tags can't be compared; call it "not similar".
  if (sumOfSquaresA === 0 || sumOfSquaresB === 0) return 0;

  return dotProduct / (Math.sqrt(sumOfSquaresA) * Math.sqrt(sumOfSquaresB));
}

/**
 * Finds the search terms whose tags look most like the given term's tags.
 * Used by the "Closest Niches" row on a search term page.
 */
export function getClosestNiches(data, slug, limit = 5) {
  const allTerms = collectTerms(data);
  const currentTerm = allTerms.find((term) => term.slug === slug);

  // Unknown slug: nothing to compare against.
  if (!currentTerm) return [];

  // Step 1 — count how many search terms use each tag.
  const termsUsingTag = new Map();

  for (const term of allTerms) {
    for (const tag of term.tags.keys()) {
      const soFar = termsUsingTag.get(tag) ?? 0;
      termsUsingTag.set(tag, soFar + 1);
    }
  }

  // Step 2 — turn those counts into an importance score.
  // A tag that nearly every term uses (like "type beat") tells us almost
  // nothing, so the logarithm below pushes its score down; a rare tag keeps
  // a high score. This is the "inverse document frequency" idea from search
  // engines. The +1s keep the maths safe when a count is 0.
  const importanceByTag = new Map();

  for (const [tag, termCount] of termsUsingTag) {
    const importance = Math.log((allTerms.length + 1) / (termCount + 1)) + 1;
    importanceByTag.set(tag, importance);
  }

  // Step 3 — score every other term against the current one.
  const currentWeights = weighTags(currentTerm.tags, importanceByTag);
  const scoredTerms = [];

  for (const term of allTerms) {
    // Never suggest the page you're already on.
    if (term.slug === slug) continue;

    let sharedTagCount = 0;
    for (const tag of term.tags.keys()) {
      if (currentTerm.tags.has(tag)) sharedTagCount += 1;
    }

    const otherWeights = weighTags(term.tags, importanceByTag);
    const score = tagSimilarity(currentWeights, otherWeights);

    // Nothing in common at all — not worth showing.
    if (score <= 0) continue;

    scoredTerms.push({
      term: term.term,
      slug: term.slug,
      categoryKey: term.categoryKey,
      categoryLabel: term.categoryLabel,
      score,
      shared: sharedTagCount,
    });
  }

  // Step 4 — closest match first, then cut the list down to `limit`.
  scoredTerms.sort((a, b) => {
    if (a.score !== b.score) return b.score - a.score;
    if (a.shared !== b.shared) return b.shared - a.shared;
    return a.term.localeCompare(b.term);
  });

  return scoredTerms.slice(0, limit);
}

// ---------------------------------------------------------------------------
// Building what each page renders
// ---------------------------------------------------------------------------

/**
 * Collects everything one search term page needs, or null when the slug
 * doesn't match any term (the page then shows a 404).
 */
export function getTermDetail(data, slug, referenceDate = new Date()) {
  for (const [categoryKey, termsInCategory] of Object.entries(data.categories)) {
    for (const [term, videos] of Object.entries(termsInCategory)) {
      if (!Array.isArray(videos)) continue;

      // Keep looking until we hit the term this URL is asking for.
      if (termToSlug(term) !== slug) continue;

      const ages = videos
        .map((video) => getVideoAgeDays(video, referenceDate))
        .filter((age) => age !== null);

      return {
        term,
        slug,
        categoryKey,
        categoryLabel: formatCategoryLabel(categoryKey),
        tags: rankTagsByPopularity(videos),
        niches: getClosestNiches(data, slug),
        stats: {
          avgAgeDays: average(ages),
          avgSubCount: average(videos.map(videoSubscribers)),
          avgComments: average(videos.map(videoComments)),
          avgViews: average(videos.map(videoViews)),
        },
      };
    }
  }

  // Searched every category and never found the slug.
  return null;
}

/**
 * Re-orders the rows of the main stats table.
 *
 * `sortKey` is the column the user clicked and `direction` is "asc" or
 * "desc". Rows whose value is missing always sink to the bottom.
 */
export function sortSearchStatsRows(rows, sortKey, direction = "desc") {
  // Column names in the table don't all match the property names on a row,
  // so this translates one into the other.
  const propertyBySortKey = {
    avgAge: "avgAgeDays",
    avgSubCount: "avgSubCount",
    avgComments: "avgComments",
    avgViews: "avgViews",
  };

  const property = propertyBySortKey[sortKey];

  // An unsortable column (like "Term") leaves the order untouched.
  if (!property) return rows;

  // [...rows] makes a copy first: sorting in place would edit the array
  // React handed us, which can stop the screen from updating properly.
  const sortedRows = [...rows];

  sortedRows.sort((a, b) => {
    const aValue = a[property];
    const bValue = b[property];

    const aIsMissing = aValue === null || aValue === undefined;
    const bIsMissing = bValue === null || bValue === undefined;

    if (aIsMissing && bIsMissing) return a.term.localeCompare(b.term);
    if (aIsMissing) return 1; // push a down
    if (bIsMissing) return -1; // push b down

    // Equal numbers: fall back to alphabetical so the order is stable.
    if (aValue === bValue) return a.term.localeCompare(b.term);

    if (direction === "asc") return aValue - bValue;
    return bValue - aValue;
  });

  return sortedRows;
}

/**
 * Builds the data behind the main /search-stats table: one row per search
 * term, grouped by category, plus a few totals for the header.
 */
export function computeSearchStats(data, referenceDate = new Date()) {
  const categories = {};

  // Older exports put the totals at the top level instead of under
  // `metadata`, so fall back to the whole object when it's missing.
  const meta = data.metadata ?? data;

  for (const [categoryKey, termsInCategory] of Object.entries(data.categories)) {
    const rows = [];

    for (const [term, videos] of Object.entries(termsInCategory)) {
      if (!Array.isArray(videos)) continue;

      const ages = videos
        .map((video) => getVideoAgeDays(video, referenceDate))
        .filter((age) => age !== null);

      rows.push({
        term,
        slug: termToSlug(term),
        categoryKey,
        avgAgeDays: average(ages),
        avgSubCount: average(videos.map(videoSubscribers)),
        avgComments: average(videos.map(videoComments)),
        avgViews: average(videos.map(videoViews)),
      });
    }

    // Biggest average views first; ties (and rows with no views) fall back
    // to alphabetical order.
    rows.sort((a, b) => {
      const viewsDifference = b.avgViews - a.avgViews;

      if (viewsDifference !== 0 && !Number.isNaN(viewsDifference)) {
        return viewsDifference;
      }

      return a.term.localeCompare(b.term);
    });

    categories[categoryKey] = {
      label: formatCategoryLabel(categoryKey),
      rows,
    };
  }

  return {
    categories,
    // The order the categories should appear as tabs.
    categoryOrder: Object.keys(data.categories),
    meta: {
      totalCategories: meta.total_categories,
      totalQueries: meta.total_search_terms ?? meta.total_queries,
      totalVideos: meta.total_videos,
    },
  };
}
