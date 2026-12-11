"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Compass, Film, Layers, TrendingUp } from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { useInViewport, useIsCoarsePointer, usePageVisible } from "@/components/motion/studio-motion";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion-config";
import type { PublicMarketPulse } from "@/lib/client-cache";

const HERO_LENSES = [
  {
    id: "studio",
    index: "01",
    label: "创意实验室",
    shortLabel: "实验室",
    kicker: "CREATIVE TECH LAB · 09 PLAYGROUNDS",
    title: "东方天文星盘、WebGL 物理与空间孪生",
    caption: "融合精密矢量几何、Navier-Stokes 流体动力学与 Cesium 遥感地球",
    href: "/experiments",
    cta: "探索 9 项实验",
  },
  {
    id: "quant",
    index: "02",
    label: "量化投研",
    shortLabel: "量化",
    kicker: "QUANTITATIVE DISCIPLINE · A-SHARE",
    title: "A 股波段情绪闸门与 5 日轮动风控",
    caption: "盘前自动生成预案 · 盘中 5 分钟规则巡检 · 实盘持仓风控账本",
    href: "/market",
    cta: "进入投研看板",
  },
  {
    id: "cinema",
    index: "03",
    label: "AI 影视流",
    shortLabel: "影视流",
    kicker: "AI CREATIVE PIPELINE · 5 STAGES",
    title: "从世界观设定集到 2.39:1 影视分镜资产",
    caption: "级联上下文续写 · FLUX 双轨角色立绘 · 逐镜运镜提示词生成",
    href: "/workflow",
    cta: "打开创作台",
  },
] as const;

