// The Artist Finder input form: API key, video link, and the Go/Stop button.
//
// This is a "controlled form": React holds the value of every input, and the
// input tells React about each keystroke through onChange. All of that state
// lives one level up in app/artist-finder/page.jsx.

import styles from "../../page.module.css";
import ProgressIndicator from "./ProgressIndicator";

export default function ScanForm({
  apiKey,
  setApiKey,
  videoUrl,
  setVideoUrl,
  videoOwner,
  running,
  onSubmit,
  onStop,
  progress,
  status,
  error,
}) {
  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.field}>
        {/* htmlFor matches the input's id, so clicking the label focuses
            the input. In plain HTML this attribute is just "for". */}
        <label className={styles.label} htmlFor="api-key">
          YouTube Data API key
        </label>
        <input
          id="api-key"
          className={styles.input}
          // type="password" hides the key from anyone looking over a shoulder.
          type="password"
          // Discourages the browser from offering saved passwords here.
          autoComplete="new-password"
          spellCheck={false}
          placeholder="AIzaSy..."
          value={apiKey}
          // Inputs are disabled mid-scan so the values can't change under it.
          disabled={running}
          onChange={(event) => setApiKey(event.target.value)}
        />
        <span className={styles.hint}>Kept in memory only, never saved</span>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="video-url">
          Video URL or ID
        </label>
        <input
          id="video-url"
          className={styles.input}
          type="text"
          placeholder="https://www.youtube.com/watch?v=..."
          value={videoUrl}
          disabled={running}
          onChange={(event) => setVideoUrl(event.target.value)}
        />
      </div>

      {/* Appears once we know who uploaded the video. */}
      {videoOwner && (
        <p className={styles.videoOwner}>
          Video channel:{" "}
          <a
            href={`https://www.youtube.com/channel/${videoOwner.channelId}`}
            // Open in a new tab. rel="noreferrer" is the safety habit that
            // goes with it: it stops the new page from reaching back here.
            target="_blank"
            rel="noreferrer"
          >
            {videoOwner.channelTitle || "Unknown channel"}
          </a>
          {/* {" · "} adds a literal separator; JSX drops plain line breaks. */}
          {" · "}excluded from results
        </p>
      )}

      <div className={styles.actions}>
        {/* One button that swaps role depending on whether a scan is live.
            type="submit" fires the form's onSubmit; type="button" doesn't. */}
        {running ? (
          <button
            type="button"
            className={`${styles.btn} ${styles.btnStop}`}
            onClick={onStop}
          >
            Stop
          </button>
        ) : (
          <button type="submit" className={styles.btn}>
            Go
          </button>
        )}
      </div>

      <ProgressIndicator
        running={running}
        progress={progress}
        status={status}
        error={error}
      />
    </form>
  );
}
