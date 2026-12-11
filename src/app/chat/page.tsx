import type { Metadata } from "next";
import Link from "next/link";
import { ChatExperience } from "@/components/chat/chat-experience";
import { ArrowLeft, Bot, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "贾维斯 AI 对话终端",
  description: "基于站内技术白皮书与全栈架构的 RAG 知识检索增强 AI 助手。",
  alternates: { canonical: "/chat" },
};

export default function ChatPage() {
  return (
    <section className="container-shell mx-auto flex h-[calc(100dvh-5.5rem)] min-h-[520px] max-w-5xl flex-col gap-3.5 py-3 sm:py-4">
      <header className="atelier-card flex items-center justify-between gap-3 shrink-0 rounded-[18px] px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[var(--surface-obsidian)] text-[#d4b47a] border border-white/10 shadow-2xs">
            <Bot className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] tracking-tight">
                贾维斯 · JARVIS
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--status-live)]/10 text-[var(--status-live)] text-[10px] font-mono font-medium border border-[var(--status-live)]/25">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-live)]" aria-hidden="true" />
                ONLINE
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] font-mono truncate">
              RAG KNOWLEDGE RETRIEVAL // STUDIO COPILOT
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-2 text-[11px] font-mono text-[var(--text-secondary)] bg-[var(--surface-ivory)] px-3 py-1.5 rounded-full border border-[var(--border-subtle)]">
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
            <span>全站白皮书 RAG 实时索引</span>
          </div>

          <Link
            href="/"
            aria-label="返回首页"
            title="返回首页"
            className="btn-studio-secondary px-3 py-1.5 text-xs whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>返回首页</span>
          </Link>
        </div>
      </header>

      <div className="min-h-0 flex-1 flex flex-col">
        <ChatExperience />
      </div>
    </section>
  );
}
