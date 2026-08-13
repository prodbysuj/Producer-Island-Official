import styles from "../../landing.module.css";

export default function Features() {
  return (
    <section className={styles.features}>
      <div className={styles.featureCard}>
        <h3 className={styles.featureTitle}>Built for producers</h3>
        <p className={styles.featureBody}>
          Tools designed around the way producers actually find collaborators,
          talent, and inspiration.
        </p>
      </div>
      <div className={styles.featureCard}>
        <h3 className={styles.featureTitle}>Runs in your browser</h3>
        <p className={styles.featureBody}>
          Your API keys and data stay on your machine. Nothing is stored on a
          server.
        </p>
      </div>
      <div className={styles.featureCard}>
        <h3 className={styles.featureTitle}>Fast and focused</h3>
        <p className={styles.featureBody}>
          No bloat. Each tool does one job well and gets out of your way.
        </p>
      </div>
    </section>
  );
}
