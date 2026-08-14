import { computeSearchStats } from "../lib/search-stats";
import data from "../lib/youtube-type-beats-by-category";
import SearchStatsView from "../components/search-stats/SearchStatsView";

export const metadata = {
  title: "Search Term Stats · Producer Island",
  description:
    "YouTube search-term performance stats for type-beat queries — average age, subs, comments, and views by category.",
};

export default function SearchStatsPage() {
  const stats = computeSearchStats(data);

  return <SearchStatsView stats={stats} />;
}
