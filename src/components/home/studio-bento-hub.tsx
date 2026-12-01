"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  ChevronRight,
  Clapperboard,
  Compass,
  FlaskConical,
  Globe2,
  Hand,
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
import type { BuildLogEntry } from "@/lib/types";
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

export function StudioBentoHub({ buildLogs }: { buildLogs: BuildLogEntry[] }) {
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
          badgeCls: "bg-[#F43F5E]/12 text-[#F43F5E] border-[#F43F5E]/30",
          dotCls: "bg-[#F43F5E]",
          Icon: ShieldAlert,
        }
      : light?.light === "YELLOW"
      ? {
          label: "黄灯控仓",
          badgeCls: "bg-[#F59E0B]/12 text-[#F59E0B] border-[#F59E0B]/30",
          dotCls: "bg-[#F59E0B]",
          Icon: AlertTriangle,
        }
      : {
          label: light?.label || "绿灯可做",
          badgeCls: "bg-[#10B981]/12 text-[#10B981] border-[#10B981]/30",
          dotCls: "bg-[#22C55E]",
          Icon: ShieldCheck,
        };
  const LightIcon = lightStatus.Icon;

  const selectedPipeline = WORKFLOW_PIPELINE[activeStep] ?? WORKFLOW_PIPELINE[0];

  return (
    <section className="container-shell space-y-4 pb-12">
      {/* 12-Col Bento Grid: Four Core Studio Portals */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* BENTO 1: 量化投研 (7 cols) */}
        <article className="lg:col-span-7 flex flex-col justify-between rounded-[10px] border border-white/10 bg-[#111114] p-5 hover:border-white/[0.18] transition-colors">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#F43F5E]" aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                    QUANT ARENA // A股波段与5日轮动
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-[#F4F4F5]">
                  量化投研看板
                </h2>
              </div>

              <HoverPrefetchLink
                href="/market"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-white/[0.14] bg-[#18181C] px-3 py-1.5 text-xs font-medium text-[#F4F4F5] hover:border-white/25"
              >
                <span>打开监控台</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </HoverPrefetchLink>
            </div>

            {/* 情绪红绿灯总闸门与关键盘口 */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-[8px] border border-white/[0.08] bg-[#0D0D10] p-3">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs text-[#A1A1AA]">情绪红绿灯闸门</span>
                  <span
                    role="status"
                    className={`inline-flex items-center gap-1 rounded-[4px] border px-1.5 py-0.5 text-xs font-mono font-medium ${lightStatus.badgeCls}`}
                  >
                    <LightIcon className="h-3 w-3" aria-hidden="true" />
                    <span>{lightStatus.label}</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${lightStatus.dotCls}`} aria-hidden="true" />
                  <span className="text-sm font-semibold text-[#F4F4F5] font-mono tabular-nums">
                    {pulse?.state || "情绪测算中"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#A1A1AA] font-mono tabular-nums">
                  建议仓位：{pulse?.suggested_position || "动态评估"}
                </p>
              </div>

              <div className="rounded-[8px] border border-white/[0.08] bg-[#0D0D10] p-3">
                <span className="text-xs text-[#A1A1AA] block mb-1.5">两市成交总额</span>
                <span className="text-lg font-semibold font-mono tabular-nums text-[#F4F4F5]">
                  {pulse?.turnover_label || "--"}
                </span>
                <span className="mt-1 block text-xs text-[#A1A1AA] truncate">
                  {pulse?.style || "科技成长主线"}
                </span>
              </div>

              <div className="rounded-[8px] border border-white/[0.08] bg-[#0D0D10] p-3">
                <span className="text-xs text-[#A1A1AA] block mb-1.5">多空比 (涨 / 跌)</span>
                <div className="flex items-center gap-1.5 text-lg font-semibold font-mono tabular-nums">
                  <span className="inline-flex items-center gap-0.5 text-[#F43F5E]">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    {pulse?.up_count != null ? pulse.up_count : "--"}
                  </span>
                  <span className="text-[#71717A]">/</span>
                  <span className="inline-flex items-center gap-0.5 text-[#10B981]">
                    <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                    {pulse?.down_count != null ? pulse.down_count : "--"}
                  </span>
                </div>
                <span className="mt-1 block text-xs font-mono tabular-nums text-[#A1A1AA]">
                  {pulse?.limit_up_count != null
                    ? `涨停 ${pulse.limit_up_count} · 炸板 ${pulse.broken_ratio ?? 0}%`
                    : "情绪监测中"}
                </span>
              </div>
            </div>

            <p className="rounded-[6px] border border-white/[0.06] bg-[#0D0D10] px-3 py-2 text-xs text-[#A1A1AA]">
              <span className="font-mono text-[#F4F4F5] mr-1.5">[GATE]</span>
              {light?.summary || "等待实时情绪快照加载后自动判定买点A（缩量低吸）与买点B（突破共振）放行权限。"}
            </p>
          </div>

          {/* 4个单行机制标签（替换原4张规则大卡，实现降噪） */}
          <div className="mt-4 pt-3 border-t border-white/[0.06] flex flex-wrap gap-2">
            {QUANT_PILLARS.map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/[0.08] bg-[#0D0D10] px-2.5 py-1 text-xs font-mono text-[#A1A1AA]"
              >
                <Radar className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        </article>

        {/* BENTO 2: AI 工作流 (5 cols) */}
        <article className="lg:col-span-5 flex flex-col justify-between rounded-[10px] border border-white/10 bg-[#111114] p-5 hover:border-white/[0.18] transition-colors">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Clapperboard className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                    AI WORKFLOW // 小说与分镜流
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-[#F4F4F5]">
                  AI 工作流
                </h2>
              </div>

              <HoverPrefetchLink
                href="/workflow"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-white/[0.14] bg-[#18181C] px-3 py-1.5 text-xs font-medium text-[#F4F4F5] hover:border-white/25"
              >
                <span>进入工作台</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </HoverPrefetchLink>
            </div>

            {/* 紧凑5步可切换管道步进条 */}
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
                    className={`rounded-[6px] border px-2 py-2 text-left transition-colors cursor-pointer ${
                      selected
                        ? "border-[#38BDF8]/50 bg-[#18181C] text-[#F4F4F5]"
                        : "border-white/[0.08] bg-[#0D0D10] text-[#A1A1AA] hover:border-white/20 hover:text-[#F4F4F5]"
                    }`}
                  >
                    <span className="block text-[11px] font-mono text-[#38BDF8] tabular-nums">
                      {item.step}
                    </span>
                    <span className="mt-0.5 block text-xs font-medium truncate">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 降噪后的单行分镜元数据与流式状态预览 */}
            <div className="rounded-[8px] border border-white/[0.08] bg-[#0D0D10] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[#F4F4F5] truncate">
                  STEP {selectedPipeline.step} · {selectedPipeline.name}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#A1A1AA] shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
                  SSE 流式就绪
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#A1A1AA]">
                {selectedPipeline.detail}
              </p>
              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2 text-xs font-mono text-[#A1A1AA]">
                <span className="truncate">
                  SHOT-01 · 35mm 特写 · 暴雨急诊室 · 16:9
                </span>
                <span className="rounded-[4px] bg-[#18181C] border border-white/10 px-1.5 py-0.5 text-[11px] text-[#38BDF8] shrink-0">
                  24fps
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>多小说云端书架 · 断点续传 · 去 AI 味精修</span>
            <HoverPrefetchLink href="/workflow" className="font-mono text-[#38BDF8] hover:underline shrink-0 ml-2">
              /workflow
            </HoverPrefetchLink>
          </div>
        </article>

        {/* BENTO 3: 极客工坊 (5 cols) */}
        <article className="lg:col-span-5 flex flex-col justify-between rounded-[10px] border border-white/10 bg-[#111114] p-5 hover:border-white/[0.18] transition-colors">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                    PLAYABLE LABS // 9款空间玩具
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-[#F4F4F5]">
                  极客工坊
                </h2>
              </div>

              <HoverPrefetchLink
                href="/experiments"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-white/[0.14] bg-[#18181C] px-3 py-1.5 text-xs font-medium text-[#F4F4F5] hover:border-white/25"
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
                    className="group flex items-center justify-between gap-2.5 rounded-[8px] border border-white/[0.08] bg-[#0D0D10] p-3 hover:border-white/20 hover:bg-[#18181C]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-white/10 bg-[#111114] text-[#A1A1AA] group-hover:text-[#F4F4F5]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#F4F4F5] truncate">{lab.title}</p>
                        <p className="text-xs font-mono text-[#A1A1AA] truncate">{lab.tag}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-[#A1A1AA] group-hover:text-[#38BDF8] shrink-0" aria-hidden="true" />
                  </HoverPrefetchLink>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>包含流体力学、黑客终端、AI 小镇与街景探案</span>
            <HoverPrefetchLink href="/projects" className="font-mono text-[#38BDF8] hover:underline shrink-0 ml-2">
              项目案例
            </HoverPrefetchLink>
          </div>
        </article>

        {/* BENTO 4: 技术白皮书 (7 cols) */}
        <article className="lg:col-span-7 flex flex-col justify-between rounded-[10px] border border-white/10 bg-[#111114] p-5 hover:border-white/[0.18] transition-colors">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <BookOpenCheck className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                    RAG KNOWLEDGE BASE // 技术白皮书
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-[#F4F4F5]">
                  技术白皮书与构建日志
                </h2>
              </div>

              <HoverPrefetchLink
                href="/build-log"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-white/[0.14] bg-[#18181C] px-3 py-1.5 text-xs font-medium text-[#F4F4F5] hover:border-white/25"
              >
                <span>全部白皮书</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </HoverPrefetchLink>
            </div>

            <div className="divide-y divide-white/[0.06] rounded-[8px] border border-white/[0.08] bg-[#0D0D10]">
              {buildLogs.map((item) => {
                const formattedDate = new Date(item.date)
                  .toLocaleDateString("en-US", { year: "numeric", month: "2-digit", day: "2-digit" })
                  .replace(/\//g, ".");

                return (
                  <HoverPrefetchLink
                    key={item.slug}
                    href={`/build-log/${item.slug}`}
                    className="group flex items-center justify-between gap-3 px-3.5 py-3 hover:bg-[#18181C] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="hidden sm:inline-block shrink-0 font-mono text-xs text-[#A1A1AA] tabular-nums">
                        {formattedDate}
                      </span>
                      <span className="shrink-0 rounded-[4px] border border-white/10 bg-[#111114] px-2 py-0.5 text-[11px] font-mono text-[#38BDF8]">
                        {item.tags[0] || "LOG"}
                      </span>
                      <span className="text-sm font-medium text-[#F4F4F5] group-hover:text-white truncate">
                        {item.title}
                      </span>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A1A1AA] group-hover:text-[#38BDF8]" aria-hidden="true" />
                  </HoverPrefetchLink>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>全量入库 MySQL + Parent-Child 分块召回溯源</span>
            <HoverPrefetchLink href="/chat" className="font-mono text-[#38BDF8] hover:underline shrink-0 ml-2">
              RAG 对话检索
            </HoverPrefetchLink>
          </div>
        </article>
      </div>

      {/* 账户联动状态栏 (保留登录态检查与快捷入口) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-[10px] border border-white/10 bg-[#111114] px-4 py-3.5 text-xs sm:text-sm">
        {mounted && user ? (
          <>
            <div className="flex items-center gap-2.5 text-[#A1A1AA] min-w-0">
              <UserCheck className="h-4 w-4 text-[#22C55E] shrink-0" aria-hidden="true" />
              <span className="truncate">
                已登录工作台账户{" "}
                <strong className="font-mono text-[#F4F4F5]">{user.username}</strong>
                {" "}· 实盘风控账本、5 日轮动池与云端小说书架已就绪
              </span>
            </div>
            <HoverPrefetchLink
              href="/market"
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[6px] bg-[#F4F4F5] px-3.5 py-1.5 text-xs font-semibold text-[#09090B] hover:bg-white"
            >
              <span>打开今日看板</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </HoverPrefetchLink>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2.5 text-[#A1A1AA]">
              <ShieldCheck className="h-4 w-4 text-[#38BDF8] shrink-0" aria-hidden="true" />
              <span>
                登录即可开启私有实盘持仓风控、独立 5 日轮动观察池、云端小说书架与专属 AI 记忆
              </span>
            </div>
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[6px] bg-[#F4F4F5] px-3.5 py-1.5 text-xs font-semibold text-[#09090B] hover:bg-white cursor-pointer"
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
