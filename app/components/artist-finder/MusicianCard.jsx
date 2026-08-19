// One musician in the Artist Finder results list.
//
// The whole card is a link to the channel on YouTube.

import styles from "../../page.module.css";
import { formatCount } from "../../utils/formatters";
import { MUSICIAN_TYPES } from "../../lib/youtube";

// A lookup of id -> label, e.g. { producer: "Producer", rapper: "Rapper" }.
// Built once when the file loads rather than on every card.
const TYPE_LABELS = Object.fromEntries(
  MUSICIAN_TYPES.map(({ id, label }) => [id, label])
);

// The card lists at most this many matched keywords before trailing off.
const MAX_KEYWORDS_SHOWN = 4;

export default function MusicianCard({ channel }) {
  // Flatten "which keywords matched which type" into one list of pairs:
  //   [{ typeId: "producer", keyword: "type beat" }, ...]
  // flatMap is map + flatten, so each type can contribute several entries.
  const categoryMatches = channel.types?.flatMap((typeId) => {
    const keywords = channel.matchedCategoryKeywords?.[typeId] || [];
    return keywords.map((keyword) => ({ typeId, keyword }));
  });

  const hasMoreKeywords = categoryMatches?.length > MAX_KEYWORDS_SHOWN;

  return (
    <a
      className={styles.card}
      href={channel.url}
      target="_blank"
      rel="noreferrer"
    >
      {/* A plain <img> rather than next/image: these come from YouTube's
          CDN and every scan brings in different, unknown URLs.
          alt="" marks it decorative — the channel name is right beside it. */}
      <img
        className={styles.avatar}
        src={channel.profileImageUrl}
        alt=""
        loading="lazy"
        // Some avatars 404. Hide the broken image rather than show an icon.
        onError={(event) => {
          event.currentTarget.style.visibility = "hidden";
        }}
      />

      <div className={styles.cardBody}>
        <span className={styles.channelName}>{channel.name}</span>

        <p className={styles.meta}>
          {formatCount(channel.subscribers)} subscribers ·{" "}
          {formatCount(channel.views)} views ·{" "}
          {formatCount(channel.videoCount)} videos
        </p>

        {channel.mostRecentTitle && (
          <p className={styles.upload}>
            <span className={styles.uploadLabel}>Latest:</span>{" "}
            {channel.mostRecentTitle}
          </p>
        )}

        {/* Skip this line when the top video is also the newest one, so the
            same title isn't printed twice. */}
        {channel.topViewedTitle &&
          channel.topViewedTitle !== channel.mostRecentTitle && (
            <p className={styles.upload}>
              <span className={styles.uploadLabel}>Top viewed:</span>{" "}
              {channel.topViewedTitle}
            </p>
          )}

        {/* Category badges: Producer, Rapper, Singer. */}
        {channel.types?.length > 0 && (
          <div className={styles.typeTags}>
            {channel.types.map((typeId) => (
              <span key={typeId} className={styles.typeTag}>
                {TYPE_LABELS[typeId]}
              </span>
            ))}
          </div>
        )}

        {/* The evidence: which words made us flag this channel. */}
        {categoryMatches?.length > 0 && (
          <p className={styles.keywords}>
            {categoryMatches
              .slice(0, MAX_KEYWORDS_SHOWN)
              .map(({ typeId, keyword }) => `${TYPE_LABELS[typeId]}: ${keyword}`)
              .join(" · ")}
            {hasMoreKeywords ? "…" : ""}
          </p>
        )}
      </div>
    </a>
  );
}
