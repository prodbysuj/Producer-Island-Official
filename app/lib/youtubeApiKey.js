"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export const YOUTUBE_API_KEY_STORAGE = "pi-youtube-api-key";

const YoutubeApiKeyContext = createContext(null);

export function YoutubeApiKeyProvider({ children }) {
  const [apiKey, setApiKeyState] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setApiKeyState(localStorage.getItem(YOUTUBE_API_KEY_STORAGE) ?? "");
    setReady(true);
  }, []);

  const setApiKey = useCallback((value) => {
    const next = String(value ?? "").trim();
    if (next) {
      localStorage.setItem(YOUTUBE_API_KEY_STORAGE, next);
    } else {
      localStorage.removeItem(YOUTUBE_API_KEY_STORAGE);
    }
    setApiKeyState(next);
  }, []);

  const value = useMemo(
    () => ({
      apiKey,
      setApiKey,
      ready,
      hasKey: Boolean(apiKey),
    }),
    [apiKey, setApiKey, ready],
  );

  return (
    <YoutubeApiKeyContext.Provider value={value}>
      {children}
    </YoutubeApiKeyContext.Provider>
  );
}

export function useYoutubeApiKey() {
  const context = useContext(YoutubeApiKeyContext);
  if (!context) {
    throw new Error("useYoutubeApiKey must be used within YoutubeApiKeyProvider");
  }
  return context;
}
