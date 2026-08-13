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
        <label className={styles.label} htmlFor="api-key">
          YouTube Data API key
        </label>
        <input
          id="api-key"
          className={styles.input}
          type="password"
          autoComplete="new-password"
          spellCheck={false}
          placeholder="AIzaSy..."
          value={apiKey}
          disabled={running}
          onChange={(e) => setApiKey(e.target.value)}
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
          onChange={(e) => setVideoUrl(e.target.value)}
        />
      </div>

      {videoOwner && (
        <p className={styles.videoOwner}>
          Video channel:{" "}
          <a
            href={`https://www.youtube.com/channel/${videoOwner.channelId}`}
            target="_blank"
            rel="noreferrer"
          >
            {videoOwner.channelTitle || "Unknown channel"}
          </a>
          {" · "}excluded from results
        </p>
      )}

      <div className={styles.actions}>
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
