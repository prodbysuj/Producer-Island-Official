function parsePublishedAt(value) {
  if (!value) return null;

  if (typeof value === "string" && /^\d{8}$/.test(value)) {
    const year = Number(value.slice(0, 4));
    const month = Number(value.slice(4, 6)) - 1;
    const day = Number(value.slice(6, 8));
    return new Date(year, month, day);
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function daysBetween(from, to) {
  const ms = to.getTime() - from.getTime();
  return Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24)));
}

function average(values) {
  const nums = values
    .map((value) => (value == null ? null : Number(value)))
    .filter((n) => Number.isFinite(n));

  if (!nums.length) return null;
  return nums.reduce((sum, n) => sum + n, 0) / nums.length;
}

function videoViews(video) {
  return video.views ?? video.view_count;
}

function videoSubscribers(video) {
  return video.subscribers ?? video.subscriber_count;
}

function videoComments(video) {
  return video.comments ?? video.comment_count;
}

function videoChannelUrl(video) {
  if (video.channel_url) return video.channel_url;
  if (video.channel_id) {
    return `https://www.youtube.com/channel/${video.channel_id}`;
  }
  return undefined;
}

export function formatCategoryLabel(key) {
  return key
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function formatAge(days) {
  if (days == null || !Number.isFinite(days)) return "—";
  if (days === 0) return "Today";
  if (days === 1) return "1 day";
  if (days < 7) return `${Math.round(days)}d`;
  if (days < 30) return `${(days / 7).toFixed(1)}w`;
  if (days < 365) return `${(days / 30).toFixed(1)}mo`;
  return `${(days / 365).toFixed(1)}y`;
}

export function termToSlug(term) {
  return term
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

function getVideoAgeDays(video, referenceDate = new Date()) {
  const uploaded = parsePublishedAt(video.published_at ?? video.upload_date);
  return uploaded ? daysBetween(uploaded, referenceDate) : null;
}

export function getAllTermSlugs(data) {
  const slugs = [];

  for (const terms of Object.values(data.categories)) {
    for (const [term, videos] of Object.entries(terms)) {
      if (Array.isArray(videos)) {
        slugs.push({ slug: termToSlug(term) });
      }
    }
  }

  return slugs;
}

export function rankTagsByPopularity(videos) {
  const byKey = new Map();

  for (const video of videos) {
    if (!Array.isArray(video.tags)) continue;

    const views = videoViews(video) ?? 0;
    const seen = new Set();

    for (const raw of video.tags) {
      if (typeof raw !== "string") continue;
      const label = raw.trim();
      if (!label) continue;

      const key = label.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const existing = byKey.get(key);
      if (existing) {
        existing.count += 1;
        existing.views += views;
      } else {
        byKey.set(key, { tag: label, count: 1, views });
      }
    }
  }

  return [...byKey.values()].sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    if (b.views !== a.views) return b.views - a.views;
    return a.tag.localeCompare(b.tag);
  });
}

