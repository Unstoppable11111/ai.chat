import type { Metadata } from "next";
import Link from "next/link";
import { ChatExperience } from "@/components/chat/chat-experience";
import { Bot, Sparkles, X } from "lucide-react";

export const metadata: Metadata = {
  title: "贾维斯 AI 对话终端",
  description: "基于站内技术白皮书与全栈架构的 RAG 知识检索增强 AI 助手。",
  alternates: { canonical: "/chat" },
};

export default function ChatPage() {
  return (
    <section className="container-shell mx-auto flex h-[calc(100dvh-6.5rem)] min-h-[480px] max-w-4xl flex-col gap-3 py-3 sm:py-4">
      <div className="flex items-center justify-between gap-3 shrink-0 pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--accent-tech)]">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold text-[var(--text-primary)]">贾维斯 · JARVIS</h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[var(--status-live)]/10 text-[var(--status-live)] text-[10px] font-mono font-medium border border-[var(--status-live)]/25">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-live)]" />
                ONLINE
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] font-mono">
              RAG KNOWLEDGE RETRIEVAL // FULL-STACK COPILOT
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-[var(--text-secondary)] bg-[var(--surface-card)] px-3 py-1.5 rounded-[8px] border border-[var(--border-subtle)]">
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent-tech)]" />
            <span>全站资料库实时索引就绪</span>
          </div>

          <Link
            href="/"
            aria-label="关闭对话回到首页"
            title="关闭对话回到首页"
            className="flex shrink-0 whitespace-nowrap items-center gap-1 px-3 py-1.5 rounded-[8px] bg-[var(--surface-card)] hover:bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-medium transition-colors border border-[var(--border-default)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>关闭</span>
          </Link>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        <ChatExperience />
      </div>
    </section>
  );
}
