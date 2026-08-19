// Generates /sitemap.xml: the list of pages we want search engines to index.
//
// Next.js converts the array returned below into XML. Each entry can carry:
//   url             - the full address of the page
//   lastModified    - when it last changed
//   changeFrequency - a hint about how often it's updated
//   priority        - 0 to 1, how important it is relative to our other pages

import { getAllPosts } from "./lib/posts";

// Set NEXT_PUBLIC_SITE_URL in production so these are real, public URLs.
const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Turns "2026-08-13" into a Date at local midnight. */
function toDate(dateString) {
  return new Date(`${dateString}T00:00:00`);
}

export default async function sitemap() {
  const posts = await getAllPosts();

  // Posts come back newest first, so posts[0] is the most recent one. That
  // date becomes the blog index's "last modified". With no posts yet, use
  // today instead.
  const newestPostDate = posts[0] ? toDate(posts[0].date) : new Date();

  // Pages that always exist, whatever is in the blog.
  const staticRoutes = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1, // the home page matters most
    },
    {
      url: `${BASE_URL}/artist-finder`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: newestPostDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/terms-and-conditions`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3, // legal boilerplate, lowest priority
    },
  ];

  // One entry per blog post.
  const postRoutes = posts.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: toDate(post.date),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  // The "..." spread merges both lists into one flat array.
  return [...staticRoutes, ...postRoutes];
}
