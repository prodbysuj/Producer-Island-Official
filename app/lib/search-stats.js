function parseUploadDate(dateStr) {
  if (!dateStr || dateStr.length !== 8) return null;
  const year = Number(dateStr.slice(0, 4));
  const month = Number(dateStr.slice(4, 6)) - 1;
  const day = Number(dateStr.slice(6, 8));
  return new Date(year, month, day);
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

function getVideoAgeDays(uploadDate, referenceDate = new Date()) {
  const uploaded = parseUploadDate(uploadDate);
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

export function getTermDetail(data, slug, referenceDate = new Date()) {
  for (const [categoryKey, terms] of Object.entries(data.categories)) {
    for (const [term, videos] of Object.entries(terms)) {
      if (!Array.isArray(videos) || termToSlug(term) !== slug) continue;

      const ages = videos
        .map((video) => getVideoAgeDays(video.upload_date, referenceDate))
        .filter((age) => age != null);

      return {
        term,
        slug,
        categoryKey,
        categoryLabel: formatCategoryLabel(categoryKey),
        videos: [...videos]
          .map((video) => ({
            ...video,
            ageDays: getVideoAgeDays(video.upload_date, referenceDate),
          }))
          .sort((a, b) => (b.view_count ?? 0) - (a.view_count ?? 0)),
        stats: {
          avgAgeDays: average(ages),
          avgSubCount: average(videos.map((video) => video.subscriber_count)),
          avgComments: average(videos.map((video) => video.comment_count)),
          avgLikes: average(videos.map((video) => video.like_count)),
          avgViews: average(videos.map((video) => video.view_count)),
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
    avgLikes: "avgLikes",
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

  for (const [categoryKey, terms] of Object.entries(data.categories)) {
    const rows = [];

    for (const [term, videos] of Object.entries(terms)) {
      if (!Array.isArray(videos)) continue;

      const ages = videos
        .map((video) => {
          const uploaded = parseUploadDate(video.upload_date);
          return uploaded ? daysBetween(uploaded, referenceDate) : null;
        })
        .filter((age) => age != null);

      rows.push({
        term,
        slug: termToSlug(term),
        categoryKey,
        avgAgeDays: average(ages),
        avgSubCount: average(videos.map((video) => video.subscriber_count)),
        avgComments: average(videos.map((video) => video.comment_count)),
        avgLikes: average(videos.map((video) => video.like_count)),
        avgViews: average(videos.map((video) => video.view_count)),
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
      totalCategories: data.total_categories,
      totalQueries: data.total_queries,
      totalVideos: data.total_videos,
    },
  };
}
