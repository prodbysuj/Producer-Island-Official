// lib/notion-posts.js
import { Client } from "@notionhq/client";

const DATABASE_ID = process.env.NOTION_DATABASE_ID;
const NOTION_API_KEY = process.env.NOTION_API_KEY;

const notion =
  NOTION_API_KEY && DATABASE_ID
    ? new Client({ auth: NOTION_API_KEY })
    : null;

let dataSourceIdPromise = null;

function hasNotionConfig() {
  return Boolean(notion && DATABASE_ID);
}

function warnNotion(error, context) {
  const message = error instanceof Error ? error.message : String(error);
  console.warn(`[notion] ${context}: ${message}`);
}

function getRichTextText(richText = []) {
  return richText.map((segment) => segment.plain_text ?? "").join("");
}

function parseRichText(richText = []) {
  return richText.map((segment) => ({
    text: segment.plain_text ?? "",
    bold: segment.annotations?.bold ?? false,
    italic: segment.annotations?.italic ?? false,
    strikethrough: segment.annotations?.strikethrough ?? false,
    underline: segment.annotations?.underline ?? false,
    code: segment.annotations?.code ?? false,
    href: segment.href ?? null,
  }));
}

function parseDate(dateProperty) {
  return dateProperty?.date?.start ?? "";
}

function parseTag(tagProperty) {
  return tagProperty?.multi_select?.[0]?.name ?? "News";
}

function parseKeywords(keywordsProperty) {
  const text = getRichTextText(keywordsProperty?.rich_text);

  return text
    .split(",")
    .map((keyword) => keyword.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

/**
 * A Notion database is now a container that can have one or more data sources.
 * This site intentionally uses its first data source.
 */
async function getDataSourceId() {
  if (!hasNotionConfig()) {
    throw new Error("NOTION_API_KEY or NOTION_DATABASE_ID is missing.");
  }

  if (!dataSourceIdPromise) {
    dataSourceIdPromise = notion.databases
      .retrieve({ database_id: DATABASE_ID })
      .then((database) => {
        const dataSource = database.data_sources?.[0];

        if (!dataSource?.id) {
          throw new Error(
            `Notion database ${DATABASE_ID} does not contain a queryable data source.`
          );
        }

        return dataSource.id;
      })
      .catch((error) => {
        dataSourceIdPromise = null;
        throw error;
      });
  }

  return dataSourceIdPromise;
}

function pageToPost(page) {
  if (page.object !== "page" || !page.properties) {
    return null;
  }

  const properties = page.properties;

  const slug = getRichTextText(properties.Slug?.rich_text);
  if (!slug) {
    return null;
  }

  return {
    id: page.id,
    slug,
    title: getRichTextText(properties.Title?.title) || "Untitled",
    date: parseDate(properties.Date),
    tag: parseTag(properties.Tag),
    keywords: parseKeywords(properties["Keywords (Seperate by Comma)"]),
  };
}

async function getAllBlockChildren(blockId) {
  const blocks = [];
  let startCursor;

  do {
    const response = await notion.blocks.children.list({
      block_id: blockId,
      page_size: 100,
      ...(startCursor ? { start_cursor: startCursor } : {}),
    });

    blocks.push(...response.results);
    startCursor = response.has_more ? response.next_cursor : undefined;
  } while (startCursor);

  return blocks;
}

/**
 * Retrieves and converts the Notion page content into blocks usable by the UI.
 *
 * Nested children, images, embeds, synced blocks, databases, and unsupported
 * block types are deliberately omitted here. Add handlers if your site needs them.
 */
export async function getPostContent(pageId) {
  if (!notion) {
    return [];
  }

  try {
    const blocks = await getAllBlockChildren(pageId);
    const content = [];

    for (const block of blocks) {
      const data = block[block.type];
      const richText = parseRichText(data?.rich_text);

      switch (block.type) {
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
          const type = block.type === "bulleted_list_item" ? "ul" : "ol";
          const previousBlock = content.at(-1);

          if (previousBlock?.type === type) {
            previousBlock.items.push(richText);
          } else {
            content.push({
              type,
              items: [richText],
            });
          }

          break;
        }

        case "to_do":
          content.push({
            type: "todo",
            checked: data?.checked ?? false,
            richText,
          });
          break;

        case "quote":
          content.push({ type: "quote", richText });
          break;

        case "callout":
          content.push({
            type: "callout",
            emoji: data?.icon?.emoji ?? null,
            richText,
          });
          break;

        case "code":
          content.push({
            type: "code",
            text: getRichTextText(data?.rich_text),
            language: data?.language ?? "plain text",
          });
          break;

        case "divider":
          content.push({ type: "divider" });
          break;

        default:
          break;
      }
    }

    return content;
  } catch (error) {
    warnNotion(error, `getPostContent(${pageId})`);
    return [];
  }
}

/**
 * Queries the current Notion data source, excluding posts whose Status is
 * “In progress,” and sorts remaining posts by Date, newest first.
 */
export async function getAllPosts() {
  if (!hasNotionConfig()) {
    warnNotion(
      new Error("NOTION_API_KEY or NOTION_DATABASE_ID is missing."),
      "getAllPosts"
    );
    return [];
  }

  try {
    const dataSourceId = await getDataSourceId();
    const posts = [];
    let startCursor;

    do {
      const response = await notion.dataSources.query({
        data_source_id: dataSourceId,
        page_size: 100,
        filter: {
          property: "Status",
          status: {
            does_not_equal: "In progress",
          },
        },
        sorts: [
          {
            property: "Date",
            direction: "descending",
          },
        ],
        ...(startCursor ? { start_cursor: startCursor } : {}),
      });

      for (const page of response.results) {
        const post = pageToPost(page);

        if (post) {
          posts.push(post);
        }
      }

      startCursor = response.has_more ? response.next_cursor : undefined;
    } while (startCursor);

    return posts;
  } catch (error) {
    warnNotion(error, "getAllPosts");
    return [];
  }
}

export async function getPostBySlug(slug) {
  try {
    const posts = await getAllPosts();
    const post = posts.find((item) => item.slug === slug);

    if (!post) {
      return null;
    }

    const content = await getPostContent(post.id);

    return {
      ...post,
      content,
    };
  } catch (error) {
    warnNotion(error, `getPostBySlug(${slug})`);
    return null;
  }
}

export function getPostDescription(post, maxLength = 160) {
  const firstParagraph = post.content?.find((block) => block.type === "p");

  const text = firstParagraph
    ? firstParagraph.richText.map((segment) => segment.text).join("")
    : "";

  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

export function formatPostDate(date) {
  if (!date) {
    return "";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}