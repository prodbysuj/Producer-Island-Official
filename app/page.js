import Image from "next/image";
import styles from "./landing.module.css";
import Hero from "./components/Hero";
import Tools from "./components/Tools";
import Features from "./components/Features";
import Footer from "./components/Footer";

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
