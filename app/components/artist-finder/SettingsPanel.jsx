"use client";

import { useEffect, useState } from "react";
import styles from "../../page.module.css";

export default function SettingsPanel({ open, onToggle }) {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  return (
    <aside
      className={`${styles.settingsPanel} ${open ? styles.settingsPanelOpen : styles.settingsPanelClosed}`}
    >
      <button
        type="button"
        className={styles.settingsToggle}
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="settings-panel"
      >
        <span className={styles.settingsToggleLabel}>Settings</span>
        <span className={styles.settingsToggleHint} aria-hidden="true">
          {open ? "Hide" : "Show"}
        </span>
      </button>

      {open && (
        <div id="settings-panel" className={styles.settingsPanelBody}>
          <label className={styles.label}>Theme</label>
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
      )}
    </aside>
  );
}
