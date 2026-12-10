"use client";

import Image from "next/image";

const LAB_PREVIEW_META: Record<
  string,
  {
    src: string;
    alt: string;
    objectPos?: string;
    tint: string;
    frameTag: string;
  }
> = {
  "ziwei-studio": {
    src: "/images/studio-previews/lab-ziwei.webp",
    alt: "天纪 · 紫微斗数全息命盘真实运行界面预览",
    objectPos: "object-center",
    tint: "from-[#1a150e]/70 via-transparent to-transparent",
    frameTag: "ASTROLABE · IVORY",
  },
  "image-studio": {
    src: "/images/studio-previews/lab-image-studio.webp",
    alt: "AI 创意视觉工坊真实运行界面预览",
    objectPos: "object-top",
    tint: "from-[#13111c]/70 via-transparent to-transparent",
    frameTag: "FLUX · DUAL CHANNEL",
  },
  "gods-eye": {
    src: "/images/studio-previews/lab-gods-eye.webp",
    alt: "上帝之眼 3D 空间智能控制台真实运行界面预览",
    objectPos: "object-center",
    tint: "from-[#091220]/75 via-transparent to-transparent",
    frameTag: "CESIUM 3D · 4K",
  },
  "fluid-lab": {
    src: "/images/studio-previews/lab-fluid.webp",
    alt: "霓虹流体与物理粒子实验室真实运行界面预览",
    objectPos: "object-bottom",
    tint: "from-[#0a101d]/75 via-transparent to-transparent",
    frameTag: "NAVIER-STOKES · 60FPS",
  },
  "cyber-hack": {
    src: "/images/studio-previews/lab-cyber-hack.webp",
    alt: "赛博朋克黑客终端真实运行界面预览",
    objectPos: "object-bottom",
    tint: "from-[#07110e]/75 via-transparent to-transparent",
    frameTag: "CRT · SANDBOX",
  },
  "ai-town": {
    src: "/images/studio-previews/lab-ai-town.webp",
    alt: "AI 智能体虚拟小镇真实运行界面预览",
    objectPos: "object-bottom",
    tint: "from-[#0c1324]/70 via-transparent to-transparent",
    frameTag: "MULTI-AGENT · 2D",
  },
  "geo-detective": {
    src: "/images/studio-previews/lab-geo-detective.webp",
    alt: "地理大侦探街景寻踪真实运行界面预览",
    objectPos: "object-bottom",
    tint: "from-[#101826]/65 via-transparent to-transparent",
    frameTag: "HAVERSINE · WORLD",
  },
  "gesture-system": {
    src: "/images/studio-previews/lab-gesture.webp",
    alt: "手势识别与 3D 粒子空间真实运行界面预览",
    objectPos: "object-bottom",
    tint: "from-[#120f22]/75 via-transparent to-transparent",
    frameTag: "THREE.JS · GESTURE",
  },
  "pelican-arena": {
    src: "/images/studio-previews/lab-pelican.webp",
    alt: "鹈鹕跨模型盲测竞技场真实运行界面预览",
    objectPos: "object-bottom",
    tint: "from-[#14161c]/65 via-transparent to-transparent",
    frameTag: "BLIND EVAL · SVG",
  },
};

/**
 * 为 9 个实验室统一提供真实运行界面高清 WebP 截图封面，
 * 保持一致比例、细腻内描边与克制暗角，不预加载任何重型 3D/WebGL 资源。
 */
export function LabVisualCover({ id, compact = false }: { id: string; compact?: boolean }) {
  const meta = LAB_PREVIEW_META[id] ?? LAB_PREVIEW_META["ziwei-studio"];

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#12151e]">
      <Image
        src={meta.src}
        alt={meta.alt}
        fill
        loading={compact ? "lazy" : "eager"}
        className={`object-cover ${meta.objectPos ?? "object-center"} transition-transform duration-700 ease-out group-hover:scale-[1.035]`}
        sizes={compact ? "(max-width: 768px) 92vw, (max-width: 1200px) 46vw, 380px" : "(max-width: 1024px) 92vw, 460px"}
      />
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${meta.tint}`} />
      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
      {!compact && (
        <span className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] text-white/85 backdrop-blur-md">
          {meta.frameTag}
        </span>
      )}
    </div>
  );
}
