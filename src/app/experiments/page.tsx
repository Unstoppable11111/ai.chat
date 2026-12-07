import { Suspense } from "react";
import type { Metadata } from "next";
import { ExperimentGrid } from "@/components/pages/experiment-grid";
import { InteractivePlaygroundsHub } from "@/components/experiments/interactive-playgrounds-hub";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageIntro } from "@/components/shared/page-intro";
import { PageShell } from "@/components/shared/page-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { listPublishedPostSummaries, experimentListItem } from "@/lib/posts-repository";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "创意技术实验室 · Creative Technology Lab",
  description:
    "汇聚东方天文紫微斗数、AI 视觉工坊、3D 遥感地球、流体物理动力学、黑客终端、AI 虚拟小镇与多模态手势的创意工程实验室。",
  alternates: { canonical: "/experiments" },
};

async function ExperimentArchiveSection() {
  const items = (await listPublishedPostSummaries("experiments")).map(experimentListItem);
  return <ExperimentGrid items={items} />;
}

function ArchiveSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-72 rounded-[22px]" />
      ))}
    </div>
  );
}

export default function ExperimentsPage() {
  return (
    <PageShell>
      <PageIntro>
        {/* 实验室品牌 Hero（首帧即刻同步呈现，零 DB 阻塞） */}
        <header className="pt-6 pb-8 mb-8 border-b border-[var(--border-subtle)] space-y-5">
          <Breadcrumbs
            items={[
              { label: "首页", href: "/" },
              { label: "创意技术实验室" },
            ]}
          />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8 space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                Creative Technology Lab
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-[-0.025em] leading-[1.18] text-[var(--text-primary)] [text-wrap:balance]">
                创意技术实验室与视觉构建归档
              </h1>
              <p className="max-w-2xl text-sm sm:text-[15px] leading-[1.78] text-[var(--text-secondary)]">
                将算法推理、WebGL 物理模拟、空间数字孪生与东方数理美学转化为即时可交互的数字作品。所有实验按路由独立拆包加载，保持极速响应。
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <div className="grid grid-cols-3 gap-3 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-4 text-center w-full lg:w-auto">
                <div>
                  <span className="block font-mono text-lg font-semibold text-[var(--text-primary)]">09</span>
                  <span className="text-[11px] text-[var(--text-muted)]">互动工坊</span>
                </div>
                <div className="border-x border-[var(--border-subtle)] px-3">
                  <span className="block font-mono text-lg font-semibold text-[var(--text-primary)]">05</span>
                  <span className="text-[11px] text-[var(--text-muted)]">实验领域</span>
                </div>
                <div>
                  <span className="block font-mono text-lg font-semibold text-[var(--text-primary)]">08</span>
                  <span className="text-[11px] text-[var(--text-muted)]">视觉归档</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <InteractivePlaygroundsHub />

        {/* 视觉构建与提示词实验归档（流式异步边界，绝不阻塞上方门户） */}
        <section className="pt-10 border-t border-[var(--border-subtle)] space-y-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
              Visual &amp; Context Archive
            </p>
            <h2 className="mt-1.5 text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
              视觉构建与提示词实验归档
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              覆盖产品海报、角色人物、工业设计、网站视觉、品牌战役、提示词研究、空间数字孪生与上下文工程研究
            </p>
          </div>
          <Suspense fallback={<ArchiveSkeleton />}>
            <ExperimentArchiveSection />
          </Suspense>
        </section>
      </PageIntro>
    </PageShell>
  );
}
