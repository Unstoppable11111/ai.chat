"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowDownRight, ArrowRight, Bot, Sparkles } from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import type { MarketTrafficLightState } from "@/lib/quant-arena/swing-rules";

export interface HeroStats {
  buildLogCount: number;
  projectCount: number;
  experimentCount: number;
  newsCount: number;
}

interface HeroMarketPulse {
  state: string;
  style?: string;
  turnover_label: string;
  suggested_position: string;
  up_count: number | null;
  down_count: number | null;
  limit_up_count: number | null;
  traffic_light?: MarketTrafficLightState;
}

interface HeroReelItem {
  id: "quant" | "cinema" | "lab";
  index: string;
  label: string;
  shortLabel: string;
  title: string;
  caption: string;
  href: string;
  image?: string;
}

const HERO_REELS: readonly HeroReelItem[] = [
  {
    id: "quant",
    index: "01",
    label: "量化投研",
    shortLabel: "量化",
    title: "A 股波段情绪闸门与风控矩阵",
    caption: "盘前定计划 · 5 分钟规则巡检 · 5 日轮动池",
    href: "/market",
  },
  {
    id: "cinema",
    index: "02",
    label: "影视工作流",
    shortLabel: "影视",
    title: "长篇设定集到 2.39:1 影视分镜流",
    caption: "上下文级联推流 · 人物立绘 · 视频 Prompt 资产",
    href: "/workflow",
    image: "/images/blog-covers/multimodal-dit.webp",
  },
  {
    id: "lab",
    index: "03",
    label: "创意实验室",
    shortLabel: "实验室",
    title: "Navier-Stokes 霓虹流体与空间交互",
    caption: "WebGL 实时粒子动力学 · 9 项可交互实验",
    href: "/experiments/fluid",
    image: "/images/studio-previews/lab-fluid.png",
  },
];

