// Route: /blog/[slug] — one blog post.
//
// The post body arrives from Notion as a list of blocks (see
// app/lib/posts.js). The two small components at the top of this file turn
// those blocks into real HTML.

import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "../blog.module.css";
import Footer from "../../components/layout/Footer";
import {
  getAllPosts,
  getPostBySlug,
  getPostDescription,
  formatPostDate,
} from "../../lib/posts";

/**
 * Renders a run of styled text.
 *
 * Each segment carries its own flags (bold, italic, a link, ...). We start
 * with the plain text and wrap it once per flag that is switched on, so a
 * bold link ends up as <a><strong>text</strong></a>.
 */
function RichText({ segments }) {
  return segments.map((segment, index) => {
    let node = segment.text;

    if (segment.code) node = <code>{node}</code>;
    if (segment.bold) node = <strong>{node}</strong>;
    if (segment.italic) node = <em>{node}</em>;
    if (segment.strikethrough) node = <s>{node}</s>;
    if (segment.underline) node = <u>{node}</u>;

    if (segment.href) {
      node = (
        <a href={segment.href} target="_blank" rel="noopener noreferrer">
          {node}
        </a>
      );
    }

    // Using the position as the key is fine here: this list is built once
    // from fixed content and never reordered.
    return <span key={index}>{node}</span>;
  });
}

/**
 * Renders one block of the post: a paragraph, heading, list, and so on.
 * Unknown block types render nothing.
 */
function ContentBlock({ block }) {
  switch (block.type) {
    case "h2":
      return (
        <h2>
          <RichText segments={block.richText} />
        </h2>
      );

    case "h3":
      return (
        <h3>
          <RichText segments={block.richText} />
        </h3>
      );

    case "h4":
      return (
        <h4>
          <RichText segments={block.richText} />
        </h4>
      );

    case "p":
      return (
        <p>
          <RichText segments={block.richText} />
        </p>
      );

    case "quote":
      return (
        <blockquote>
          <RichText segments={block.richText} />
        </blockquote>
      );

    // Lists arrive already grouped, so `items` is an array of rich text runs.
    case "ul":
      return (
        <ul>
          {block.items.map((item, index) => (
            <li key={index}>
              <RichText segments={item} />
            </li>
          ))}
        </ul>
      );

    case "ol":
      return (
        <ol>
          {block.items.map((item, index) => (
            <li key={index}>
              <RichText segments={item} />
            </li>
          ))}
        </ol>
      );

    // Code blocks are plain text: no bold or links inside them.
    case "code":
      return (
        <pre>
          <code>{block.text}</code>
        </pre>
      );

    case "divider":
      return <hr />;

    default:
      return null;
  }
}

/**
 * Lists every post slug so Next.js can build all the post pages up front.
 */
export async function generateStaticParams() {
  const posts = await getAllPosts();

  return posts.map((post) => ({ slug: post.slug }));
}

/** Per-post title, description, and social preview tags. */
export async function generateMetadata({ params }) {
  // `params` is a promise in this version of Next.js, so it must be awaited.
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  // No such post: the page below will render the 404.
  if (!post) return {};

  const url = `/blog/${post.slug}`;
  const description = getPostDescription(post);

  return {
    title: `${post.title} — Producer Island`,
    description,
    keywords: post.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: "Producer Island",
      title: post.title,
      description,
      publishedTime: `${post.date}T00:00:00.000Z`,
      tags: post.keywords,
      images: [{ url: "/logo-v2.png", alt: "Producer Island" }],
    },
    twitter: {
      card: "summary",
      title: post.title,
      description,
      images: ["/logo-v2.png"],
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) notFound();

  // Structured data (JSON-LD): a machine-readable summary of the post that
  // search engines use to show richer results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: getPostDescription(post),
    datePublished: post.date,
    keywords: post.keywords.join(", "),
    articleSection: post.tag,
    author: {
      "@type": "Organization",
      name: "Producer Island",
    },
    publisher: {
      "@type": "Organization",
      name: "Producer Island",
    },
  };

  return (
    <div className={styles.page}>
      {/* dangerouslySetInnerHTML is React's deliberately alarming way of
          inserting raw markup. It's safe here because the content is JSON
          we built ourselves, not anything a visitor typed. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link href="/blog" className={styles.backLink}>
        ← All posts
      </Link>

      <article className={styles.article}>
        <div className={styles.postMeta}>
          <span className={styles.postTag}>{post.tag}</span>
          <time dateTime={post.date}>{formatPostDate(post.date)}</time>
        </div>

        <h1 className={styles.articleTitle}>{post.title}</h1>

        <div className={styles.articleBody}>
          {post.content.length === 0 ? (
            <p>This post doesn&apos;t have any content yet.</p>
          ) : (
            // Render the blocks in order, one component each.
            post.content.map((block, index) => (
              <ContentBlock key={index} block={block} />
            ))
          )}
        </div>
      </article>

      <Footer />
    </div>
  );
}
