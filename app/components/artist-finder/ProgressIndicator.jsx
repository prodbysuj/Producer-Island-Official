// The progress bar plus status/error text under the Artist Finder form.

import styles from "../../page.module.css";

export default function ProgressIndicator({ running, progress, status, error }) {
  // Nothing to report yet, so render nothing and leave no empty gap.
  if (!running && !status && !error) return null;

  // How far along the bar should be, as a whole percentage.
  // `progress.total` is 0 before a step starts, and dividing by 0 would
  // give Infinity, so guard against it.
  let progressPct = 0;
  if (progress.total > 0) {
    const fraction = progress.done / progress.total;
    progressPct = Math.min(100, Math.round(fraction * 100));
  }

  return (
    <div className={styles.readout}>
      {/* The bar only exists while a step with a known total is running. */}
      {running && progress.total > 0 && (
        <div className={styles.progressTrack}>
          {/* The fill is a plain div whose width we set from JavaScript. */}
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
