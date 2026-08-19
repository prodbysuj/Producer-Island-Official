// Title block at the top of the Artist Finder's left column.

import styles from "../../page.module.css";

export default function Header() {
  return (
    <header className={styles.brand}>
      <h1 className={styles.title}>Artist Finder</h1>
      <p className={styles.subtitle}>
        {/* &apos; is the HTML escape for an apostrophe. JSX needs it here so
            the quote can't be mistaken for the end of a string. */}
        Find musicians in a video&apos;s comment section
      </p>
    </header>
  );
}
