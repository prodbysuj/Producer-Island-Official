import { notFound } from "next/navigation";
import data from "../../../youtube_type_beats_by_category.json";
import SearchTermDetailView from "../../components/SearchTermDetailView";
import { getAllTermSlugs, getTermDetail } from "../../lib/search-stats";

export async function generateStaticParams() {
  return getAllTermSlugs(data);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const detail = getTermDetail(data, slug);
  if (!detail) return {};

  return {
    title: `${detail.term} · Search Term Stats · Producer Island`,
    description: `YouTube stats for "${detail.term}" — ${detail.categoryLabel} search term performance and top videos.`,
  };
}

export default async function SearchTermPage({ params }) {
  const { slug } = await params;
  const detail = getTermDetail(data, slug);

  if (!detail) notFound();

  return <SearchTermDetailView detail={detail} />;
}
