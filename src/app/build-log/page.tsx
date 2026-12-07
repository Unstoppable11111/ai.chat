import type { Metadata } from "next";
import { PaginatedBlogList } from "@/components/pages/paginated-blog-list";
import { PageShell } from "@/components/shared/page-shell";
import { SectionHeading } from "@/components/shared/section-heading";
import { listPublishedPostSummaries, postListItem } from "@/lib/posts-repository";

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
      <SectionHeading
        level={1}
        eyebrow="Engineering Journal"
        title="技术期刊与架构记录"
        description="人工智能工程化与全栈系统的高精度原理推导、代码实现、边界验证与结构化知识沉淀。"
        action={
          <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums shrink-0">
            共归档 {items.length} 篇深度白皮书
          </p>
        }
      />

      <PaginatedBlogList items={items} pageSize={6} basePath="/build-log" />
    </PageShell>
  );
}
