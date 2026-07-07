import Link from "next/link";
import styles from "../landing.module.css";

const SHOWCASE_AVATARS = ["♪", "♫", "♪"];

function HeroShowcase() {
  return (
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
          {SHOWCASE_AVATARS.map((avatar, index) => (
            <div key={index} className={styles.showcaseRow}>
              <span className={styles.showcaseAvatar}>{avatar}</span>
              <span className={styles.showcaseLines}>
                <span className={styles.showcaseLineWide} />
                <span className={styles.showcaseLineNarrow} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.heroCopy}>
        <span className={styles.kicker}>Producer Island</span>
        <h1 className={styles.heroTitle}>
          Building tools for music producer by producers.
        </h1> 
        <p className={styles.heroSubtitle}>
          Producer Island is a music producer run tool kit and agency with the goals to help make producers lives easier. We develop tools that give producers data driven marketing solutions so they can focus on making music.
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
      <HeroShowcase />
    </section>
  );
}
