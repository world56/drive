import { Tooltip } from "antd";
import { useStore } from "@/hooks";
import { filesize } from "filesize";
import styles from "./index.module.sass";
import { HeartFilled, CheckCircleTwoTone } from "@ant-design/icons";
import ResourceIcon, { showImageThumbnail } from "@/components/Resource/Icon";

import { ENUM_RESOURCE } from "@/enum/resource";
import { CONSTANT_RESOURCE } from "@/constant/resource";
import { API_PROXY_STORAGE_URL } from "@/config/request";

import type { TypeResource } from "@/interface/resource";
import type { CellComponentProps } from "react-window";

type TypeItemProps = {
  rows: TypeResource.DTO[][];
};

/**
 * @name File 资源、文件图标
 */
const File = ({
  rows,
  style,
  rowIndex,
  columnIndex,
}: CellComponentProps<TypeItemProps>) => {
  if (!rows?.[rowIndex]?.[columnIndex]) return null;
  const { selects } = useStore("resource");
  const { id, name, type, size, count, fullName, suffix, favorite, objectName } =
    rows[rowIndex][columnIndex];
  const IS_FOLDER = type === ENUM_RESOURCE.TYPE.FOLDER;
  const IS_FAVORITE = favorite === ENUM_RESOURCE.FAVORITE.ENABLE;
  const checked = selects[id];
  const path = `${API_PROXY_STORAGE_URL}${objectName}`;
  const showThumb = showImageThumbnail({ path, size, suffix });

  return (
    <div style={style}>
      <div
        data-id={id}
        data-type={type}
        data-favorite={favorite}
        data-full-name={fullName}
        className={`${styles.file} ${checked ? "" : styles.hover}`}
      >
        <span>
          <ResourceIcon
            type={type}
            size={size}
            suffix={suffix}
            path={path}
            width={IS_FOLDER ? 60 : showThumb ? "100%" : 52}
          />
        </span>
        <p>{name}</p>
        <p>
          <span>{IS_FOLDER ? `${count} 个` : filesize(size!).toString()}</span>
          {checked ? (
            <CheckCircleTwoTone twoToneColor="#1890ff" />
          ) : (
            <>
              <span>{CONSTANT_RESOURCE.TYPE.OBJ[type].name}</span>
              <span>{IS_FOLDER ? "文件夹" : suffix}</span>
            </>
          )}
          <Tooltip title="收藏" mouseEnterDelay={1}>
            <HeartFilled
              style={IS_FAVORITE ? { color: "#EA584A" } : { display: "none" }}
            />
          </Tooltip>
        </p>
      </div>
    </div>
  );
};

export default File;
