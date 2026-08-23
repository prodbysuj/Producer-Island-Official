import { auth } from "@clerk/nextjs/server";
import ArtistFinderClient from "./ArtistFinderClient";

export default async function ArtistFinderPage() {
  await auth.protect();
  return <ArtistFinderClient />;
}
