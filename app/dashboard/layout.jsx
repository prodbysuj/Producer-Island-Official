import { auth } from "@clerk/nextjs/server";
import ArtistFinderShell from "../components/dashboard/ArtistFinderShell";

// A `layout.jsx` wraps every page in its folder, including sub-folders.
// So this file wraps /dashboard, /dashboard/settings and /dashboard/setup.
// Unlike a page, a layout stays mounted while you navigate between those
// pages, which is why the sidebar doesn't flicker when you click around.

// `metadata` sets the text in the browser tab.
export const metadata = {
  title: "Dashboard",
};

// `async` means this function is allowed to wait for slow things (here, a
// check against Clerk's servers). It runs on the server, never in the browser.
//
// `children` is whatever page is currently being shown. React passes it in
// automatically, so <ArtistFinderShell>{children}</ArtistFinderShell> means
// "draw the shell, and put the current page inside it".
export default async function DashboardLayout({ children }) {
  // The gate for this whole section. If the visitor isn't signed in,
  // `auth.protect()` stops here and redirects them to the sign-in page, so
  // nothing below this line ever runs. That's the 307 redirect you see on
  // /dashboard when signed out.
  await auth.protect();

  return <ArtistFinderShell>{children}</ArtistFinderShell>;
}
