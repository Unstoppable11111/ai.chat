/**
 * CHEN TECH STUDIO 统一动效配置与页面级策略中心
 * 集中管理时长标尺、缓动曲线、视口触发参数与 6 套页面级动效策略预设。
 * 仅驱动 GPU 合成属性（transform / opacity），并严格遵循 prefers-reduced-motion。
 */

export type MotionProfile =
  | "home"
  | "editorial"
  | "lab"
  | "workbench"
  | "pipeline"
  | "oriental";

export const MOTION_EASE = {
  standard: [0.22, 1, 0.36, 1] as [number, number, number, number],
  emphasized: [0.16, 1, 0.3, 1] as [number, number, number, number],
  exit: [0.4, 0, 1, 1] as [number, number, number, number],
};

export const MOTION_DURATION = {
  micro: 0.16,
  fast: 0.22,
  base: 0.3,
  route: 0.32,
  reveal: 0.42,
} as const;

export const MOTION_STAGGER = {
  tight: 0.04,
  base: 0.055,
  relaxed: 0.08,
} as const;

export const MOTION_VIEWPORT = {
  once: true,
  amount: 0.08,
  margin: "0px 0px -24px 0px",
} as const;

export interface RouteMotionPreset {
  initialOpacity: number;
  y: number;
  scale: number;
  duration: number;
  ease: [number, number, number, number];
}

export const ROUTE_MOTION_PRESETS: Record<MotionProfile, RouteMotionPreset> = {
  // 首页：空间纵深入场，不设 opacity: 0 阻塞首屏 LCP
  home: {
    initialOpacity: 0.92,
    y: 8,
    scale: 1,
    duration: 0.34,
    ease: MOTION_EASE.emphasized,
  },
  // 产品/白皮书/项目/资讯/关于/技术栈/笔记：克制叙事淡入
  editorial: {
    initialOpacity: 0.45,
    y: 8,
    scale: 1,
    duration: 0.28,
    ease: MOTION_EASE.standard,
  },
  // 创意实验室门户与互动实验：质感聚焦显现
  lab: {
    initialOpacity: 0.4,
    y: 10,
    scale: 0.994,
    duration: 0.32,
    ease: MOTION_EASE.emphasized,
  },
  // 量化投研数据工作台：极速低位移，优先信息读取效率
  workbench: {
    initialOpacity: 0.86,
    y: 0,
    scale: 1,
    duration: 0.18,
    ease: MOTION_EASE.standard,
  },
  // AI 影视分镜工作流：步骤流转连贯过渡
  pipeline: {
    initialOpacity: 0.65,
    y: 6,
    scale: 1,
    duration: 0.24,
    ease: MOTION_EASE.standard,
  },
  // 紫微斗数命盘：沉静东方星盘仪式感
  oriental: {
    initialOpacity: 0.5,
    y: 8,
    scale: 0.996,
    duration: 0.34,
    ease: MOTION_EASE.standard,
  },
};

export function resolveMotionProfile(pathname: string): MotionProfile {
  if (!pathname || pathname === "/") return "home";
  if (pathname.startsWith("/market")) return "workbench";
  if (pathname.startsWith("/workflow")) return "pipeline";
  if (pathname.startsWith("/experiments/ziwei")) return "oriental";
  if (pathname.startsWith("/experiments") || pathname.startsWith("/gesture")) return "lab";
  return "editorial";
}
