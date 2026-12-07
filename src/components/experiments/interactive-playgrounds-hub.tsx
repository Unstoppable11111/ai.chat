"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Globe2,
  Droplets,
  Terminal,
  Users,
  Compass,
  Hand,
  Trophy,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  MapPin,
} from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { HoverLiftCard, StaggerGroup, StaggerItem } from "@/components/motion/studio-motion";
import { LabVisualCover } from "@/components/experiments/lab-visual-covers";

export interface PlaygroundItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  category: "3D与空间" | "物理力学" | "极客模拟" | "AI智能体" | "AI生成视觉";
  badge: string;
  techLine: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const PLAYGROUND_ITEMS: PlaygroundItem[] = [
  {
    id: "ziwei-studio",
    number: "01",
    title: "天纪 · 紫微斗数全息命盘",
    subtitle: "东方天文星盘 / 真太阳时 / 双人合盘",
    description:
      "融合倪海厦《天纪》心法与《紫微斗数全书》盘面引擎，支持真太阳时校准、四化飞星、双人合盘与流式 AI 批断。",
    category: "AI智能体",
    badge: "东方天文美学",
    techLine: "iztro · NOAA 真太阳时 · 三大古籍",
    href: "/experiments/ziwei",
    icon: Compass,
  },
  {
    id: "image-studio",
    number: "02",
    title: "AI 创意视觉工坊",
    subtitle: "FLUX 双轨生图 / 多风格预览 / 画廊管理",
    description:
      "面向创意工作的双通道生图工作台，集成专属专线、Cloudflare Workers AI 与 Pollinations 自动容灾调度。",
    category: "AI生成视觉",
    badge: "创意工作台",
    techLine: "FLUX.1 · 双通道调度 · 画廊预览",
    href: "/experiments/image-studio",
    icon: Sparkles,
  },
  {
    id: "gods-eye",
    number: "03",
    title: "上帝之眼 · 3D 空间智能",
    subtitle: "Cesium 3D · 多源 4K 遥感 · 全球定位",
    description:
      "三维数字孪生地球控制台，支持 Bing / Esri / 高德 / 国家天地图多源卫星影像切换、全球地名飞抵与精密视角 HUD。",
    category: "3D与空间",
    badge: "空间数字孪生",
    techLine: "CesiumJS · 4K 遥感瓦片 · 延迟加载",
    href: "/experiments/gods-eye",
    icon: Globe2,
  },
  {
    id: "fluid-lab",
    number: "04",
    title: "霓虹流体与物理粒子实验室",
    subtitle: "Navier-Stokes 涡流 / 多点触控 / 物理画布",
    description:
      "实时流体动力学互动艺术画布，支持粘度阻尼、涡度旋流与粒子密度调节，具备 HiDPI 校准与离屏自动休眠。",
    category: "物理力学",
    badge: "动态物理艺术",
    techLine: "2D 涡度场 · HiDPI 适配 · 视口休眠",
    href: "/experiments/fluid",
    icon: Droplets,
  },
  {
    id: "cyber-hack",
    number: "05",
    title: "赛博朋克黑客终端",
    subtitle: "CRT 终端交互 / 节点扫描 / Web Audio 声效",
    description:
      "克制精致的 CRT 命令行攻防沙盒，提供子网探测、漏洞演练、数字雨背景与移动端快捷指令交互。",
    category: "极客模拟",
    badge: "终端美学",
    techLine: "CRT 着色 · Web Audio · 纯前端沙盒",
    href: "/experiments/cyber-hack",
    icon: Terminal,
  },
  {
    id: "ai-town",
    number: "06",
    title: "AI 智能体虚拟小镇",
    subtitle: "多智能体漫游 / 实时对话 / 全镇广播",
    description:
      "自主智能体像素社区，居民在建筑间穿梭、相遇对话，支持地图缩放平移、点击私聊与全镇广播事件联动。",
    category: "AI智能体",
    badge: "智能体世界",
    techLine: "Canvas 2D · 自主寻路 · 昼夜系统",
    href: "/experiments/ai-town",
    icon: Users,
  },
  {
    id: "geo-detective",
    number: "07",
    title: "地理大侦探 · 街景寻踪",
    subtitle: "实景线索勘查 / 世界地图插旗 / 球面测距",
    description:
      "观察世界各地实景照片中的植被、建筑与路牌细节，在矢量世界地图上标注位置并计算大圆距离得分。",
    category: "3D与空间",
    badge: "街景探索",
    techLine: "Haversine 测距 · 世界矢量地图",
    href: "/experiments/geo-detective",
    icon: MapPin,
  },
  {
    id: "gesture-system",
    number: "08",
    title: "手势识别与 3D 粒子空间",
    subtitle: "Three.js 粒子场 / 摄像头追踪 / 音频律动",
    description:
      "支持 6 种三维粒子形态与实时音乐频谱共振，可按需开启摄像头手势引力追踪，或无缝使用多点触控交互。",
    category: "物理力学",
    badge: "实时 3D 粒子",
    techLine: "Three.js · 按需相机授权 · 触控降级",
    href: "/gesture",
    icon: Hand,
  },
  {
    id: "pelican-arena",
    number: "09",
    title: "鹈鹕跨模型盲测竞技场",
    subtitle: "5 大前沿模型 / SVG 动画盲测 / 沙箱隔离",
    description:
      "以“鹈鹕骑自行车”统一高难度提示词，对 DeepSeek、Kimi、GPT、星河与 Grok 的矢量动画作品进行隔离盲测对比。",
    category: "AI智能体",
    badge: "创意盲测",
    techLine: "iframe 严格沙箱 · 双盲投票 · 源码横评",
    href: "/experiments/pelican",
    icon: Trophy,
  },
];

