"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, Bot, Compass } from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { AnimatedMetric, useIsCoarsePointer } from "@/components/motion/studio-motion";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion-config";
import { StudioHeroArt } from "@/components/home/editorial/studio-hero-art";
import { fetchPublicMarketSummary, type PublicMarketPulse } from "@/lib/client-cache";

export interface HeroStats {
  buildLogCount: number;
  projectCount: number;
  experimentCount: number;
  newsCount: number;
}

const CAPABILITIES = [
  "A股量化投研",
  "AI 创作工作流",
  "创意技术实验",
  "全栈工程实践",
] as const;

export function EditorialHero({
  stats,
  statsSlot,
}: {
  stats?: HeroStats;
  statsSlot?: React.ReactNode;
}) {
  const [pulse, setPulse] = useState<PublicMarketPulse | null>(null);
  const reduceMotion = useReducedMotion();
  const isCoarse = useIsCoarsePointer();

  useEffect(() => {
    let ignore = false;
    void fetchPublicMarketSummary().then((data) => {
      if (!ignore && data) setPulse(data);
    });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section className="container-shell pt-3 pb-10 sm:pt-5 sm:pb-14 lg:pb-16">
      {/* Masthead Hairline */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5 text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-gold)]" aria-hidden="true" />
          <span>Independent Digital Technology &amp; Creative Engineering Studio</span>
        </span>
        <span className="hidden sm:inline font-mono">Shenzhen · Build · Experiment · Record</span>
      </div>

      {/* Monumental Brand Wordmark (Immediate LCP visibility) */}
      <div className="pt-3.5 pb-4 sm:pt-4 sm:pb-5 border-b border-[var(--border-subtle)]">
        <h1
          aria-label="CHEN TECH STUDIO"
          style={{ fontSize: "clamp(2.4rem, 5.8vw, 4.9rem)" }}
          className="flex flex-wrap items-baseline gap-x-3 sm:gap-x-5 leading-[0.95] tracking-[-0.04em] text-[var(--text-primary)] select-none"
        >
          <span className="font-semibold">CHEN TECH</span>
          <span className="font-editorial italic font-normal text-[var(--text-secondary)]">
            Studio
          </span>
        </h1>
      </div>

      {/* 5:7 Asymmetric Editorial Composition */}
      <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center lg:gap-9">
        {/* Left 5 Cols: Positioning, Capabilities & Actions */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0.9, y: isCoarse ? 4 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE.emphasized }}
          className="lg:col-span-5 flex flex-col justify-between space-y-6"
        >
          <div className="space-y-4">
            <h2 className="text-2xl sm:text-[1.9rem] font-semibold leading-[1.3] tracking-[-0.02em] text-[var(--text-primary)] [text-wrap:balance]">
              独立数字科技与创意工程工作室。
            </h2>
            <p className="text-sm sm:text-[15px] leading-[1.78] text-[var(--text-secondary)]">
              在算法严谨度与现代东方设计美学之间构建真实运行的数字作品——覆盖量化风控引擎、多阶段 AI 影视分镜工作流与 9 项交互式前沿技术实验。
            </p>
          </div>

          {/* Four Core Capabilities Strip */}
          <div className="grid grid-cols-2 gap-2">
            {CAPABILITIES.map((cap, idx) => (
              <motion.div
                key={cap}
                initial={reduceMotion ? false : { opacity: 0.65, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: MOTION_DURATION.fast,
                  delay: reduceMotion ? 0 : 0.04 + idx * 0.04,
                  ease: MOTION_EASE.standard,
                }}
                className="flex items-center gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)]"
              >
                <span className="font-mono text-[10px] text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                  0{idx + 1}
                </span>
                <span className="truncate">{cap}</span>
              </motion.div>
            ))}
          </div>

          {/* Restrained Primary & Secondary Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="#products"
              className="btn-studio-primary min-h-[44px] px-5 py-2.5 text-sm shadow-[var(--shadow-soft)]"
            >
              <span>浏览核心产品</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <HoverPrefetchLink
              href="/experiments"
              className="btn-studio-secondary min-h-[44px] px-4 py-2.5 text-sm"
            >
              <Compass className="h-4 w-4 text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]" aria-hidden="true" />
              <span>创意实验室</span>
            </HoverPrefetchLink>

            <HoverPrefetchLink
              href="/chat"
              className="btn-studio-secondary min-h-[44px] px-4 py-2.5 text-sm"
            >
              <Bot className="h-4 w-4 text-[var(--accent-tech)]" aria-hidden="true" />
              <span>AI 助手</span>
            </HoverPrefetchLink>
          </div>

          {/* Quiet Colophon Stats with Scroll-Triggered Number Ticker */}
          {statsSlot ?? (stats ? (
            <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-muted)]">
              <HoverPrefetchLink href="/build-log" className="hover:text-[var(--text-primary)] transition-colors">
                <AnimatedMetric
                  value={stats.buildLogCount}
                  className="font-mono font-semibold text-[var(--text-primary)]"
                />{" "}
                篇技术白皮书
              </HoverPrefetchLink>
              <span aria-hidden="true" className="opacity-35">·</span>
              <HoverPrefetchLink href="/projects" className="hover:text-[var(--text-primary)] transition-colors">
                <AnimatedMetric
                  value={stats.projectCount}
                  className="font-mono font-semibold text-[var(--text-primary)]"
                />{" "}
                项精选作品
              </HoverPrefetchLink>
              <span aria-hidden="true" className="opacity-35">·</span>
              <HoverPrefetchLink href="/experiments" className="hover:text-[var(--text-primary)] transition-colors">
                <AnimatedMetric
                  value={Math.max(stats.experimentCount, 9)}
                  className="font-mono font-semibold text-[var(--text-primary)]"
                />{" "}
                项创意实验
              </HoverPrefetchLink>
            </div>
          ) : null)}
        </motion.div>

        {/* Right 7 Cols: Bespoke Orbital & Studio Showcase Art */}
        <div className="lg:col-span-7">
          <StudioHeroArt pulse={pulse} />
        </div>
      </div>
    </section>
  );
}
