import Setup from "../../components/dashboard/Setup";

// The page at /dashboard/setup — the walkthrough for getting started.
//
// Same shape as the settings page: a title for the browser tab, and one
// component pulled in from app/components/dashboard.
export const metadata = {
  title: "Set up · Dashboard",
};

export default function DashboardSetupPage() {
  return <Setup />;
}
