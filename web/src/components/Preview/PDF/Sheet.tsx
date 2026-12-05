import { Page } from "react-pdf";
import styles from "./index.module.sass";

import type { RowComponentProps } from "react-window";

export type SheetData = {
  width: number;
  onRender: (page: { pageNumber: number; height: number }) => void;
};

/**
 * @name Sheet 预览页
 */
const Sheet = ({
  index,
  style,
  width,
  onRender,
  ariaAttributes,
}: RowComponentProps<SheetData>) => (
  <div style={style} className={styles.sheet} {...ariaAttributes}>
    <Page
      pageNumber={index + 1}
      width={width}
      loading={null}
      suspense={false}
      onRenderSuccess={onRender}
    />
  </div>
);

export default Sheet;
