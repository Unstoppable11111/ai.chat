"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import {
  Trophy,
  Sparkles,
  ExternalLink,
  Maximize2,
  Shuffle,
  Code,
  Zap,
  Palette,
  Laugh,
  RotateCw,
  X,
  Layers,
  Award,
  ChevronLeft,
  ChevronRight,
  Play,
} from "lucide-react";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

export interface ModelEntry {
  id: string;
  name: string;
  provider: string;
  country: "CN" | "US";
  flag: string;
  countryName: string;
  src: string;
  lines: number;
  sizeKB: number;
  title: string;
  features: string[];
  critique: string;
  defaultBadge: string;
}

export const MODELS: ModelEntry[] = [
  {
    id: "deepseek",
    name: "DeepSeek",
    provider: "深度求索 (DeepSeek)",
    country: "CN",
    flag: "🇨🇳",
    countryName: "国内模型",
    src: "/deepseek.html",
    lines: 285,
    sizeKB: 13.2,
    title: "鹈鹕骑自行车 · 2D动画",
    features: ["多层次路面景深", "脚踏板曲柄联动", "拟态悬浮卡片舞台"],
    critique:
      "结构规整，腿部关节与脚踏板在圆周运动中保持了合理的物理连杆关系，路面标线后退动效增强了行进速度感。",
    defaultBadge: "最佳机械连杆",
  },
  {
    id: "kimi",
    name: "Kimi",
    provider: "月之暗面 (Moonshot AI)",
    country: "CN",
    flag: "🇨🇳",
    countryName: "国内模型",
    src: "/kimi.html",
    lines: 270,
    sizeKB: 16.2,
    title: "骑自行车的鹈鹕 · SVG 动画",
    features: ["暗夜舞台质感", "渐变羽毛纹理", "平滑车轮辐条动量"],
    critique:
      "画风精细度高。深色舞台下的层次对比清晰，鹈鹕身体、大喙、车把与辐条细节均刻画得较为完整。",
    defaultBadge: "高精细画工",
  },
  {
    id: "gpt",
    name: "GPT",
    provider: "OpenAI",
    country: "US",
    flag: "🇺🇸",
    countryName: "国外模型",
    src: "/gpt.html",
    lines: 142,
    sizeKB: 10.1,
    title: "鹈鹕的海边骑行",
    features: ["沙滩椰树场景", "波浪起伏动效", "海滨氛围感全景"],
    critique:
      "场景化理解能力出众。除主体鹈鹕与自行车外，自主补充了烈日、椰树与波浪背景，叙事趣味性强。",
    defaultBadge: "最佳情境构建",
  },
  {
    id: "gemini",
    name: "星河",
    provider: "匿名参赛模型",
    country: "US",
    flag: "🇺🇸",
    countryName: "国外模型",
    src: "/gemini.html",
    lines: 498,
    sizeKB: 20.2,
    title: "竞速破风鹈鹕 · 2D动力学",
    features: ["逆向动力学踏板连杆", "弹性喉囊微颤", "复古风镜与视差破风"],
    critique:
      "双足踏板曲柄实现 360° 圆周闭环踩踏，半透明喉囊具备微颤弹性，配合地面飞掠标线兼备严谨度与生命力。",
    defaultBadge: "最佳动力学联动",
  },
  {
    id: "grok",
    name: "Grok",
    provider: "xAI",
    country: "US",
    flag: "🇺🇸",
    countryName: "国外模型",
    src: "/grok.html",
    lines: 52,
    sizeKB: 2.0,
    title: "鹈鹕骑车",
    features: ["极简代码 (仅 52 行)", "幽默夸张长喙", "纯几何极简矢量"],
    critique:
      "纯粹的极简主义解构风格。以约 50 行代码勾勒鹈鹕长嘴与自行车的几何轮廓，轻巧直观且充满幽默感。",
    defaultBadge: "极简代码整活",
  },
];

const UNIFIED_PROMPT = "创建一个HTML，内容是SVG绘制一个鹈鹕骑自行车的2D动画";

