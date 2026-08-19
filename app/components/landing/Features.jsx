// The three selling-point cards on the home page.

import styles from "../../landing.module.css";

// The card text lives in this array rather than in the markup below. Adding
// or editing a card means changing data, not copying JSX around.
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

export default function Features() {
  return (
    <section className={styles.features}>
      {/* .map() turns each entry above into a card. The title is unique, so
          it works as React's `key`. */}
      {FEATURES.map((feature) => (
        <div key={feature.title} className={styles.featureCard}>
          <h3 className={styles.featureTitle}>{feature.title}</h3>
          <p className={styles.featureBody}>{feature.body}</p>
        </div>
      ))}
    </section>
  );
}
