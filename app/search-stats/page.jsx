// Route: /search-stats
//
// A Server Component: this code runs on the server (or at build time), never
// in the browser. That's why it can import the large data file directly —
// visitors download the finished HTML, not the raw data.

import { computeSearchStats } from "../lib/search-stats";
import data from "../lib/youtube-type-beats-by-category";
import SearchStatsView from "../components/search-stats/SearchStatsView";

// Next.js reads this object and writes the <title>/<meta> tags for the page.
export const metadata = {
  title: "Search Term Stats · Producer Island",
  description:
    "YouTube search-term performance stats for type-beat queries — average age, subs, comments, and views by category.",
};

export default function SearchStatsPage() {
  // Crunch the raw video data into per-term averages once, up front.
  const stats = computeSearchStats(data);

  // SearchStatsView is a Client Component: it takes over in the browser to
  // handle tab clicks and column sorting.
  return <SearchStatsView stats={stats} />;
}
