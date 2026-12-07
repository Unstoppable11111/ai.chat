"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  MessageSquarePlus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import type { MarketTrafficLightState } from "@/lib/quant-arena/swing-rules";

interface MarketPulse {
  state: string;
  style: string;
  suggested_position: string;
  turnover_label: string;
  up_count: number | null;
  down_count: number | null;
  limit_up_count: number | null;
  broken_ratio: number | null;
  traffic_light?: MarketTrafficLightState;
  mainlines: string[];
}

const WORKFLOW_STAGES = [
  {
    step: "01",
    name: "设定集",
    shot: "STORY BIBLE · WORLDVIEW",
    detail: "三幕式伏笔拓扑、核心人物小传与世界观设定卡自动归档。",
    image: "/images/blog-covers/claude-thinking.webp",
  },
  {
    step: "02",
    name: "级联正文",
    shot: "CONTEXT CASCADING · 15-CHAR CADENCE",
    detail: "上下文滚动接力与 15 字短句白描精修，消除长文机械味。",
    image: "/images/blog-covers/deepseek-r1.webp",
  },
  {
    step: "03",
    name: "立绘海报",
    shot: "KEY ART · FLUX DUAL CHANNEL",
    detail: "角色造型锁定与电影级商业海报资产批量并行生成。",
    image: "/images/blog-covers/flux-synthesis.webp",
  },
  {
    step: "04",
    name: "影视分镜",
    shot: "SHOT-01 · 35MM ANAMORPHIC · 24FPS",
    detail: "景别、运镜轨迹与可灵 / Runway 视频提示词逐镜输出。",
    image: "/images/blog-covers/multimodal-dit.webp",
  },
  {
    step: "05",
    name: "商业包装",
    shot: "PITCH DECK · HOOK STRUCTURE",
    detail: "受众痛点分析、付费卡点节奏与对标提案卡自动生成。",
    image: "/images/blog-covers/agentic-coding.webp",
  },
] as const;

const FEATURED_LABS = [
  {
    id: "fluid",
    title: "霓虹流体动力学",
    category: "WebGL Navier-Stokes",
    href: "/experiments/fluid",
    image: "/images/studio-previews/lab-fluid.png",
  },
  {
    id: "ziwei",
    title: "天纪 · 紫微斗数",
    category: "星盘推演与合盘",
    href: "/experiments/ziwei",
    image: "/images/studio-previews/lab-ziwei.png",
  },
  {
    id: "ai-town",
    title: "AI 智能体小镇",
    category: "多智能体像素沙盒",
    href: "/experiments/ai-town",
    image: "/images/studio-previews/lab-ai-town.png",
  },
  {
    id: "cyber-hack",
    title: "赛博渗透终端",
    category: "命令行节点演练",
    href: "/experiments/cyber-hack",
    image: "/images/studio-previews/lab-cyber-hack.png",
  },
] as const;

const QUICK_AI_PROMPTS = [
  "拆解 A 股波段情绪红绿灯风控规则",
  "介绍 AI 小说工作台如何从设定集生成影视分镜",
] as const;

