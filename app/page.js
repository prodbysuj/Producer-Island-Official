// Route: / (the home page)
//
// Assembled from section components so this file stays a readable outline of
// the page rather than hundreds of lines of markup.

import Image from "next/image";
import styles from "./landing.module.css";
import Hero from "./components/landing/Hero";
import Tools from "./components/landing/Tools";
import Features from "./components/landing/Features";
import Footer from "./components/layout/Footer";

export default function Home() {
  return (
    <div className={styles.page}>
      <Hero />

      <div className={styles.heroPreview}>
        {/* next/image resizes this screenshot and serves a modern format,
            so visitors don't download the full-size original.
            width/height are the real pixel size of the source file; they
            let the browser reserve space so the page doesn't jump as it
            loads. The CSS class controls how big it actually appears. */}
        <Image
          src="/artist-finder-preview.png"
          alt="Artist Finder tool showing musicians found in a video's comment section"
          width={2880}
          height={1435}
          className={styles.heroPreviewImage}
        />
      </div>

      <Features />
      <Tools />
      <Footer />
    </div>
  );
}
