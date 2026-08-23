import styles from "../../page.module.css";

export default function ScanBar({
  videoUrl,
  setVideoUrl,
  running,
  onStop,
}) {
  return (
    <div className={styles.scanRow}>
      <label className={styles.srOnly} htmlFor="video-url">
        Video URL or ID
      </label>
      <input
        id="video-url"
        className={styles.input}
        type="text"
        placeholder="Paste a YouTube video URL or ID"
        value={videoUrl}
        disabled={running}
        onChange={(e) => setVideoUrl(e.target.value)}
      />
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
  );
}
