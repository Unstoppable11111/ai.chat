"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Bot,
  ChevronRight,
  Clapperboard,
  Compass,
  FlaskConical,
  FolderGit2,
  Globe2,
  Hand,
  Lightbulb,
  MessageSquarePlus,
  Newspaper,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { useAuth } from "@/components/auth/auth-provider";
import { BorderBeam } from "@/components/ui/border-beam";
import { Badge } from "@/components/ui/badge";
import type { BuildLogEntry, ProjectEntry, PromptEntry } from "@/lib/types";
import type { MarketTrafficLightState } from "@/lib/quant-arena/swing-rules";

const emptySubscribe = () => () => {};

interface MarketPulse {
  state: string;
  style: string;
  suggested_position: string;
  turnover_label: string;
  turnover_yi: number | null;
  up_count: number | null;
  down_count: number | null;
  limit_up_count: number | null;
  limit_down_count: number | null;
  broken_ratio: number | null;
  traffic_light?: MarketTrafficLightState;
  mainlines: string[];
}

const QUANT_PILLARS = [
  "08:35 盘前定计划",
  "盘中 5m 规则巡检",
  "5 日轮动观察池",
  "异动自动唤醒 AI",
] as const;

const WORKFLOW_PIPELINE = [
  {
    step: "01",
    name: "设定集 Bible",
    detail: "世界观架构、三幕伏笔链与人物小传",
  },
  {
    step: "02",
    name: "正文级联流",
    detail: "上下文滚动接力，连续章节实时推流",
  },
  {
    step: "03",
    name: "立绘与封面",
    detail: "主角造型与电影级商业海报资产",
  },
  {
    step: "04",
    name: "AI 视频分镜",
    detail: "SHOT-01 运镜、景别与 Kling/Runway Prompt",
  },
  {
    step: "05",
    name: "去AI味与包装",
    detail: "15字短句精修 + 商业提案卡点",
  },
] as const;

const FEATURED_LABS = [
  {
    title: "天纪 · 紫微斗数",
    tag: "AI 命盘/合盘",
    href: "/experiments/ziwei",
    icon: Compass,
  },
  {
    title: "AI 生图工坊",
    tag: "FLUX 双通道",
    href: "/experiments/image-studio",
    icon: Sparkles,
  },
  {
    title: "上帝之眼 3D",
    tag: "Cesium 遥感",
    href: "/experiments/gods-eye",
    icon: Globe2,
  },
  {
    title: "手势视效空间",
    tag: "视觉跟踪",
    href: "/gesture",
    icon: Hand,
  },
] as const;

const AI_QUICK_PROMPTS = [
  "总结最近的技术白皮书与 RAG 架构设计",
  "帮我拆解 A 股波段情绪闸门风控逻辑",
  "介绍 AI 小说与分镜工作台的五阶段流式生成",
] as const;

export interface StudioBentoHubProps {
  buildLogs: BuildLogEntry[];
  newsList: BuildLogEntry[];
  projects: ProjectEntry[];
  prompts: PromptEntry[];
}

