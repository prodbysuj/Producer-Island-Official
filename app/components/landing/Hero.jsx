// The headline at the very top of the home page.

import styles from "../../landing.module.css";

export default function Hero() {
  return (
    <section className={styles.heroCentered}>
      {/* Only one <h1> per page: this is the home page's. */}
      <h1 className={styles.heroTitle}>
        Tools to simplify marketing for music producers
      </h1>
    </section>
  );
}
