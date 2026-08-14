import Link from "next/link";
import styles from "./blog.module.css";
import Footer from "../components/layout/Footer";
import { getAllPosts, formatPostDate } from "../lib/posts";

export const metadata = {
  title: "Blog — Producer Island",
  description:
    "Guides, marketing tips, and news for music producers — from finding artists to landing placements.",
  keywords: [
    "music producer blog",
    "music producer tools",
    "sell beats online",
    "find artists on youtube",
    "type beat marketing",
    "producer island",
  ],
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    url: "/blog",
    siteName: "Producer Island",
    title: "Blog — Producer Island",
    description:
      "Guides, marketing tips, and news for music producers — from finding artists to landing placements.",
    images: [{ url: "/logo-v2.png", alt: "Producer Island" }],
  },
  twitter: {
    card: "summary",
    title: "Blog — Producer Island",
    description:
      "Guides, marketing tips, and news for music producers — from finding artists to landing placements.",
    images: ["/logo-v2.png"],
  },
};

export default async function BlogPage() {
  const posts = await getAllPosts();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.kicker}>Blog</span>
        <h1 className={styles.title}>Notes from the Island</h1>
        <p className={styles.subtitle}>
          Guides, marketing tips, and product news for producers who&apos;d
          rather spend their time making music.
        </p>
      </header>

      <div className={styles.postList}>
        {posts.length === 0 ? (
          <p className={styles.empty}>No posts yet — check back soon.</p>
        ) : (
          posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className={styles.postCard}
            >
              <div className={styles.postMeta}>
                <span className={styles.postTag}>{post.tag}</span>
                <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              </div>
              <h2 className={styles.postTitle}>{post.title}</h2>
              <span className={styles.readMore}>Read more →</span>
            </Link>
          ))
        )}
      </div>

      <Footer />
    </div>
  );
}
