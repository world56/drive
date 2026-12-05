import { Thumbnail } from "react-pdf";
import styles from "./index.module.sass";

import type { RowComponentProps } from "react-window";

export const THUMB_WIDTH = 120;

export type ThumbData = {
  page: number;
  onPick: (page: number) => void;
};

/**
 * @name Thumb 缩略图
 */
const Thumb = ({
  index,
  style,
  page,
  onPick,
  ariaAttributes,
}: RowComponentProps<ThumbData>) => {
  const current = index + 1;

  return (
    <div style={style} {...ariaAttributes}>
      <div
        className={`${styles.thumb} ${current === page ? styles.active : ""}`}
        onClick={() => onPick(current)}
      >
        <Thumbnail pageNumber={current} width={THUMB_WIDTH} suspense={false} />
        <span>{current}</span>
      </div>
    </div>
  );
};

export default Thumb;
