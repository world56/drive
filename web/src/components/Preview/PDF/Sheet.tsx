import { Page } from "react-pdf";
import styles from "./index.module.sass";

import type { ListChildComponentProps } from "react-window";

export type SheetData = {
  width: number;
  onRender: (page: { pageNumber: number; height: number }) => void;
};

/**
 * @name Sheet 预览页
 */
const Sheet = ({ index, style, data }: ListChildComponentProps<SheetData>) => (
  <div style={style} className={styles.sheet}>
    <Page
      pageNumber={index + 1}
      width={data.width}
      loading={null}
      onRenderSuccess={data.onRender}
    />
  </div>
);

export default Sheet;
