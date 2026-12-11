"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, User, Send, Square, RotateCcw, Sparkles, Bookmark, ExternalLink, BookOpen, LockKeyhole, ShieldCheck, AlertTriangle, ArrowRightLeft, X, Copy, Check } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useChat } from "./chat-provider";
import { useAuth } from "@/components/auth/auth-provider";
import { markdownComponents } from "./chat-types";
import { MemorySelector } from "./memory-selector";
import { ModelSelector } from "./model-selector";
import { ThinkingSelector } from "./thinking-selector";
import { ThinkingBlock } from "./thinking-block";
import { CuratePostModal } from "./curate-post-modal";

export function ChatExperience({
  compact = false,
  initialDraft = "",
}: {
  compact?: boolean;
  initialDraft?: string;
}) {
  const chat = useChat();
  const { isAuthenticated, openAuthModal } = useAuth();
  const [input, setInput] = useState("");
  const [defaultPrompt, setDefaultPrompt] = useState(() => initialDraft.trim());
  const [curatingMessage, setCuratingMessage] = useState<{ title: string; content: string } | null>(null);
  const [copiedMsgIdx, setCopiedMsgIdx] = useState<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const autoScroll = useRef(true);

  const isGuestExhausted = !isAuthenticated && !chat.quota.unlimited && chat.quota.remaining <= 0;
  const effectivePrompt = input.trim() || defaultPrompt;

  useEffect(() => {
    if (autoScroll.current && scroller.current) {
      scroller.current.scrollTop = scroller.current.scrollHeight;
    }
  }, [chat.messages, chat.loading]);

  const submit = () => {
    if (isGuestExhausted) {
      openAuthModal("login");
      return;
    }
    const value = input.trim() || defaultPrompt;
    if (!value || chat.loading || !chat.ready) return;
    setInput("");
    setDefaultPrompt("");
    autoScroll.current = true;
    void chat.send(value);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="shrink-0">
        <MemorySelector />
      </div>

      {chat.storageError && (
        <p role="status" className="text-xs text-[var(--quant-warn)] bg-[var(--quant-warn)]/12 border border-[var(--quant-warn)]/30 px-3 py-1.5 rounded-[8px]">
          {chat.storageError}
        </p>
      )}

      <div
        ref={scroller}
        onScroll={() => {
          const el = scroller.current;
          if (el) autoScroll.current = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
        }}
        className="min-h-0 flex-1 overflow-y-auto rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-ivory)]/55 p-3.5 sm:p-5 space-y-5"
        role="log"
        aria-label="对话消息"
        aria-live="polite"
      >
        {!chat.messages.length && (
          <div className="atelier-panel-warm relative overflow-hidden rounded-[22px] p-5 sm:p-8 space-y-6 my-1">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 right-0 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(176,141,87,0.14),transparent_70%)]"
            />
            <div className="relative z-10 text-center space-y-2.5 max-w-xl mx-auto">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface-obsidian)] text-[#d4b47a] shadow-2xs mb-1">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                JARVIS · KNOWLEDGE ATELIER
              </p>
              <h2 className="text-lg sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                今天想拆解哪一项架构或问题？
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                已接入全站技术白皮书与实验文档向量库，支持段落级引用溯源与多模型深度思考。
              </p>
            </div>

            <div className="relative z-10 grid gap-2.5 sm:grid-cols-2">
              {[
                {
                  tag: "RAG 溯源",
                  text: "RAG 如何提供可验证的段落引用？",
                },
                {
                  tag: "量化风控",
                  text: "拆解 A 股波段情绪红绿灯与 5 日轮动风控规则",
                },
                {
                  tag: "AI 管线",
                  text: "介绍 AI 小说工作台如何从设定集生成影视分镜",
                },
                {
                  tag: "底层原理",
                  text: "KV cache 为什么影响推理显存？",
                },
              ].map((item) => (
                <button
                  key={item.text}
                  type="button"
                  onClick={() => setInput(item.text)}
                  className="atelier-card rounded-[16px] p-3.5 text-left hover:-translate-y-0.5 transition-all cursor-pointer group"
                >
                  <span className="inline-block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] mb-1">
                    {item.tag}
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors leading-snug">
                    {item.text}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {chat.messages.map((message, index) => {
          const isUser = message.role === "user";

          return (
            <div
              key={index}
              className={`flex items-start gap-2.5 sm:gap-3.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
            >
              {isUser ? (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] mt-0.5 shadow-2xs">
                  <User className="h-4 w-4" aria-hidden="true" />
                </div>
              ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-obsidian)] text-[#d4b47a] border border-white/10 mt-0.5 shadow-2xs">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </div>
              )}

              {isUser ? (
                <div className="flex flex-col items-end max-w-[85%] sm:max-w-[74%]">
                  <div className="rounded-[18px] rounded-tr-[4px] bg-[var(--surface-recessed)] border border-[var(--border-default)] px-4 py-3 text-sm text-[var(--text-primary)] break-words whitespace-pre-wrap leading-relaxed shadow-2xs">
                    {message.content}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-start min-w-0 max-w-[94%] sm:max-w-[86%]">
                  <div className="atelier-card rounded-[20px] rounded-tl-[6px] p-4 sm:p-5 text-sm text-[var(--text-primary)] leading-relaxed w-full">
                    <div className="flex items-center justify-between gap-2 mb-2.5 text-[11px] font-mono text-[var(--text-muted)] border-b border-[var(--border-subtle)] pb-2">
                      <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                        <span>JARVIS</span>
                        <span className="text-[var(--text-muted)] font-normal">· RAG COPILOT</span>
                      </span>
                      <span className="text-[10px]">INDEX VERIFIED</span>
                    </div>

                    <ThinkingBlock
                      reasoningContent={message.reasoning_content}
                      isThinking={
                        chat.loading &&
                        index === chat.messages.length - 1 &&
                        !message.content &&
                        Boolean(message.reasoning_content)
                      }
                    />

                    <div className="min-w-0 break-words leading-7">
                      {(() => {
                        const cleanContent = (message.content || "")
                          .replace(/<ElicitationsGroup>[\s\S]*?<\/ElicitationsGroup>/gi, "")
                          .replace(/<\/?(?:ElicitationsGroup|Elicitation)\b[^>]*>/gi, "")
                          .trim();

                        if (cleanContent) {
                          return (
                            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                              {cleanContent}
                            </ReactMarkdown>
                          );
                        }

                        if (chat.loading && index === chat.messages.length - 1) {
                          const sec = Math.max(1, Math.round(chat.streamStatus.elapsedMs / 1000));
                          const phaseText = message.reasoning_content
                            ? "正在组织最终回答…"
                            : chat.streamStatus.elapsedMs >= 3000
                              ? `正在思考中（${sec}s）…`
                              : "正在思考中…";
                          return (
                            <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)] py-1">
                              <span className="h-2 w-2 rounded-full bg-[var(--status-live)] animate-pulse" />
                              <span>{phaseText}</span>
                            </div>
                          );
                        }

                        return null;
                      })()}
                    </div>

                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
                        <p className="mb-2 text-[11px] font-mono text-[var(--text-muted)] flex items-center gap-1.5">
                          <Bookmark className="w-3.5 h-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                          <span>参考引证资料 ({message.sources.length})</span>
                        </p>
                        <div className="grid gap-1.5 sm:grid-cols-2">
                          {message.sources.map((source, sIdx) => (
                            <a
                              key={source.id}
                              href={source.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={source.excerpt}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-[10px] bg-[var(--surface-ivory)] hover:border-[var(--border-hover)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                            >
                              <span className="flex items-center gap-1.5 min-w-0 truncate">
                                <span className="font-mono text-[10px] text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] shrink-0">
                                  [0{sIdx + 1}]
                                </span>
                                <span className="truncate">{source.title} · {source.heading}</span>
                              </span>
                              <ExternalLink className="w-3 h-3 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {!chat.loading && message.content && !message.error && (
                      <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-[10px] font-mono text-[var(--text-muted)]">JARVIS INTELLIGENCE</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(message.content);
                              setCopiedMsgIdx(index);
                              window.setTimeout(() => setCopiedMsgIdx((cur) => (cur === index ? null : cur)), 1800);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--surface-recessed)] hover:border-[var(--border-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-[11px] font-medium border border-[var(--border-subtle)] transition-colors cursor-pointer"
                          >
                            {copiedMsgIdx === index ? (
                              <Check className="w-3 h-3 text-[var(--status-live)]" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3 h-3" aria-hidden="true" />
                            )}
                            <span>{copiedMsgIdx === index ? "已复制" : "复制回答"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const prevUser = chat.messages.slice(0, index).reverse().find(m => m.role === "user");
                              setCuratingMessage({
                                title: prevUser?.content.slice(0, 36) || "前沿架构与技术研报",
                                content: message.content
                              });
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--surface-card)] hover:border-[var(--border-hover)] text-[var(--text-primary)] text-[11px] font-medium border border-[var(--border-default)] transition-colors cursor-pointer"
                          >
                            <BookOpen className="w-3 h-3 text-[var(--accent-tech)]" aria-hidden="true" />
                            <span>沉淀为白皮书</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {message.error && index === chat.messages.length - 1 && !chat.loading && (
                      <button
                        type="button"
                        onClick={() => void chat.send("", true)}
                        className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[var(--quant-up)]/12 text-[var(--quant-up)] border border-[var(--quant-up)]/30 text-xs font-medium cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        重新尝试生成
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="shrink-0 space-y-2 pb-[env(safe-area-inset-bottom)]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <ModelSelector selectedModel={chat.model} onSelect={chat.setModel} disabled={chat.loading} />
            <ThinkingSelector selectedLevel={chat.thinkingLevel} onSelect={chat.setThinkingLevel} disabled={chat.loading} />
          </div>

          <div className="flex items-center gap-2">
            {!chat.quota.unlimited ? (
              <button
                type="button"
                onClick={() => !isAuthenticated && openAuthModal("login")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] text-xs transition-colors cursor-pointer border ${
                  isGuestExhausted
                    ? "bg-[var(--quant-warn)]/12 text-[var(--quant-warn)] border-[var(--quant-warn)]/30 font-medium"
                    : "bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
                title="默认每日限提问3次，北京时间0点重置。超级管理员 chen 享有无限特权"
              >
                {isGuestExhausted ? (
                  <>
                    <LockKeyhole className="w-3.5 h-3.5" />
                    <span>今日额度已用尽 (0/{chat.quota.total}) · 登录解锁</span>
                  </>
                ) : (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-live)]" />
                    <span>今日免费: {chat.quota.remaining}/{chat.quota.total}</span>
                    <span className="text-[10px] text-[var(--text-muted)] hidden sm:inline">0点重置</span>
                  </>
                )}
              </button>
            ) : (
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-default)] text-xs font-mono">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--status-live)]" />
                <span>站长 chen · 无限畅享</span>
              </div>
            )}
            <a href="/privacy" className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] underline hidden sm:inline">
              隐私
            </a>
          </div>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="relative flex flex-col rounded-[22px] border border-[var(--border-default)] bg-[var(--surface-card)] shadow-[var(--shadow-panel)] transition-all focus-within:border-[var(--accent-tech)] focus-within:ring-4 focus-within:ring-[var(--accent-tech)]/10 p-2.5 sm:p-3"
        >
          <textarea
            aria-label="输入问题"
            placeholder={
              isGuestExhausted
                ? "今日 3 次免费提问额度已用尽，超级管理员 chen 享有无限特权…"
                : defaultPrompt || "输入您的问题，向 JARVIS 提问…"
            }
            maxLength={4000}
            rows={compact ? 2 : 3}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing &&
                event.nativeEvent.keyCode !== 229
              ) {
                event.preventDefault();
                submit();
              }
            }}
            className="w-full max-h-44 min-h-[76px] resize-none bg-transparent px-2 py-1.5 text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none leading-relaxed"
          />

          <div className="flex items-center justify-between pt-1.5 px-1 border-t border-[var(--border-subtle)]">
            <span className="text-[11px] text-[var(--text-muted)] hidden sm:inline">
              Enter 发送，Shift + Enter 换行
            </span>

            <div className="flex items-center gap-2 ml-auto">
              {chat.loading ? (
                <button
                  type="button"
                  aria-label="停止生成"
                  title="停止生成"
                  onClick={chat.stop}
                  className="flex h-8 items-center gap-1.5 px-3 rounded-[8px] bg-[var(--quant-up)] text-white text-xs font-medium transition-opacity hover:opacity-90 cursor-pointer"
                >
                  <Square className="h-3.5 w-3.5" />
                  <span>停止</span>
                </button>
              ) : isGuestExhausted ? (
                <button
                  type="button"
                  aria-label="登录后提问"
                  title="今日3次额度已用尽，点击登录账号"
                  onClick={() => openAuthModal("login")}
                  className="flex h-8 items-center gap-1.5 px-3.5 rounded-[8px] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] text-xs font-semibold cursor-pointer"
                >
                  <LockKeyhole className="h-3.5 w-3.5" />
                  <span>登录后提问</span>
                </button>
              ) : (
                <button
                  type="submit"
                  aria-label="发送消息"
                  title={input.trim() ? "发送消息" : defaultPrompt ? "直接发送默认提示词" : "发送消息"}
                  disabled={!chat.ready || !effectivePrompt}
                  className="flex h-8 items-center gap-1.5 px-3.5 rounded-[8px] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
                >
                  <span>发送</span>
                  <Send className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      <CuratePostModal
        isOpen={!!curatingMessage}
        onClose={() => setCuratingMessage(null)}
        defaultTitle={curatingMessage?.title || ""}
        assistantContent={curatingMessage?.content || ""}
      />

      {chat.issue && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="模型状态提示"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-sm rounded-[16px] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-5 shadow-[var(--shadow-lift)]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${
                    chat.issue.code === "UPSTREAM_STALLED"
                      ? "bg-[var(--surface-recessed)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                      : "bg-[var(--quant-up)]/10 text-[var(--quant-up)]"
                  }`}
                >
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {chat.issue.code === "UPSTREAM_STALLED" ? "思考时间较长，是否继续等待？" : "模型调用出现异常"}
                  </h3>
                  <p className="text-[11px] font-mono text-[var(--text-muted)]">
                    MODEL: {chat.issue.model} · {chat.issue.code}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="关闭提示"
                onClick={chat.dismissIssue}
                className="rounded-[6px] p-1 text-[var(--text-muted)] hover:bg-[var(--surface-recessed)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              {chat.issue.message}
            </p>

            <div className="mt-4 flex flex-col gap-2">
              {chat.issue.code === "UPSTREAM_STALLED" ? (
                <>
                  <button
                    type="button"
                    onClick={chat.dismissIssue}
                    className="flex w-full items-center justify-center gap-1.5 rounded-[8px] bg-[var(--cta-primary-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--cta-primary-fg)] hover:opacity-90 cursor-pointer"
                  >
                    <span>继续等待</span>
                  </button>
                  <div className={`grid gap-2 ${chat.issue.model !== "lumen" ? "grid-cols-2" : "grid-cols-1"}`}>
                    {chat.issue.model !== "lumen" && (
                      <button
                        type="button"
                        onClick={() => void chat.switchModelAndRetry("lumen")}
                        className="flex items-center justify-center gap-1 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] cursor-pointer"
                      >
                        <ArrowRightLeft className="h-3.5 w-3.5" />
                        <span>切换 Lumen 重试</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={chat.stop}
                      className="rounded-[8px] border border-[var(--quant-up)]/30 bg-[var(--quant-up)]/10 px-3 py-2 text-xs font-medium text-[var(--quant-up)] cursor-pointer"
                    >
                      停止生成
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {chat.issue.model !== "lumen" && (
                    <button
                      type="button"
                      onClick={() => void chat.switchModelAndRetry("lumen")}
                      className="flex w-full items-center justify-center gap-1.5 rounded-[8px] bg-[var(--cta-primary-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--cta-primary-fg)] hover:opacity-90 cursor-pointer"
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" />
                      <span>切换至 Lumen 流光并立即重试</span>
                    </button>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        chat.dismissIssue();
                        void chat.send("", true);
                      }}
                      className="flex items-center justify-center gap-1 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>重新尝试</span>
                    </button>
                    <button
                      type="button"
                      onClick={chat.dismissIssue}
                      className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      暂不处理
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
