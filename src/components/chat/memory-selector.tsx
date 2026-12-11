"use client";

import { useState, useRef, useEffect } from "react";
import { Brain, ChevronDown, Check, Plus, Trash2, Shield, Cloud, CloudOff, Sparkles, MessageSquare } from "lucide-react";
import { useChat } from "./chat-provider";
import { useAuth } from "@/components/auth/auth-provider";
import { cn } from "@/lib/utils";

export function MemorySelector() {
  const { history, selectThread, newThread, deleteThread, clear, loading } = useChat();
  const { user, openAuthModal } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentThread = history.threads.find((t) => t.id === history.current) || history.threads[0];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative flex-1 min-w-0" ref={containerRef}>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={loading}
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex-1 min-w-0 flex items-center justify-between gap-2.5 px-3.5 py-2 rounded-[14px] border text-sm font-medium transition-colors cursor-pointer text-left",
            isOpen
              ? "bg-[var(--surface-elevated)] border-[var(--accent-tech)]/60 shadow-[var(--shadow-soft)]"
              : "bg-[var(--surface-card)] border-[var(--border-default)] hover:border-[var(--border-hover)] text-[var(--text-primary)] shadow-2xs"
          )}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-[var(--surface-recessed)] text-[var(--accent-tech)] border border-[var(--border-subtle)]">
              <Brain className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1 flex items-center gap-1.5">
              <span className="truncate text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                {currentThread ? currentThread.title : "开启新对话"}
              </span>
              {user ? (
                <span className="hidden sm:inline-flex shrink-0 whitespace-nowrap items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded-[5px] bg-[var(--surface-recessed)] text-[var(--status-live)] border border-[var(--border-subtle)]">
                  <Cloud className="w-2.5 h-2.5 shrink-0" />
                  云端记忆
                </span>
              ) : (
                <span className="hidden sm:inline-flex shrink-0 whitespace-nowrap items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded-[5px] bg-[var(--surface-recessed)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
                  <CloudOff className="w-2.5 h-2.5 shrink-0" />
                  本地访客
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-mono text-[var(--text-muted)] whitespace-nowrap hidden md:inline">
              {history.threads.length} 个记忆片段
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-[var(--text-muted)] transition-transform duration-150",
                isOpen && "rotate-180 text-[var(--text-primary)]"
              )}
            />
          </div>
        </button>

        <button
          type="button"
          title="新建对话记忆"
          aria-label="新建对话记忆"
          disabled={loading}
          onClick={() => {
            newThread();
            setIsOpen(false);
          }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer disabled:opacity-40 shadow-2xs"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {isOpen && (
        <div className="absolute left-0 top-full mt-2 z-50 w-full sm:max-w-md rounded-[18px] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-2.5 shadow-[var(--shadow-lift)]">
          <div className="px-3 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-tech)]" />
              <span className="text-xs font-semibold text-[var(--text-primary)]">贾维斯 AI 记忆中枢</span>
            </div>
            {user ? (
              <div className="flex items-center gap-1 text-[11px] text-[var(--text-primary)] font-mono bg-[var(--surface-recessed)] px-2 py-0.5 rounded-[6px] border border-[var(--border-subtle)]">
                <Shield className="w-3 h-3 text-[var(--status-live)]" />
                <span>{user.username}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  openAuthModal("login");
                }}
                className="text-[11px] text-[var(--accent-tech)] hover:underline flex items-center gap-1 font-medium cursor-pointer"
              >
                <span>未登录(点击登录同步记忆)</span>
              </button>
            )}
          </div>

          <div className="mt-1 max-h-64 overflow-y-auto space-y-1 p-0.5">
            {history.threads.map((thread) => {
              const isSelected = thread.id === history.current;
              const msgCount = thread.messages ? thread.messages.length : 0;

              return (
                <div
                  key={thread.id}
                  className={cn(
                    "group relative flex items-center justify-between gap-2 p-2.5 rounded-[8px] text-xs transition-colors cursor-pointer",
                    isSelected
                      ? "bg-[var(--surface-card)] text-[var(--text-primary)] font-medium border border-[var(--border-default)]"
                      : "hover:bg-[var(--surface-recessed)] text-[var(--text-secondary)] border border-transparent"
                  )}
                  onClick={() => {
                    selectThread(thread.id);
                    setIsOpen(false);
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px]",
                        isSelected
                          ? "bg-[var(--surface-elevated)] text-[var(--accent-tech)]"
                          : "bg-[var(--surface-recessed)] text-[var(--text-muted)] group-hover:text-[var(--text-primary)]"
                      )}
                    >
                      <MessageSquare className="h-3 w-3" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{thread.title}</p>
                      <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                        {msgCount > 0 ? `${msgCount} 条对话记忆` : "空白对话"}
                        {isSelected && " · 正在对话"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {isSelected && <Check className="w-4 h-4 text-[var(--accent-tech)] mr-1" />}
                    {history.threads.length > 1 && (
                      <button
                        type="button"
                        title="删除该记忆"
                        aria-label="删除该记忆"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteThread(thread.id);
                        }}
                        className="sm:opacity-0 sm:group-hover:opacity-100 p-1 rounded-[5px] text-[var(--text-muted)] hover:text-[var(--quant-up)] hover:bg-[var(--quant-up)]/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => {
                newThread();
                setIsOpen(false);
              }}
              className="flex items-center gap-1 text-xs font-medium text-[var(--text-primary)] px-2 py-1 rounded-[6px] hover:bg-[var(--surface-recessed)] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>开启新记忆对话</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm("确定要清空全部历史记忆吗？此操作无法恢复。")) {
                  clear();
                  setIsOpen(false);
                }
              }}
              className="flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--quant-up)] px-2 py-1 rounded-[6px] hover:bg-[var(--quant-up)]/10 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>清空所有记忆</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
