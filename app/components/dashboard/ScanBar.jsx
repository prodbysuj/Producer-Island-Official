import styles from "../../page.module.css";

export default function ScanBar({
  videoUrl,
  setVideoUrl,
  running,
  onStop,
  label = "Video URL or ID",
  placeholder = "Paste a YouTube video URL or ID",
}) {
  return (
    <div className={styles.scanRow}>
      <label className={styles.srOnly} htmlFor="video-url">
        {label}
      </label>
      <input
        id="video-url"
        className={styles.input}
        type="text"
        placeholder={placeholder}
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