const CATEGORIES = ["全部", "AI生成视觉", "3D与空间", "物理力学", "极客模拟", "AI智能体"] as const;

export function InteractivePlaygroundsHub() {
  const [activeCategory, setActiveCategory] = useState<string>("全部");
  const reduceMotion = useReducedMotion();

  const featuredLead = PLAYGROUND_ITEMS[0]; // 天纪紫微
  const featuredSide = PLAYGROUND_ITEMS[2]; // 上帝之眼

  const filteredPlaygrounds = PLAYGROUND_ITEMS.filter((item) => {
    if (activeCategory === "全部") return true;
    return item.category === activeCategory;
  });

  return (
    <section className="mb-14 space-y-10">
      {/* 精选实验项目（非对称 7:5 策展聚焦） */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
            Curated Highlights · 精选实验项目
          </p>
          <span className="text-xs text-[var(--text-muted)] hidden sm:inline">
            独立路由拆分 · 按需初始化重型图形引擎
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Lead Highlight: Ziwei Astrolabe */}
          <HoverLiftCard className="lg:col-span-7">
            <HoverPrefetchLink
              href={featuredLead.href}
              className="group grid h-full grid-cols-1 sm:grid-cols-12 overflow-hidden rounded-[26px] border border-[color-mix(in_srgb,var(--accent-gold)_28%,var(--border-subtle))] bg-[var(--surface-ivory)] shadow-[var(--shadow-soft)] hover:border-[var(--accent-gold)] transition-colors"
            >
              <div className="sm:col-span-6 relative min-h-[210px] border-b sm:border-b-0 sm:border-r border-[var(--border-subtle)]">
                <LabVisualCover id={featuredLead.id} />
              </div>
              <div className="sm:col-span-6 flex flex-col justify-between p-6">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                      {featuredLead.badge}
                    </span>
                    <span className="font-mono text-[var(--text-muted)]">{featuredLead.number}</span>
                  </div>
                  <h2 className="text-xl font-semibold tracking-[-0.015em] text-[var(--text-primary)] group-hover:text-[var(--accent-bronze)] transition-colors">
                    {featuredLead.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {featuredLead.description}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)]">
                  <span>进入东方天文星盘</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </div>
              </div>
            </HoverPrefetchLink>
          </HoverLiftCard>

          {/* Secondary Highlight: God's Eye 3D */}
          <HoverLiftCard className="lg:col-span-5">
            <HoverPrefetchLink
              href={featuredSide.href}
              className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-sky-500/20 bg-[#0c1322] text-white shadow-[var(--shadow-panel)] hover:border-sky-400/45 transition-colors"
            >
              <div className="relative h-44 w-full border-b border-white/10">
                <LabVisualCover id={featuredSide.id} />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-sky-300 font-medium">{featuredSide.badge}</span>
                    <span className="font-mono text-white/50">{featuredSide.number}</span>
                  </div>
                  <h2 className="text-lg font-semibold text-white group-hover:text-sky-200 transition-colors">
                    {featuredSide.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-300 line-clamp-2">
                    {featuredSide.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between pt-3 border-t border-white/10 text-xs font-medium text-sky-200">
                  <span>启动空间数字孪生</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </div>
              </div>
            </HoverPrefetchLink>
          </HoverLiftCard>
        </div>
      </div>

      {/* 分类筛选与全部 9 款互动实验矩阵 */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <p className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-[0.18em] mb-1">
              9 Interactive Experiments
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
              全部分类实验索引
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 p-1 rounded-[14px] bg-[var(--surface-recessed)] border border-[var(--border-subtle)]"
            role="tablist"
            aria-label="实验室分类筛选"
          >
            {CATEGORIES.map((cat) => {
              const selected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(cat)}
                  className={`relative px-3.5 py-1.5 rounded-[10px] text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? "text-[var(--cta-primary-fg)] font-semibold"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {selected && !reduceMotion && (
                    <motion.span
                      layoutId="lab-filter-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-[10px] bg-[var(--cta-primary-bg)]"
                    />
                  )}
                  {selected && reduceMotion && (
                    <span className="absolute inset-0 rounded-[10px] bg-[var(--cta-primary-bg)]" />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        <StaggerGroup key={activeCategory} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlaygrounds.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.id}>
                <HoverLiftCard className="h-full">
                  <HoverPrefetchLink
                    href={item.href}
                    className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-soft)] hover:border-[var(--border-hover)] hover:shadow-[var(--shadow-panel)] transition-all"
                  >
                    {/* Bespoke Visual Cover */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border-subtle)]">
                      <LabVisualCover id={item.id} compact />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-black/10 dark:border-white/15 bg-white/85 dark:bg-black/65 backdrop-blur-md px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] dark:text-white">
                        <Icon className="h-3 w-3 text-[var(--accent-tech)]" aria-hidden="true" />
                        <span>{item.badge}</span>
                      </div>
                      <span className="absolute top-3 right-3 rounded-full bg-black/55 backdrop-blur-md px-2 py-0.5 font-mono text-[10px] text-white/90">
                        {item.number}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div className="space-y-2">
                        <p className="text-[11px] font-medium text-[var(--text-muted)]">
                          {item.category} · {item.subtitle}
                        </p>
                        <h3 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-[11px] text-[var(--text-muted)] truncate">
                          {item.techLine}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)]">
                          <span>进入</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </HoverPrefetchLink>
                </HoverLiftCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
