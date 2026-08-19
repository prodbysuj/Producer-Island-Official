// Route: /blog — the list of every published post.
//
// An async Server Component: it can `await` data straight in the component
// body, and the visitor only ever receives the finished HTML.

import Link from "next/link";
import styles from "./blog.module.css";
import Footer from "../components/layout/Footer";
import { getAllPosts, formatPostDate } from "../lib/posts";

// Written out once and reused by the tags below, so the wording can't drift
// apart between the page description, Google, and social previews.
const BLOG_DESCRIPTION =
  "Guides, marketing tips, and news for music producers — from finding artists to landing placements.";

export const metadata = {
  title: "Blog — Producer Island",
  description: BLOG_DESCRIPTION,
  keywords: [
    "music producer blog",
    "music producer tools",
    "sell beats online",
    "find artists on youtube",
    "type beat marketing",
    "producer island",
  ],
  // The single official address for this page, which stops search engines
  // treating variations of the URL as duplicate pages.
  alternates: { canonical: "/blog" },
  // openGraph controls the preview card on Discord, Slack, Facebook, etc.
  openGraph: {
    type: "website",
    url: "/blog",
    siteName: "Producer Island",
    title: "Blog — Producer Island",
    description: BLOG_DESCRIPTION,
    images: [{ url: "/logo-v2.png", alt: "Producer Island" }],
  },
  // And this one is X/Twitter's version of the same idea.
  twitter: {
    card: "summary",
    title: "Blog — Producer Island",
    description: BLOG_DESCRIPTION,
    images: ["/logo-v2.png"],
  },
};

export default async function BlogPage() {
  // Returns [] rather than throwing if Notion isn't set up or is down.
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
            // The whole card links through to the post.
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className={styles.postCard}
            >
              <div className={styles.postMeta}>
                <span className={styles.postTag}>{post.tag}</span>
                {/* <time dateTime="..."> gives machines the exact date while
                    people see the friendly version. */}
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
