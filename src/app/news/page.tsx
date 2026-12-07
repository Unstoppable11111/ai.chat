import type { Metadata } from "next";
import { NewsCard } from "@/components/cards/news-card";
import { Reveal } from "@/components/shared/reveal";
import { PageIntro } from "@/components/shared/page-intro";
import { PageShell } from "@/components/shared/page-shell";
import { SectionHeading } from "@/components/shared/section-heading";
import { listPublishedPostSummaries, postListItem } from "@/lib/posts-repository";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "科技资讯",
  description: "每日最新 AI 与科技前沿动态抓取与总结。",
  alternates: { canonical: "/news" },
};

export default async function NewsPage() {
  const items = (await listPublishedPostSummaries("news")).map(postListItem);
  const featuredItem = items[0];
  const remainingItems = items.slice(1);

  return (
    <PageShell>
      <PageIntro>
        <SectionHeading
          level={1}
          eyebrow="Tech Radar"
          title="科技资讯"
          description="聚焦大模型演进、硬件算力、端侧智能与开源生态的核心技术动态透视与深度解读。"
          action={
            <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums shrink-0">
              共 {items.length} 篇前沿速递
            </p>
          }
        />

        <div className="space-y-6">
          {featuredItem && (
            <Reveal once>
              <NewsCard item={featuredItem} variant="feature" />
            </Reveal>
          )}

          {remainingItems.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2">
              {remainingItems.map((item, index) => (
                <Reveal key={item.slug} delay={index * 0.05} once>
                  <NewsCard item={item} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </PageIntro>
    </PageShell>
  );
}