const FUN_TAGS = [
  { id: "art", label: "最佳画工", icon: Palette },
  { id: "motion", label: "丝滑动态", icon: Zap },
  { id: "humor", label: "幽默抽象", icon: Laugh },
  { id: "code", label: "极简工程", icon: Code },
];

/**
 * 视口感知的严格沙盒 iframe（避免首屏同时运行 5 个重型 SVG/JS 动画）
 */
function LazySandboxFrame({
  src,
  title,
  eager = false,
  interactive = false,
}: {
  src: string;
  title: string;
  eager?: boolean;
  interactive?: boolean;
}) {
  const holderRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(eager);

  useEffect(() => {
    if (shouldMount) return;
    const el = holderRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setShouldMount(true), 0);
      return () => window.clearTimeout(timer);
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldMount(true);
          obs.disconnect();
        }
      },
      { rootMargin: "140px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [shouldMount]);

  return (
    <div ref={holderRef} className="relative w-full h-full bg-[var(--surface-recessed)]">
      {shouldMount ? (
        <iframe
          src={src}
          title={title}
          className={cn(
            "w-full h-full border-0 select-none",
            !interactive && "pointer-events-none"
          )}
          sandbox="allow-scripts"
          loading="lazy"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
          <Play className="h-5 w-5 text-[var(--accent-bronze)]" aria-hidden="true" />
          <span>滚动至视口自动加载动画沙箱</span>
        </div>
      )}
    </div>
  );
}

