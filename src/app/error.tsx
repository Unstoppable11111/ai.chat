"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AppErrorBoundary]", error);
  }, [error]);

  return (
    <section className="container-shell flex min-h-[70dvh] items-center justify-center py-12">
      <div className="atelier-card w-full max-w-xl rounded-[28px] p-7 sm:p-9 space-y-6">
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--quant-up)]/10 text-[var(--quant-up)]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              RUNTIME EXCEPTION
            </p>
            <h1 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
              页面渲染出现临时异常
            </h1>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          当前视图遇到意外状态，已由边界隔离保护主站其余功能。您可以尝试重新加载当前视图，或返回首页。
        </p>

        {error?.digest && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-3.5 py-2 font-mono text-xs text-[var(--text-muted)]">
            Digest: {error.digest}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="btn-studio-primary px-5 py-2.5 text-sm cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>重试加载</span>
          </button>
          <Link href="/" className="btn-studio-secondary px-4 py-2.5 text-sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>返回首页</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
