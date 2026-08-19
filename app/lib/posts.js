// Loads blog posts from a Notion database and reshapes them into simple
// objects the blog pages can render.
//
// Notion's own format is deeply nested, so most of this file is translation:
// Notion page -> { slug, title, date, tag, keywords, content }.
//
// Nothing here ever throws. If Notion is unreachable or the environment
// variables are missing we log a warning and return empty results, because a
// broken blog must not break `next build` on deploy.

import { Client } from "@notionhq/client";

// Set these in .env.local (see .env.example). They stay on the server.
const DATABASE_ID = process.env.NOTION_DATABASE_ID;
const NOTION_API_KEY = process.env.NOTION_API_KEY;

/** True only when both environment variables are present. */
function hasNotionConfig() {
  return Boolean(NOTION_API_KEY && DATABASE_ID);
}

/** Logs a Notion problem without crashing the page that asked for data. */
function warnNotion(error, context) {
  const message = error?.message || String(error);
  console.warn(`[notion] ${context}: ${message}`);
}

// The client we make requests with, or null when the site isn't configured
// for Notion. Every function below checks for null before using it.
const notion = hasNotionConfig() ? new Client({ auth: NOTION_API_KEY }) : null;

// From Notion API version 2025-09-03 a database is queried through its
// "data source" rather than directly. Looking that ID up costs a request, so
// we do it once and remember the promise for every later call.
let dataSourceIdPromise = null;

function getDataSourceId() {
  if (!notion || !DATABASE_ID) {
    throw new Error("Notion credentials are not configured.");
  }

  // Already asked (or asking right now)? Reuse the same promise.
  if (dataSourceIdPromise) return dataSourceIdPromise;

  dataSourceIdPromise = notion.databases
    .retrieve({ database_id: DATABASE_ID })
    .then((database) => {
      const dataSource = database.data_sources?.[0];

      if (!dataSource) {
        throw new Error(
          `Notion database ${DATABASE_ID} has no data sources to query.`
        );
      }

      return dataSource.id;
    })
    .catch((error) => {
      // Forget the failure so the next request gets a fresh attempt,
      // instead of being stuck with a permanently rejected promise.
      dataSourceIdPromise = null;
      throw error;
    });

  return dataSourceIdPromise;
}

// ---------------------------------------------------------------------------
// Reading Notion's property formats
// ---------------------------------------------------------------------------

/**
 * Notion stores text as a list of styled chunks. This glues them back into
 * one plain string, throwing the styling away.
 */
function getRichTextText(richText) {
  if (!richText) return "";

  return richText.map((segment) => segment.plain_text || "").join("");
}

/** Reads a Notion date property, e.g. "2026-08-13". Empty string if unset. */
function parseDate(dateProp) {
  if (!dateProp?.date?.start) return "";

  return dateProp.date.start;
}

/** Reads the first tag off a multi-select property, defaulting to "News". */
function parseTag(tagProp) {
  const options = tagProp?.multi_select;

  if (!Array.isArray(options) || options.length === 0) return "News";

  return options[0].name || "News";
}

/**
 * Splits the comma-separated keyword field into an array.
 *
 *   'seo, "type beats", marketing' -> ["seo", "type beats", "marketing"]
 */
