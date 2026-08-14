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
