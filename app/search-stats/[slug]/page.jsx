import { notFound } from "next/navigation";
import SearchTermDetailView from "../../components/search-stats/SearchTermDetailView";
import { getAllTermSlugs, getTermDetail } from "../../lib/search-stats";
import data from "../../lib/youtube-type-beats-by-category";

export async function generateStaticParams() {
  return getAllTermSlugs(data);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const detail = getTermDetail(data, slug);
  if (!detail) return {};

  return {
    title: `${detail.term} · Search Term Stats · Producer Island`,
    description: `YouTube stats for "${detail.term}" — ${detail.categoryLabel} search term performance, popular tags, and closest niches.`,
  };
}

export default async function SearchTermPage({ params }) {
  const { slug } = await params;
  const detail = getTermDetail(data, slug);

  if (!detail) notFound();

  return <SearchTermDetailView detail={detail} />;
}
