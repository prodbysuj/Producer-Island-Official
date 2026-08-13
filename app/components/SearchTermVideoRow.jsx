import { formatAge } from "../lib/search-stats";
import { formatCount } from "../utils/formatters";
import styles from "./search-stats.module.css";

export default function SearchTermVideoRow({ video }) {
  return (
    <tr className={styles.row}>
      <td className={styles.td}>
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.videoTitle}
        >
          {video.title}
        </a>
      </td>
      <td className={styles.td}>
        <a
          href={video.channel_url}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.channelLink}
        >
          {video.channel}
        </a>
      </td>
      <td className={`${styles.td} ${styles.num} ${styles.numMuted}`}>
        {formatAge(video.ageDays)}
      </td>
      <td className={`${styles.td} ${styles.num}`}>
        {formatCount(video.subscriber_count)}
      </td>
      <td className={`${styles.td} ${styles.num}`}>
        {formatCount(video.comment_count)}
      </td>
      <td className={`${styles.td} ${styles.num}`}>
        {formatCount(video.like_count)}
      </td>
      <td className={`${styles.td} ${styles.num} ${styles.numHighlight}`}>
        {formatCount(video.view_count)}
      </td>
    </tr>
  );
}
