"use client";

import AdSenseAd from "./AdSenseAd";
import styles from "./SidebarAd.module.css";

type SidebarAdProps = {
  slot?: string;
  className?: string;
  variant?: "light" | "dark";
};

/**
 * Right-rail AdSense placement.
 * Replace YOUR_AD_SLOT_ID with a real AdSense display-ad slot ID.
 */
export default function SidebarAd({
  slot = "YOUR_AD_SLOT_ID",
  className,
  variant = "light",
}: SidebarAdProps) {
  return (
    <aside
      className={`${styles.rail} ${variant === "dark" ? styles.dark : styles.light} ${className ?? ""}`.trim()}
      aria-label="Advertisement"
    >
      <div className={styles.unitWrap}>
        <AdSenseAd
          slot={slot}
          className={styles.unit}
          format="rectangle"
          fullWidthResponsive={false}
        />
      </div>
    </aside>
  );
}
