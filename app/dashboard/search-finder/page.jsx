import SearchFinder from "../../components/dashboard/searchfinder";

// The page at /dashboard/search-finder.
//
// The navbar and the sidebar aren't set up here. They come from the layouts
// that wrap this file: the site navbar from app/layout.js, and the dashboard
// sidebar from app/dashboard/layout.jsx. Every page in this folder gets both
// for free, which is the whole point of a layout.
//
// Like the Settings and Setup pages, this one just names the component to
// show. SearchFinder owns the markup, and it lands in the column beside the
// sidebar because that's where the dashboard layout puts page content.
export const metadata = {
  title: "Search Finder · Dashboard",
};

export default function DashboardSearchFinderPage() {
  return <SearchFinder />;
}
