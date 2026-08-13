import styles from "../../page.module.css";
import { formatCount } from "../../utils/formatters";
import { MUSICIAN_TYPES } from "../../lib/youtube";

const TYPE_LABELS = Object.fromEntries(
  MUSICIAN_TYPES.map(({ id, label }) => [id, label])
);

export default function MusicianCard({ channel }) {
  const categoryMatches = channel.types?.flatMap((typeId) =>
    (channel.matchedCategoryKeywords?.[typeId] || []).map((keyword) => ({
      typeId,
      keyword,
    }))
  );

  return (
    <a
      className={styles.card}
      href={channel.url}
      target="_blank"
      rel="noreferrer"
    >
      <img
        className={styles.avatar}
        src={channel.profileImageUrl}
        alt=""
        loading="lazy"
        onError={(e) => {
          e.currentTarget.style.visibility = "hidden";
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
        {channel.topViewedTitle &&
          channel.topViewedTitle !== channel.mostRecentTitle && (
            <p className={styles.upload}>
              <span className={styles.uploadLabel}>Top viewed:</span>{" "}
              {channel.topViewedTitle}
            </p>
          )}
        {channel.types?.length > 0 && (
          <div className={styles.typeTags}>
            {channel.types.map((typeId) => (
              <span key={typeId} className={styles.typeTag}>
                {TYPE_LABELS[typeId]}
              </span>
            ))}
          </div>
        )}
        {categoryMatches?.length > 0 && (
          <p className={styles.keywords}>
            {categoryMatches
              .slice(0, 4)
              .map(({ typeId, keyword }) => `${TYPE_LABELS[typeId]}: ${keyword}`)
              .join(" · ")}
            {categoryMatches.length > 4 ? "…" : ""}
          </p>
        )}
      </div>
    </a>
  );
}
