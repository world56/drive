import React from "react";
import styles from "./index.module.sass";
import ICON_LOGO from "@/assets/logo.svg";
import ICON_FOLDER from "@/assets/folder.svg";
import { getFileSuffixIcon } from "@/components/Resource/Icon";

interface TypeContainerProps {
  children?: React.ReactNode;
}

const NODES = [
  ICON_FOLDER,
  getFileSuffixIcon("pdf"),
  getFileSuffixIcon("docx"),
  getFileSuffixIcon("xlsx"),
  getFileSuffixIcon("pptx"),
  getFileSuffixIcon("png"),
  getFileSuffixIcon("mp3"),
  getFileSuffixIcon("mp4"),
];

const Container: React.FC<TypeContainerProps> = ({ children }) => (
  <main className={styles.layout}>
    <section className={styles.showcase}>
      <div className={styles.showcaseInner}>
        <div className={styles.copy}>
          <h2>Store · Share · Sync</h2>
          <p>统一管理文件资源，随时随地安全访问与协作。</p>
        </div>
        <div className={styles.graph}>
          <div className={styles.graphCore}>
            <img src={ICON_LOGO} alt="Drive" />
          </div>
          <div className={styles.orbit}>
            {NODES.map((icon, i) => (
              <span key={i} className={`${styles.node} ${styles[`n${i}`]}`}>
                <img src={icon} alt="" />
              </span>
            ))}
            <svg className={styles.lines} viewBox="0 0 100 100" aria-hidden>
              {NODES.map((_, i) => {
                const angle = ((i * 45 - 90) * Math.PI) / 180;
                const x = 50 + Math.cos(angle) * 34;
                const y = 50 + Math.sin(angle) * 34;
                return (
                  <line
                    key={i}
                    x1="50"
                    y1="50"
                    x2={x}
                    y2={y}
                    stroke="currentColor"
                    strokeWidth="0.4"
                    strokeDasharray="1.2 1.6"
                  />
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </section>

    <section className={styles.login}>
      <div>
        <img src={ICON_LOGO} alt="Drive" />
        <h1>Welcome to Drive</h1>
        <p className={styles.hint}>请输入账号与密码登录系统</p>
        {children}
      </div>
    </section>
  </main>
);

export default Container;
