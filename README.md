# Producer Island

Producer Island is a Next.js web app for music producers. It ships two live tools (Artist Finder and Search Term Stats), a Notion-backed blog, and a marketing landing page — all under one dark-themed site branded **Producer Island**.

This document describes the product, architecture, data flows, algorithms, environment setup, and how to rebuild or extend every part of the application.

---

## Table of contents

1. [What the app does](#what-the-app-does)
2. [Tech stack](#tech-stack)
3. [Repository layout](#repository-layout)
4. [Getting started](#getting-started)
5. [Environment variables](#environment-variables)
6. [Site shell (layout, nav, SEO)](#site-shell-layout-nav-seo)
7. [Landing page (`/`)](#landing-page-)
8. [Artist Finder (`/artist-finder`)](#artist-finder-artist-finder)
9. [Search Term Stats (`/search-stats`)](#search-term-stats-search-stats)
10. [Blog (`/blog`)](#blog-blog)
11. [Terms page](#terms-page)
12. [Shared utilities & styling](#shared-utilities--styling)
13. [Static data assets](#static-data-assets)
14. [Original Python prototype](#original-python-prototype)
15. [Replicating the entire application](#replicating-the-entire-application)
16. [Scripts & deployment](#scripts--deployment)

---

## What the app does

| Route | Purpose |
| --- | --- |
| `/` | Marketing landing page: hero, product preview, features, tool cards, footer |
| `/artist-finder` | Client-side YouTube comment scanner that finds musician channels among commenters |
| `/search-stats` | Precomputed “type beat” search-term performance table (avg age, subs, comments, views) |
| `/search-stats/[slug]` | Per-term detail: aggregate stats, closest niches (TF–IDF), popular tags |
| `/blog` | Index of published posts from a Notion database |
| `/blog/[slug]` | Individual blog post rendered from Notion page blocks |
| `/terms-and-conditions` | Legal terms (placeholder copy with contact email) |
| `/robots.txt` | Allows all crawlers; points at the sitemap |
| `/sitemap.xml` | Static routes + all published blog posts |

**Product positioning:** toolkit for producers who need to find talent, mine YouTube market data, and read producer-focused content. Community links go to Discord and LinkedIn.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | [Next.js](https://nextjs.org) **16.2.10** (App Router) |
| UI | React **19.2.4**, CSS Modules (no Tailwind) |
| Language | JavaScript / JSX (no TypeScript) |
| Fonts | Geist + Geist Mono via `next/font/google` |
| CMS (blog) | [Notion API](https://developers.notion.com) via `@notionhq/client` **^5.24.0** |
| External APIs | YouTube Data API v3 (called **from the browser** for Artist Finder) |
| Lint | ESLint 9 + `eslint-config-next` |

Path alias: `@/*` → project root (`jsconfig.json`).

---

## Repository layout

```
.
├── OriginalPrototype.ipynb          # Colab/Python prototype of Artist Finder
├── youtube_type_beats_by_category.json
├── youtube_search_results_by_category.json   # identical copy of the above
├── app/
│   ├── layout.js                    # Root layout, fonts, Navbar, metadata
│   ├── page.js                      # Landing page
│   ├── globals.css                  # Site-wide dark theme tokens
│   ├── landing.module.css
│   ├── page.module.css              # Artist Finder styles
│   ├── robots.js
│   ├── sitemap.js
│   ├── favicon.ico
│   ├── artist-finder/page.jsx       # Artist Finder (client)
│   ├── search-stats/
│   │   ├── page.jsx                 # Stats index
│   │   └── [slug]/page.jsx         # Term detail (SSG)
│   ├── blog/
│   │   ├── page.jsx                 # Post list (SSR/SSG from Notion)
│   │   ├── [slug]/page.jsx         # Post detail
│   │   └── blog.module.css
│   ├── terms-and-conditions/page.jsx
│   ├── components/
│   │   ├── layout/                  # Navbar, Footer
│   │   ├── landing/                 # Hero, Features, Tools
│   │   ├── artist-finder/           # Header, ScanForm, Results, cards, progress
│   │   └── search-stats/            # Table, tabs, term detail UI
│   ├── lib/
│   │   ├── youtube.js               # YouTube API helpers + musician scoring
│   │   ├── keywords.js              # Keyword lists for musician detection
│   │   ├── search-stats.js          # Aggregations, niches, sorting
│   │   ├── youtube-type-beats-by-category.js  # Embedded search-stats dataset
│   │   └── posts.js                 # Notion CMS client + block mapping
│   └── utils/formatters.js          # Count + API error formatting
└── public/
    ├── logo-v2.png
    ├── artist-finder-preview.png
    └── … (default create-next-app SVGs)
```

---

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in values (see below)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | Command |
| --- | --- |
| Dev server | `npm run dev` |
| Production build | `npm run build` |
| Start production | `npm run start` |
| Lint | `npm run lint` |

**Artist Finder** does not need server env vars: the user pastes their own YouTube Data API key in the UI. **Blog** needs Notion credentials or it gracefully returns an empty list (build still succeeds).

---

## Environment variables

From `.env.example`:

| Variable | Required for | Description |
| --- | --- | --- |
| `NOTION_API_KEY` | Blog | Integration secret for the Notion API |
| `NOTION_DATABASE_ID` | Blog | ID of the posts database |
| `NEXT_PUBLIC_SITE_URL` | SEO (production) | Canonical site origin, e.g. `https://example.com`. Used by `metadataBase`, `robots.js`, and `sitemap.js`. Falls back to `http://localhost:3000` for robots/sitemap when unset |

Create a Notion integration, share the database with it, and paste the key + database ID into `.env.local`.

---

## Site shell (layout, nav, SEO)

### Root layout (`app/layout.js`)

- Loads Geist / Geist Mono CSS variables.
- Imports `globals.css` (forced dark theme: background `#121214`, foreground `#ededed`).
- Renders a fixed `Navbar` above all pages; body uses `padding-top: var(--nav-height)` (3.5rem).
- Default metadata: title **Producer Island**, description about producer tooling.
- `metadataBase` is set only when `NEXT_PUBLIC_SITE_URL` is defined.

### Navbar (`app/components/layout/Navbar.jsx`)

Client component. Links: Home `/`, Tools `/#tools`, Blog `/blog`. Brand uses `/logo-v2.png` + “Producer Island”. CTA: Discord (`https://discord.gg/yDV4ueSyJB`). Active link highlighting via `usePathname`.

### Footer (`app/components/layout/Footer.jsx`)

Brand line, muted tagline, links to Terms, Discord community, and LinkedIn company page.

### Robots & sitemap

- `app/robots.js` — allow `/`, sitemap at `{BASE_URL}/sitemap.xml`.
- `app/sitemap.js` — `/`, `/artist-finder`, `/blog`, `/terms-and-conditions`, plus every published Notion post. Note: search-stats routes are **not** currently included in the sitemap.

---

## Landing page (`/`)

Composition (`app/page.js`):

1. **Hero** — centered headline: “Tools to simplify marketing for music producers”.
2. **Preview image** — full-width `/artist-finder-preview.png` of the Artist Finder UI.
3. **Features** — three copy blocks: built for producers, runs in browser, fast and focused.
4. **Tools** — cards linking to `/artist-finder` and `/search-stats` (both marked Live).
5. **Footer**.

Styles live in `landing.module.css`.

---

## Artist Finder (`/artist-finder`)

Client-only page (`"use client"`). It never sends the API key to your server; the browser calls `https://www.googleapis.com/youtube/v3` directly.

### User flow

1. Paste a **YouTube Data API v3** key (password field; kept in React state only).
2. Paste a video URL or bare video ID.
3. Click **Go** (or **Stop** to abort via `AbortController`).
4. Progress / status messages update through comment scan → profile fetch → upload screening.
5. Matching musician channels appear in the right-hand results pane with filters and sort.

### Pipeline (mirrors `OriginalPrototype.ipynb`)

Constants in `app/artist-finder/page.jsx`:

- `MAX_COMMENTS = 1001`
- `RECENT_UPLOADS = 20`
- Enrichment concurrency = **4** (in `enrichChannels`)

| Step | Function (`app/lib/youtube.js`) | YouTube endpoint | Behavior |
| --- | --- | --- | --- |
| 1. Parse ID | `extractVideoId` | — | Supports bare IDs, `youtu.be/…`, `youtube.com/watch?v=…`, and last path segment fallback |
| 2. Video owner | `getVideoOwner` | `videos?part=snippet` | Channel ID/title + video title; owner is **excluded** from results later |
| 3. Commenters | `getCommenterChannelIds` | `commentThreads` (pages of 100) | Collects unique top-level comment author channel IDs until `maxComments` |
| 4. Profiles | `getChannelBaseInfo` | `channels?part=snippet,statistics,contentDetails` (batches of 50) | Skips channels with `videoCount <= 0`; stores name, subs, views, video count, avatar, uploads playlist ID |
| 5. Enrich | `enrichChannels` | `playlistItems` + `videos` | For each channel: up to 20 recent uploads; pick most recent title; among those, pick highest-viewed title; run keyword scoring |
| 6. Filter | page logic | — | Keep channels where `isMusician === true` |

### Musician scoring (`scoreMusicianSignal` + `app/lib/keywords.js`)

Text scored = `name || mostRecentTitle || topViewedTitle` (lowercased substring match).

1. **Musician flag** — any hit in `MUSICIAN_KEYWORDS` ⇒ `isMusician: true`. Strength = `min(matchedKeywordCount, 5)`.
2. **Type tags** (independent; a channel can have zero or many):
   - **Producer** — `PRODUCER_KEYWORDS` (e.g. `prod.`, `type beat`, `[FREE]`, `free for profit`, …)
   - **Rapper** — `RAPPER_KEYWORDS` (e.g. `official video`, `lyrics`, `freestyle`, `spotify`, …)
   - **Singer** — `SINGER_KEYWORDS` (`acoustic`, `acústico`, `cover`)

Category keywords are tracked separately in `matchedCategoryKeywords` for display and “most matching terms” sort.

### Results UI

- **Type filter:** All / Producer / Rapper / Singer.
- **Sort:** most matching terms (respects active type), subscribers ↑↓, views ↑↓, video count ↑↓. Missing numeric fields sink to the bottom.
- **MusicianCard:** avatar, name, formatted counts, latest upload, top-viewed upload (if different), type tags, up to four matched category keywords; whole card links to the channel.

### Error handling (`formatApiError`)

Maps YouTube API reasons/status to user messages: quota exceeded, comments disabled, 403 (invalid key / API not enabled), 404 (video not found).

### Quota note

Each scan can use many units (commentThreads pages + channels batches + playlistItems + videos per channel). Users should expect quota pressure on large comment sections; the UI surfaces `quotaExceeded` explicitly.

---

## Search Term Stats (`/search-stats`)

Static market-research UI over a **bundled dataset** of YouTube “type beat” search results. No live YouTube calls at runtime.

### Dataset

- Source module: `app/lib/youtube-type-beats-by-category.js` (same content as root JSON files).
- Metadata (current snapshot):
  - Source: YouTube Data API v3
  - **3** categories, **70** search terms, **5** videos per term, **350** videos total
- Categories and example terms:
  - **Artists** (33) — e.g. `drake type beat`, `kendrick lamar type beat`, …
  - **Genres** (32) — e.g. `drill type beat`, `pluggnb type beat`, `lofi hip hop type beat`, …
  - **instrument** (5) — e.g. `synth type beat`, `piano trap type beat`, …

Each video object includes (among others): `category`, `search_term`, `video_id`, `channel_id`, `channel`, `title`, `views`, `subscribers`, `comments`, `tags[]`, `published_at`, `thumbnail`, `url`. Field aliases (`view_count`, `subscriber_count`, etc.) are also accepted by the aggregators.

### Index page

`computeSearchStats(data)` builds per-term averages:

- Average age in days (from `published_at` or `YYYYMMDD` `upload_date`)
- Average subscriber count, comments, views

UI (`SearchStatsView`):

- Category tabs: **All** + each category with counts
- Sortable table (default: avg views descending): Term, Avg Age, Avg Sub Count, Avg Comments, Avg Views
- Row click → `/search-stats/{slug}` where `slug = termToSlug(term)` (lowercase, strip non-word chars, spaces → hyphens)

### Term detail page

`getTermDetail` returns:

- Aggregate stats (same averages)
- Videos sorted by views (available in data; detail UI currently emphasizes tags/niches)
- **Popular tags** — tags ranked by how many videos include them, then by summed views
- **Closest niches** — up to 5 other terms via cosine similarity on tag TF–IDF vectors (`getClosestNiches`)

Pages are statically generated via `generateStaticParams` → `getAllTermSlugs`.

### Regenerating the dataset (to replicate Search Stats)

The repo does not include the scraper that produced this JSON. To rebuild an equivalent file:

1. Define categories → list of search queries (e.g. `"{artist} type beat"`).
2. For each query, call YouTube `search.list` (or equivalent) and take the top *N* videos (here *N* = 5).
3. For each video, call `videos.list` for statistics/snippet/tags and `channels.list` for subscriber counts.
4. Shape results as:

```json
{
  "metadata": {
    "source": "YouTube Data API v3",
    "total_categories": 3,
    "total_search_terms": 70,
    "videos_per_term": 5,
    "total_videos": 350
  },
  "categories": {
    "Artists": {
      "drake type beat": [ { "video_id": "...", "views": 0, "subscribers": 0, "comments": 0, "tags": [], "published_at": "..." } ]
    }
  }
}
```

5. Export to `youtube_type_beats_by_category.json`, then produce `app/lib/youtube-type-beats-by-category.js` as:

```js
const youtubeTypeBeatsByCategory = { /* same JSON */ };
export { youtubeTypeBeatsByCategory };
export default youtubeTypeBeatsByCategory;
```

---

## Blog (`/blog`)

Server-side Notion CMS (`app/lib/posts.js`).

### Behavior when Notion is missing

If `NOTION_API_KEY` or `NOTION_DATABASE_ID` is unset/invalid, helpers log a warning and return `[]` / empty content so **`next build` does not fail** (important for Vercel SSG).

### Notion API usage (2025-09-03+ style)

1. `databases.retrieve` → read first `data_sources[0].id`
2. `dataSources.query` with:
   - Filter: `Status` does **not** equal `"In progress"` (drafts hidden)
   - Sort: `Date` descending
3. Page body: `blocks.children.list` (paginated)

### Required database properties

| Property name | Notion type | Use |
| --- | --- | --- |
| `Title` | title | Post title |
| `Slug` | rich_text | URL slug; pages without a slug are skipped |
| `Date` | date | Publish date / sorting |
| `Tag` | multi_select | First tag shown (default `"News"`) |
| `Keywords (Seperate by Comma)` | rich_text | Comma-separated SEO keywords |
| `Status` | status | `"In progress"` = draft, excluded |

### Block mapping

Notion headings are shifted down one level (page title is H1):

| Notion block | Rendered as |
| --- | --- |
| heading_1 / 2 / 3 | h2 / h3 / h4 |
| paragraph | p (empty paragraphs dropped) |
| bulleted / numbered list item | grouped into `ul` / `ol` |
| quote | blockquote |
| code | pre/code (+ language) |
| divider | hr |
| other (images, embeds, …) | skipped |

Rich text preserves bold, italic, strikethrough, underline, code, and links.

### Pages

- `/blog` — list of cards (tag, date, title); SEO metadata + Open Graph.
- `/blog/[slug]` — article with JSON-LD `BlogPosting`, canonical URL, keywords from Notion; `generateStaticParams` from all published posts; `notFound()` if missing.

---

## Terms page

`/terms-and-conditions` — static legal copy describing public-data research use, no permanent storage of scan results, prohibited uses, and disclaimer. Contact: `sujaysubramanyam25@gmail.com`. Placeholders remain for effective date, app name, and governing law.

---

## Shared utilities & styling

### `app/utils/formatters.js`

- `formatCount` — K/M abbreviations or `—`
- `formatApiError` — human messages for YouTube API failures

### Theme (`globals.css`)

Forced dark monochrome design tokens; body font falls back to Arial/Helvetica (Geist variables are available for components that opt in). No purple gradients or light-mode toggle.

### CSS Modules

- `landing.module.css` — home + footer
- `page.module.css` — Artist Finder two-column shell
- `blog.module.css` — blog list/article
- `search-stats/search-stats.module.css` — stats table and detail
- `Navbar.module.css` — top nav

---

## Static data assets

| File | Role |
| --- | --- |
| `app/lib/youtube-type-beats-by-category.js` | Runtime import for Search Stats |
| `youtube_type_beats_by_category.json` | Same dataset as JSON (handy for offline scripts) |
| `youtube_search_results_by_category.json` | Duplicate of the JSON above |
| `public/logo-v2.png` | Brand mark (nav, OG defaults) |
| `public/artist-finder-preview.png` | Landing hero preview |

---

## Original Python prototype

`OriginalPrototype.ipynb` is the Colab prototype of Artist Finder:

1. **Cell 0** — full scrape: extract video ID → commentThreads → channel stats → recent uploads → top-viewed title → CSV export (`channels_from_comments.csv`). Same comment/upload limits (`MAX_COMMENTS = 1001`, `RECENT_UPLOADS_FOR_TOP_VIEWED = 20`).
2. **Cell 1** — keyword flagger over Name + MostRecentTitle + TopViewedTitle → `model_channel_results.csv`.
3. **Cell 2** — filter predicted musicians and write JSON.

The web app ported this logic into `app/lib/youtube.js` + `app/lib/keywords.js` and runs it in the browser with the user’s API key.

---

## Replicating the entire application

Use this as a build checklist if starting from a blank repo.

### 1. Scaffold

```bash
npx create-next-app@16 . --js --eslint --app --no-tailwind
npm install @notionhq/client
```

Match versions roughly: Next 16.x, React 19.x, `@notionhq/client` 5.x.

### 2. App shell

- Root layout with Geist fonts, dark `globals.css`, and a site-wide Navbar.
- `metadata` + optional `metadataBase` from `NEXT_PUBLIC_SITE_URL`.
- `robots.js` and `sitemap.js` as described above.
- Footer with Terms + community links.

### 3. Landing

- Hero headline, Artist Finder screenshot, three feature blurbs, two tool cards linking to Artist Finder and Search Stats.

### 4. Artist Finder

1. Port keyword lists (`MUSICIAN_KEYWORDS`, `PRODUCER_KEYWORDS`, `RAPPER_KEYWORDS`, `SINGER_KEYWORDS`).
2. Implement YouTube helpers: video ID parse, commentThreads pagination, channels batching, playlistItems, videos statistics, concurrent enrichment pool.
3. Client page: form (API key + URL), AbortController, progress callbacks, filter/sort results UI.
4. Enable **YouTube Data API v3** in Google Cloud for whoever uses the tool; they paste their own key.

### 5. Search Term Stats

1. Collect or reuse the type-beat search dataset (structure above).
2. Embed as a JS module under `app/lib/`.
3. Implement `computeSearchStats`, `getTermDetail`, `getClosestNiches` (tag TF–IDF cosine), `termToSlug`, formatters for age/counts.
4. Build index table + detail pages with `generateStaticParams`.

### 6. Blog

1. Create a Notion database with the property schema in [Blog](#blog-blog).
2. Wire `@notionhq/client`: resolve data source ID, query non-draft pages, map blocks to React.
3. Implement list + `[slug]` routes with OG/Twitter metadata and BlogPosting JSON-LD.
4. Ensure missing credentials return empty arrays so production builds succeed.

### 7. Legal & polish

- Terms route, favicon, logo, Discord/LinkedIn URLs, empty states, and API error copy.

### 8. Verify

```bash
npm run lint
npm run build
npm run start
```

Manually test: landing → Artist Finder scan (with a real key) → Search Stats browse/detail → Blog with and without Notion env → `/robots.txt` and `/sitemap.xml`.

---

## Scripts & deployment

Deploy like any Next.js App Router app (e.g. Vercel):

1. Set `NOTION_API_KEY`, `NOTION_DATABASE_ID`, and `NEXT_PUBLIC_SITE_URL` in the host’s env.
2. Ensure the Notion integration can access the posts database.
3. Build command: `npm run build`; start: `npm run start` (or platform default).

Artist Finder continues to use **end-user** YouTube API keys in the browser after deploy; you do not need a server-side YouTube key for that feature.
