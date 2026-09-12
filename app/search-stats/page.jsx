import SidebarAd from "@/components/ads/SidebarAd";
import adStyles from "@/components/ads/SidebarAd.module.css";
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

  return (
    <div className={adStyles.shell}>
      <div className={adStyles.main}>
        <SearchStatsView stats={stats} />
      </div>
      <SidebarAd slot="YOUR_AD_SLOT_ID" variant="dark" />
    </div>
  );
}
