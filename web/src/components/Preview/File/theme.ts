const STYLE_ID = "drive-file-preview-theme";
const PREF_KEY = "pdfjs.preferences";
const SHELL = "#2b2b2b";
const STAGE = "#3c3c3c";

const OUTER_CSS = `
html, body {
  margin: 0 !important;
  padding: 0 !important;
  height: 100% !important;
  overflow: hidden !important;
  color-scheme: dark !important;
  background: ${SHELL} !important;
}
iframe#pdfFrame,
body > iframe {
  display: block !important;
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  background: ${SHELL} !important;
}
.img-preview,
.alert,
.navbar,
.panel-heading,
.container,
.container-fluid {
  display: none !important;
}

/* Luckysheet Excel 预览：隐藏品牌栏、编辑工具栏与按钮区 */
#luckysheet_info_detail,
.luckysheet_info_detail,
#luckysheet-wa-editor,
.luckysheet-wa-editor,
#button-area,
.button-area {
  display: none !important;
  height: 0 !important;
  overflow: hidden !important;
  pointer-events: none !important;
}
/* kkFileView 给 button-area 预留了 top:20px，藏掉后需收回 */
#luckysheet {
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100% !important;
  height: 100% !important;
}
#luckysheet .luckysheet-work-area {
  top: 0 !important;
}

/* CSV / x-spreadsheet：浅色铺满；外框对齐 Luckysheet 的 #d4d4d4，勿给 overlayer 上色 */
html:has(.x-spreadsheet),
html:has(.x-spreadsheet) body,
body:has(.x-spreadsheet) {
  width: 100% !important;
  height: 100% !important;
  color-scheme: light !important;
  background: #ffffff !important;
}
#htmlout {
  width: 100% !important;
  height: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
  box-sizing: border-box !important;
  background: #ffffff !important;
}
.x-spreadsheet {
  position: relative !important;
  width: 100% !important;
  height: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
  box-sizing: border-box !important;
  background: #ffffff !important;
  border: 1px solid #d4d4d4 !important;
  overflow: hidden !important;
}
/* 工具栏已藏，sheet 贴底栏，避免中间留白 */
.x-spreadsheet-toolbar {
  display: none !important;
  height: 0 !important;
  padding: 0 !important;
  margin: 0 !important;
  border: 0 !important;
  overflow: hidden !important;
}
.x-spreadsheet-sheet {
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 40px !important;
}
.x-spreadsheet-bottombar {
  position: absolute !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  height: 40px !important;
  padding: 0 8px !important;
  border-top: 1px solid #d4d4d4 !important;
  background: #f5f6f7 !important;
  box-sizing: border-box !important;
}
.x-spreadsheet-contextmenu,
.x-spreadsheet-editor {
  display: none !important;
}
/* 预览只读：去掉新增 sheet 的 + */
.x-spreadsheet-bottombar .x-spreadsheet-icon:has(.add),
.x-spreadsheet-bottombar .x-spreadsheet-icon-img.add {
  display: none !important;
  pointer-events: none !important;
}

/* Markdown：去掉预览/源码切换；外框包住目录+正文整块 */
.view-toggle {
  display: none !important;
}
html:has(#markdown),
html:has(#markdown) body,
body:has(#markdown) {
  color-scheme: light !important;
  background: #ffffff !important;
}
.main-container {
  box-sizing: border-box !important;
  border: 1px solid #d4d4d4 !important;
  background: #ffffff !important;
  overflow: hidden !important;
}
.content-container .panel,
.content-container .panel-default,
.content-container .panel-body {
  border: 0 !important;
  box-shadow: none !important;
  border-radius: 0 !important;
}
#directory {
  border-right: 1px solid #d4d4d4 !important;
}
`;

