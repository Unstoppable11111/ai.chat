"use client";

import Link from "next/link";
import { useState, type ComponentPropsWithoutRef } from "react";

type HoverPrefetchLinkProps = ComponentPropsWithoutRef<typeof Link>;

const HEAVY_LAB_ROUTE_PREFIXES = ["/experiments/", "/gesture"];

function isHeavyLabHref(href: HoverPrefetchLinkProps["href"]): boolean {
  const path = typeof href === "string" ? href : href?.pathname || "";
  return HEAVY_LAB_ROUTE_PREFIXES.some((prefix) => path.startsWith(prefix));
}

/**
 * 仅在用户悬停、聚焦或触摸轻量页面链接时触发 Next.js 路由预取；
 * 对于包含 Three.js / Cesium / Canvas 等重型图形引擎的实验室子路由默认关闭预取，
 * 避免鼠标误扫导航或卡片时提前下载重型 JS chunk 占用带宽。
 */
export function HoverPrefetchLink({
  prefetch,
  onMouseEnter,
  onFocus,
  onTouchStart,
  ...props
}: HoverPrefetchLinkProps) {
  const [active, setActive] = useState(false);
  const heavyRoute = isHeavyLabHref(props.href);
  const resolvedPrefetch =
    prefetch !== undefined ? prefetch : heavyRoute ? false : active ? null : false;

  return (
    <Link
      {...props}
      prefetch={resolvedPrefetch}
      onMouseEnter={(e) => {
        if (!heavyRoute) setActive(true);
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        if (!heavyRoute) setActive(true);
        onFocus?.(e);
      }}
      onTouchStart={(e) => {
        if (!heavyRoute) setActive(true);
        onTouchStart?.(e);
      }}
    />
  );
}