function parseKeywords(keywordsProp) {
  const text = getRichTextText(keywordsProp?.rich_text);

  if (!text) return [];

  return text
    .split(",")
    .map((keyword) =>
      keyword
        .trim()
        // Strip a quote mark at the very start (^) or very end ($).
        .replace(/^["']|["']$/g, "")
    )
    .filter(Boolean); // drop anything that ended up empty
}

/**
 * Keeps the styling this time: converts Notion rich text into small segments
 * the post page can wrap in <strong>, <em>, <a>, and so on.
 */
function parseRichText(richText) {
  if (!Array.isArray(richText)) return [];

  return richText.map((segment) => ({
    text: segment.plain_text || "",
    bold: segment.annotations?.bold ?? false,
    italic: segment.annotations?.italic ?? false,
    strikethrough: segment.annotations?.strikethrough ?? false,
    underline: segment.annotations?.underline ?? false,
    code: segment.annotations?.code ?? false,
    href: segment.href || null,
  }));
}

// ---------------------------------------------------------------------------
// Fetching posts
// ---------------------------------------------------------------------------

/**
 * Fetches the body of one post and converts it into a list of blocks the
 * page can loop over, such as { type: "p", richText: [...] }.
 *
 * Notion returns list items one at a time; consecutive ones are merged into
 * a single "ul"/"ol" block so they render as one list.
 */
export async function getPostContent(pageId) {
  if (!notion) return [];

  const notionBlocks = [];
  let cursor = undefined;

  // Notion pages content 100 blocks at a time, so keep asking for the next
  // chunk until it tells us there are no more.
  try {
    do {
      const response = await notion.blocks.children.list({
        block_id: pageId,
        page_size: 100,
        // Only send start_cursor once we actually have one.
        ...(cursor ? { start_cursor: cursor } : {}),
      });

      notionBlocks.push(...response.results);
      cursor = response.has_more ? response.next_cursor : null;
    } while (cursor);
  } catch (error) {
    warnNotion(error, `getPostContent(${pageId})`);
    return [];
  }

  const content = [];

  for (const block of notionBlocks) {
    // A block's details live under a key named after its own type, e.g. a
    // paragraph block keeps them in block.paragraph.
    const data = block[block.type];
    const richText = parseRichText(data?.rich_text);

    switch (block.type) {
      // The post title is already the page's h1, so every Notion heading
      // shifts down one level to keep the document outline correct.
      case "heading_1":
        content.push({ type: "h2", richText });
        break;

      case "heading_2":
        content.push({ type: "h3", richText });
        break;

      case "heading_3":
        content.push({ type: "h4", richText });
        break;

      case "paragraph":
        // Skip blank paragraphs, which Notion uses as spacing.
        if (getRichTextText(data?.rich_text).trim()) {
          content.push({ type: "p", richText });
        }
        break;

      // Both list types are handled the same way, so they share a branch.
      case "bulleted_list_item":
      case "numbered_list_item": {
        const listType = block.type === "bulleted_list_item" ? "ul" : "ol";
        const previousBlock = content[content.length - 1];

        // Was the block before this one the same kind of list? If so, add to
        // it instead of starting a new one.
        if (previousBlock?.type === listType) {
          previousBlock.items.push(richText);
        } else {
          content.push({ type: listType, items: [richText] });
        }
        break;
      }

      case "quote":
        content.push({ type: "quote", richText });
        break;

      case "code":
        content.push({
          type: "code",
          text: getRichTextText(data?.rich_text),
          language: data?.language || "",
        });
        break;

      case "divider":
        content.push({ type: "divider" });
        break;

      default:
        // Block types we don't render yet (images, embeds, ...) are skipped.
        break;
    }
  }

  return content;
}

/**
 * Converts one Notion page into a post summary.
 * Returns null for rows that aren't usable, e.g. a post with no slug.
 */
function pageToPost(page) {
  if (page.object !== "page" || !page.properties) return null;

  const props = page.properties;

  // The slug becomes the URL, so a post without one can't be linked to.
  const slug = getRichTextText(props["Slug"]?.rich_text);
  if (!slug) return null;

  return {
    id: page.id,
    slug,
    title: getRichTextText(props["Title"]?.title),
    date: parseDate(props["Date"]),
    tag: parseTag(props["Tag"]),
    keywords: parseKeywords(props["Keywords (Seperate by Comma)"]),
  };
}

/**
 * Fetches every published post, newest first.
 * Always returns an array — an empty one if anything goes wrong.
 */
export async function getAllPosts() {
  // Missing or invalid Notion config must not fail `next build` on Vercel.
  if (!hasNotionConfig()) {
    warnNotion(
      new Error("NOTION_API_KEY or NOTION_DATABASE_ID is missing"),
      "getAllPosts"
    );
    return [];
  }

  try {
    const dataSourceId = await getDataSourceId();

    const posts = [];
    let cursor = undefined;

    do {
      const response = await notion.dataSources.query({
        data_source_id: dataSourceId,
        // Hide drafts: anything still marked "In progress" stays off the site.
        filter: {
          property: "Status",
          status: { does_not_equal: "In progress" },
        },
        sorts: [{ property: "Date", direction: "descending" }],
        ...(cursor ? { start_cursor: cursor } : {}),
      });

      for (const page of response.results) {
        const post = pageToPost(page);
        if (post) posts.push(post);
      }

      cursor = response.has_more ? response.next_cursor : null;
    } while (cursor);

    return posts;
  } catch (error) {
    warnNotion(error, "getAllPosts");
    return [];
  }
}

/**
 * Fetches a single post plus its body, or null when the slug doesn't exist.
 */
export async function getPostBySlug(slug) {
  try {
    const posts = await getAllPosts();
    const post = posts.find((candidate) => candidate.slug === slug);

    if (!post) return null;

    const content = await getPostContent(post.id);

    return { ...post, content };
  } catch (error) {
    warnNotion(error, `getPostBySlug(${slug})`);
    return null;
  }
}

/**
 * Builds the short description used for search results and link previews,
 * taken from the post's first paragraph and trimmed to `maxLength`.
 */
export function getPostDescription(post, maxLength = 160) {
  const firstParagraph = post.content.find((block) => block.type === "p");

  if (!firstParagraph) return "";

  const text = firstParagraph.richText
    .map((segment) => segment.text)
    .join("");

  if (text.length <= maxLength) return text;

  // Leave room for the "…" so the result is never longer than maxLength.
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

/** Formats "2026-08-13" as "August 13, 2026". */
export function formatPostDate(date) {
  // The "T00:00:00" suffix pins the date to local midnight. Without it the
  // browser reads the date as UTC and can show the previous day.
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