const VIEWER_CSS = `
:root,
#outerContainer,
#viewsManager {
  color-scheme: dark !important;
  --sidebar-width: 180px !important;
  --viewsManager-width: 180px !important;
  --sidebar-transition-duration: 0s !important;
  --sidebar-block-padding: 0px !important;
  --sidebar-border-radius: 0px !important;
  --sidebar-backdrop-filter: none !important;
  --sidebar-bg-color: ${SHELL} !important;
  --header-bg: ${SHELL} !important;
  --toolbar-height: 40px !important;
  --toolbar-vertical-padding: 6px !important;
  --toolbar-horizontal-padding: 8px !important;
  --body-bg-color: ${STAGE} !important;
  --toolbar-bg-color: ${SHELL} !important;
  --field-bg-color: rgba(0, 0, 0, 0.28) !important;
  --field-border-color: rgba(255, 255, 255, 0.25) !important;
  --field-color: #fff !important;
}

html, body,
#outerContainer,
#mainContainer,
#sidebarContainer,
#sidebarContent,
#toolbarSidebar,
#toolbarContainer,
#toolbarViewer,
#thumbnailView,
#thumbnailsView,
#outlineView,
#outlinesView,
#attachmentsView,
#layersView,
.findbar,
.toolbar,
.doorHanger,
.doorHangerRight {
  background-color: ${SHELL} !important;
  background-image: none !important;
  border: 0 !important;
  box-shadow: none !important;
}

/* viewsManager 是绝对定位浮层；实心底 + 与 viewer 左移宽度对齐 */
#viewsManager {
  --viewsManager-width: 180px !important;
  width: 180px !important;
  max-width: 180px !important;
  background: ${SHELL} !important;
  background-color: ${SHELL} !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  padding-block: 0 !important;
}

#outerContainer.viewsManagerOpen #viewsManager {
  visibility: visible !important;
  inset-inline-start: 0 !important;
  left: 0 !important;
}

/* PDF.js 按 --viewsManager-width(180) 写 left；侧栏视觉还多出间隙，打开时用 198，收起归 0 */
#outerContainer.viewsManagerOpen #viewerContainer:not(.pdfPresentationMode),
#outerContainer.viewsManagerOpen #viewerContainer {
  left: 198px !important;
  inset-inline-start: 198px !important;
  margin-left: 0 !important;
  margin-inline-start: 0 !important;
}

#outerContainer:not(.viewsManagerOpen) #viewerContainer {
  left: 0 !important;
  inset-inline-start: 0 !important;
}

#viewsManagerHeader {
  min-height: 40px !important;
  padding: 8px 12px !important;
  box-sizing: border-box !important;
  background: ${SHELL} !important;
  border-radius: 0 !important;
  box-shadow: inset 0 -1px rgba(255, 255, 255, 0.08) !important;
}

#viewsManagerContent,
#thumbnailsView,
#thumbnailView {
  width: 180px !important;
  background: ${SHELL} !important;
}

.toolbar,
#toolbarContainer {
  height: var(--toolbar-height) !important;
  min-height: var(--toolbar-height) !important;
  padding: var(--toolbar-vertical-padding) var(--toolbar-horizontal-padding) !important;
  box-sizing: border-box !important;
  display: flex !important;
  align-items: center !important;
  box-shadow: inset 0 -1px rgba(255, 255, 255, 0.08) !important;
}

#toolbarViewer {
  width: 100% !important;
  height: 100% !important;
  align-items: center !important;
  gap: 4px !important;
}

#toolbarViewerLeft,
#toolbarViewerMiddle,
#toolbarViewerRight,
#toolbarViewer .toolbarHorizontalGroup {
  height: 100% !important;
  align-items: center !important;
}

#toolbarViewer .toolbarButton {
  height: 100% !important;
  width: auto !important;
  aspect-ratio: 1 !important;
  margin: 0 !important;
}

#toolbarViewer .toolbarField,
#toolbarViewer .toolbarLabel,
#toolbarViewer .dropdownToolbarButton,
#toolbarViewer .loadingInput,
#pageNumber {
  height: 100% !important;
  min-height: 0 !important;
  margin-block: 0 !important;
  box-sizing: border-box !important;
}

#viewerContainer {
  inset-block-start: var(--toolbar-height) !important;
  top: var(--toolbar-height) !important;
  background-color: ${STAGE} !important;
  /* 背景只画内容盒；侧栏打开时靠 inset/left 挪开，不要用 margin */
  margin-left: 0 !important;
  margin-inline-start: 0 !important;
}

#viewer {
  padding: 16px 24px !important;
}

#viewer .page {
  margin: 0 auto 12px !important;
  border: 0 !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45) !important;
}

#thumbnailsView,
#thumbnailView {
  padding: 12px 0 20px !important;
}

#thumbnailsView .thumbnail,
#thumbnailView .thumbnail {
  float: none !important;
  width: 120px !important;
  margin: 0 auto 18px !important;
  background: transparent !important;
}

#thumbnailsView .thumbnail input[type="checkbox"],
#thumbnailView .thumbnail input[type="checkbox"] {
  display: none !important;
}

#thumbnailsView .thumbnailImage,
#thumbnailView .thumbnailImage {
  display: block !important;
  width: 120px !important;
  height: auto !important;
  opacity: 0.5 !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.25) !important;
}

#thumbnailsView .thumbnail:has(img[aria-current="page"]) .thumbnailImage,
#thumbnailsView .thumbnail:has(img[aria-current="true"]) .thumbnailImage,
#thumbnailView .selected .thumbnailImage {
  opacity: 1 !important;
  box-shadow: 0 0 0 6px #8ab4f8 !important;
}

/* 只保留侧栏/翻页/缩放 */
#viewFindButton,
#viewFind,
#openFile,
#printButton,
#downloadButton,
#editorModeButtons,
#editorModeSeparator,
#secondaryToolbarToggle,
#editorHighlight,
#editorFreeText,
#editorInk,
#editorStamp,
#editorSignature,
#imageAltTextSettings {
  display: none !important;
}
`;