export function StudioBentoHub({
  buildLogs,
  newsList,
  projects,
  prompts,
}: StudioBentoHubProps) {
  const [pulse, setPulse] = useState<MarketPulse | null>(null);
  const [activeStep, setActiveStep] = useState(3);
  const { user, openAuthModal } = useAuth();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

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
      .finally(() => {
        window.clearTimeout(timer);
      });

    return () => {
      ignore = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const light = pulse?.traffic_light;
  const lightStatus =
    light?.light === "RED"
      ? {
          label: "红灯停买",
          badgeCls: "bg-[var(--quant-up)]/12 text-[var(--quant-up)] border-[var(--quant-up)]/30",
          dotCls: "bg-[var(--quant-up)]",
          Icon: ShieldAlert,
        }
      : light?.light === "YELLOW"
      ? {
          label: "黄灯控仓",
          badgeCls: "bg-[var(--quant-warn)]/12 text-[var(--quant-warn)] border-[var(--quant-warn)]/30",
          dotCls: "bg-[var(--quant-warn)]",
          Icon: AlertTriangle,
        }
      : {
          label: light?.label || "绿灯可做",
          badgeCls: "bg-[var(--quant-down)]/12 text-[var(--quant-down)] border-[var(--quant-down)]/30",
          dotCls: "bg-[var(--status-live)]",
          Icon: ShieldCheck,
        };
  const LightIcon = lightStatus.Icon;

  const selectedPipeline = WORKFLOW_PIPELINE[activeStep] ?? WORKFLOW_PIPELINE[0];

  const triggerChatPrompt = (prompt: string) => {
    window.dispatchEvent(new CustomEvent("trigger-ai-chat", { detail: { prompt } }));
  };

  return (
    <section className="container-shell space-y-4 pb-12">
      {/* 12-Col Bento Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* BENTO 1: 量化投研 (7 cols) - Featured with BorderBeam */}
        <article className="relative overflow-hidden lg:col-span-7 flex flex-col justify-between rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-card)] p-5 sm:p-6 hover:border-[var(--border-hover)] transition-colors shadow-[var(--shadow-soft)]">
          <BorderBeam size={110} duration={11} colorFrom="#22d3ee" colorTo="#8b5cf6" borderWidth={1} />
          <div className="space-y-4 relative z-10">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[var(--quant-up)]" aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    QUANT ARENA // A股波段与5日轮动
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  量化投研看板
                </h2>
              </div>

              <HoverPrefetchLink
                href="/market"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)]"
              >
                <span>打开监控台</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </HoverPrefetchLink>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-3.5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs text-[var(--text-secondary)]">情绪红绿灯闸门</span>
                  <span
                    role="status"
                    className={`inline-flex items-center gap-1 rounded-[5px] border px-1.5 py-0.5 text-xs font-mono font-medium ${lightStatus.badgeCls}`}
                  >
                    <LightIcon className="h-3 w-3" aria-hidden="true" />
                    <span>{lightStatus.label}</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${lightStatus.dotCls}`} aria-hidden="true" />
                  <span className="text-sm font-semibold text-[var(--text-primary)] font-mono tabular-nums">
                    {pulse?.state || "情绪测算中"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)] font-mono tabular-nums">
                  建议仓位：{pulse?.suggested_position || "动态评估"}
                </p>
              </div>

              <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-3.5">
                <span className="text-xs text-[var(--text-secondary)] block mb-1.5">两市成交总额</span>
                <span className="text-lg font-semibold font-mono tabular-nums text-[var(--text-primary)]">
                  {pulse?.turnover_label || "--"}
                </span>
                <span className="mt-1 block text-xs text-[var(--text-secondary)] truncate">
                  {pulse?.style || "科技成长主线"}
                </span>
              </div>

              <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-3.5">
                <span className="text-xs text-[var(--text-secondary)] block mb-1.5">多空比 (涨 / 跌)</span>
                <div className="flex items-center gap-1.5 text-lg font-semibold font-mono tabular-nums">
                  <span className="inline-flex items-center gap-0.5 text-[var(--quant-up)]">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    {pulse?.up_count != null ? pulse.up_count : "--"}
                  </span>
                  <span className="text-[var(--text-muted)]">/</span>
                  <span className="inline-flex items-center gap-0.5 text-[var(--quant-down)]">
                    <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                    {pulse?.down_count != null ? pulse.down_count : "--"}
                  </span>
                </div>
                <span className="mt-1 block text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                  {pulse?.limit_up_count != null
                    ? `涨停 ${pulse.limit_up_count} · 炸板 ${pulse.broken_ratio ?? 0}%`
                    : "情绪监测中"}
                </span>
              </div>
            </div>

            <p className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-3 py-2 text-xs text-[var(--text-secondary)]">
              <span className="font-mono text-[var(--accent-tech)] mr-1.5">[GATE]</span>
              {light?.summary || "等待实时情绪快照加载后自动判定买点A（缩量低吸）与买点B（突破共振）放行权限。"}
            </p>
          </div>

          <div className="relative z-10 mt-4 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap gap-2">
            {QUANT_PILLARS.map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-2.5 py-1 text-xs font-mono text-[var(--text-secondary)]"
              >
                <Radar className="h-3 w-3 text-[var(--accent-tech)]" aria-hidden="true" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        </article>

        {/* BENTO 2: AI 助手 JARVIS (5 cols) - Featured with BorderBeam */}
        <article className="relative overflow-hidden lg:col-span-5 flex flex-col justify-between rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-card)] p-5 sm:p-6 hover:border-[var(--border-hover)] transition-colors shadow-[var(--shadow-soft)]">
          <BorderBeam size={95} duration={13} delay={4} colorFrom="#8b5cf6" colorTo="#22d3ee" borderWidth={1} />
          <div className="space-y-4 relative z-10">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-[var(--accent-violet)]" aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    JARVIS COPILOT // RAG 知识副驾
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  AI 记忆对话助手
                </h2>
              </div>

              <HoverPrefetchLink
                href="/chat"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)]"
              >
                <span>全屏对话</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </HoverPrefetchLink>
            </div>

            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="flex items-center gap-1.5 text-[var(--text-primary)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-live)]" aria-hidden="true" />
                  <span>全站知识库向量召回已连接</span>
                </span>
                <Badge variant="outline" className="font-mono text-[11px] rounded-[5px] border-[var(--border-default)]">
                  SSE 流式
                </Badge>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                支持站内技术白皮书引用溯源、多模型推理链路切换与登录用户私有长期记忆隔离。
              </p>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                一键唤醒提问
              </span>
              {AI_QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => triggerChatPrompt(q)}
                  className="w-full flex items-center justify-between gap-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-3 py-2 text-left text-xs text-[var(--text-secondary)] hover:border-[var(--accent-tech)]/50 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <span className="truncate">{q}</span>
                  <MessageSquarePlus className="h-3.5 w-3.5 shrink-0 text-[var(--accent-tech)]" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>支持深度思考、工具调用与引用溯源</span>
            <HoverPrefetchLink href="/chat" className="font-mono text-[var(--accent-tech)] hover:underline shrink-0 ml-2">
              /chat
            </HoverPrefetchLink>
          </div>
        </article>

        {/* BENTO 3: AI 小说与影视分镜工作流 (6 cols) */}
        <article className="lg:col-span-6 flex flex-col justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6 hover:border-[var(--border-hover)] transition-colors shadow-[var(--shadow-soft)]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Clapperboard className="h-4 w-4 text-[var(--accent-tech)]" aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    AI WORKFLOW // 小说与分镜流
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  AI 小说与影视分镜工作流
                </h2>
              </div>

              <HoverPrefetchLink
                href="/workflow"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)]"
              >
                <span>进入工作台</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </HoverPrefetchLink>
            </div>

            <div className="grid grid-cols-5 gap-1.5" role="tablist" aria-label="AI 工作流环节预览">
              {WORKFLOW_PIPELINE.map((item, idx) => {
                const selected = activeStep === idx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveStep(idx)}
                    className={`rounded-[8px] border px-2 py-2 text-left transition-colors cursor-pointer ${
                      selected
                        ? "border-[var(--accent-tech)]/60 bg-[var(--surface-elevated)] text-[var(--text-primary)]"
                        : "border-[var(--border-subtle)] bg-[var(--surface-recessed)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span className="block text-[11px] font-mono text-[var(--accent-tech)] tabular-nums">
                      {item.step}
                    </span>
                    <span className="mt-0.5 block text-xs font-medium truncate">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[var(--text-primary)] truncate">
                  STEP {selectedPipeline.step} · {selectedPipeline.name}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-live)]" aria-hidden="true" />
                  SSE 流式就绪
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {selectedPipeline.detail}
              </p>
              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs font-mono text-[var(--text-secondary)]">
                <span className="truncate">
                  SHOT-01 · 35mm 特写 · 暴雨急诊室 · 16:9
                </span>
                <span className="rounded-[5px] bg-[var(--surface-card)] border border-[var(--border-default)] px-1.5 py-0.5 text-[11px] text-[var(--accent-tech)] shrink-0">
                  24fps
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>多小说云端书架 · 断点续传 · 去 AI 味精修</span>
            <HoverPrefetchLink href="/workflow" className="font-mono text-[var(--accent-tech)] hover:underline shrink-0 ml-2">
              /workflow
            </HoverPrefetchLink>
          </div>
        </article>

        {/* BENTO 4: 前沿实验室 (6 cols) */}
        <article className="lg:col-span-6 flex flex-col justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6 hover:border-[var(--border-hover)] transition-colors shadow-[var(--shadow-soft)]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-[var(--status-live)]" aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    PLAYABLE LABS // 9款空间与AI实验
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  前沿实验室
                </h2>
              </div>

              <HoverPrefetchLink
                href="/experiments"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)]"
              >
                <span>全部 9 款</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </HoverPrefetchLink>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {FEATURED_LABS.map((lab) => {
                const Icon = lab.icon;
                return (
                  <HoverPrefetchLink
                    key={lab.href}
                    href={lab.href}
                    className="group flex items-center justify-between gap-2.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-3 hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)] transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] group-hover:text-[var(--accent-tech)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--text-primary)] truncate">{lab.title}</p>
                        <p className="text-xs font-mono text-[var(--text-muted)] truncate">{lab.tag}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--accent-tech)] shrink-0" aria-hidden="true" />
                  </HoverPrefetchLink>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>流体力学 · 黑客终端 · AI 小镇 · 街景探案 · 鹈鹕盲测</span>
            <HoverPrefetchLink href="/experiments" className="font-mono text-[var(--accent-tech)] hover:underline shrink-0 ml-2">
              /experiments
            </HoverPrefetchLink>
          </div>
        </article>

        {/* BENTO 5: 项目案例 (6 cols) */}
        <article className="lg:col-span-6 flex flex-col justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6 hover:border-[var(--border-hover)] transition-colors shadow-[var(--shadow-soft)]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FolderGit2 className="h-4 w-4 text-[var(--accent-tech)]" aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    CASE STUDIES // 工程项目案例
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  项目案例精选
                </h2>
              </div>

              <HoverPrefetchLink
                href="/projects"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)]"
              >
                <span>全部案例</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </HoverPrefetchLink>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)]">
              {projects.length === 0 ? (
                <p className="p-4 text-xs text-[var(--text-secondary)]">暂无已发布项目案例</p>
              ) : (
                projects.map((proj) => (
                  <HoverPrefetchLink
                    key={proj.slug}
                    href={`/projects/${proj.slug}`}
                    className="group flex items-center justify-between gap-3 px-3.5 py-3 hover:bg-[var(--surface-elevated)] transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-[5px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2 py-0.5 text-[11px] font-mono text-[var(--accent-tech)] shrink-0">
                          {proj.type}
                        </span>
                        <span className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] truncate">
                          {proj.title}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)] truncate">
                        {proj.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="hidden sm:inline text-xs font-mono text-[var(--text-muted)] tabular-nums">
                        {proj.year}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--accent-tech)]" aria-hidden="true" />
                    </div>
                  </HoverPrefetchLink>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>从架构设计到生产交付的端到端工程复盘</span>
            <HoverPrefetchLink href="/stack" className="font-mono text-[var(--accent-tech)] hover:underline shrink-0 ml-2">
              工具整理
            </HoverPrefetchLink>
          </div>
        </article>

        {/* BENTO 6: 技术白皮书 (6 cols) */}
        <article className="lg:col-span-6 flex flex-col justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6 hover:border-[var(--border-hover)] transition-colors shadow-[var(--shadow-soft)]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <BookOpenCheck className="h-4 w-4 text-[var(--accent-tech)]" aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    RAG KNOWLEDGE BASE // 技术白皮书
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  技术白皮书与构建日志
                </h2>
              </div>

              <HoverPrefetchLink
                href="/build-log"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)]"
              >
                <span>全部白皮书</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </HoverPrefetchLink>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)]">
              {buildLogs.map((item) => {
                const formattedDate = new Date(item.date)
                  .toLocaleDateString("en-US", { year: "numeric", month: "2-digit", day: "2-digit" })
                  .replace(/\//g, ".");

                return (
                  <HoverPrefetchLink
                    key={item.slug}
                    href={`/build-log/${item.slug}`}
                    className="group flex items-center justify-between gap-3 px-3.5 py-3 hover:bg-[var(--surface-elevated)] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="hidden sm:inline-block shrink-0 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                        {formattedDate}
                      </span>
                      <span className="shrink-0 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2 py-0.5 text-[11px] font-mono text-[var(--accent-tech)]">
                        {item.tags[0] || "LOG"}
                      </span>
                      <span className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] truncate">
                        {item.title}
                      </span>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-tech)]" aria-hidden="true" />
                  </HoverPrefetchLink>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>全量入库 MySQL + Parent-Child 分块召回溯源</span>
            <HoverPrefetchLink href="/chat" className="font-mono text-[var(--accent-tech)] hover:underline shrink-0 ml-2">
              RAG 检索
            </HoverPrefetchLink>
          </div>
        </article>

        {/* BENTO 7: 科技资讯 (6 cols) */}
        <article className="lg:col-span-6 flex flex-col justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6 hover:border-[var(--border-hover)] transition-colors shadow-[var(--shadow-soft)]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Newspaper className="h-4 w-4 text-[var(--accent-violet)]" aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    TECH RADAR // 科技资讯
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  前沿科技资讯流
                </h2>
              </div>

              <HoverPrefetchLink
                href="/news"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)]"
              >
                <span>全部资讯</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </HoverPrefetchLink>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)]">
              {newsList.length === 0 ? (
                <p className="p-4 text-xs text-[var(--text-secondary)]">暂无已发布科技资讯</p>
              ) : (
                newsList.map((news) => {
                  const formattedDate = new Date(news.date)
                    .toLocaleDateString("en-US", { year: "numeric", month: "2-digit", day: "2-digit" })
                    .replace(/\//g, ".");

                  return (
                    <HoverPrefetchLink
                      key={news.slug}
                      href={`/news/${news.slug}`}
                      className="group flex items-center justify-between gap-3 px-3.5 py-3 hover:bg-[var(--surface-elevated)] transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2.5">
                          <span className="shrink-0 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                            {formattedDate}
                          </span>
                          <span className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] truncate">
                            {news.title}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[var(--text-secondary)] truncate">
                          {news.excerpt}
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-tech)]" aria-hidden="true" />
                    </HoverPrefetchLink>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>聚焦大模型推理、Agent 协议与工程趋势</span>
            <HoverPrefetchLink href="/news" className="font-mono text-[var(--accent-tech)] hover:underline shrink-0 ml-2">
              /news
            </HoverPrefetchLink>
          </div>
        </article>

        {/* BENTO 8: 学习笔记与提示词库 (6 cols) */}
        <article className="lg:col-span-6 flex flex-col justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6 hover:border-[var(--border-hover)] transition-colors shadow-[var(--shadow-soft)]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-[var(--quant-warn)]" aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    PROMPT NOTES // 学习笔记
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  提示词工程与学习笔记
                </h2>
              </div>

              <HoverPrefetchLink
                href="/prompts"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)]"
              >
                <span>全部笔记</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </HoverPrefetchLink>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {prompts.map((item) => (
                <HoverPrefetchLink
                  key={item.id}
                  href={`/prompts#${item.id}`}
                  className="group flex flex-col justify-between rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-3 hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-[5px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2 py-0.5 text-[11px] font-mono text-[var(--accent-tech)]">
                      {item.category}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent-tech)]" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-sm font-medium text-[var(--text-primary)] truncate">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-1">
                    {item.summary}
                  </p>
                </HoverPrefetchLink>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>结构化提示词模板与视觉构图控制变量记录</span>
            <HoverPrefetchLink href="/prompts" className="font-mono text-[var(--accent-tech)] hover:underline shrink-0 ml-2">
              /prompts
            </HoverPrefetchLink>
          </div>
        </article>
      </div>

      {/* Workspace Auth Sync Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3.5 text-xs sm:text-sm shadow-[var(--shadow-soft)]">
        {mounted && user ? (
          <>
            <div className="flex items-center gap-2.5 text-[var(--text-secondary)] min-w-0">
              <UserCheck className="h-4 w-4 text-[var(--status-live)] shrink-0" aria-hidden="true" />
              <span className="truncate">
                已登录工作台账户{" "}
                <strong className="font-mono text-[var(--text-primary)]">{user.username}</strong>
                {" "}· 实盘风控账本、5 日轮动池与云端小说书架已就绪
              </span>
            </div>
            <HoverPrefetchLink
              href="/market"
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[8px] bg-[var(--cta-primary-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--cta-primary-fg)] hover:opacity-90"
            >
              <span>打开今日看板</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </HoverPrefetchLink>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--accent-tech)] shrink-0" aria-hidden="true" />
              <span>
                登录即可开启私有实盘持仓风控、独立 5 日轮动观察池、云端小说书架与专属 AI 记忆
              </span>
            </div>
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[8px] bg-[var(--cta-primary-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--cta-primary-fg)] hover:opacity-90 cursor-pointer"
            >
              <span>登录工作台</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
