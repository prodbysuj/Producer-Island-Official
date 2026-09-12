"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const PLACEHOLDER_SLOT = "YOUR_AD_SLOT_ID";

type AdSenseAdProps = {
  slot: string;
  className?: string;
  format?: string;
  fullWidthResponsive?: boolean;
};

/**
 * Manual AdSense unit. Load the global script from `app/layout.js` only.
 *
 *   <AdSenseAd slot="YOUR_AD_SLOT_ID" />
 */
export default function AdSenseAd({
  slot,
  className,
  format = "auto",
  fullWidthResponsive = true,
}: AdSenseAdProps) {
  const insRef = useRef<HTMLModElement>(null);
  const initializedRef = useRef(false);
  const isPlaceholder = !slot || slot === PLACEHOLDER_SLOT;

  useEffect(() => {
    if (isPlaceholder) return;

    const el = insRef.current;
    if (!el || initializedRef.current) return;
    if (el.getAttribute("data-adsbygoogle-status")) return;

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      initializedRef.current = true;
    } catch {
      // Ignore duplicate push errors on remount / client navigation.
    }
  }, [slot, isPlaceholder]);

  return (
    <ins
      ref={insRef}
      className={className ? `adsbygoogle ${className}` : "adsbygoogle"}
      style={{ display: "block", width: "100%", maxWidth: "100%" }}
      data-ad-client="ca-pub-2124977861665627"
      data-ad-slot={isPlaceholder ? undefined : slot}
      data-ad-format={format}
      data-full-width-responsive={fullWidthResponsive ? "true" : "false"}
    />
  );
}
