import styles from "../../page.module.css";

export default function ApiKeyPanel({
  apiKey,
  setApiKey,
  running,
  open,
  onToggle,
}) {
  return (
    <aside
      className={`${styles.apiPanel} ${open ? styles.apiPanelOpen : styles.apiPanelClosed}`}
    >
      <button
        type="button"
        className={styles.apiToggle}
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="api-key-panel"
      >
        <span className={styles.apiToggleLabel}>
          {apiKey.trim() ? "API key set" : "API key"}
        </span>
        <span className={styles.apiToggleHint} aria-hidden="true">
          {open ? "Hide" : "Show"}
        </span>
      </button>

      {open && (
        <div id="api-key-panel" className={styles.apiPanelBody}>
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
      )}
    </aside>
  );
}
