"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import styles from "../../page.module.css";
import { YoutubeApiKeyProvider, useYoutubeApiKey } from "../../lib/youtubeApiKey";
import Sidebar from "./Sidebar";

function ArtistFinderChrome({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, hasKey } = useYoutubeApiKey();
  const onSetup = pathname === "/dashboard/setup";

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!hasKey && !onSetup) {
      router.replace("/dashboard/setup");
    } else if (hasKey && onSetup) {
      router.replace("/dashboard");
    }
  }, [ready, hasKey, onSetup, router]);

  if (!ready) {
    return <div className={styles.setupShell} aria-busy="true" />;
  }

  if (!hasKey) {
    return onSetup ? children : <div className={styles.setupShell} aria-busy="true" />;
  }

  if (onSetup) {
    return <div className={styles.setupShell} aria-busy="true" />;
  }

  return (
    <div className={styles.shell}>
      <Sidebar />
      <div className={styles.workspace}>{children}</div>
    </div>
  );
}

export default function ArtistFinderShell({ children }) {
  return (
    <YoutubeApiKeyProvider>
      <ArtistFinderChrome>{children}</ArtistFinderChrome>
    </YoutubeApiKeyProvider>
  );
}