export function PelicanArena() {
  const [activeTab, setActiveTab] = useState<"gallery" | "battle" | "specs">("gallery");
  const [fullscreenModel, setFullscreenModel] = useState<ModelEntry | null>(null);

  const [battlePair, setBattlePair] = useState<[ModelEntry, ModelEntry]>(() => [
    MODELS[0],
    MODELS[2],
  ]);
  const [revealed, setRevealed] = useState(false);
  const [userChoice, setUserChoice] = useState<string | null>(null);
  const [battleStats, setBattleStats] = useState<Record<string, number>>({});
  const [tagVotes, setTagVotes] = useState<Record<string, Record<string, number>>>({});

  // 异步恢复 localStorage，避免 SSR 水合不一致且符合 React 19 ESLint 规范
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedBattle = localStorage.getItem("chenyc_pelican_battle_stats");
        if (savedBattle) setBattleStats(JSON.parse(savedBattle) as Record<string, number>);
        const savedVotes = localStorage.getItem("chenyc_pelican_votes");
        if (savedVotes)
          setTagVotes(JSON.parse(savedVotes) as Record<string, Record<string, number>>);
      } catch {
        // 忽略本地存储读取异常
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!fullscreenModel) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFullscreenModel(null);
      } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const idx = MODELS.findIndex((m) => m.id === fullscreenModel.id);
        const nextIdx =
          e.key === "ArrowRight"
            ? (idx + 1) % MODELS.length
            : (idx - 1 + MODELS.length) % MODELS.length;
        setFullscreenModel(MODELS[nextIdx]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fullscreenModel]);

  const handleVoteTag = (modelId: string, tagId: string) => {
    setTagVotes((prev) => {
      const modelVotes = prev[modelId] || {};
      const updated = {
        ...prev,
        [modelId]: {
          ...modelVotes,
          [tagId]: (modelVotes[tagId] || 0) + 1,
        },
      };
      try {
        localStorage.setItem("chenyc_pelican_votes", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const pickNewBattle = () => {
    const shuffled = [...MODELS].sort(() => Math.random() - 0.5);
    setBattlePair([shuffled[0], shuffled[1]]);
    setRevealed(false);
    setUserChoice(null);
  };

  const handleVoteBattle = (chosenId: string) => {
    setUserChoice(chosenId);
    setRevealed(true);
    setBattleStats((prev) => {
      const updated = { ...prev, [chosenId]: (prev[chosenId] || 0) + 1 };
      try {
        localStorage.setItem("chenyc_pelican_battle_stats", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const tabs: Array<{
    id: "gallery" | "battle" | "specs";
    label: string;
    badge?: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "gallery", label: "五模全景画廊", badge: "5", icon: Layers },
    { id: "battle", label: "1v1 匿名盲测", badge: "PK", icon: Shuffle },
    { id: "specs", label: "工程规格对比", icon: Award },
  ];

  return (
    <div className="w-full space-y-8">
      <section className="rounded-[24px] border border-[color-mix(in_srgb,var(--accent-gold)_28%,var(--border-subtle))] bg-[var(--surface-ivory)] p-6 sm:p-7 shadow-[var(--shadow-soft)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--accent-gold)]/12 px-3 py-0.5 text-xs font-medium text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                统一盲测提示词
              </span>
              <span className="rounded-full bg-[var(--surface-recessed)] px-2.5 py-0.5 text-[11px] font-mono text-[var(--text-secondary)]">
                5 款模型 · Zero-Shot SVG
              </span>
            </div>

            <h2
              data-testid="pelican-prompt-heading"
              className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text-primary)] font-mono"
            >
              &ldquo;{UNIFIED_PROMPT}&rdquo;
            </h2>

            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-3xl">
              「鹈鹕骑自行车」考验模型对生物解剖特征（巨喙喉囊）、机械曲柄连杆（脚踏圆周联动）以及矢量动画协同渲染的综合能力。全部预览均运行在严格的{" "}
              <code className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--surface-recessed)]">
                sandbox=&quot;allow-scripts&quot;
              </code>{" "}
              独立沙箱中。
            </p>
          </div>

          <div className="shrink-0">
            <CopyButton value={UNIFIED_PROMPT} label="复制统一提示词" />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="inline-flex flex-wrap rounded-2xl bg-[var(--surface-recessed)] p-1 border border-[var(--border-subtle)]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer",
                  active ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="pelican-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-[var(--surface-card)] shadow-xs border border-[var(--border-subtle)]"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 text-[var(--accent-bronze)]" aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
                {tab.badge && (
                  <span className="relative z-10 rounded-full bg-[var(--surface-recessed)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-secondary)]">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <span className="text-xs font-mono text-[var(--text-muted)]">
          投票与盲测战绩保存在当前浏览器本地
        </span>
      </div>

      {activeTab === "gallery" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MODELS.map((model) => {
            const votes = tagVotes[model.id] || {};
            const totalVotes = Object.values(votes).reduce((a, b) => a + b, 0);

            return (
              <article
                key={model.id}
                className="group flex flex-col rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-soft)] hover:border-[var(--border-hover)] transition-colors overflow-hidden"
              >
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg shrink-0" title={model.countryName}>
                      {model.flag}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-semibold text-[var(--text-primary)] text-sm">
                          {model.name}
                        </h3>
                        <span className="text-[10px] font-mono text-[var(--text-muted)]">
                          {model.lines} 行
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">
                        {model.provider}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setFullscreenModel(model)}
                      className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-recessed)] cursor-pointer"
                      title="全屏赏析"
                      aria-label={`全屏查看 ${model.name}`}
                    >
                      <Maximize2 className="h-4 w-4" />
                    </button>
                    <a
                      href={model.src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--accent-tech)] hover:bg-[var(--surface-recessed)]"
                      title="新窗口打开静态作品"
                      aria-label={`新窗口打开 ${model.name}`}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </div>

                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--border-subtle)]">
                  <LazySandboxFrame src={model.src} title={`${model.name} - 鹈鹕骑车`} />
                  <button
                    type="button"
                    onClick={() => setFullscreenModel(model)}
                    className="absolute inset-0 bg-transparent hover:bg-black/10 transition-colors cursor-pointer flex items-center justify-center group/btn"
                    aria-label={`放大预览 ${model.name} 作品`}
                  >
                    <span className="opacity-0 group-hover/btn:opacity-100 rounded-full bg-[var(--surface-card)]/95 border border-[var(--border-default)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-md transition-opacity flex items-center gap-1.5">
                      <Maximize2 className="h-3.5 w-3.5 text-[var(--accent-tech)]" />
                      全屏预览
                    </span>
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      {model.features.map((f, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-[var(--surface-recessed)] text-[10px] font-medium text-[var(--text-secondary)]"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {model.critique}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>趣味投票</span>
                      <span className="font-mono tabular-nums">{totalVotes} 票</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {FUN_TAGS.map((tag) => {
                        const Icon = tag.icon;
                        const count = votes[tag.id] || 0;
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() => handleVoteTag(model.id, tag.id)}
                            className={cn(
                              "flex items-center justify-between px-2.5 py-1.5 rounded-xl border text-[11px] font-medium transition-colors cursor-pointer",
                              count > 0
                                ? "border-[var(--accent-gold)]/45 bg-[var(--accent-gold)]/10 text-[var(--text-primary)]"
                                : "border-[var(--border-subtle)] bg-[var(--surface-recessed)] text-[var(--text-secondary)] hover:border-[var(--border-hover)]"
                            )}
                          >
                            <span className="flex items-center gap-1.5">
                              <Icon className="h-3 w-3" aria-hidden="true" />
                              <span>{tag.label}</span>
                            </span>
                            <span className="font-mono text-[10px] tabular-nums">{count}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activeTab === "battle" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[var(--surface-ivory)] border border-[color-mix(in_srgb,var(--accent-gold)_30%,var(--border-subtle))]">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-gold)]/20 text-[var(--accent-bronze)]">
                <Shuffle className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold text-[var(--text-primary)] text-sm">
                  匿名盲测对决 (Blind Arena)
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  模型身份已隐去，请仅凭动态流畅度与结构合理性投票，投票后即刻翻牌揭晓。
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={pickNewBattle}
              className="btn-studio-secondary px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>随机换一组</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {battlePair.map((model, idx) => {
              const label = idx === 0 ? "选手 A" : "选手 B";
              const isSelected = userChoice === model.id;

              return (
                <div
                  key={`${model.id}-${idx}`}
                  className={cn(
                    "flex flex-col rounded-[24px] border bg-[var(--surface-card)] shadow-[var(--shadow-soft)] overflow-hidden transition-all",
                    isSelected
                      ? "ring-2 ring-[var(--accent-tech)] border-[var(--accent-tech)]"
                      : "border-[var(--border-subtle)]"
                  )}
                >
                  <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--text-primary)] text-[var(--surface-canvas)] font-mono text-xs font-bold">
                        {idx === 0 ? "A" : "B"}
                      </span>
                      {revealed ? (
                        <div className="flex items-center gap-2">
                          <span>{model.flag}</span>
                          <span className="font-semibold text-[var(--text-primary)] text-sm">
                            {model.name}
                          </span>
                          <span className="text-[11px] rounded-full bg-[var(--surface-recessed)] px-2 py-0.5 text-[var(--text-secondary)]">
                            {model.countryName}
                          </span>
                        </div>
                      ) : (
                        <span className="font-semibold text-[var(--text-primary)] text-sm">
                          神秘模型 {label}
                        </span>
                      )}
                    </div>

                    {revealed && (
                      <a
                        href={model.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[var(--accent-tech)] hover:underline inline-flex items-center gap-1"
                      >
                        <span>独立打开</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="relative aspect-[4/3] w-full border-b border-[var(--border-subtle)]">
                    <LazySandboxFrame src={model.src} title={`盲测 ${label}`} eager />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    {revealed ? (
                      <div className="space-y-2.5">
                        <div className="p-3 rounded-xl bg-[var(--surface-recessed)] border border-[var(--border-subtle)] space-y-1">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-medium text-[var(--text-primary)]">
                              {model.provider}
                            </span>
                            <span className="font-mono text-[var(--text-muted)]">
                              {model.lines} 行 · {model.sizeKB} KB
                            </span>
                          </div>
                          <p className="text-xs text-[var(--text-secondary)]">{model.critique}</p>
                        </div>
                        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] px-1">
                          <span>累计盲测胜场</span>
                          <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                            {battleStats[model.id] || 0} 票
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="py-2 text-center text-xs text-[var(--text-muted)]">
                        观察两侧动作连贯度、脚踏曲柄与轮廓构图
                      </p>
                    )}

                    <button
                      type="button"
                      disabled={revealed}
                      onClick={() => handleVoteBattle(model.id)}
                      className={cn(
                        "w-full py-2.5 px-4 rounded-xl font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer",
                        revealed
                          ? isSelected
                            ? "bg-[var(--accent-tech)] text-white"
                            : "bg-[var(--surface-recessed)] text-[var(--text-muted)] cursor-not-allowed"
                          : "btn-studio-primary"
                      )}
                    >
                      <Trophy className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {revealed
                          ? isSelected
                            ? "已投票给此作品 ✓"
                            : "未选此项"
                          : `投票给 ${label}`}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "specs" && (
        <div className="overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-soft)]">
          <div className="p-5 border-b border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
            <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
              5 款模型 SVG 动画实现规格对比
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              统一 Zero-Shot 提示词下的代码规模、体积开销与运动学表现横向对照。
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[var(--surface-recessed)] text-[var(--text-muted)] font-mono text-[11px] uppercase border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="px-5 py-3">模型</th>
                  <th className="px-5 py-3">阵营</th>
                  <th className="px-5 py-3">代码行数</th>
                  <th className="px-5 py-3">文件体积</th>
                  <th className="px-5 py-3">核心风格</th>
                  <th className="px-5 py-3">综合评语</th>
                  <th className="px-5 py-3 text-right">独立作品</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                {MODELS.map((m) => (
                  <tr key={m.id} className="hover:bg-[var(--surface-elevated)] transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      <span className="mr-1.5">{m.flag}</span>
                      {m.name}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="rounded-full bg-[var(--surface-recessed)] px-2.5 py-0.5 text-[11px] font-medium">
                        {m.countryName}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums whitespace-nowrap">
                      {m.lines} 行
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums whitespace-nowrap">
                      {m.sizeKB} KB
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-[var(--text-primary)]">
                      {m.defaultBadge}
                    </td>
                    <td className="px-5 py-3.5 text-xs max-w-xs">{m.critique}</td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <a
                        href={m.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-tech)] hover:underline"
                      >
                        <span>预览</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {fullscreenModel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6"
          onClick={() => setFullscreenModel(null)}
        >
          <div
            className="relative flex flex-col w-full max-w-5xl h-[86vh] rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">{fullscreenModel.flag}</span>
                <div>
                  <h3 className="font-semibold text-[var(--text-primary)] text-sm sm:text-base">
                    {fullscreenModel.name} · {fullscreenModel.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {fullscreenModel.provider} · {fullscreenModel.lines} 行 · {fullscreenModel.sizeKB} KB
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const idx = MODELS.findIndex((m) => m.id === fullscreenModel.id);
                    setFullscreenModel(MODELS[(idx - 1 + MODELS.length) % MODELS.length]);
                  }}
                  className="p-2 rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="上一个模型"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const idx = MODELS.findIndex((m) => m.id === fullscreenModel.id);
                    setFullscreenModel(MODELS[(idx + 1) % MODELS.length]);
                  }}
                  className="p-2 rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="下一个模型"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFullscreenModel(null)}
                  className="p-2 rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="关闭全屏预览"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 w-full">
              <LazySandboxFrame
                key={fullscreenModel.id}
                src={fullscreenModel.src}
                title={`${fullscreenModel.name} 全屏演示`}
                eager
                interactive
              />
            </div>

            <div className="flex items-center justify-between gap-2 px-5 py-3 border-t border-[var(--border-subtle)] bg-[var(--surface-elevated)] overflow-x-auto no-scrollbar">
              <span className="text-xs text-[var(--text-muted)] hidden sm:inline shrink-0">
                支持方向键 ← / → 切换作品，Esc 关闭
              </span>
              <div className="flex items-center gap-1.5">
                {MODELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setFullscreenModel(m)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 cursor-pointer transition-colors",
                      m.id === fullscreenModel.id
                        ? "bg-[var(--text-primary)] text-[var(--surface-canvas)]"
                        : "bg-[var(--surface-recessed)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    {m.flag} {m.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
