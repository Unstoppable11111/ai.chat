"use client";

import { ArrowRight, Bot, Command, Terminal, TrendingUp } from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { AnimatedGradientText } from "@/components/ui/animated-gradient-text";
import { NumberTicker } from "@/components/ui/number-ticker";
import { TextAnimate } from "@/components/ui/text-animate";

export interface HeroStats {
  buildLogCount: number;
  projectCount: number;
  experimentCount: number;
  newsCount: number;
}

export function HeroSection({ stats }: { stats: HeroStats }) {
  return (
    <section className="container-shell pt-8 pb-6 sm:pt-12 sm:pb-8">
      <div className="relative overflow-hidden rounded-[16px] border border-[var(--border-default)] bg-[var(--surface-card)] p-6 sm:p-8 lg:p-10 shadow-[var(--shadow-soft)]">
        {/* Subtle hairline top highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#22d3ee]/40 to-transparent"
        />

        {/* Top Studio Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="inline-flex items-center gap-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] px-3 py-1 text-xs font-mono">
            <span className="h-2 w-2 rounded-full bg-[var(--status-live)]" aria-hidden="true" />
            <Terminal className="h-3.5 w-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
            <AnimatedGradientText
              colorFrom="#22d3ee"
              colorTo="#8b5cf6"
              speed={0.8}
              className="font-semibold tracking-wide"
            >
              CHEN TECH STUDIO
            </AnimatedGradientText>
            <span className="text-[var(--text-muted)]" aria-hidden="true">
              {"//"}
            </span>
            <span className="text-[var(--text-secondary)]">CHENYC.CHAT</span>
          </div>

          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--text-muted)]">
            AI ENGINEERING · A-SHARE QUANT · CREATIVE WORKFLOW
          </p>
        </div>

        {/* Hero Headline & Actions */}
        <div className="mt-7 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3.5">
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl lg:text-[2.75rem] leading-[1.2] lg:leading-[1.12] break-words [text-wrap:balance]">
              <TextAnimate animation="slideUp" by="text" once as="span" className="block">
                全栈工程实验室、A股量化投研与 AI 创作工作台
              </TextAnimate>
            </h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              以真实市场情绪闸门驱动波段交易纪律，以多阶段流式流水线生产小说与影视分镜，并用结构化 RAG 技术白皮书沉淀每一次工程实践。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <HoverPrefetchLink
              href="/market"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[8px] bg-[var(--cta-primary-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--cta-primary-fg)] hover:opacity-90"
            >
              <TrendingUp className="h-4 w-4 text-[var(--quant-up)]" aria-hidden="true" />
              <span>量化投研看板</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </HoverPrefetchLink>

            <HoverPrefetchLink
              href="/chat"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)]"
            >
              <Bot className="h-4 w-4 text-[var(--accent-tech)]" aria-hidden="true" />
              <span>JARVIS 助手</span>
            </HoverPrefetchLink>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("open-command-menu"))}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] px-3.5 py-2.5 text-xs font-mono text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="打开全站快速检索菜单"
            >
              <Command className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ctrl K</span>
            </button>
          </div>
        </div>

        {/* Real Telemetry Counts Strip */}
        <div className="mt-7 grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-4">
          <HoverPrefetchLink
            href="/build-log"
            className="group rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-3.5 py-2.5 hover:border-[var(--border-hover)] transition-colors"
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
              技术白皮书
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <NumberTicker
                value={stats.buildLogCount}
                className="text-xl font-semibold font-mono text-[var(--text-primary)]"
              />
              <span className="text-xs text-[var(--text-secondary)]">篇归档</span>
            </div>
          </HoverPrefetchLink>

          <HoverPrefetchLink
            href="/projects"
            className="group rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-3.5 py-2.5 hover:border-[var(--border-hover)] transition-colors"
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
              工程案例
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <NumberTicker
                value={stats.projectCount}
                className="text-xl font-semibold font-mono text-[var(--text-primary)]"
              />
              <span className="text-xs text-[var(--text-secondary)]">个项目</span>
            </div>
          </HoverPrefetchLink>

          <HoverPrefetchLink
            href="/experiments"
            className="group rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-3.5 py-2.5 hover:border-[var(--border-hover)] transition-colors"
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
              交互实验室
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <NumberTicker
                value={Math.max(stats.experimentCount, 9)}
                className="text-xl font-semibold font-mono text-[var(--text-primary)]"
              />
              <span className="text-xs text-[var(--text-secondary)]">项实验</span>
            </div>
          </HoverPrefetchLink>

          <HoverPrefetchLink
            href="/news"
            className="group rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-3.5 py-2.5 hover:border-[var(--border-hover)] transition-colors"
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
              科技资讯流
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <NumberTicker
                value={stats.newsCount}
                className="text-xl font-semibold font-mono text-[var(--text-primary)]"
              />
              <span className="text-xs text-[var(--text-secondary)]">条速递</span>
            </div>
          </HoverPrefetchLink>
        </div>
      </div>
    </section>
  );
}
