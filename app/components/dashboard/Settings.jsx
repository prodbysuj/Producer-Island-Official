"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../../page.module.css";
import { useYoutubeApiKey } from "../../lib/youtubeApiKey";

export default function Settings() {
  const router = useRouter();
  const { apiKey, setApiKey } = useYoutubeApiKey();
  const [draft, setDraft] = useState(apiKey);
  const [theme, setTheme] = useState("light");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setDraft(apiKey);
  }, [apiKey]);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  function handleThemeChange(nextTheme) {
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  }

  function handleSave(e) {
    e.preventDefault();
    const next = draft.trim();
    if (!next) {
      setError("Enter an API key, or remove it to start over.");
      setSaved(false);
      return;
    }
    setApiKey(next);
    setError("");
    setSaved(true);
  }

  function handleRemove() {
    setApiKey("");
    router.replace("/dashboard/setup");
  }

  return (
    <div className={styles.settingsPage}>
      <div className={styles.settingsCard}>
        <header>
          <h1 className={styles.setupTitle}>Settings</h1>
          <p className={styles.setupLead}>
            Update the YouTube key stored in this browser, or switch the
            workspace theme.
          </p>
        </header>

        <form className={styles.settingsSection} onSubmit={handleSave}>
          <label className={styles.label} htmlFor="settings-api-key">
            YouTube Data API key
          </label>
          <input
            id="settings-api-key"
            className={styles.input}
            type="password"
            autoComplete="off"
            spellCheck={false}
            placeholder="AIzaSy..."
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setSaved(false);
              if (error) setError("");
            }}
          />
          <span className={styles.hint}>
            Stored locally in this browser. Changing it updates the next scan.
          </span>
          {error && <p className={styles.error}>{error}</p>}
          {saved && !error && (
            <p className={styles.status}>API key saved on this device.</p>
          )}
          <div className={styles.settingsActions}>
            <button type="submit" className={styles.btn}>
              Save key
            </button>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={handleRemove}
            >
              Remove key
            </button>
          </div>
        </form>

        <div className={styles.settingsSection}>
          <span className={styles.label}>Theme</span>
          <div className={styles.themeOptions}>
            <button
              type="button"
              className={`${styles.themeButton} ${theme === "light" ? styles.themeButtonActive : ""}`}
              onClick={() => handleThemeChange("light")}
            >
              Light
            </button>
            <button
              type="button"
              className={`${styles.themeButton} ${theme === "dark" ? styles.themeButtonActive : ""}`}
              onClick={() => handleThemeChange("dark")}
            >
              Dark
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
