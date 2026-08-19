// The "Tools" section of the home page: one clickable card per tool.
//
// The id="tools" on the section is what the navbar's "/#tools" link scrolls
// down to.

import Link from "next/link";
import styles from "../../landing.module.css";

// Each tool's card content. Keeping it as data means a new tool is a new
// entry here rather than another copy of the markup below.
const TOOLS = [
  {
    href: "/artist-finder",
    name: "Artist Finder",
    badge: "Live",
    tagline: "Discover musicians hiding in YouTube comments",
    description:
      "Scan any video's comment section, screen every commenter's channel, and surface the ones that are actually making music.",
  },
  {
    href: "/search-stats",
    name: "Search Term Stats",
    badge: "Live",
    tagline: "Market-style stats for YouTube type-beat search terms",
    description:
      "Browse average age, channel size, and engagement metrics across mainstream artists, subgenres, moods, and more.",
  },
];

export default function Tools() {
  return (
    <section id="tools" className={styles.tools}>
      <h2 className={styles.sectionTitle}>Tools</h2>

      <div className={styles.toolGrid}>
        {TOOLS.map((tool) => (
          // The whole card is one link, so a click anywhere on it works.
          <Link key={tool.href} href={tool.href} className={styles.toolCard}>
            <div className={styles.toolHeader}>
              <h3 className={styles.toolName}>{tool.name}</h3>
              <span className={styles.toolBadge}>{tool.badge}</span>
            </div>

            <p className={styles.toolTagline}>{tool.tagline}</p>
            <p className={styles.toolDescription}>{tool.description}</p>

            <span className={styles.toolLink}>Open tool →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
