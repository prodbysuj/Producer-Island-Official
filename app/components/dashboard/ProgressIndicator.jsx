import styles from "../../page.module.css";

export default function ProgressIndicator({ running, progress, status, error }) {
  const progressPct = progress.total
    ? Math.min(100, Math.round((progress.done / progress.total) * 100))
    : 0;

  if (!running && !status && !error) {
    return null;
  }

  return (
    <div className={styles.readout}>
      {running && progress.total > 0 && (
        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
      {status && <p className={styles.status}>{status}</p>}
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
