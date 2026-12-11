import Link from "next/link";
import { ArrowLeft, Compass, Bot, TrendingUp } from "lucide-react";

export default function NotFound() {
  return (
    <section className="container-shell flex min-h-[72dvh] items-center justify-center py-12">
      <div className="atelier-card w-full max-w-2xl rounded-[28px] p-7 sm:p-10 space-y-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4 text-xs font-mono text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-gold)]" aria-hidden="true" />
            <span>HTTP 404 · COORDINATE NOT FOUND</span>
          </span>
          <span>CHEN TECH STUDIO</span>
        </div>

        <div className="space-y-3">
          <div className="font-editorial text-5xl sm:text-6xl font-normal tracking-tight text-[var(--text-primary)]">
            404
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            当前访问路径不存在或已迁移
          </h1>
          <p className="text-sm leading-7 text-[var(--text-secondary)]">
            该页面可能已被归档至新路由，或网址输入有误。您可以返回工作室首页，或直接前往创意实验室、量化看板与 AI 对话终端。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <Link href="/" className="btn-studio-primary px-5 py-2.5 text-sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>返回首页</span>
          </Link>
          <Link href="/experiments" className="btn-studio-secondary px-4 py-2.5 text-sm">
            <Compass className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
            <span>创意实验室</span>
          </Link>
          <Link href="/market" className="btn-studio-secondary px-4 py-2.5 text-sm">
            <TrendingUp className="h-4 w-4 text-[var(--quant-up)]" aria-hidden="true" />
            <span>量化看板</span>
          </Link>
          <Link href="/chat" className="btn-studio-secondary px-4 py-2.5 text-sm">
            <Bot className="h-4 w-4 text-[var(--accent-tech)]" aria-hidden="true" />
            <span>AI 助手</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
