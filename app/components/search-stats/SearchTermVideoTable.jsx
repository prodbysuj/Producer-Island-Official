import SearchTermVideoRow from "./SearchTermVideoRow";
import styles from "./search-stats.module.css";

const VIDEO_COLUMNS = [
  "Video",
  "Channel",
  "Age",
  "Subs",
  "Comments",
  "Views",
];

export default function SearchTermVideoTable({ videos }) {
  return (
    <div className={styles.tableWrap}>
      <div className={styles.tablePanel}>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead className={styles.thead}>
              <tr>
                {VIDEO_COLUMNS.map((label, index) => (
                  <th
                    key={label}
                    className={`${styles.th} ${index > 1 ? styles.thNum : ""}`}
                    scope="col"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {videos.length === 0 ? (
                <tr>
                  <td className={styles.empty} colSpan={VIDEO_COLUMNS.length}>
                    No videos found for this search term.
                  </td>
                </tr>
              ) : (
                videos.map((video) => (
                  <SearchTermVideoRow
                    key={video.video_id ?? video.id}
                    video={video}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
