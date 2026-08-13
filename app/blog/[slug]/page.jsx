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

function RichText({ segments }) {
  return segments.map((seg, index) => {
    let node = seg.text;
    if (seg.code) node = <code>{node}</code>;
    if (seg.bold) node = <strong>{node}</strong>;
    if (seg.italic) node = <em>{node}</em>;
    if (seg.strikethrough) node = <s>{node}</s>;
    if (seg.underline) node = <u>{node}</u>;
    if (seg.href) {
      node = (
        <a href={seg.href} target="_blank" rel="noopener noreferrer">
          {node}
        </a>
      );
    }
    return <span key={index}>{node}</span>;
  });
}

function ContentBlock({ block }) {
  switch (block.type) {
    case "h2":
      return <h2><RichText segments={block.richText} /></h2>;
    case "h3":
      return <h3><RichText segments={block.richText} /></h3>;
    case "h4":
      return <h4><RichText segments={block.richText} /></h4>;
    case "p":
      return <p><RichText segments={block.richText} /></p>;
    case "quote":
      return (
        <blockquote>
          <RichText segments={block.richText} />
        </blockquote>
      );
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

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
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

  // Structured data so search engines index the post as an article.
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
