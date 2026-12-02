import Container from "../Container";
import styles from "./index.module.sass";
import { useEffect, useMemo, useRef } from "react";
import { ensurePdfDarkPreference, paintFilePreview } from "./theme";

import { API_PROXY_PREVIEW_URL } from "@/config/request";

import type { TypeResource } from "@/interface/resource";

/**
 * @name File 文档预览
 */
const File: React.FC<{ data: TypeResource.DTO }> = ({ data }) => {
  const ref = useRef<HTMLIFrameElement>(null);

  const src = useMemo(
    () => `${API_PROXY_PREVIEW_URL}${encodeURIComponent(data.objectName)}`,
    [data.objectName],
  );

  useEffect(() => {
    ensurePdfDarkPreference();
  }, []);

  useEffect(() => {
    const iframe = ref.current;
    if (!iframe) return;

    let alive = true;
    let timer = 0;
    let tries = 0;

    const run = () => {
      if (!alive) return;
      const ready = paintFilePreview(iframe);
      if (ready || tries >= 50) return;
      tries += 1;
      timer = window.setTimeout(run, 150);
    };

    const onLoad = () => {
      tries = 0;
      run();
    };

    iframe.addEventListener("load", onLoad);
    run();

    return () => {
      alive = false;
      window.clearTimeout(timer);
      iframe.removeEventListener("load", onLoad);
    };
  }, [src]);

  return (
    <Container
      data={data}
      type="documents"
      className={styles.file}
      backgroundColor="#2B2B2B"
      defaultWidth={Math.min(960, window.innerWidth * 0.72)}
      defaultHeight={Math.min(720, window.innerHeight * 0.8)}
    >
      <iframe ref={ref} title={data.fullName} src={src} />
    </Container>
  );
};

export default File;