export function StudioHeroArt({ pulse }: { pulse: PublicMarketPulse | null }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const stageRectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();
  const isCoarse = useIsCoarsePointer();
  const inView = useInViewport(stageRef);
  const pageVisible = usePageVisible();

  const shouldAnimate = !reduceMotion && !isCoarse && inView && pageVisible;
  const activeLens = HERO_LENSES[activeIdx] ?? HERO_LENSES[0];

  const upCount = pulse?.up_count ?? 0;
  const downCount = pulse?.down_count ?? 0;
  const totalCount = upCount + downCount;
  const upRatio = totalCount > 0 ? Math.round((upCount / totalCount) * 100) : 52;
  const light = pulse?.traffic_light;
  const lightDotCls =
    light?.light === "RED"
      ? "bg-[var(--quant-up)]"
      : light?.light === "YELLOW"
      ? "bg-[var(--quant-warn)]"
      : "bg-[var(--quant-down)]";

  const handlePointerEnter = () => {
    if (!shouldAnimate || !stageRef.current) return;
    stageRectRef.current = stageRef.current.getBoundingClientRect();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!shouldAnimate || !orbRef.current) return;
    const rect = stageRectRef.current;
    if (!rect || !rect.width || !rect.height) return;
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      if (orbRef.current) {
        orbRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      }
    });
  };

  const handlePointerLeave = () => {
    stageRectRef.current = null;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (orbRef.current) {
      orbRef.current.style.transform = "translate3d(0, 0, 0)";
    }
  };

  return (
    <div
      ref={stageRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="atelier-card rounded-[28px] p-2.5 sm:p-3 shadow-[var(--shadow-panel)]"
    >
      {/* Main Architectural Stage */}
      <div className="atelier-stage relative min-h-[260px] sm:min-h-[295px] lg:aspect-[16/8.6] w-full overflow-hidden rounded-[22px] text-[#f5f3ed]">
        {/* Architectural Coordinate Grid & Warm Gold Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "radial-gradient(circle at 74% 34%, rgba(212,180,122,0.16), transparent 48%), radial-gradient(circle at 20% 82%, rgba(56,189,248,0.11), transparent 52%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 100% 100%, 36px 36px, 36px 36px",
          }}
        />

        <AnimatePresence initial={false} mode="wait">
          {activeLens.id === "studio" && (
            <motion.div
              key="studio"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.28 }}
              className="relative z-10 flex h-full min-h-[260px] sm:min-h-[295px] flex-col justify-between p-4 sm:p-5"
            >
              {/* Top Coordinate Readout */}
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#a4a8b3]">
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#d4b47a]" aria-hidden="true" />
                  <span>{activeLens.kicker}</span>
                </span>
                <span className="hidden sm:inline text-[#d4b47a]">22.54°N · 114.05°E</span>
              </div>

              {/* Center Precision Astrolabe + Studio Preview */}
              <div className="relative my-auto grid grid-cols-1 sm:grid-cols-12 items-center gap-5 py-4">
                <div className="sm:col-span-6 flex items-center justify-center">
                  <div
                    ref={orbRef}
                    className="relative h-44 w-44 sm:h-52 sm:w-52 transition-transform duration-300 ease-out"
                  >
                    <svg
                      viewBox="0 0 220 220"
                      className={`h-full w-full ${shouldAnimate ? "animate-[spin_48s_linear_infinite]" : ""}`}
                      aria-hidden="true"
                    >
                      <circle cx="110" cy="110" r="100" fill="none" stroke="rgba(212,180,122,0.22)" strokeWidth="1" strokeDasharray="3 5" />
                      <circle cx="110" cy="110" r="78" fill="none" stroke="rgba(244,243,238,0.14)" strokeWidth="1" />
                      <circle cx="110" cy="110" r="52" fill="none" stroke="rgba(56,189,248,0.28)" strokeWidth="1.2" />
                      <line x1="10" y1="110" x2="210" y2="110" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                      <line x1="110" y1="10" x2="110" y2="210" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                      <circle cx="188" cy="110" r="3.5" fill="#d4b47a" />
                      <circle cx="110" cy="58" r="3" fill="#38bdf8" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d4b47a]/40 bg-[#151822] mb-1.5">
                        <Compass className="h-4 w-4 text-[#d4b47a]" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.22em] text-white/75">ATELIER V3</span>
                      <span className="text-xs font-semibold text-white mt-0.5">09 项独立实验</span>
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-6 space-y-2.5">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-white/12 bg-[#0d1017]">
                    <Image
                      src="/images/studio-previews/lab-ziwei.webp"
                      alt="天纪紫微斗数与创意实验室预览"
                      fill
                      priority
                      fetchPriority="high"
                      className="object-cover"
                      sizes="(max-width: 640px) 92vw, 340px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-3 text-[11px] font-medium text-white/95">
                      天纪紫微 · 流体物理 · 3D 空间交互
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="rounded-[10px] border border-white/10 bg-white/[0.04] py-2 px-1">
                      <span className="block font-mono text-[#d4b47a]">东方星盘</span>
                      <span className="text-white/75 text-[10px]">紫微斗数</span>
                    </div>
                    <div className="rounded-[10px] border border-white/10 bg-white/[0.04] py-2 px-1">
                      <span className="block font-mono text-[#38bdf8]">物理手势</span>
                      <span className="text-white/75 text-[10px]">流体与 3D</span>
                    </div>
                    <div className="rounded-[10px] border border-white/10 bg-white/[0.04] py-2 px-1">
                      <span className="block font-mono text-[#34d399]">AI 沙盒</span>
                      <span className="text-white/75 text-[10px]">生图与小镇</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Caption & Action */}
              <div className="flex flex-wrap items-end justify-between gap-3 border-t border-white/10 pt-3.5">
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-white truncate">{activeLens.title}</p>
                  <p className="mt-0.5 text-xs text-white/65 truncate">{activeLens.caption}</p>
                </div>
                <HoverPrefetchLink
                  href={activeLens.href}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#f5f3ed] px-4 py-2 text-xs font-semibold text-[#13161f] hover:bg-white transition-colors"
                >
                  <span>{activeLens.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </HoverPrefetchLink>
              </div>
            </motion.div>
          )}

          {activeLens.id === "quant" && (
            <motion.div
              key="quant"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.28 }}
              className="relative z-10 flex h-full min-h-[260px] sm:min-h-[295px] flex-col justify-between p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-[#a4a8b3]">
                  <span className={`h-2 w-2 rounded-full ${lightDotCls}`} aria-hidden="true" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em]">{activeLens.kicker}</span>
                </div>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#f5f3ed]">
                  {pulse?.state || "市场脉搏校准"}
                </span>
              </div>

              {/* Real Telemetry Breadth Instrument (No Fake Line Charts) */}
              <div className="my-auto space-y-5 py-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-[14px] border border-white/10 bg-white/[0.04] p-3.5">
                    <p className="text-[11px] text-[#9aa0ae]">两市成交总额</p>
                    <p className="mt-1.5 text-base sm:text-xl font-mono font-semibold text-white tabular-nums">
                      {pulse?.turnover_label || "待盘中同步"}
                    </p>
                  </div>
                  <div className="rounded-[14px] border border-white/10 bg-white/[0.04] p-3.5">
                    <p className="text-[11px] text-[#9aa0ae]">纪律建议仓位</p>
                    <p className="mt-1.5 text-base sm:text-xl font-mono font-semibold text-[#d4b47a] tabular-nums truncate">
                      {pulse?.suggested_position || "动态评估"}
                    </p>
                  </div>
                  <div className="rounded-[14px] border border-white/10 bg-white/[0.04] p-3.5">
                    <p className="text-[11px] text-[#9aa0ae]">主线风向</p>
                    <p className="mt-1.5 text-xs sm:text-sm font-medium text-white truncate">
                      {pulse?.style || "波段主线轮动"}
                    </p>
                  </div>
                </div>

                <div className="rounded-[14px] border border-white/10 bg-white/[0.03] p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#a4a8b3]">全市场涨跌广度 (真实快照)</span>
                    <span className="font-mono tabular-nums">
                      <span className="text-[#fb7185]">涨 {pulse?.up_count ?? "--"}</span>
                      <span className="mx-1.5 text-white/30">/</span>
                      <span className="text-[#34d399]">跌 {pulse?.down_count ?? "--"}</span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#34d399]/35 flex">
                    <div
                      className="h-full bg-[#fb7185] transition-all duration-500"
                      style={{ width: `${upRatio}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-white/65 truncate">
                    {light?.summary || "依据两市量能、涨停晋级与炸板率实时判定波段买点放行权限"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-3 border-t border-white/10 pt-3.5">
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-white truncate">{activeLens.title}</p>
                  <p className="mt-0.5 text-xs text-white/65 truncate">{activeLens.caption}</p>
                </div>
                <HoverPrefetchLink
                  href={activeLens.href}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#f5f3ed] px-4 py-2 text-xs font-semibold text-[#13161f] hover:bg-white transition-colors"
                >
                  <span>{activeLens.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </HoverPrefetchLink>
              </div>
            </motion.div>
          )}

          {activeLens.id === "cinema" && (
            <motion.div
              key="cinema"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.28 }}
              className="relative z-10 flex h-full min-h-[260px] sm:min-h-[295px] flex-col justify-between p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[#a4a8b3]">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em]">{activeLens.kicker}</span>
                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[10px] text-amber-200">
                  2.39:1 ANAMORPHIC
                </span>
              </div>

              <div className="relative my-auto aspect-[21/9] w-full overflow-hidden rounded-[14px] border border-white/15 bg-black">
                <Image
                  src="/images/studio-previews/workflow-studio.webp"
                  alt="AI 小说与影视分镜工作台真实运行预览"
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 1024px) 95vw, 620px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute inset-3 border border-white/20 rounded-[8px] pointer-events-none flex items-end justify-between p-3 text-[11px] font-mono text-white/85">
                  <span>STEP 01-05 · BIBLE → CHAPTERS → KEY ART → VIDEO</span>
                  <span>24 FPS</span>
                </div>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-3 border-t border-white/10 pt-3.5">
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-white truncate">{activeLens.title}</p>
                  <p className="mt-0.5 text-xs text-white/65 truncate">{activeLens.caption}</p>
                </div>
                <HoverPrefetchLink
                  href={activeLens.href}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#f5f3ed] px-4 py-2 text-xs font-semibold text-[#13161f] hover:bg-white transition-colors"
                >
                  <span>{activeLens.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </HoverPrefetchLink>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Stage Selector */}
      <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:gap-2" role="tablist" aria-label="工作室主视觉模式切换">
        {HERO_LENSES.map((item, idx) => {
          const selected = idx === activeIdx;
          const Icon = item.id === "studio" ? Layers : item.id === "quant" ? TrendingUp : Film;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveIdx(idx)}
              className={`relative flex items-center justify-between gap-1.5 rounded-[12px] px-2.5 sm:px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                selected
                  ? "text-[var(--text-primary)] font-semibold"
                  : "text-[var(--text-secondary)] hover:bg-[var(--surface-card)]/60 hover:text-[var(--text-primary)]"
              }`}
            >
              {selected && !reduceMotion && (
                <motion.span
                  layoutId="hero-lens-pill"
                  transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.standard }}
                  className="absolute inset-0 rounded-[12px] bg-[var(--surface-card)] shadow-[var(--shadow-soft)]"
                />
              )}
              {selected && reduceMotion && (
                <span className="absolute inset-0 rounded-[12px] bg-[var(--surface-card)] shadow-[var(--shadow-soft)]" />
              )}
              <span className="relative z-10 flex items-center gap-1.5 min-w-0">
                <span className="font-mono text-[11px] text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] shrink-0">
                  {item.index}
                </span>
                <span className="sm:hidden truncate">{item.shortLabel}</span>
                <span className="hidden sm:inline truncate">{item.label}</span>
              </span>
              <Icon
                className={`relative z-10 hidden sm:block h-3.5 w-3.5 shrink-0 ${
                  selected ? "text-[var(--accent-tech)]" : "text-[var(--text-muted)]"
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
