"use client";

import { cn } from "@/lib/utils";

type PageIntroProps = {
  children: React.ReactNode;
  className?: string;
};

/**
 * 保留向后兼容的语义页面包装器：
 * 路由级入场动画已统一由 src/app/template.tsx + RouteTransition 接管，
 * 避免与局部动效叠加造成重复位移或闪烁。
 */
export function PageIntro({ children, className }: PageIntroProps) {
  return <div className={cn(className)}>{children}</div>;
}
