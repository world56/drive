import {
  clamp,
  OPTIONS,
  PAGE_GAP,
  MIN_SCALE,
  THUMB_ROW,
  MAX_SCALE,
  SIDE_WIDTH,
} from "./constant";
import Thumb from "./Thumb";
import Sheet from "./Sheet";
import Tools from "./Tools";
import Container from "../Container";
import { Document } from "react-pdf";
import styles from "./index.module.sass";
import { FixedSizeList, VariableSizeList } from "react-window";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { API_PROXY_STORAGE_URL } from "@/config/request";

import type { ThumbData } from "./Thumb";
import type { SheetData } from "./Sheet";
import type { TypeResource } from "@/interface/resource";
import type { ListOnScrollProps } from "react-window";

import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";

/**
 * @name PDF 文档预览
 */
const PDF: React.FC<{ data: TypeResource.DTO }> = ({ data }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const sideRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<FixedSizeList>(null);
  const pagesRef = useRef<VariableSizeList>(null);
  const heightsRef = useRef<number[]>([]);
  const pageRef = useRef(1);

  const [numPages, setNumPages] = useState(0);
  const [page, setPage] = useState(1);
  const [scale, setScale] = useState(MIN_SCALE);
  const [layout, setLayout] = useState({ w: 0, h: 0, side: 0 });

  const file = useMemo(
    () => ({
      url: `${API_PROXY_STORAGE_URL}${encodeURIComponent(data.objectName)}`,
    }),
    [data.objectName],
  );

  const pageWidth = Math.round(Math.max(240, layout.w - 48) * scale);
  const estimate = Math.round(pageWidth * Math.SQRT2) + PAGE_GAP;

  const showPage = useCallback((next: number) => {
    pageRef.current = next;
    setPage(next);
    pagesRef.current?.scrollToItem(Math.max(next - 1, 0), "start");
  }, []);

  const onRender = useCallback(
    ({ pageNumber, height }: { pageNumber: number; height: number }) => {
      const i = pageNumber - 1;
      const next = Math.ceil(height) + PAGE_GAP;
      if (Math.abs((heightsRef.current[i] || 0) - next) < 2) return;
      heightsRef.current[i] = next;
      pagesRef.current?.resetAfterIndex(i);
    },
    [],
  );

  const thumbs = useMemo<ThumbData>(
    () => ({ page, onPick: showPage }),
    [page, showPage],
  );
  const sheets = useMemo<SheetData>(
    () => ({ width: pageWidth, onRender }),
    [pageWidth, onRender],
  );
  const itemSize = useCallback(
    (i: number) => heightsRef.current[i] || estimate,
    [estimate],
  );

  useEffect(() => {
    const stage = stageRef.current;
    const side = sideRef.current;
    if (!stage || !side) return;

    const update = () => {
      const next = {
        w: Math.floor(stage.clientWidth),
        h: Math.floor(stage.clientHeight),
        side: Math.floor(side.clientHeight),
      };
      setLayout((prev) =>
        prev.w === next.w && prev.h === next.h && prev.side === next.side
          ? prev
          : next,
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    observer.observe(side);
    return () => observer.disconnect();
  }, [numPages]);

  useEffect(() => {
    heightsRef.current = Array.from({ length: numPages }, () => estimate);
    if (!numPages) return;
    pagesRef.current?.resetAfterIndex(0);
    pagesRef.current?.scrollToItem(pageRef.current - 1, "start");
  }, [estimate, numPages]);

  useEffect(() => {
    thumbsRef.current?.scrollToItem(page - 1, "smart");
  }, [page]);

  const onStageScroll = ({
    scrollOffset,
    scrollUpdateWasRequested,
  }: ListOnScrollProps) => {
    if (scrollUpdateWasRequested) return;

    let top = 0;
    let next = 1;
    for (let i = 0; i < heightsRef.current.length; i++) {
      const h = heightsRef.current[i] || estimate;
      if (scrollOffset < top + h) {
        next = i + 1;
        break;
      }
      top += h;
      next = i + 1;
    }
    if (next === pageRef.current) return;
    pageRef.current = next;
    setPage(next);
  };

  return (
    <Container
      data={data}
      type="pdfs"
      className={styles.pdf}
      backgroundColor="#2B2B2B"
      defaultWidth={Math.min(960, window.innerWidth * 0.72)}
      defaultHeight={Math.min(720, window.innerHeight * 0.8)}
    >
      <Document
        className={styles.viewer}
        file={file}
        options={OPTIONS}
        loading={<p className={styles.status}>正在打开</p>}
        error={<p className={styles.status}>无法打开这份 PDF</p>}
        onLoadSuccess={(pdf) => {
          pageRef.current = 1;
          setNumPages(pdf.numPages);
          setPage(1);
        }}
        onItemClick={({ pageNumber }) => showPage(pageNumber)}
      >
        <aside className={styles.side} ref={sideRef}>
          {layout.side > 0 && (
            <FixedSizeList
              ref={thumbsRef}
              height={layout.side}
              width={SIDE_WIDTH}
              itemCount={numPages}
              itemSize={THUMB_ROW}
              itemData={thumbs}
              overscanCount={4}
            >
              {Thumb}
            </FixedSizeList>
          )}
        </aside>
        <div className={styles.main}>
          <div className={styles.stage} ref={stageRef}>
            {layout.w > 0 && layout.h > 0 && (
              <VariableSizeList
                ref={pagesRef}
                height={layout.h}
                width={layout.w}
                itemCount={numPages}
                itemSize={itemSize}
                itemData={sheets}
                overscanCount={2}
                onScroll={onStageScroll}
              >
                {Sheet}
              </VariableSizeList>
            )}
          </div>
          <Tools
            page={page}
            numPages={numPages}
            scale={scale}
            onPage={showPage}
            onZoom={(step) =>
              setScale((n) =>
                clamp(Math.round((n + step) * 10) / 10, MIN_SCALE, MAX_SCALE),
              )
            }
          />
        </div>
      </Document>
    </Container>
  );
};

export default PDF;
