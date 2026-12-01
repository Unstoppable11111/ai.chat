import type { Metadata } from "next";
import { HeroSection } from "@/components/home/hero-section";
import { StudioBentoHub } from "@/components/home/studio-bento-hub";
import { PageIntro } from "@/components/shared/page-intro";
import { listPublishedPostSummaries, postListItem } from "@/lib/posts-repository";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const revalidate = 60;

export default async function HomePage() {
  const buildLogPosts = await listPublishedPostSummaries("build-log");
  const buildLogs = buildLogPosts.slice(0, 4).map(postListItem);

  return (
    <div className="page-flow pb-10 overflow-x-clip">
      <PageIntro>
        <HeroSection />
        <StudioBentoHub buildLogs={buildLogs} />
      </PageIntro>
    </div>
  );
}