export function EditorialHero({ stats }: { stats: HeroStats }) {
  const [activeReel, setActiveReel] = useState(0);
  const [pulse, setPulse] = useState<HeroMarketPulse | null>(null);

  useEffect(() => {
    let ignore = false;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);

    fetch("/api-market/public-summary", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!ignore && data?.success && data.market_pulse) {
          setPulse(data.market_pulse);
        }
      })
      .catch(() => {})
      .finally(() => window.clearTimeout(timer));

    return () => {
      ignore = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const currentReel = HERO_REELS[activeReel] ?? HERO_REELS[0];
  const light = pulse?.traffic_light;
  const lightDotCls =
    light?.light === "RED"
      ? "bg-[var(--quant-up)]"
      : light?.light === "YELLOW"
      ? "bg-[var(--quant-warn)]"
      : "bg-[var(--quant-down)]";

  return (
    <section className="container-shell pt-5 pb-12 sm:pt-7 sm:pb-16 lg:pb-20">
      {/* Masthead Hairline (Echoing Main's Editorial Top Strip) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
        <span>Digital Craft &amp; Creative Engineering</span>
        <span className="hidden sm:inline font-mono">Build · Experiment · Record</span>
      </div>

      {/* Monumental Brand Wordmark (Inherited & Elevated from Main) */}
      <div className="pt-5 pb-6 sm:pt-7 sm:pb-8 border-b border-[var(--border-subtle)]">
        <h1
          aria-label="CHEN TECH STUDIO"
          style={{ fontSize: "clamp(2.55rem, 6.8vw, 5.5rem)" }}
          className="flex flex-wrap items-baseline gap-x-3 sm:gap-x-5 leading-[0.95] tracking-[-0.04em] text-[var(--text-primary)] select-none"
        >
          <span className="font-semibold">CHEN TECH</span>
          <span className="font-editorial italic font-normal text-[var(--text-secondary)]">
            Studio
          </span>
        </h1>
      </div>

      {/* 5:7 Asymmetric Editorial Hero Grid */}
      <div className="mt-7 sm:mt-9 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
        {/* Left 5 Cols: Brand Positioning & Restrained CTAs */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-7">
          <div className="space-y-4">
            <h2 className="text-2xl sm:text-[1.85rem] font-semibold leading-[1.32] tracking-[-0.02em] text-[var(--text-primary)] [text-wrap:balance]">
              在算法理性与视觉叙事之间，构建可长期演进的数字产品。
            </h2>
            <p className="text-sm sm:text-[15px] leading-[1.78] text-[var(--text-secondary)]">
              由独立全栈工程师 Chen 打造的数字创意工作室。聚焦 A 股量化波段风控、多阶段 AI 影视分镜工作流与交互式 WebGL 实验，并将每一次系统构建沉淀为结构化技术白皮书。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#products"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-6 py-2.5 text-sm font-medium text-[var(--cta-primary-fg)] shadow-[var(--shadow-soft)] hover:opacity-90"
            >
              <span>探索核心产品</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <HoverPrefetchLink
              href="/chat"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-recessed)]"
            >
              <Bot className="h-4 w-4 text-[var(--accent-tech)]" aria-hidden="true" />
              <span>对话 AI 助手</span>
            </HoverPrefetchLink>
          </div>

          {/* Quiet Colophon Archive Strip */}
          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-muted)]">
            <HoverPrefetchLink href="/build-log" className="hover:text-[var(--text-primary)] transition-colors">
              <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {stats.buildLogCount}
              </span>{" "}
              篇技术期刊
            </HoverPrefetchLink>
            <span aria-hidden="true" className="opacity-35">·</span>
            <HoverPrefetchLink href="/projects" className="hover:text-[var(--text-primary)] transition-colors">
              <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {stats.projectCount}
              </span>{" "}
              项工程案例
            </HoverPrefetchLink>
            <span aria-hidden="true" className="opacity-35">·</span>
            <HoverPrefetchLink href="/experiments" className="hover:text-[var(--text-primary)] transition-colors">
              <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {Math.max(stats.experimentCount, 9)}
              </span>{" "}
              项创意实验
            </HoverPrefetchLink>
          </div>
        </div>

        {/* Right 7 Cols: Interactive Gallery Stage */}
        <div className="lg:col-span-7">
          <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-2.5 sm:p-3.5 shadow-[var(--shadow-panel)]">
            {/* Stage Viewport */}
            <div className="relative min-h-[275px] sm:min-h-0 sm:aspect-[16/10] w-full overflow-hidden rounded-[18px] bg-[#111318]">
              {activeReel === 0 ? (
                <div className="flex h-full min-h-[275px] sm:min-h-0 w-full flex-col justify-between p-4 sm:p-7 text-[#F4F3EE] bg-[radial-gradient(ellipse_at_top_right,rgba(14,165,233,0.14),transparent_55%),linear-gradient(180deg,#151821_0%,#0F1117_100%)]">
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2 min-w-0 text-xs text-[#A4A8B3]">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${lightDotCls}`} aria-hidden="true" />
                      <span className="hidden sm:inline shrink-0">情绪闸门</span>
                      <span className="hidden sm:inline opacity-40">·</span>
                      <span className="font-mono text-[#F4F3EE] truncate">
                        {pulse?.state || "市场脉搏校准中"}
                      </span>
                    </div>
                    <HoverPrefetchLink
                      href="/market"
                      className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border border-white/15 bg-white/6 px-3 py-1 text-[11px] font-medium text-[#F4F3EE] hover:bg-white/12"
                    >
                      <span>进入看板</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </HoverPrefetchLink>
                  </div>

                  {/* Sculpted Market Curve SVG with Clean Reference Axis */}
                  <div className="relative my-auto py-3">
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#767E8F] mb-1.5">
                      <span>盘中情绪强度趋势</span>
                      <span className="truncate ml-2">{pulse?.style || "科技成长主线"}</span>
                    </div>
                    <svg
                      viewBox="0 0 640 155"
                      className="w-full h-24 sm:h-32 overflow-visible"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="heroQuantArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
                          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <line x1="0" y1="36" x2="640" y2="36" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />
                      <line x1="0" y1="84" x2="640" y2="84" stroke="rgba(245,158,11,0.2)" strokeDasharray="4 4" />
                      <line x1="0" y1="130" x2="640" y2="130" stroke="rgba(255,255,255,0.06)" />
                      <text x="0" y="79" fill="rgba(245,158,11,0.65)" fontSize="10" fontFamily="monospace">50 分水岭</text>
                      <path
                        d="M0 116 C 70 112, 110 88, 170 92 C 230 96, 270 58, 335 68 C 395 78, 445 38, 505 44 C 555 49, 595 24, 640 18 L 640 130 L 0 130 Z"
                        fill="url(#heroQuantArea)"
                      />
                      <path
                        d="M0 116 C 70 112, 110 88, 170 92 C 230 96, 270 58, 335 68 C 395 78, 445 38, 505 44 C 555 49, 595 24, 640 18"
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <circle cx="505" cy="44" r="4" fill="#F4F3EE" stroke="#38BDF8" strokeWidth="2" />
                      <circle cx="640" cy="18" r="4.5" fill="#22C55E" />
                      <text x="0" y="148" fill="#767E8F" fontSize="10" fontFamily="monospace">09:30</text>
                      <text x="295" y="148" fill="#767E8F" fontSize="10" fontFamily="monospace">11:30</text>
                      <text x="606" y="148" fill="#767E8F" fontSize="10" fontFamily="monospace">15:00</text>
                    </svg>
                  </div>

                  {/* Key Financial Telemetry */}
                  <div className="grid grid-cols-3 gap-2.5 border-t border-white/10 pt-3 text-xs">
                    <div>
                      <p className="text-[11px] text-[#8E94A2]">两市成交额</p>
                      <p className="mt-0.5 text-sm sm:text-base font-mono font-semibold tabular-nums text-[#F4F3EE]">
                        {pulse?.turnover_label || "--"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#8E94A2]">建议仓位</p>
                      <p className="mt-0.5 text-xs sm:text-base font-mono font-semibold tabular-nums text-[#F4F3EE] truncate">
                        {pulse?.suggested_position || "动态评估"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#8E94A2]">多空比 (涨/跌)</p>
                      <p className="mt-0.5 text-xs sm:text-base font-mono font-semibold tabular-nums whitespace-nowrap">
                        <span className="text-[#FB7185]">
                          {pulse?.up_count != null ? pulse.up_count : "--"}
                        </span>
                        <span className="mx-1 text-[#767E8F]">/</span>
                        <span className="text-[#34D399]">
                          {pulse?.down_count != null ? pulse.down_count : "--"}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <HoverPrefetchLink href={currentReel.href} className="group block relative h-full min-h-[275px] sm:min-h-0 w-full">
                  <Image
                    src={currentReel.image || "/images/studio-previews/lab-fluid.png"}
                    alt={currentReel.title}
                    fill
                    priority
                    unoptimized
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    sizes="(max-width: 1024px) 100vw, 58vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4 text-white">
                    <div className="min-w-0">
                      <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-white/70">
                        {currentReel.index} · {currentReel.label}
                      </p>
                      <p className="mt-1 text-base sm:text-lg font-semibold truncate">
                        {currentReel.title}
                      </p>
                      <p className="mt-0.5 text-xs text-white/75 truncate">
                        {currentReel.caption}
                      </p>
                    </div>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#111318] transition-transform group-hover:scale-105">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </HoverPrefetchLink>
              )}
            </div>

            {/* Stage Index Switcher */}
            <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:gap-2" role="tablist" aria-label="工作室焦点作品切换">
              {HERO_REELS.map((item, idx) => {
                const selected = idx === activeReel;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveReel(idx)}
                    className={`flex items-center justify-between gap-1.5 rounded-[12px] px-2.5 sm:px-3 py-2 text-left text-xs transition-all cursor-pointer ${
                      selected
                        ? "bg-[var(--surface-card)] text-[var(--text-primary)] shadow-[var(--shadow-soft)] font-semibold"
                        : "text-[var(--text-secondary)] hover:bg-[var(--surface-card)]/60 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">{item.index}</span>
                      <span className="sm:hidden truncate">{item.shortLabel}</span>
                      <span className="hidden sm:inline truncate">{item.label}</span>
                    </span>
                    {selected && (
                      <Sparkles className="hidden sm:block h-3 w-3 shrink-0 text-[var(--accent-tech)]" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
