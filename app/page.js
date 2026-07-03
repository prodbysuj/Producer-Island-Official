import Link from "next/link";
import styles from "./landing.module.css";

const TOOLS = [
  {
    href: "/artist-finder",
    name: "Artist Finder",
    tagline: "Discover musicians hiding in YouTube comments",
    description:
      "Scan any video's comment section, screen every commenter's channel, and surface the ones that are actually making music.",
    badge: "Live",
  },
];

const FEATURES = [
  {
    title: "Built for producers",
    body: "Tools designed around the way producers actually find collaborators, talent, and inspiration.",
  },
  {
    title: "Runs in your browser",
    body: "Your API keys and data stay on your machine. Nothing is stored on a server.",
  },
  {
    title: "Fast and focused",
    body: "No bloat. Each tool does one job well and gets out of your way.",
  },
];

export default function Home() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.kicker}>Producer Island</span>
          <h1 className={styles.heroTitle}>
            The toolkit for producers who move fast.
          </h1>
          <p className={styles.heroSubtitle}>
            Producer Island is a growing collection of focused tools that help
            you find talent, mine data, and build your next record — all from
            the browser.
          </p>
          <div className={styles.heroActions}>
            <Link href="/artist-finder" className={styles.primaryBtn}>
              Launch Artist Finder
            </Link>
            <a href="#tools" className={styles.secondaryBtn}>
              Explore tools
            </a>
          </div>
        </div>

        <div className={styles.heroShowcase} aria-hidden>
          <div className={styles.showcaseWindow}>
            <div className={styles.showcaseTitleBar}>
              <span className={styles.showcaseDot} />
              <span className={styles.showcaseDot} />
              <span className={styles.showcaseDot} />
              <span className={styles.showcaseTitle}>Artist Finder</span>
            </div>
            <div className={styles.showcaseBody}>
              <div className={styles.showcaseStatus}>
                Scanned 1,001 comments — 3 musicians found
              </div>
              <div className={styles.showcaseProgress}>
                <div className={styles.showcaseProgressFill} />
              </div>
              <div className={styles.showcaseRow}>
                <span className={styles.showcaseAvatar}>♪</span>
                <span className={styles.showcaseLines}>
                  <span className={styles.showcaseLineWide} />
                  <span className={styles.showcaseLineNarrow} />
                </span>
              </div>
              <div className={styles.showcaseRow}>
                <span className={styles.showcaseAvatar}>♫</span>
                <span className={styles.showcaseLines}>
                  <span className={styles.showcaseLineWide} />
                  <span className={styles.showcaseLineNarrow} />
                </span>
              </div>
              <div className={styles.showcaseRow}>
                <span className={styles.showcaseAvatar}>♪</span>
                <span className={styles.showcaseLines}>
                  <span className={styles.showcaseLineWide} />
                  <span className={styles.showcaseLineNarrow} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="tools" className={styles.tools}>
        <h2 className={styles.sectionTitle}>Tools</h2>
        <div className={styles.toolGrid}>
          {TOOLS.map((tool) => (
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

      <section className={styles.features}>
        {FEATURES.map((feature) => (
          <div key={feature.title} className={styles.featureCard}>
            <h3 className={styles.featureTitle}>{feature.title}</h3>
            <p className={styles.featureBody}>{feature.body}</p>
          </div>
        ))}
      </section>

      <footer className={styles.footer}>
        <span>Producer Island</span>
        <span className={styles.footerMuted}>
          Tools for the modern producer
        </span>
        <Link href="/terms-and-conditions" className={styles.footerLink}>
          Terms and Conditions
        </Link>
      </footer>
    </div>
  );
}
