import Item from "./Item";
import Input from "./Input";
import { Empty } from "antd";
import { useState } from "react";
import { useRequest } from "ahooks";
import Container from "./Container";
import { List } from "react-window";
import styles from "./index.module.sass";
import { getGlobalResources } from "@/api/resource";
import { useToFolder, useActions, usePreviewFile } from "@/hooks";

import { ENUM_COMMON } from "@/enum/common";

import type { TypeInputProps } from "./Input";
import type { TypeResource } from "@/interface/resource";

const IMAGE = Empty.PRESENTED_IMAGE_SIMPLE;

/**
 * @name Search 资源查询
 */
const Search = () => {
  const actions = useActions();
  const toFolder = useToFolder();
  const onPreviewFile = usePreviewFile();

  const [search, setSearch] = useState<TypeInputProps["value"]>({
    name: "",
    type: [],
    sort: ENUM_COMMON.SORT.ASC,
  });

  const { data, loading } = useRequest(() => getGlobalResources(search), {
    refreshDeps: [search],
    debounceWait: 200,
  });

  function onSelect(value: TypeResource.DTO) {
    onPreviewFile(value);
  }

  function onToPath(parentId?: string) {
    toFolder(parentId);
    actions.setConfig({ SEARCH: false });
  }

  function onChange(e: TypeInputProps["value"]) {
    setSearch(e);
  }

  const list = data?.list;

  const desc = search.name
    ? list?.length
      ? ""
      : "没有找到相关资源"
    : "请输入关键字进行查询";

  return (
    <Container loading={loading} onSelect={onSelect} onPath={onToPath}>
      <Input value={search} onChange={onChange} />
      {desc ? (
        <Empty image={IMAGE} description={desc} />
      ) : (
        <List
          style={{ width: 773, height: 600 }}
          rowHeight={60}
          rowComponent={Item}
          rowProps={{ items: list || [] }}
          className={styles.ctx}
          rowCount={list?.length || 0}
        />
      )}
    </Container>
  );
};

export default Search;
