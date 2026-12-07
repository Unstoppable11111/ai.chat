"use client";

import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Inbox, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function InlineStageLoading({
  label = "正在初始化交互模块…",
  heightClass = "h-[460px]",
  dark = false,
}: {
  label?: string;
  heightClass?: string;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center rounded-[24px] border p-6 text-center overflow-hidden",
        heightClass,
        dark
          ? "border-white/10 bg-[#0d121d] text-slate-200"
          : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)]"
      )}
      aria-busy="true"
    >
      <Skeleton
        className={cn(
          "absolute inset-4 rounded-[18px] opacity-35",
          dark ? "bg-white/5" : ""
        )}
      />
      <div className="relative z-10 flex flex-col items-center gap-3">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--accent-tech)] border-t-transparent" />
        <p className="text-xs sm:text-sm font-medium">{label}</p>
      </div>
    </div>
  );
}

export function ErrorStateCard({
  title = "模块加载遇到异常",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-[20px] border border-[var(--quant-up)]/30 bg-[var(--quant-up)]/8 p-6 text-center space-y-3">
      <AlertTriangle className="h-6 w-6 text-[var(--quant-up)] mx-auto" aria-hidden="true" />
      <div>
        <p className="text-sm font-semibold text-[var(--text-primary)]">{title}</p>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cta-primary-bg)] px-4 py-1.5 text-xs font-medium text-[var(--cta-primary-fg)] hover:opacity-90 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>重新尝试</span>
        </button>
      )}
    </div>
  );
}

export function EmptyStateCard({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-[20px] border border-dashed border-[var(--border-default)] bg-[var(--surface-card)] py-14 px-6 text-center space-y-2.5">
      <Inbox className="h-7 w-7 text-[var(--text-muted)] mx-auto" aria-hidden="true" />
      <p className="text-sm font-semibold text-[var(--text-primary)]">{title}</p>
      <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function StatusBanner({
  tone = "success",
  text,
}: {
  tone?: "success" | "warn";
  text: string;
}) {
  const isWarn = tone === "warn";
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium",
        isWarn
          ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
          : "border-[var(--accent-jade)]/30 bg-[var(--accent-jade)]/10 text-[var(--accent-jade)]"
      )}
    >
      {isWarn ? (
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{text}</span>
    </div>
  );
}
