"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  MessageSquarePlus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { MotionSection } from "@/components/motion/studio-motion";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion-config";
import { fetchPublicMarketSummary, type PublicMarketPulse } from "@/lib/client-cache";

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
    image: "/images/studio-previews/lab-image-studio.webp",
  },
  {
    step: "04",
    name: "影视分镜",
    shot: "SHOT-01 · 35MM ANAMORPHIC · 24FPS",
    detail: "景别、运镜轨迹与视频提示词逐镜输出，直连影视管线。",
    image: "/images/studio-previews/workflow-studio.webp",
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
    id: "ziwei",
    title: "天纪 · 紫微斗数",
    category: "东方天文星盘与合盘",
    href: "/experiments/ziwei",
    image: "/images/studio-previews/lab-ziwei.webp",
  },
  {
    id: "fluid",
    title: "霓虹流体动力学",
    category: "Navier-Stokes 物理粒子",
    href: "/experiments/fluid",
    image: "/images/studio-previews/lab-fluid.webp",
  },
  {
    id: "ai-town",
    title: "AI 智能体小镇",
    category: "多智能体自治社区",
    href: "/experiments/ai-town",
    image: "/images/studio-previews/lab-ai-town.webp",
  },
  {
    id: "cyber-hack",
    title: "赛博渗透终端",
    category: "CRT 命令行节点演练",
    href: "/experiments/cyber-hack",
    image: "/images/studio-previews/lab-cyber-hack.webp",
  },
] as const;

const QUICK_AI_PROMPTS = [
  "拆解 A 股波段情绪红绿灯风控规则",
  "介绍 AI 小说工作台如何从设定集生成影视分镜",
] as const;

