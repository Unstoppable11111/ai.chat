"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { MessageSquarePlus, Sparkles, X } from "lucide-react";
import { RobotPet } from "@/components/shared/robot-pet";
import { useChat } from "@/components/chat/chat-provider";

const loadChatExperience = () => import("@/components/chat/chat-experience");
const ChatExperience = dynamic(() => loadChatExperience().then((m) => m.ChatExperience), {
  ssr: false,
  loading: () => (
    <div className="flex flex-1 items-center justify-center text-xs text-[var(--text-secondary)]">正在连接 JARVIS…</div>
  ),
});

const PROACTIVE_COOLDOWN_KEY = "jarvis-proactive-cooldown-until";
const PROACTIVE_COOLDOWN_MS = 3 * 60 * 1000;

function getMessageSignature(messages: { role: string; content: string }[]) {
  const last = messages[messages.length - 1];
  if (!last) return "empty";
  return `${messages.length}:${last.role}:${last.content.slice(0, 48)}:${last.content.length}`;
}

function buildProactiveGreeting(pathname: string, messages: { role: string; content: string }[]) {
  const pageHeading =
    typeof document !== "undefined"
      ? document.querySelector("main h1")?.textContent?.trim() || document.title.split("|")[0]?.trim() || ""
      : "";
  const cleanTitle = pageHeading.slice(0, 26);

  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user" && m.content.trim().length > 2);
  if (lastUserMsg && Math.random() < 0.45) {
    const snippet = lastUserMsg.content.trim().slice(0, 22);
    return {
      text: `刚才聊到「${snippet}${lastUserMsg.content.trim().length > 22 ? "…" : ""}」，需要继续拆解吗？`,
      prompt: `继续刚才的话题：${lastUserMsg.content.trim().slice(0, 120)}`,
    };
  }

  if (pathname.startsWith("/build-log") || pathname.startsWith("/blog")) {
    return {
      text: cleanTitle
        ? `正在看「${cleanTitle}」？我可以帮你提炼核心架构或解答实现细节。`
        : "正在看技术文章？有什么架构细节想一起探讨吗？",
      prompt: cleanTitle ? `请帮我总结并解读《${cleanTitle}》的核心要点` : "帮我总结当前文章的核心技术点",
    };
  }
  if (pathname.startsWith("/news")) {
    return {
      text: cleanTitle
        ? `这篇资讯「${cleanTitle}」很有意思，要聊聊它背后的行业影响吗？`
        : "正在浏览科技资讯？我可以帮你快速梳理关键趋势。",
      prompt: cleanTitle ? `结合「${cleanTitle}」分析一下核心技术趋势与影响` : "帮我分析这条科技资讯的延伸影响",
    };
  }
  if (pathname.startsWith("/experiments") || pathname.startsWith("/projects")) {
    return {
      text: cleanTitle
        ? `在体验「${cleanTitle}」吗？随时可以问我它的底层原理或源码设计。`
        : "对这个项目实验感兴趣吗？我可以为你拆解它的实现思路。",
      prompt: cleanTitle ? `介绍一下「${cleanTitle}」的技术实现原理` : "介绍一下这个项目的核心技术架构",
    };
  }
  if (pathname.startsWith("/workflow")) {
    return {
      text: "正在使用创作工作流？我可以帮你润色大纲、优化提示词或排查生成问题。",
      prompt: "帮我优化一下当前工作流的创作大纲和提示词思路",
    };
  }
  return {
    text: cleanTitle
      ? `正在浏览「${cleanTitle}」？有任何问题都可以随时戳我聊聊。`
      : "Hi，我是 JARVIS！今天想探索站内的哪部分技术内容？",
    prompt: cleanTitle ? `关于当前页面「${cleanTitle}」，能为我介绍一下重点吗？` : "介绍一下 Chen Tech Studio 站内最值得体验的内容",
  };
}

