import { auth } from "@clerk/nextjs/server";
import ArtistFinderShell from "../components/dashboard/ArtistFinderShell";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardLayout({ children }) {
  await auth.protect();
  return <ArtistFinderShell>{children}</ArtistFinderShell>;
}
