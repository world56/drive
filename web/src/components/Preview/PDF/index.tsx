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
import { List, useDynamicRowHeight, useListRef } from "react-window";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { API_PROXY_STORAGE_URL } from "@/config/request";

import type { ThumbData } from "./Thumb";
import type { SheetData } from "./Sheet";
import type { TypeResource } from "@/interface/resource";

import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";

/**
 * @name PDF 文档预览
 */
const PDF: React.FC<{ data: TypeResource.DTO }> = ({ data }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const sideRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useListRef(null);
  const pagesRef = useListRef(null);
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

  const dynamicRowHeight = useDynamicRowHeight({
    defaultRowHeight: estimate,
    key: `${numPages}-${scale}`,
  });

  const showPage = useCallback((next: number) => {
    pageRef.current = next;
    setPage(next);
    pagesRef.current?.scrollToRow({
      index: Math.max(next - 1, 0),
      align: "start",
    });
  }, [pagesRef]);

  const onRender = useCallback(
    ({ pageNumber, height }: { pageNumber: number; height: number }) => {
      const i = pageNumber - 1;
      const next = Math.ceil(height) + PAGE_GAP;
      if (Math.abs((dynamicRowHeight.getRowHeight(i) || 0) - next) < 2) return;
      dynamicRowHeight.setRowHeight(i, next);
    },
    [dynamicRowHeight],
  );

  const thumbs = useMemo<ThumbData>(
    () => ({ page, onPick: showPage }),
    [page, showPage],
  );
  const sheets = useMemo<SheetData>(
    () => ({ width: pageWidth, onRender }),
    [pageWidth, onRender],
  );

  const loadingUI = useMemo(
    () => (
      <>
        <aside className={styles.side} />
        <div className={styles.main}>
          <div className={styles.stage}>
            <p className={styles.status}>正在打开</p>
          </div>
          <Tools
            page={1}
            numPages={0}
            scale={scale}
            onPage={showPage}
            onZoom={() => undefined}
          />
        </div>
      </>
    ),
    [scale, showPage],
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
      if (next.w <= 0 || next.h <= 0 || next.side <= 0) return;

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
    if (!numPages || layout.w <= 0) return;
    pagesRef.current?.scrollToRow({
      index: pageRef.current - 1,
      align: "start",
    });
  }, [numPages, scale, layout.w, pagesRef]);

  useEffect(() => {
    if (page < 1) return;
    thumbsRef.current?.scrollToRow({ index: page - 1, align: "smart" });
  }, [page, thumbsRef]);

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
        file={file}
        options={OPTIONS}
        suspense={false}
        loading={loadingUI}
        className={styles.viewer}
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
            <List
              listRef={thumbsRef}
              style={{ height: layout.side, width: SIDE_WIDTH }}
              rowCount={numPages}
              rowHeight={THUMB_ROW}
              rowComponent={Thumb}
              rowProps={thumbs}
              overscanCount={4}
            />
          )}
        </aside>
        <div className={styles.main}>
          <div className={styles.stage} ref={stageRef}>
            {layout.w > 0 && layout.h > 0 && (
              <List
                listRef={pagesRef}
                style={{ height: layout.h, width: layout.w }}
                rowCount={numPages}
                rowHeight={dynamicRowHeight}
                rowComponent={Sheet}
                rowProps={sheets}
                overscanCount={2}
                onRowsRendered={(visibleRows) => {
                  const next = visibleRows.startIndex + 1;
                  if (next === pageRef.current) return;
                  pageRef.current = next;
                  setPage(next);
                }}
              />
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
