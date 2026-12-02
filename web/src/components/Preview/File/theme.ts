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

const observers = new WeakMap<Document, MutationObserver>();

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
 * @name paintFilePreview 强制 kkFileView 内嵌 PDF.js 暗黑
 */
export const paintFilePreview = (iframe: HTMLIFrameElement | null) => {
  const win = iframe?.contentWindow;
  const doc = iframe?.contentDocument;
  if (!win || !doc) return false;

  try {
    ensurePdfDarkPreference(win.localStorage);
  } catch {
    // ignore
  }

  inject(doc, OUTER_CSS);
  lockDarkHtml(doc);

  const nested = doc.querySelector<HTMLIFrameElement>("iframe#pdfFrame, iframe");
  if (!nested) {
    return Boolean(doc.body);
  }

  if (nested.dataset.darkBound !== "1") {
    nested.dataset.darkBound = "1";
    nested.addEventListener("load", () => {
      paintNestedViewer(nested);
    });
  }

  return paintNestedViewer(nested);
};
