import styles from "../page.module.css";
import { formatCount } from "../utils/formatters";

export default function MusicianCard({ channel }) {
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
        {channel.matchedKeywords?.length > 0 && (
          <p className={styles.keywords}>
            {channel.matchedKeywords.slice(0, 4).join(", ")}
            {channel.matchedKeywords.length > 4 ? "…" : ""}
          </p>
        )}
      </div>
    </a>
  );
}