export function ChatWidget() {
  const pathname = usePathname();
  const chat = useChat();
  const { activateChat } = chat;
  const [open, setOpen] = useState(false);
  const [hasUnreadReply, setHasUnreadReply] = useState(false);
  const [proactiveBubble, setProactiveBubble] = useState<{ text: string; prompt: string } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  const prevLoadingRef = useRef(false);
  const lastSeenSignatureRef = useRef("");

  const dismissProactiveBubble = useCallback(() => {
    setProactiveBubble(null);
    try {
      sessionStorage.setItem(PROACTIVE_COOLDOWN_KEY, String(Date.now() + PROACTIVE_COOLDOWN_MS));
    } catch {}
  }, []);

  useEffect(() => {
    const handler = () => {
      activateChat();
      lastSeenSignatureRef.current = getMessageSignature(chat.messages);
      setHasUnreadReply(false);
      setProactiveBubble(null);
      setOpen(true);
    };
    const prepare = (event: Event) => {
      activateChat();
      const prompt = (event as CustomEvent<{ prompt?: string }>).detail?.prompt;
      setDraft(typeof prompt === "string" ? prompt.slice(0, 4000) : "");
      lastSeenSignatureRef.current = getMessageSignature(chat.messages);
      setHasUnreadReply(false);
      setProactiveBubble(null);
      setOpen(true);
    };

    window.addEventListener("open-chat-widget", handler);
    window.addEventListener("trigger-ai-chat", prepare);

    return () => {
      window.removeEventListener("open-chat-widget", handler);
      window.removeEventListener("trigger-ai-chat", prepare);
    };
  }, [activateChat, chat.messages]);

  useEffect(() => {
    if (open) {
      lastSeenSignatureRef.current = getMessageSignature(chat.messages);
      panel.current?.querySelector<HTMLTextAreaElement>("textarea")?.focus();
      return;
    }

    const wasLoading = prevLoadingRef.current;
    prevLoadingRef.current = chat.loading;

    if (wasLoading && !chat.loading) {
      const last = chat.messages[chat.messages.length - 1];
      const nextSig = getMessageSignature(chat.messages);
      const hasValidNewReply =
        last &&
        last.role === "assistant" &&
        !last.error &&
        last.content.trim().length > 0 &&
        last.content.trim() !== "已停止生成" &&
        nextSig !== lastSeenSignatureRef.current;

      if (hasValidNewReply) {
        lastSeenSignatureRef.current = nextSig;
        queueMicrotask(() => {
          setHasUnreadReply(true);
        });
      }
    }
  }, [chat.loading, chat.messages, open]);

  useEffect(() => {
    if (open || pathname === "/" || pathname === "/chat" || pathname.startsWith("/dev/")) return;

    let cooldownLeft = 0;
    try {
      const until = Number(sessionStorage.getItem(PROACTIVE_COOLDOWN_KEY) || "0");
      cooldownLeft = Math.max(0, until - Date.now());
    } catch {}

    const randomDelay = 18000 + Math.floor(Math.random() * 27000);
    const delay = Math.max(randomDelay, cooldownLeft);

    const timer = window.setTimeout(() => {
      if (chat.loading) return;
      const greeting = buildProactiveGreeting(pathname, chat.messages);
      setProactiveBubble(greeting);
    }, delay);

    return () => {
      window.clearTimeout(timer);
    };
  }, [open, pathname, chat.loading, chat.messages]);

  if (pathname === "/chat" || pathname.startsWith("/dev/")) {
    return null;
  }

  return (
    <>
      {!open && proactiveBubble && (
        <div
          role="dialog"
          aria-label="JARVIS 主动对话邀请"
          className="fixed bottom-[5.5rem] right-4 sm:bottom-[6.25rem] sm:right-6 z-40 w-[290px] sm:w-[320px] rounded-[18px] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-3.5 shadow-[var(--shadow-panel)]"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-[5px] bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-[var(--accent-tech)]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-[var(--text-primary)]">JARVIS 副驾提示</span>
            </div>
            <button
              type="button"
              aria-label="关闭主动提示"
              onClick={dismissProactiveBubble}
              className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:bg-[var(--surface-recessed)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{proactiveBubble.text}</p>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                chat.activateChat();
                const prompt = proactiveBubble.prompt;
                dismissProactiveBubble();
                lastSeenSignatureRef.current = getMessageSignature(chat.messages);
                setHasUnreadReply(false);
                setDraft(prompt);
                setOpen(true);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-[8px] bg-[var(--cta-primary-bg)] hover:opacity-90 px-3 py-1.5 text-xs font-semibold text-[var(--cta-primary-fg)] cursor-pointer"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>聊一聊</span>
            </button>
            <button
              type="button"
              onClick={dismissProactiveBubble}
              className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] hover:border-[var(--border-hover)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              稍后再说
            </button>
          </div>
        </div>
      )}

      {!open && (
        <button
          ref={trigger}
          type="button"
          aria-label="打开 AI 助手"
          title="和 JARVIS 聊聊"
          onPointerEnter={() => {
            chat.activateChat();
            void loadChatExperience();
          }}
          onFocus={() => {
            chat.activateChat();
            void loadChatExperience();
          }}
          onClick={() => {
            chat.activateChat();
            lastSeenSignatureRef.current = getMessageSignature(chat.messages);
            setHasUnreadReply(false);
            setProactiveBubble(null);
            setOpen(true);
          }}
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex h-12 w-12 items-center justify-center cursor-pointer group select-none rounded-2xl border border-[var(--border-default)] bg-[var(--surface-card)] hover:border-[var(--border-hover)] shadow-[var(--shadow-panel)] transition-transform duration-200 hover:-translate-y-0.5"
        >
          <RobotPet waving={hasUnreadReply || Boolean(proactiveBubble)} size={40} className="relative h-10 w-10" />
          {hasUnreadReply && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--status-live)] border-2 border-[var(--surface-canvas)]" />
            </span>
          )}
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs"
          onClick={() => {
            setOpen(false);
            setTimeout(() => trigger.current?.focus(), 0);
          }}
          aria-label="关闭 AI 对话"
          role="button"
          tabIndex={-1}
        />
      )}

      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="AI 助手"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              setTimeout(() => trigger.current?.focus(), 0);
            }
          }}
          className="fixed inset-x-0 bottom-0 z-[60] flex h-[86dvh] max-h-[86dvh] w-full flex-col overflow-hidden rounded-t-[24px] border-t border-[var(--border-default)] bg-[var(--surface-card)] shadow-[var(--shadow-lift)] sm:fixed sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[640px] sm:w-[420px] sm:max-h-[calc(100dvh-5rem)] sm:rounded-[24px] sm:border sm:border-[var(--border-default)]"
        >
          <div className="w-10 h-1 rounded-full bg-[var(--border-hover)] mx-auto mt-2 shrink-0 sm:hidden" />

          <div className="flex items-center justify-between px-4 py-3 shrink-0 border-b border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-subtle)]">
                <RobotPet size={34} />
              </div>
              <div className="leading-tight">
                <div className="text-sm font-semibold text-[var(--text-primary)]">JARVIS 贾维斯</div>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-live)]" aria-hidden="true" />
                  <span>在线 · 全站 RAG 知识副驾</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              aria-label="关闭 AI 助手"
              title="关闭对话"
              onClick={() => {
                setOpen(false);
                setTimeout(() => trigger.current?.focus(), 0);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] hover:border-[var(--border-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="min-h-0 flex-1 p-2.5 sm:p-3 overflow-hidden flex flex-col bg-[var(--surface-canvas)]">
            <ChatExperience compact initialDraft={draft} />
          </div>
        </div>
      )}
    </>
  );
}
