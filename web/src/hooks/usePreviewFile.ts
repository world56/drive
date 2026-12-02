import { useActions } from ".";

import { PREVIEW_RESOURCE } from "@/config/resource";

import type { TypeResource } from "@/interface/resource";

/**
 * @name usePreviewFile 预览文件
 */
export default function usePreviewFile() {
  const actions = useActions();

  function onPreview(value: TypeResource.DTO) {
    const suffix = value.suffix?.toLowerCase();
    if (!suffix) return;

    if (PREVIEW_RESOURCE.IMAGE.includes(suffix)) {
      actions.preview({ key: "images", value });
    } else if (PREVIEW_RESOURCE.AUDIO.includes(suffix)) {
      actions.preview({ key: "audios", value });
    } else if (PREVIEW_RESOURCE.VIDEO.includes(suffix)) {
      actions.preview({ key: "videos", value });
    } else if (PREVIEW_RESOURCE.PDF.includes(suffix)) {
      actions.preview({ key: "pdfs", value });
    } else if (PREVIEW_RESOURCE.FILE.includes(suffix)) {
      actions.preview({ key: "documents", value });
    }
  }

  return onPreview;
}