type PdfWindow = Window & {
  PDFViewerApplicationOptions?: {
    set: (name: string, value: number) => void;
  };
  PDFViewerApplication?: {
    _forceCssTheme?: () => void;
  };
};

type LuckyWindow = Window & {
  luckysheet?: {
    resize?: () => void;
  };
};

type XSpreadWindow = Window & {
  /** kkFileView csv.ftl 里 `var xspr = x_spreadsheet(...)` 会挂到 window */
  xspr?: {
    reRender?: () => unknown;
    sheet?: {
      reload?: () => unknown;
      data?: {
        settings?: {
          showToolbar?: boolean;
          showContextmenu?: boolean;
          mode?: string;
          view?: {
            width: () => number;
            height: () => number;
          };
        };
      };
    };
  };
};

const LUCKYSHEET_HIDE = [
  "luckysheet_info_detail",
  "luckysheet-wa-editor",
  "button-area",
] as const;

const observers = new WeakMap<Document, MutationObserver>();

/** 去掉 Luckysheet 顶栏后收回布局空隙，避免与表头叠层 */
const paintLuckysheetChrome = (win: LuckyWindow, doc: Document) => {
  const root = doc.getElementById("luckysheet");
  if (!root) return false;

  root.style.setProperty("top", "0", "important");
  root.style.setProperty("height", "100%", "important");

  for (const id of LUCKYSHEET_HIDE) {
    const el = doc.getElementById(id);
    if (!el) continue;
    el.style.setProperty("display", "none", "important");
    el.style.setProperty("height", "0", "important");
  }

  const work = doc.querySelector<HTMLElement>("#luckysheet .luckysheet-work-area");
  work?.style.setProperty("top", "0", "important");

  try {
    win.luckysheet?.resize?.();
  } catch {
    // ignore
  }

  return true;
};

const unlockLightHtml = (doc: Document) => {
  const root = doc.documentElement;
  root.classList.remove("is-dark");
  root.classList.add("is-light");
  root.style.colorScheme = "light";
  if (doc.body) {
    doc.body.style.background = "#ffffff";
    doc.body.style.colorScheme = "light";
  }
};

const xSpreadGuards = new WeakSet<Document>();

const fitXSpreadsheet = (win: XSpreadWindow, root: HTMLElement) => {
  const xspr = win.xspr;
  const settings = xspr?.sheet?.data?.settings;
  if (!settings) return false;

  // 去掉工具栏节点，避免占位；showToolbar=false 让 viewHeight 不再预留 41px
  root.querySelector(".x-spreadsheet-toolbar")?.remove();

  settings.showToolbar = false;
  settings.showContextmenu = false;
  settings.mode = "read";
  // viewHeight 内部还会减去 bottombar(41)；这里传整表高度即可
  settings.view = {
    width: () => Math.max(root.clientWidth, 1),
    height: () => Math.max(root.clientHeight, 1),
  };

  try {
    xspr?.sheet?.reload?.();
    xspr?.reRender?.();
  } catch {
    // ignore
  }
  return true;
};

