import styles from "./index.module.sass";
import { useEffect, useRef, useState } from "react";
import { clamp, MAX_SCALE, MIN_SCALE } from "./constant";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";

import ICON_REDUCE from "@/assets/reduce.svg";
import ICON_ENLARGE from "@/assets/enlarge.svg";

interface TypeToolsProps {
  page: number;
  numPages: number;
  scale: number;
  onPage: (page: number) => void;
  onZoom: (step: number) => void;
}

const Action: React.FC<{
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ disabled, onClick, children }) => (
  <span
    className={`${styles.action} ${disabled ? styles.disabled : ""}`}
    onClick={disabled ? undefined : onClick}
  >
    {children}
  </span>
);

/**
 * @name Tools 预览工具栏
 */
const Tools: React.FC<TypeToolsProps> = ({
  page,
  numPages,
  scale,
  onPage,
  onZoom,
}) => {
  const [draft, setDraft] = useState(String(page));
  const editingRef = useRef(false);

  useEffect(() => {
    if (!editingRef.current) {
      setDraft(String(page));
    }
  }, [page]);

  const commitPage = () => {
    editingRef.current = false;
    const next = clamp(
      Number.parseInt(draft, 10) || page,
      1,
      Math.max(numPages, 1),
    );
    setDraft(String(next));
    if (next !== page) {
      onPage(next);
    }
  };

  return (
    <div className={styles.bar}>
      <Action disabled={page <= 1} onClick={() => onPage(page - 1)}>
        <LeftOutlined />
      </Action>
      <label className={styles.page}>
        <input
          value={draft}
          disabled={!numPages}
          onFocus={() => {
            editingRef.current = true;
          }}
          onChange={(e) =>
            setDraft(e.target.value.replace(/[^\d]/g, "").slice(0, 4))
          }
          onBlur={commitPage}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.currentTarget.blur();
            }
          }}
        />
        <span>/ {numPages || 0}</span>
      </label>
      <Action disabled={page >= numPages} onClick={() => onPage(page + 1)}>
        <RightOutlined />
      </Action>
      <Action disabled={scale <= MIN_SCALE} onClick={() => onZoom(-0.1)}>
        <img src={ICON_REDUCE} alt="缩小" />
      </Action>
      <Action disabled={scale >= MAX_SCALE} onClick={() => onZoom(0.1)}>
        <img src={ICON_ENLARGE} alt="放大" />
      </Action>
    </div>
  );
};

export default Tools;
