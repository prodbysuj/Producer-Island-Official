// lib/notion-posts.js
import { Client } from "@notionhq/client";

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

const DATABASE_ID = process.env.NOTION_DATABASE_ID;

// Notion API 2025-09-03+: databases are queried through their data source,
// so we resolve the database's data source ID once and reuse it.
let dataSourceIdPromise = null;

function getDataSourceId() {
  if (!dataSourceIdPromise) {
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
        // Allow a retry on the next request instead of caching the failure.
        dataSourceIdPromise = null;
        throw error;
      });
  }
  return dataSourceIdPromise;
}

function getRichTextText(richText) {
  if (!richText) return "";
  return richText.map((seg) => seg.plain_text || "").join("");
}

function parseDate(dateProp) {
  if (!dateProp || !dateProp.date || !dateProp.date.start) return "";
  return dateProp.date.start;
}

function parseTag(tagProp) {
  if (!tagProp || !Array.isArray(tagProp.multi_select) || !tagProp.multi_select.length) {
    return "News";
  }
  return tagProp.multi_select[0].name || "News";
}

function parseKeywords(keywordsProp) {
  const text = getRichTextText(keywordsProp?.rich_text);
  if (!text) return [];
  return text
    .split(",")
    .map((k) => k.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

// Converts Notion rich text into simple segments the post page can render
// with formatting (bold, italic, links, etc.).
function parseRichText(richText) {
  if (!Array.isArray(richText)) return [];
  return richText.map((seg) => ({
    text: seg.plain_text || "",
    bold: seg.annotations?.bold ?? false,
    italic: seg.annotations?.italic ?? false,
    strikethrough: seg.annotations?.strikethrough ?? false,
    underline: seg.annotations?.underline ?? false,
    code: seg.annotations?.code ?? false,
    href: seg.href || null,
  }));
}

// Fetches a post's body (the Notion page content) and maps it to renderable
// blocks. Consecutive list items are grouped into a single ul/ol block.
export async function getPostContent(pageId) {
  const blocks = [];
  let cursor = undefined;

  do {
    const response = await notion.blocks.children.list({
      block_id: pageId,
      page_size: 100,
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    blocks.push(...response.results);
    cursor = response.has_more ? response.next_cursor : null;
  } while (cursor);

  const content = [];

  for (const block of blocks) {
    const data = block[block.type];
    const richText = parseRichText(data?.rich_text);

    switch (block.type) {
      // The post title is the page's h1, so shift Notion headings down a level.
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
        if (getRichTextText(data?.rich_text).trim()) {
          content.push({ type: "p", richText });
        }
        break;
      case "bulleted_list_item":
      case "numbered_list_item": {
        const listType = block.type === "bulleted_list_item" ? "ul" : "ol";
        const previous = content[content.length - 1];
        if (previous?.type === listType) {
          previous.items.push(richText);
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
        // Unsupported block types (images, embeds, etc.) are skipped.
        break;
    }
  }

  return content;
}

function pageToPost(page) {
  if (page.object !== "page" || !page.properties) return null;
  const props = page.properties;

  const slug = getRichTextText(props["Slug"]?.rich_text);
  if (!slug) return null;

  const title = getRichTextText(props["Title"]?.title);
  const date = parseDate(props["Date"]);
  const tag = parseTag(props["Tag"]);
  const keywords = parseKeywords(props["Keywords (Seperate by Comma)"]);

  return {
    id: page.id,
    slug,
    title,
    date,
    tag,
    keywords,
  };
}

export async function getAllPosts() {
  const dataSourceId = await getDataSourceId();

  const posts = [];
  let cursor = undefined;

  do {
    const response = await notion.dataSources.query({
      data_source_id: dataSourceId,
      // Hide drafts: posts marked "In progress" are excluded from the site.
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
}

export async function getPostBySlug(slug) {
  const posts = await getAllPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return null;

  const content = await getPostContent(post.id);
  return { ...post, content };
}

export function getPostDescription(post, maxLength = 160) {
  const firstParagraph = post.content.find((block) => block.type === "p");
  const text = firstParagraph
    ? firstParagraph.richText.map((seg) => seg.text).join("")
    : "";
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

export function formatPostDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}