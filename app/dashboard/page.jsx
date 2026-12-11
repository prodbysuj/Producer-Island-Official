// "use client" tells Next.js this page runs in the browser.
// It needs to, because it listens for clicks and remembers what the user typed.
// Without this line, React hooks like useState would not be allowed here.
"use client";

import styles from "../page.module.css";
import { useArtistFinder } from "./useArtistFinder";
import ScanBar from "../components/dashboard/ScanBar";
import ProgressIndicator from "../components/dashboard/ProgressIndicator";
import ResultsSection from "../components/dashboard/ResultsSection";

// This is the page you land on at /dashboard.
//
// In Next.js, a file named `page.jsx` becomes a real URL. Its folder path is
// the address: app/dashboard/page.jsx -> /dashboard
//
// This file is only the markup — the shape of the screen. Every piece of
// logic (the scanning, the error handling, the progress updates) lives next
// door in useArtistFinder.js.
export default function DashboardPage() {
  // One line pulls in all the values and functions the markup below needs.
  // The { } on the left is destructuring: it unpacks the object the hook
  // returns into separate variables, so we can write `running` instead of
  // `finder.running` everywhere.
  const {
    videoUrl,
    setVideoUrl,
    musicians,
    videoOwner,
    running,
    status,
    error,
    progress,
    handleGo,
    handleStop,
  } = useArtistFinder();

  // Everything below describes what appears on screen.
  // The <> and </> wrapper is an empty tag, used because a component has to
  // return one single element but we want several side by side.
  return (
    <>
      <form className={styles.scanBar} onSubmit={handleGo}>
        {/* Values in curly braces get handed down to the child component.
            ScanBar draws the input and buttons; the hook owns the data. */}
        <ScanBar
          videoUrl={videoUrl}
          setVideoUrl={setVideoUrl}
          running={running}
          onStop={handleStop}
        />
      </form>

      <ResultsSection musicians={musicians} running={running} />

      {/* `condition && <thing />` is the usual React way to say "only show
          this if the condition is true". Here the status area stays hidden
          until there's actually something to report. */}
      {(videoOwner || status || error || running) && (
        <div className={styles.scanMeta}>
          {videoOwner && (
            <p className={styles.videoOwner}>
              Video channel:{" "}
              <a
                href={`https://www.youtube.com/channel/${videoOwner.channelId}`}
                target="_blank"
                // Always pair target="_blank" with this, for security.
                rel="noreferrer"
              >
                {videoOwner.channelTitle || "Unknown channel"}
              </a>
              {" · "}excluded from results
            </p>
          )}
          <ProgressIndicator
            running={running}
            progress={progress}
            status={status}
            error={error}
          />
        </div>
      )}
    </>
  );
}
