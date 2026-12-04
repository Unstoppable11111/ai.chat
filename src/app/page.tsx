import type { Metadata } from "next";
import { HeroSection } from "@/components/home/hero-section";
import { StudioBentoHub } from "@/components/home/studio-bento-hub";
import { PageIntro } from "@/components/shared/page-intro";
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

export default async function HomePage() {
  const [buildLogPosts, newsPosts, projectPosts, experimentPosts] = await Promise.all([
    listPublishedPostSummaries("build-log"),
    listPublishedPostSummaries("news"),
    listPublishedPostSummaries("projects"),
    listPublishedPostSummaries("experiments"),
  ]);

  const buildLogs = buildLogPosts.slice(0, 4).map(postListItem);
  const newsList = newsPosts.slice(0, 3).map(postListItem);
  const projects = projectPosts.slice(0, 3).map(projectListItem);
  const prompts = promptLibrary.slice(0, 4);

  return (
    <div className="page-flow pb-10 overflow-x-clip">
      <PageIntro>
        <HeroSection
          stats={{
            buildLogCount: buildLogPosts.length,
            projectCount: projectPosts.length,
            experimentCount: experimentPosts.length,
            newsCount: newsPosts.length,
          }}
        />
        <StudioBentoHub
          buildLogs={buildLogs}
          newsList={newsList}
          projects={projects}
          prompts={prompts}
        />
      </PageIntro>
    </div>
  );
}
