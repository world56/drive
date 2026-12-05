import type React from "react";
import type { IndexRouteObject, NonIndexRouteObject } from "react-router-dom";
import type { AntdIconProps } from "@ant-design/icons/lib/components/AntdIcon";

type RouterRouteObject = IndexRouteObject | NonIndexRouteObject;

export namespace TypeRoute {
  export interface Route
    extends Omit<RouterRouteObject, "children" | "element" | "index"> {
    hide?: boolean;
    title?: string;
    children?: Route[];
    icon?: React.ComponentType<AntdIconProps>;
    element: React.LazyExoticComponent<React.ComponentType>;
  }
}