export function FeaturedProducts() {
  const [pulse, setPulse] = useState<MarketPulse | null>(null);
  const [activeStage, setActiveStage] = useState(3);
  const [activeLab, setActiveLab] = useState(0);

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

  const light = pulse?.traffic_light;
  const lightTone =
    light?.light === "RED"
      ? { dot: "bg-[var(--quant-up)]", text: "text-[var(--quant-up)]", label: "红灯停买" }
      : light?.light === "YELLOW"
      ? { dot: "bg-[var(--quant-warn)]", text: "text-[var(--quant-warn)]", label: "黄灯控仓" }
      : { dot: "bg-[var(--quant-down)]", text: "text-[var(--quant-down)]", label: light?.label || "绿灯可做" };

  const selectedStage = WORKFLOW_STAGES[activeStage] ?? WORKFLOW_STAGES[3];
  const selectedLab = FEATURED_LABS[activeLab] ?? FEATURED_LABS[0];

  const triggerChat = (prompt: string) => {
    window.dispatchEvent(new CustomEvent("trigger-ai-chat", { detail: { prompt } }));
  };

  return (
    <section id="products" className="container-shell studio-section border-t border-[var(--border-subtle)]">
      {/* Section Header */}
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
            01 — Featured Products
          </p>
          <h2 className="mt-2.5 text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
            核心产品与工程系统
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
          三条独立演进的产品主线：保持金融级的严谨密度、电影级的内容流水线与即时可玩的创意技术实验。
        </p>
      </div>

      <div className="space-y-6">
        {/* PRODUCT 01: Full-Width Asymmetric Quant Research Showcase */}
        <article className="overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-soft)]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left 5 Cols: Swiss Financial Hierarchy */}
            <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent-tech)]">
                    量化投研工作台
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    <span className={`h-2 w-2 rounded-full ${lightTone.dot}`} aria-hidden="true" />
                    <span>{lightTone.label}</span>
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                    A 股波段风控与轮动看板
                  </h3>
                  <p className="mt-2.5 text-sm leading-7 text-[var(--text-secondary)]">
                    每日 08:35 自动生成盘前计划，盘中 5 分钟轮询成交量能与炸板率，严格以市场情绪闸门控制买点放行与仓位上限。
                  </p>
                </div>

                {/* Hairline Financial Metrics */}
                <dl className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm">
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-[var(--text-secondary)]">当前情绪评级</dt>
                    <dd className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                      {pulse?.state || "市场测算中"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-[var(--text-secondary)]">两市成交总额</dt>
                    <dd className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                      {pulse?.turnover_label || "--"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-[var(--text-secondary)]">涨跌家数分布</dt>
                    <dd className="flex items-center gap-2 font-mono font-semibold tabular-nums">
                      <span className="inline-flex items-center gap-0.5 text-[var(--quant-up)]">
                        <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                        {pulse?.up_count != null ? pulse.up_count : "--"}
                      </span>
                      <span className="text-[var(--text-muted)]">/</span>
                      <span className="inline-flex items-center gap-0.5 text-[var(--quant-down)]">
                        <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                        {pulse?.down_count != null ? pulse.down_count : "--"}
                      </span>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-[var(--text-secondary)]">主线风格</dt>
                    <dd className="text-xs sm:text-sm font-medium text-[var(--text-primary)] truncate max-w-[60%] text-right">
                      {pulse?.style || "科技成长与波段轮动"}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
                <HoverPrefetchLink
                  href="/market"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-5 py-2 text-sm font-medium text-[var(--cta-primary-fg)] hover:opacity-90"
                >
                  <span>打开投研看板</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </HoverPrefetchLink>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  建议仓位 {pulse?.suggested_position || "--"}
                </span>
              </div>
            </div>

            {/* Right 7 Cols: Sculpted Obsidian Live Financial Instrument Stage */}
            <div className="lg:col-span-7 bg-[#111318] p-6 sm:p-8 lg:p-10 text-[#F4F3EE] flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8E94A2]">
                    Quant Discipline · Live Regime Monitor
                  </p>
                  <p className="mt-1 text-base font-medium text-white">
                    {light?.summary || "等待实时情绪快照加载后自动判定低吸与突破买点放行权限"}
                  </p>
                </div>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs text-[#E4E6EC] tabular-nums">
                  {pulse?.limit_up_count != null
                    ? `涨停 ${pulse.limit_up_count} · 炸板 ${pulse.broken_ratio ?? 0}%`
                    : "5日轮动引擎"}
                </span>
              </div>

              {/* Dual-Curve Institutional Financial Chart */}
              <div className="my-6 rounded-[18px] border border-white/10 bg-[#171A22] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#8E94A2] mb-4">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 text-[#E4E6EC]">
                      <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#38BDF8]" aria-hidden="true" />
                      <span>情绪综合评分</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#C3C7D0]">
                      <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#FB7185]" aria-hidden="true" />
                      <span>20日风险基准</span>
                    </span>
                  </div>
                  <span className="text-[#34D399]">买点 A/B 风控校验中</span>
                </div>
                <svg viewBox="0 0 600 185" className="w-full h-36 sm:h-44" aria-hidden="true">
                  <defs>
                    <linearGradient id="quantDeskFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {[
                    { y: 28, label: "80" },
                    { y: 68, label: "60" },
                    { y: 108, label: "40" },
                    { y: 148, label: "20" },
                  ].map((row) => (
                    <g key={row.y}>
                      <line
                        x1="28"
                        y1={row.y}
                        x2="600"
                        y2={row.y}
                        stroke="rgba(255,255,255,0.06)"
                        strokeDasharray="3 4"
                      />
                      <text x="0" y={row.y + 3} fill="#767E8F" fontSize="10" fontFamily="monospace">
                        {row.label}
                      </text>
                    </g>
                  ))}
                  <path
                    d="M28 124 C 86 120, 134 98, 186 104 C 240 109, 288 70, 345 76 C 402 82, 456 44, 516 48 C 554 50, 580 28, 600 24 L 600 156 L 28 156 Z"
                    fill="url(#quantDeskFill)"
                  />
                  <path
                    d="M28 124 C 86 120, 134 98, 186 104 C 240 109, 288 70, 345 76 C 402 82, 456 44, 516 48 C 554 50, 580 28, 600 24"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M28 136 C 98 130, 152 120, 214 116 C 276 112, 334 98, 396 94 C 458 90, 524 68, 600 60"
                    fill="none"
                    stroke="rgba(244,63,94,0.75)"
                    strokeWidth="1.6"
                    strokeDasharray="4 4"
                    strokeLinecap="round"
                  />
                  <circle cx="516" cy="48" r="4" fill="#F4F3EE" stroke="#38BDF8" strokeWidth="2" />
                  <circle cx="600" cy="24" r="4" fill="#22C55E" />
                  <text x="28" y="176" fill="#767E8F" fontSize="10" fontFamily="monospace">09:30</text>
                  <text x="195" y="176" fill="#767E8F" fontSize="10" fontFamily="monospace">10:30</text>
                  <text x="360" y="176" fill="#767E8F" fontSize="10" fontFamily="monospace">13:30</text>
                  <text x="568" y="176" fill="#767E8F" fontSize="10" fontFamily="monospace">15:00</text>
                </svg>
              </div>

              {/* Three Concise Quant Pillars */}
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-[12px] border border-white/10 bg-white/[0.03] px-3.5 py-3">
                  <p className="font-mono text-[11px] text-[#8E94A2]">08:35</p>
                  <p className="mt-1 font-medium text-white">盘前计划生成</p>
                </div>
                <div className="rounded-[12px] border border-white/10 bg-white/[0.03] px-3.5 py-3">
                  <p className="font-mono text-[11px] text-[#8E94A2]">5 MIN</p>
                  <p className="mt-1 font-medium text-white">盘中规则巡检</p>
                </div>
                <div className="rounded-[12px] border border-white/10 bg-white/[0.03] px-3.5 py-3">
                  <p className="font-mono text-[11px] text-[#8E94A2]">5 DAYS</p>
                  <p className="mt-1 font-medium text-white">轮动观察池</p>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* PRODUCT 02 & 03: Asymmetric 7:5 Contrast Pair (Obsidian Cinema vs. Warm Stone Gallery) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* PRODUCT 02 (7 Cols): Deep Cinema AI Storyboard Studio */}
          <article className="lg:col-span-7 flex flex-col justify-between overflow-hidden rounded-[28px] bg-[#12141A] p-6 sm:p-8 text-[#F4F3EE] shadow-[var(--shadow-panel)]">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#F59E0B]">
                    AI 影视与小说创作台
                  </span>
                  <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-white">
                    五阶段流式小说与分镜工作流
                  </h3>
                </div>
                <HoverPrefetchLink
                  href="/workflow"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-4 py-1.5 text-xs font-medium text-white hover:bg-white/15"
                >
                  <span>进入工作台</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </HoverPrefetchLink>
              </div>

              {/* Widescreen 16:9 Cinema Frame */}
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[18px] border border-white/10 bg-[#0B0C10]">
                <Image
                  src={selectedStage.image}
                  alt={selectedStage.name}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-700"
                  sizes="(max-width: 1024px) 100vw, 56vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/25" />
                <div className="absolute top-3.5 left-4 rounded-full bg-black/55 backdrop-blur-md border border-white/15 px-3 py-1 font-mono text-[11px] tracking-wider text-white/90">
                  {selectedStage.shot}
                </div>
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <p className="text-sm sm:text-base font-medium text-white">
                    {selectedStage.step} · {selectedStage.name}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-white/75 line-clamp-2">
                    {selectedStage.detail}
                  </p>
                </div>
              </div>

              {/* Interactive 5-Stage Film Strip */}
              <div className="grid grid-cols-5 gap-1.5" role="tablist" aria-label="AI 工作流工序切换">
                {WORKFLOW_STAGES.map((stage, idx) => {
                  const selected = activeStage === idx;
                  return (
                    <button
                      key={stage.step}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveStage(idx)}
                      className={`rounded-[12px] px-2.5 py-2.5 text-left transition-colors cursor-pointer border ${
                        selected
                          ? "border-white/25 bg-white/12 text-white"
                          : "border-white/5 bg-white/[0.03] text-[#9A9FA9] hover:bg-white/[0.07] hover:text-white"
                      }`}
                    >
                      <span className="block font-mono text-[10px] text-[#F59E0B]">{stage.step}</span>
                      <span className="mt-0.5 block text-xs font-medium truncate">{stage.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </article>

          {/* PRODUCT 03 (5 Cols): Warm Architectural Stone Creative Lab Gallery */}
          <article className="lg:col-span-5 flex flex-col justify-between rounded-[28px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-6 sm:p-8 shadow-[var(--shadow-soft)]">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    创意技术实验室
                  </span>
                  <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                    实时交互与视觉实验
                  </h3>
                </div>
                <HoverPrefetchLink
                  href="/experiments"
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)]"
                >
                  <span>全部 9 项</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </HoverPrefetchLink>
              </div>

              {/* 4:3 Real Lab Preview Viewport */}
              <HoverPrefetchLink
                href={selectedLab.href}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[18px] border border-[var(--border-subtle)] bg-[#111318]"
              >
                <Image
                  src={selectedLab.image}
                  alt={selectedLab.title}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  sizes="(max-width: 1024px) 100vw, 38vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between text-white">
                  <div>
                    <p className="text-[11px] font-mono text-white/70">{selectedLab.category}</p>
                    <p className="text-sm font-semibold">{selectedLab.title}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-white/85" aria-hidden="true" />
                </div>
              </HoverPrefetchLink>

              {/* Hairline-Ruled Interactive Lab Selector */}
              <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                {FEATURED_LABS.map((lab, idx) => {
                  const selected = activeLab === idx;
                  return (
                    <HoverPrefetchLink
                      key={lab.id}
                      href={lab.href}
                      onMouseEnter={() => setActiveLab(idx)}
                      onFocus={() => setActiveLab(idx)}
                      className="group flex items-center justify-between py-2.5 text-sm transition-colors"
                    >
                      <span
                        className={
                          selected
                            ? "font-semibold text-[var(--text-primary)]"
                            : "text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
                        }
                      >
                        {lab.title}
                      </span>
                      <span className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                        <span className="hidden sm:inline font-mono text-[11px]">{lab.category}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]"
                          aria-hidden="true"
                        />
                      </span>
                    </HoverPrefetchLink>
                  );
                })}
              </div>
            </div>
          </article>
        </div>

        {/* Quiet Editorial Strip: JARVIS Knowledge Copilot */}
        <div className="flex flex-col gap-4 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between shadow-[var(--shadow-soft)]">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface-recessed)] text-[var(--accent-tech)]">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                JARVIS 全站知识副驾
              </p>
              <p className="text-xs text-[var(--text-secondary)] truncate">
                支持站内技术白皮书向量召回溯源、多模型推理切换与私有长期记忆。
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {QUICK_AI_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => triggerChat(q)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-recessed)] px-3.5 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <MessageSquarePlus className="h-3.5 w-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                <span className="max-w-[200px] truncate">{q}</span>
              </button>
            ))}
            <HoverPrefetchLink
              href="/chat"
              className="inline-flex items-center gap-1 rounded-full bg-[var(--cta-primary-bg)] px-4 py-1.5 text-xs font-medium text-[var(--cta-primary-fg)] hover:opacity-90"
            >
              <span>进入对话</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </HoverPrefetchLink>
          </div>
        </div>
      </div>
    </section>
  );
}
