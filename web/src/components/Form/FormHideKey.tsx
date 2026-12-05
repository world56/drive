import { Form, Input } from "antd";

import { DB_PRIMARY_KEY } from "@/config/db";

import type { FormItemProps } from "antd";

interface TypeFormHideKeyProps {
  name?: FormItemProps["name"];
  initialValue?: unknown;
}

const FormHideKey: React.FC<TypeFormHideKeyProps> = ({
  name = DB_PRIMARY_KEY,
  initialValue,
}) => (
  <Form.Item
    hidden
    name={name}
    className="none"
    initialValue={initialValue}
  >
    <Input />
  </Form.Item>
);

export default FormHideKey;
