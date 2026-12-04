import type { Metadata } from "next";
import { PaginatedBlogList } from "@/components/pages/paginated-blog-list";
import { PageShell } from "@/components/shared/page-shell";
import { SectionHeading } from "@/components/shared/section-heading";
import { listPublishedPostSummaries, postListItem } from "@/lib/posts-repository";
import { Database, ShieldCheck } from "lucide-react";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "技术笔记与架构记录",
  description: "人工智能与全栈工程的原理、实现、验证和边界。",
  alternates: { canonical: "/build-log" },
};

export default async function Page() {
  const items = (await listPublishedPostSummaries("build-log")).map(postListItem);

  return (
    <PageShell>
      <div className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[8px] bg-[var(--surface-card)] border border-[var(--border-default)] text-[var(--accent-tech)] text-xs font-mono font-medium">
            <span className="inline-flex rounded-full h-1.5 w-1.5 bg-[var(--status-live)]" />
            <span>RAG KNOWLEDGE BASE // VECTOR READY</span>
          </div>

          <div className="hidden sm:flex items-center gap-4 text-xs font-mono text-[var(--text-muted)] border border-[var(--border-subtle)] rounded-[8px] px-3.5 py-1 bg-[var(--surface-card)]">
            <span className="flex items-center gap-1.5 text-[var(--text-primary)] font-medium tabular-nums">
              <Database className="h-3.5 w-3.5 text-[var(--accent-tech)]" />
              <span>WHITEPAPERS: {items.length} 篇</span>
            </span>
            <span className="text-[var(--border-default)]">|</span>
            <span className="flex items-center gap-1 text-[var(--status-live)] font-semibold">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>CHUNKING READY: 100%</span>
            </span>
          </div>
        </div>

        <SectionHeading
          level={1}
          eyebrow="深度技术白皮书 · DEEP ENGINEERING"
          title="技术笔记与架构记录"
          description="人工智能工程化与全栈系统的高精度原理推导、代码实现、边界验证与 RAG 知识库沉淀。"
        />
      </div>

      <PaginatedBlogList items={items} pageSize={6} basePath="/build-log" />
    </PageShell>
  );
}
