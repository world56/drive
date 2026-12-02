import { Thumbnail } from "react-pdf";
import styles from "./index.module.sass";

import type { ListChildComponentProps } from "react-window";

export const THUMB_WIDTH = 120;

export type ThumbData = {
  page: number;
  onPick: (page: number) => void;
};

/**
 * @name Thumb 缩略图
 */
const Thumb = ({ index, style, data }: ListChildComponentProps<ThumbData>) => {
  const page = index + 1;

  return (
    <div style={style}>
      <div
        className={`${styles.thumb} ${page === data.page ? styles.active : ""}`}
        onClick={() => data.onPick(page)}
      >
        <Thumbnail pageNumber={page} width={THUMB_WIDTH} />
        <span>{page}</span>
      </div>
    </div>
  );
};

export default Thumb;
