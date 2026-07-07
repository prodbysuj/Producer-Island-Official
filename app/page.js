import styles from "./landing.module.css";
import Hero from "./components/Hero";
import Tools from "./components/Tools";
import Features from "./components/Features";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <div className={styles.page}>
      <Hero />
      <Tools />
      <Features />
      <Footer />
    </div>
  );
}
