import data from "../../youtube_type_beats_by_category.json";
import { computeSearchStats } from "../lib/search-stats";
import SearchStatsView from "../components/SearchStatsView";

export const metadata = {
  title: "Search Term Stats · Producer Island",
  description:
    "YouTube search-term performance stats for type-beat queries — average age, subs, comments, likes, and views by category.",
};

export default function SearchStatsPage() {
  const stats = computeSearchStats(data);

  return <SearchStatsView stats={stats} />;
}