function tagCountsForVideos(videos) {
  const counts = new Map();

  for (const video of videos) {
    if (!Array.isArray(video.tags)) continue;

    const seen = new Set();
    for (const raw of video.tags) {
      if (typeof raw !== "string") continue;
      const key = raw.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  return counts;
}

function collectTerms(data) {
  const terms = [];

  for (const [categoryKey, byTerm] of Object.entries(data.categories)) {
    for (const [term, videos] of Object.entries(byTerm)) {
      if (!Array.isArray(videos)) continue;
      terms.push({
        term,
        slug: termToSlug(term),
        categoryKey,
        categoryLabel: formatCategoryLabel(categoryKey),
        tags: tagCountsForVideos(videos),
      });
    }
  }

  return terms;
}

function cosineTfIdf(a, b, idf) {
  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (const [tag, count] of a) {
    const weight = count * (idf.get(tag) ?? 0);
    magA += weight * weight;
  }

  for (const [tag, count] of b) {
    const weight = count * (idf.get(tag) ?? 0);
    magB += weight * weight;
    if (a.has(tag)) {
      dot += a.get(tag) * (idf.get(tag) ?? 0) * weight;
    }
  }

  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

export function getClosestNiches(data, slug, limit = 5) {
  const terms = collectTerms(data);
  const current = terms.find((item) => item.slug === slug);
  if (!current) return [];

  const documentFrequency = new Map();
  for (const item of terms) {
    for (const tag of item.tags.keys()) {
      documentFrequency.set(tag, (documentFrequency.get(tag) ?? 0) + 1);
    }
  }

  const idf = new Map();
  const n = terms.length;
  for (const [tag, df] of documentFrequency) {
    idf.set(tag, Math.log((n + 1) / (df + 1)) + 1);
  }

  return terms
    .filter((item) => item.slug !== slug)
    .map((item) => {
      let shared = 0;
      for (const tag of item.tags.keys()) {
        if (current.tags.has(tag)) shared += 1;
      }

      return {
        term: item.term,
        slug: item.slug,
        categoryKey: item.categoryKey,
        categoryLabel: item.categoryLabel,
        score: cosineTfIdf(current.tags, item.tags, idf),
        shared,
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.shared !== a.shared) return b.shared - a.shared;
      return a.term.localeCompare(b.term);
    })
    .slice(0, limit);
}

export function getTermDetail(data, slug, referenceDate = new Date()) {
  for (const [categoryKey, terms] of Object.entries(data.categories)) {
    for (const [term, videos] of Object.entries(terms)) {
      if (!Array.isArray(videos) || termToSlug(term) !== slug) continue;

      const ages = videos
        .map((video) => getVideoAgeDays(video, referenceDate))
        .filter((age) => age != null);

      return {
        term,
        slug,
        categoryKey,
        categoryLabel: formatCategoryLabel(categoryKey),
        tags: rankTagsByPopularity(videos),
        niches: getClosestNiches(data, slug),
        videos: [...videos]
          .map((video) => ({
            ...video,
            channel_url: videoChannelUrl(video),
            ageDays: getVideoAgeDays(video, referenceDate),
          }))
          .sort((a, b) => (videoViews(b) ?? 0) - (videoViews(a) ?? 0)),
        stats: {
          avgAgeDays: average(ages),
          avgSubCount: average(videos.map(videoSubscribers)),
          avgComments: average(videos.map(videoComments)),
          avgViews: average(videos.map(videoViews)),
        },
      };
    }
  }

  return null;
}

export function sortSearchStatsRows(rows, sortKey, direction = "desc") {
  const fieldMap = {
    avgAge: "avgAgeDays",
    avgSubCount: "avgSubCount",
    avgComments: "avgComments",
    avgViews: "avgViews",
  };

  const field = fieldMap[sortKey];
  if (!field) return rows;

  return [...rows].sort((a, b) => {
    const aVal = a[field];
    const bVal = b[field];

    if (aVal == null && bVal == null) return a.term.localeCompare(b.term);
    if (aVal == null) return 1;
    if (bVal == null) return -1;

    if (aVal === bVal) return a.term.localeCompare(b.term);
    return direction === "asc" ? aVal - bVal : bVal - aVal;
  });
}

export function computeSearchStats(data, referenceDate = new Date()) {
  const categories = {};
  const meta = data.metadata ?? data;

  for (const [categoryKey, terms] of Object.entries(data.categories)) {
    const rows = [];

    for (const [term, videos] of Object.entries(terms)) {
      if (!Array.isArray(videos)) continue;

      const ages = videos
        .map((video) => getVideoAgeDays(video, referenceDate))
        .filter((age) => age != null);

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

    rows.sort((a, b) => b.avgViews - a.avgViews || a.term.localeCompare(b.term));

    categories[categoryKey] = {
      label: formatCategoryLabel(categoryKey),
      rows,
    };
  }

  return {
    categories,
    categoryOrder: Object.keys(data.categories),
    meta: {
      totalCategories: meta.total_categories,
      totalQueries: meta.total_search_terms ?? meta.total_queries,
      totalVideos: meta.total_videos,
    },
  };
}
