import { pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export const OPTIONS = {
  cMapUrl: "/cmaps/",
  cMapPacked: true,
  standardFontDataUrl: "/standard_fonts/",
  withCredentials: true,
};

export const SIDE_WIDTH = 180;
export const THUMB_ROW = 236;
export const PAGE_GAP = 12;
export const MIN_SCALE = 0.5;
export const MAX_SCALE = 3;

export const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));
