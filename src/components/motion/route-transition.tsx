"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  resolveMotionProfile,
  ROUTE_MOTION_PRESETS,
} from "@/lib/motion-config";

/**
 * 全站统一路由级过渡容器（配合 src/app/template.tsx）。
 * - 依据当前路由自动切换 6 种动效策略（首页/产品编辑/实验室/投研工作台/影视流/紫微星盘）
 * - 仅驱动 transform + opacity，不阻塞 SSR 首屏 LCP、不干扰浏览器前进/后退与滚动恢复
 * - 严格尊重 prefers-reduced-motion
 */
export function RouteTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className="min-w-0">{children}</div>;
  }

  const profile = resolveMotionProfile(pathname);
  const preset = ROUTE_MOTION_PRESETS[profile];

  return (
    <motion.div
      initial={{
        opacity: preset.initialOpacity,
        y: preset.y,
        scale: preset.scale,
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      transition={{
        duration: preset.duration,
        ease: preset.ease,
      }}
      className="min-w-0"
    >
      {children}
    </motion.div>
  );
}