export function FeaturedProducts() {
  const [pulse, setPulse] = useState<PublicMarketPulse | null>(null);
  const [activeStage, setActiveStage] = useState(3);
  const [activeLab, setActiveLab] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let ignore = false;
    void fetchPublicMarketSummary().then((data) => {
      if (!ignore && data) setPulse(data);
    });
    return () => {
      ignore = true;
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

  const upCount = pulse?.up_count ?? 0;
  const downCount = pulse?.down_count ?? 0;
  const totalBreadth = upCount + downCount;
  const upPct = totalBreadth > 0 ? Math.round((upCount / totalBreadth) * 100) : 50;

  const triggerChat = (prompt: string) => {
    window.dispatchEvent(new CustomEvent("trigger-ai-chat", { detail: { prompt } }));
  };

  return (
    <section id="products" className="container-shell studio-section border-t border-[var(--border-subtle)]">
      <MotionSection className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
            01 — Core Practice
          </p>
          <h2 className="mt-2.5 text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
            三大核心产品方向
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
          每条产品线遵循独立的设计语境：严谨克制的金融风控矩阵、电影级的 AI 创作管线，以及富有东方美学与物理动力的交互实验室。
        </p>
      </MotionSection>

      <div className="space-y-6">
        {/* A. Quantitative Research — Architectural Light-First Telemetry Split */}
        <MotionSection>
          <article className="overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-soft)] hover:border-[var(--border-hover)] transition-colors">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left 6 Cols: Editorial Specification & Metrics */}
              <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent-tech)]">
                      A · Quantitative Research
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]">
                      <span className={`h-2 w-2 rounded-full ${lightTone.dot}`} aria-hidden="true" />
                      <span>{lightTone.label}</span>
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                      量化投研与金融风控系统
                    </h3>
                    <p className="mt-2.5 text-sm leading-7 text-[var(--text-secondary)]">
                      每日 08:35 自动生成盘前作战计划，盘中 5 分钟轮询成交量能与炸板率，以情绪闸门控制买点放行权限与 5 日轮动池仓位上限。
                    </p>
                  </div>

                  <dl className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm">
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-[var(--text-secondary)]">当前情绪评级</dt>
                      <dd className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                        {pulse?.state || "等待盘中快照"}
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
                    className="btn-studio-primary min-h-[42px] px-5 py-2 text-sm"
                  >
                    <span>打开投研看板</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </HoverPrefetchLink>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    建议仓位 {pulse?.suggested_position || "--"}
                  </span>
                </div>
              </div>

              {/* Right 6 Cols: Warm Stone Real-Data Regime Matrix (Replaces duplicate black box & fake SVG) */}
              <div className="lg:col-span-6 border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                      Regime &amp; Risk Gate
                    </span>
                    <span className="rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                      {pulse?.limit_up_count != null
                        ? `涨停 ${pulse.limit_up_count} · 炸板 ${pulse.broken_ratio ?? 0}%`
                        : "实时风控模型"}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base font-medium leading-relaxed text-[var(--text-primary)]">
                    {light?.summary || "基于真实盘口涨跌家数、两市成交量能与连板炸板率动态约束买入权限。"}
                  </p>
                </div>

                {/* Real Breadth Proportion Gauge */}
                <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 space-y-3 shadow-[var(--shadow-soft)]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-secondary)]">市场真实涨跌广度比</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                      {totalBreadth > 0 ? `上涨占比 ${upPct}%` : "盘中校准"}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--quant-down)]/25 flex">
                    <div
                      className="h-full bg-[var(--quant-up)] transition-all duration-500"
                      style={{ width: `${upPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                    <span>多方动能 ({pulse?.up_count ?? "--"})</span>
                    <span>空方调整 ({pulse?.down_count ?? "--"})</span>
                  </div>
                </div>

                {/* Three Quantitative Discipline Cadence Cards */}
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5">
                    <p className="font-mono text-[11px] text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                      08:35
                    </p>
                    <p className="mt-1 font-semibold text-[var(--text-primary)]">盘前预案</p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)] hidden sm:block">设定买卖边界</p>
                  </div>
                  <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5">
                    <p className="font-mono text-[11px] text-[var(--accent-tech)]">5 MIN</p>
                    <p className="mt-1 font-semibold text-[var(--text-primary)]">规则巡检</p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)] hidden sm:block">情绪与量能监控</p>
                  </div>
                  <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5">
                    <p className="font-mono text-[11px] text-[var(--accent-jade)]">5 DAYS</p>
                    <p className="mt-1 font-semibold text-[var(--text-primary)]">轮动观察池</p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)] hidden sm:block">严控单笔回撤</p>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </MotionSection>

        {/* B & C Asymmetric 7:5 Contrast Pair */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* B. AI Creative Workflow (7 Cols): Deep Cinema Frame */}
          <MotionSection className="lg:col-span-7" delay={0.04}>
            <article className="flex h-full flex-col justify-between overflow-hidden rounded-[28px] bg-[#14171f] p-6 sm:p-8 text-[#f4f3ee] shadow-[var(--shadow-panel)] border border-white/10">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#d4b47a]">
                      B · AI Creative Workflow
                    </span>
                    <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-white">
                      AI 小说、影视分镜与创作生产系统
                    </h3>
                  </div>
                  <HoverPrefetchLink
                    href="/workflow"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-4 py-1.5 text-xs font-medium text-white hover:bg-white/15 transition-colors"
                  >
                    <span>进入工作台</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </HoverPrefetchLink>
                </div>

                {/* Widescreen 16:9 Cinema Frame with smooth stage crossfade */}
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[18px] border border-white/10 bg-[#0b0d12]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selectedStage.step}
                      initial={reduceMotion ? false : { opacity: 0.35, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduceMotion ? undefined : { opacity: 0.35 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={selectedStage.image}
                        alt={selectedStage.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 56vw"
                      />
                    </motion.div>
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/20 to-black/25 pointer-events-none" />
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

                {/* Responsive Film Strip (Horizontal scroll on mobile, 5-col on sm+) */}
                <div
                  className="flex sm:grid sm:grid-cols-5 gap-2 overflow-x-auto no-scrollbar pb-0.5"
                  role="tablist"
                  aria-label="AI 工作流工序切换"
                >
                  {WORKFLOW_STAGES.map((stage, idx) => {
                    const selected = activeStage === idx;
                    return (
                      <button
                        key={stage.step}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveStage(idx)}
                        className={`relative min-w-[88px] sm:min-w-0 shrink-0 rounded-[12px] px-2.5 py-2.5 text-left transition-colors cursor-pointer border ${
                          selected
                            ? "border-[#d4b47a]/45 text-white"
                            : "border-white/8 bg-white/[0.03] text-[#9a9fa9] hover:bg-white/[0.08] hover:text-white"
                        }`}
                      >
                        {selected && !reduceMotion && (
                          <motion.span
                            layoutId="workflow-stage-pill"
                            transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.standard }}
                            className="absolute inset-0 rounded-[11px] bg-white/12"
                          />
                        )}
                        {selected && reduceMotion && (
                          <span className="absolute inset-0 rounded-[11px] bg-white/12" />
                        )}
                        <span className="relative z-10 block font-mono text-[10px] text-[#d4b47a]">{stage.step}</span>
                        <span className="relative z-10 mt-0.5 block text-xs font-medium truncate">{stage.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>
          </MotionSection>

          {/* C. Creative Technology Lab (5 Cols): Warm Architectural Stone Gallery */}
          <MotionSection className="lg:col-span-5" delay={0.08}>
            <article className="flex h-full flex-col justify-between rounded-[28px] border border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-6 sm:p-8 shadow-[var(--shadow-soft)]">
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                      C · Creative Technology Lab
                    </span>
                    <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                      前沿实验、3D 空间与交互
                    </h3>
                  </div>
                  <HoverPrefetchLink
                    href="/experiments"
                    className="btn-studio-secondary min-h-[38px] shrink-0 px-3.5 py-1.5 text-xs"
                  >
                    <span>全部 9 项</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </HoverPrefetchLink>
                </div>

                {/* 4:3 Real Lab Preview Viewport */}
                <HoverPrefetchLink
                  href={selectedLab.href}
                  className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[18px] border border-[var(--border-subtle)] bg-[#13161f]"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selectedLab.id}
                      initial={reduceMotion ? false : { opacity: 0.4, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduceMotion ? undefined : { opacity: 0.4 }}
                      transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.standard }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={selectedLab.image}
                        alt={selectedLab.title}
                        fill
                        loading="lazy"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        sizes="(max-width: 1024px) 100vw, 38vw"
                      />
                    </motion.div>
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/72 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between text-white">
                    <div>
                      <p className="text-[11px] font-mono text-white/75">{selectedLab.category}</p>
                      <p className="text-sm font-semibold">{selectedLab.title}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-white/85 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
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
          </MotionSection>
        </div>

        {/* Quiet Editorial Strip: JARVIS Knowledge Copilot */}
        <MotionSection>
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
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-recessed)] px-3.5 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                  <span className="max-w-[200px] truncate">{q}</span>
                </button>
              ))}
              <HoverPrefetchLink
                href="/chat"
                className="btn-studio-primary px-4 py-1.5 text-xs"
              >
                <span>进入对话</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </HoverPrefetchLink>
            </div>
          </div>
        </MotionSection>
      </div>
    </section>
  );
}
