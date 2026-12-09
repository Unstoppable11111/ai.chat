import { Suspense } from "react";
import type { Metadata } from "next";
import { EditorialHero } from "@/components/home/editorial/editorial-hero";
import { FeaturedProducts } from "@/components/home/editorial/featured-products";
import { SelectedProjects } from "@/components/home/editorial/selected-projects";
import { EngineeringJournal } from "@/components/home/editorial/engineering-journal";
import { StudioAboutContact } from "@/components/home/editorial/studio-about-contact";
import { AnimatedMetric } from "@/components/motion/studio-motion";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { PageIntro } from "@/components/shared/page-intro";
import { Skeleton } from "@/components/ui/skeleton";
import { promptLibrary } from "@/data/site";
import {
  listPublishedPostSummaries,
  postListItem,
  projectListItem,
} from "@/lib/posts-repository";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const revalidate = 60;

async function HeroStatsColophon() {
  const [buildLogPosts, projectPosts, experimentPosts] = await Promise.all([
    listPublishedPostSummaries("build-log"),
    listPublishedPostSummaries("projects"),
    listPublishedPostSummaries("experiments"),
  ]);

  return (
    <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-muted)]">
      <HoverPrefetchLink href="/build-log" className="hover:text-[var(--text-primary)] transition-colors">
        <AnimatedMetric
          value={buildLogPosts.length}
          className="font-mono font-semibold text-[var(--text-primary)]"
        />{" "}
        篇技术白皮书
      </HoverPrefetchLink>
      <span aria-hidden="true" className="opacity-35">·</span>
      <HoverPrefetchLink href="/projects" className="hover:text-[var(--text-primary)] transition-colors">
        <AnimatedMetric
          value={projectPosts.length}
          className="font-mono font-semibold text-[var(--text-primary)]"
        />{" "}
        项精选作品
      </HoverPrefetchLink>
      <span aria-hidden="true" className="opacity-35">·</span>
      <HoverPrefetchLink href="/experiments" className="hover:text-[var(--text-primary)] transition-colors">
        <AnimatedMetric
          value={Math.max(experimentPosts.length, 9)}
          className="font-mono font-semibold text-[var(--text-primary)]"
        />{" "}
        项创意实验
      </HoverPrefetchLink>
    </div>
  );
}

function HeroStatsFallback() {
  return (
    <div
      aria-hidden="true"
      className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-muted)]"
    >
      <span>-- 篇技术白皮书</span>
      <span className="opacity-35">·</span>
      <span>-- 项精选作品</span>
      <span className="opacity-35">·</span>
      <span>09 项创意实验</span>
    </div>
  );
}

async function HomeDynamicSections() {
  const [buildLogPosts, newsPosts, projectPosts] = await Promise.all([
    listPublishedPostSummaries("build-log"),
    listPublishedPostSummaries("news"),
    listPublishedPostSummaries("projects"),
  ]);

  const buildLogs = buildLogPosts.slice(0, 5).map(postListItem);
  const newsList = newsPosts.slice(0, 3).map(postListItem);
  const projects = projectPosts.slice(0, 3).map(projectListItem);
  const featuredPrompts = promptLibrary.slice(0, 3);

  return (
    <>
      <SelectedProjects items={projects} />
      <EngineeringJournal
        buildLogs={buildLogs}
        newsList={newsList}
        featuredPrompts={featuredPrompts}
      />
    </>
  );
}

function HomeArchiveFallback() {
  return (
    <div className="container-shell studio-section border-t border-[var(--border-subtle)] min-h-[960px] space-y-8">
      <div className="space-y-3">
        <Skeleton className="h-4 w-36 rounded-full" />
        <Skeleton className="h-9 w-64 max-w-full rounded-[10px]" />
      </div>
      <Skeleton className="h-[360px] w-full rounded-[28px]" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Skeleton className="h-64 rounded-[24px]" />
        <Skeleton className="h-64 rounded-[24px]" />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="page-flow overflow-x-clip">
      <PageIntro>
        <EditorialHero
          statsSlot={
            <Suspense fallback={<HeroStatsFallback />}>
              <HeroStatsColophon />
            </Suspense>
          }
        />
        <FeaturedProducts />
        <Suspense fallback={<HomeArchiveFallback />}>
          <HomeDynamicSections />
        </Suspense>
        <StudioAboutContact />
      </PageIntro>
    </div>
  );
}
