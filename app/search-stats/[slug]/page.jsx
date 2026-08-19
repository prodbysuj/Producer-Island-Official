// Route: /search-stats/[slug]  (e.g. /search-stats/drake-type-beat)
//
// The square brackets in the folder name make this a dynamic route: one file
// serves every search term, and `slug` tells us which one was requested.

import { notFound } from "next/navigation";
import SearchTermDetailView from "../../components/search-stats/SearchTermDetailView";
import { getAllTermSlugs, getTermDetail } from "../../lib/search-stats";
import data from "../../lib/youtube-type-beats-by-category";

/**
 * Tells Next.js every slug that exists so it can build all of these pages
 * ahead of time. Visitors then get a ready-made HTML file instead of waiting
 * for the page to be generated.
 */
export async function generateStaticParams() {
  return getAllTermSlugs(data);
}

/**
 * Builds the <title> and <meta description> for one term's page.
 *
 * `params` is a promise in this version of Next.js, so it has to be awaited
 * before the slug inside it can be read.
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const detail = getTermDetail(data, slug);

  // Unknown slug: return no metadata and let the page below show the 404.
  if (!detail) return {};

  return {
    title: `${detail.term} · Search Term Stats · Producer Island`,
    description: `YouTube stats for "${detail.term}" — ${detail.categoryLabel} search term performance, popular tags, and closest niches.`,
  };
}

export default async function SearchTermPage({ params }) {
  const { slug } = await params;

  // Look up this term's averages, tags, and closest niches.
  const detail = getTermDetail(data, slug);

  // notFound() stops rendering here and shows the 404 page instead.
  if (!detail) notFound();

  return <SearchTermDetailView detail={detail} />;
}
