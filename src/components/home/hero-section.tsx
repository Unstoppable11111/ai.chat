"use client";

import { ArrowRight, Bot, Command, Terminal, TrendingUp } from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";

export function HeroSection() {
  return (
    <section className="container-shell pt-8 pb-6 sm:pt-12 sm:pb-8">
      <div className="rounded-[14px] border border-white/10 bg-[#111114] p-6 sm:p-8 lg:p-10">
        {/* 顶部终端状态条 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
          <div className="inline-flex items-center gap-2 rounded-[6px] border border-white/10 bg-[#0D0D10] px-2.5 py-1 text-xs font-mono text-[#A1A1AA]">
            <span className="h-2 w-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
            <Terminal className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            <span className="text-[#F4F4F5]">CHENYC.CHAT</span>
            <span className="text-[#71717A]" aria-hidden="true">{"//"}</span>
            <span>OBSIDIAN TERMINAL</span>
          </div>
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#A1A1AA]">
            FULL-STACK · A-SHARE QUANT · AI STORYBOARD
          </p>
        </div>

        {/* 主视觉标题与核心价值主张 */}
        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[#F4F4F5] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12] [text-wrap:balance]">
              全栈工程实验室、A股量化投研与 AI 分镜工作台
            </h1>
            <p className="text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              拒绝空洞装饰与黑盒概念。以真实市场情绪闸门驱动波段交易纪律，以流式流水线生产小说与影视分镜，并用 RAG 白皮书沉淀每一次工程实践。
            </p>
          </div>

          {/* 精简行动区：1 主 CTA + 1 次 CTA + Ctrl+K 检索 */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <HoverPrefetchLink
              href="/market"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[6px] bg-[#F4F4F5] px-4 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-white"
            >
              <TrendingUp className="h-4 w-4 text-[#F43F5E]" aria-hidden="true" />
              <span>进入量化看板</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </HoverPrefetchLink>

            <HoverPrefetchLink
              href="/chat"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[6px] border border-white/[0.14] bg-[#18181C] px-4 py-2.5 text-sm font-medium text-[#F4F4F5] hover:border-white/25"
            >
              <Bot className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
              <span>AI 助手</span>
            </HoverPrefetchLink>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("open-command-menu"))}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[6px] border border-white/10 bg-[#0D0D10] px-3.5 py-2.5 text-xs font-mono text-[#A1A1AA] hover:border-white/20 hover:text-[#F4F4F5] cursor-pointer"
              aria-label="打开全站快速检索菜单"
            >
              <Command className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ctrl K</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
