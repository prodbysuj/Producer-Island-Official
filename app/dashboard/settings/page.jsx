import Settings from "../../components/dashboard/Settings";

// The page at /dashboard/settings — this is where you paste your YouTube API key.
//
// The component lives in app/components/dashboard/Settings.jsx rather than
// here. The `../../` in the import above means "go up two folders" (out of
// settings, out of dashboard) to reach app/components.
export const metadata = {
  title: "Settings · Dashboard",
};

export default function DashboardSettingsPage() {
  return <Settings />;
}
