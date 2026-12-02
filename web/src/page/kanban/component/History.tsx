import { Table } from "antd";
import Container from "./Container";

import type { TableProps } from "antd";

const columns: TableProps["columns"] = [
  {
    title: "资源名称",
    dataIndex: "fullName",
  },
];

/**
 * @name History 最近解析资源
 */
const History = () => {
  return (
    <Container
      margin="0"
      height={300}
      title="最近解析资源"
      width="calc(100% - 386px)"
    >
      <Table columns={columns} pagination={false} />
    </Container>
  );
};

export default History;
