import { useEffect, useRef } from "react";

type Direction = "T" | "L" | "B" | "R" | "T_L" | "T_R" | "B_L" | "B_R";

type DragSession = {
  kind: "move" | "resize";
  direction?: Direction;
  pointerId: number;
  startX: number;
  startY: number;
  top: number;
  left: number;
  width: number;
  height: number;
  zIndex: string;
};

const MIN_WIDTH = 200;
const MIN_HEIGHT = 200;
const EDGE = 20;

/**
 * @name useElementMove 拖拽移动 / 缩放
 * 社区实践：Pointer Capture 保跟手；拖拽期关掉内部 iframe 的 pointer-events，
 * 避免鼠标划入预览区丢事件；用 client 位移差分定位，边界钳制不改抓取点。
 */
export default function useElementMove(
  ref: React.RefObject<HTMLDivElement | null>,
) {
  const session = useRef<DragSession | null>(null);
  const frame = useRef(0);
  const pending = useRef<string | null>(null);
  const iframePeaks = useRef<HTMLElement[]>([]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      restoreIframes();
      document.body.style.userSelect = "";
    },
    [],
  );

  function restoreIframes() {
    for (const node of iframePeaks.current) {
      node.style.pointerEvents = "";
    }
    iframePeaks.current = [];
  }

  function muteIframes() {
    restoreIframes();
    const root = ref.current;
    if (!root) return;
    iframePeaks.current = Array.from(
      root.querySelectorAll<HTMLElement>("iframe"),
    );
    for (const node of iframePeaks.current) {
      node.style.pointerEvents = "none";
    }
  }

  function flushStyle(css: string) {
    pending.current = css;
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const next = pending.current;
      pending.current = null;
      if (next && ref.current) ref.current.style.cssText = next;
    });
  }

  function applyBox(top: number, left: number, width: number, height: number) {
    const zIndex = session.current?.zIndex ?? ref.current?.style.zIndex ?? "";
    flushStyle(
      `position:absolute;top:${top}px;left:${left}px;width:${width}px;height:${height}px;z-index:${zIndex};`,
    );
  }

  function clampMove(top: number, left: number, width: number) {
    const maxLeft = window.innerWidth - EDGE;
    const minLeft = EDGE - width;
    const maxTop = window.innerHeight - EDGE;
    return {
      top: Math.min(Math.max(0, top), maxTop),
      left: Math.min(Math.max(minLeft, left), maxLeft),
    };
  }

  function onPointerMove(e: PointerEvent) {
    const s = session.current;
    if (!s || e.pointerId !== s.pointerId) return;

    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;

    if (s.kind === "move") {
      const next = clampMove(s.top + dy, s.left + dx, s.width);
      applyBox(next.top, next.left, s.width, s.height);
      return;
    }

    resizeBy(s, dx, dy, e.clientX, e.clientY);
  }

  function resizeBy(
    s: DragSession,
    dx: number,
    dy: number,
    clientX: number,
    clientY: number,
  ) {
    let { top, left, width, height } = s;
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    const dir = s.direction;

    const growRight = () => {
      width = Math.max(MIN_WIDTH, s.width + dx);
      if (left + width > winW) width = winW - left;
    };
    const growBottom = () => {
      height = Math.max(MIN_HEIGHT, s.height + dy);
      if (top + height > winH) height = winH - top;
    };
    const growLeft = () => {
      const nextW = Math.max(MIN_WIDTH, s.width - dx);
      if (clientX <= 0) {
        left = 0;
        width = s.left + s.width;
      } else {
        left = Math.max(0, s.left + (s.width - nextW));
        width = nextW;
      }
    };
    const growTop = () => {
      const nextH = Math.max(MIN_HEIGHT, s.height - dy);
      if (clientY <= 0) {
        top = 0;
        height = s.top + s.height;
      } else {
        top = Math.max(0, s.top + (s.height - nextH));
        height = nextH;
      }
    };

    switch (dir) {
      case "B_R":
        growRight();
        growBottom();
        break;
      case "T_L":
        growLeft();
        growTop();
        break;
      case "T_R":
        growRight();
        growTop();
        break;
      case "B_L":
        growLeft();
        growBottom();
        break;
      case "T":
        growTop();
        break;
      case "R":
        growRight();
        break;
      case "B":
        growBottom();
        break;
      case "L":
        growLeft();
        break;
    }

    applyBox(top, left, width, height);
  }

  function endDrag(e: PointerEvent) {
    const s = session.current;
    if (!s || e.pointerId !== s.pointerId) return;

    session.current = null;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    // 松手前落地最后一帧，避免差一格
    if (pending.current && ref.current) {
      ref.current.style.cssText = pending.current;
      pending.current = null;
    }

    const target = e.currentTarget as HTMLElement | null;
    if (target?.hasPointerCapture?.(e.pointerId)) {
      target.releasePointerCapture(e.pointerId);
    }

    target?.removeEventListener("pointermove", onPointerMove);
    target?.removeEventListener("pointerup", endDrag);
    target?.removeEventListener("pointercancel", endDrag);

    restoreIframes();
    document.body.style.userSelect = "";
  }

  function begin(
    e: React.PointerEvent<HTMLDivElement>,
    kind: DragSession["kind"],
    direction?: Direction,
  ) {
    if (e.button !== 0 || !ref.current) return;
    // 工具按钮等不触发拖拽
    if ((e.target as HTMLElement).closest("svg,button,a")) return;

    e.preventDefault();
    e.stopPropagation();

    const el = ref.current;
    const rect = el.getBoundingClientRect();
    session.current = {
      kind,
      direction,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      top: rect.top,
      left: rect.left,
      width: el.clientWidth,
      height: el.clientHeight,
      zIndex: el.style.zIndex,
    };

    muteIframes();
    document.body.style.userSelect = "none";

    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    target.addEventListener("pointermove", onPointerMove);
    target.addEventListener("pointerup", endDrag);
    target.addEventListener("pointercancel", endDrag);
  }

  function onPosition(e: React.PointerEvent<HTMLDivElement>) {
    begin(e, "move");
  }

  function onDragSize(
    e: React.PointerEvent<HTMLDivElement>,
    direction: Direction,
  ) {
    begin(e, "resize", direction);
  }

  return { onPosition, onDragSize };
}