/** CSV：浅色铺满、藏工具栏、只读；sheet 贴紧 bottombar */
const paintXSpreadsheetChrome = (win: XSpreadWindow, doc: Document) => {
  const root = doc.querySelector<HTMLElement>(".x-spreadsheet");
  if (!root) return false;

  unlockLightHtml(doc);

  // 等数据 load 完再定尺寸
  const hasGrid = Boolean(doc.querySelector(".x-spreadsheet-sheet canvas"));
  if (!hasGrid) return false;

  const fitted = fitXSpreadsheet(win, root);
  if (!fitted) return false;

  if (!xSpreadGuards.has(doc)) {
    xSpreadGuards.add(doc);

    const blockEdit = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (!t?.closest) return;
      if (
        t.closest(
          ".x-spreadsheet-editor, .x-spreadsheet-toolbar, .x-spreadsheet-contextmenu",
        )
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    doc.addEventListener("dblclick", blockEdit, true);
    doc.addEventListener("contextmenu", blockEdit, true);
    doc.addEventListener(
      "keydown",
      (e) => {
        if (!(e instanceof KeyboardEvent)) return;
        if (!doc.querySelector(".x-spreadsheet")) return;
        if (e.metaKey || e.ctrlKey) {
          const k = e.key.toLowerCase();
          if (k === "c" || k === "a") return;
        }
        if (
          e.key.length === 1 ||
          e.key === "Enter" ||
          e.key === "Delete" ||
          e.key === "Backspace"
        ) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );

    // 数据异步写入后再贴一次尺寸
    win.requestAnimationFrame(() => {
      fitXSpreadsheet(win, root);
      win.requestAnimationFrame(() => fitXSpreadsheet(win, root));
    });
  }

  return true;
};

const inject = (doc: Document, css: string) => {
  let style = doc.getElementById(STYLE_ID) as HTMLStyleElement | null;
  if (!style) {
    style = doc.createElement("style");
    style.id = STYLE_ID;
    (doc.head || doc.documentElement).appendChild(style);
  }
  style.textContent = css;
};

export const ensurePdfDarkPreference = (store: Storage = localStorage) => {
  try {
    const raw = store.getItem(PREF_KEY);
    const prefs = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    if (prefs.viewerCssTheme === 2) return false;
    prefs.viewerCssTheme = 2;
    store.setItem(PREF_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
};

const lockDarkHtml = (doc: Document) => {
  const root = doc.documentElement;
  root.classList.add("is-dark");
  root.classList.remove("is-light");
  root.style.colorScheme = "dark";
};

const watchDarkHtml = (doc: Document) => {
  if (observers.has(doc)) return;
  const observer = new MutationObserver(() => {
    if (
      doc.documentElement.classList.contains("is-light") ||
      doc.documentElement.style.colorScheme !== "dark"
    ) {
      lockDarkHtml(doc);
    }
  });
  observer.observe(doc.documentElement, {
    attributes: true,
    attributeFilter: ["class", "style"],
  });
  observers.set(doc, observer);
};

const applyDarkViewer = (win: PdfWindow) => {
  const doc = win.document;
  if (!doc?.documentElement) return false;

  inject(doc, VIEWER_CSS);
  lockDarkHtml(doc);
  watchDarkHtml(doc);

  try {
    win.PDFViewerApplicationOptions?.set("viewerCssTheme", 2);
    win.PDFViewerApplication?._forceCssTheme?.();
  } catch {
    // ignore
  }

  return Boolean(
    win.PDFViewerApplication || doc.getElementById("viewerContainer"),
  );
};

const paintNestedViewer = (frame: HTMLIFrameElement) => {
  const win = frame.contentWindow as PdfWindow | null;
  if (!win?.document) return false;

  try {
    ensurePdfDarkPreference(win.localStorage);
  } catch {
    // ignore
  }

  // 偏好只在初始化读取；若还是 is-light，reload 一次让暗黑偏好生效
  const root = win.document.documentElement;
  if (
    frame.dataset.darkReload !== "1" &&
    (root.classList.contains("is-light") ||
      root.style.colorScheme === "light")
  ) {
    frame.dataset.darkReload = "1";
    win.location.reload();
    return false;
  }

  const run = () => applyDarkViewer(win);
  win.document.addEventListener("webviewerloaded", run, { once: true });
  return run();
};

/**
 * @name paintFilePreview kkFileView 预览皮肤：PDF 暗黑、Excel 藏顶栏、CSV 浅色只读
 */
export const paintFilePreview = (iframe: HTMLIFrameElement | null) => {
  const win = iframe?.contentWindow as LuckyWindow | null;
  const doc = iframe?.contentDocument;
  if (!win || !doc) return false;

  try {
    ensurePdfDarkPreference(win.localStorage);
  } catch {
    // ignore
  }

  inject(doc, OUTER_CSS);

  const nested = doc.querySelector<HTMLIFrameElement>("iframe#pdfFrame, iframe");
  if (!nested) {
    // CSV：x-spreadsheet 需浅色底，勿套 PDF 暗黑
    if (doc.querySelector(".x-spreadsheet")) {
      return paintXSpreadsheetChrome(win as XSpreadWindow, doc);
    }
    // Excel：#luckysheet 容器一开始就有，等 work-area 出来再收布局
    if (doc.querySelector("#luckysheet .luckysheet-work-area")) {
      lockDarkHtml(doc);
      return paintLuckysheetChrome(win, doc);
    }
    // Markdown：浅色 + 去掉 view-toggle
    if (doc.getElementById("markdown") || doc.querySelector(".view-toggle")) {
      unlockLightHtml(doc);
      doc.querySelector<HTMLElement>(".view-toggle")?.remove();
      return Boolean(doc.getElementById("markdown"));
    }
    // 尚在加载（csv/xlsx 都可能先出空壳）
    if (doc.getElementById("htmlout") || doc.getElementById("luckysheet")) {
      return false;
    }
    lockDarkHtml(doc);
    return Boolean(doc.body);
  }

  lockDarkHtml(doc);

  if (nested.dataset.darkBound !== "1") {
    nested.dataset.darkBound = "1";
    nested.addEventListener("load", () => {
      paintNestedViewer(nested);
    });
  }

  return paintNestedViewer(nested);
};
