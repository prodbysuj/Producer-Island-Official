"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../../page.module.css";
import { useYoutubeApiKey } from "../../lib/youtubeApiKey";

export default function Setup() {
  const router = useRouter();
  const { setApiKey } = useYoutubeApiKey();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const next = draft.trim();
    if (!next) {
      setError("Enter a YouTube Data API key to continue.");
      return;
    }
    setApiKey(next);
    router.replace("/dashboard");
  }

  return (
    <div className={styles.setupShell}>
      <form className={styles.setupCard} onSubmit={handleSubmit}>
        <p className={styles.sidebarEyebrow}>Dashboard</p>
        <h1 className={styles.setupTitle}>Add your API key</h1>
        <p className={styles.setupLead}>
          Dashboard uses your YouTube Data API key to scan comments and
          channel profiles. It is saved in this browser only so you can come
          back without entering it again.
        </p>

        <label className={styles.label} htmlFor="setup-api-key">
          YouTube Data API key
        </label>
        <input
          id="setup-api-key"
          className={styles.input}
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder="AIzaSy..."
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (error) setError("");
          }}
        />
        <span className={styles.hint}>
          Create a key in the{" "}
          <a
            href="https://console.cloud.google.com/apis/credentials"
            target="_blank"
            rel="noreferrer"
          >
            Google Cloud Console
          </a>
          , then enable the YouTube Data API v3.
        </span>

        {error && <p className={styles.error}>{error}</p>}

        <button type="submit" className={styles.btn}>
          Continue
        </button>
      </form>
    </div>
  );
}
