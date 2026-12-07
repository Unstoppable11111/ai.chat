import type { Metadata } from "next";
import { EditorialHero } from "@/components/home/editorial/editorial-hero";
import { FeaturedProducts } from "@/components/home/editorial/featured-products";
import { SelectedProjects } from "@/components/home/editorial/selected-projects";
import { EngineeringJournal } from "@/components/home/editorial/engineering-journal";
import { StudioAboutContact } from "@/components/home/editorial/studio-about-contact";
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

  const buildLogs = buildLogPosts.slice(0, 5).map(postListItem);
  const newsList = newsPosts.slice(0, 3).map(postListItem);
  const projects = projectPosts.slice(0, 3).map(projectListItem);
  const featuredPrompts = promptLibrary.slice(0, 3);

  return (
    <div className="page-flow overflow-x-clip">
      <PageIntro>
        <EditorialHero
          stats={{
            buildLogCount: buildLogPosts.length,
            projectCount: projectPosts.length,
            experimentCount: experimentPosts.length,
            newsCount: newsPosts.length,
          }}
        />
        <FeaturedProducts />
        <SelectedProjects items={projects} />
        <EngineeringJournal
          buildLogs={buildLogs}
          newsList={newsList}
          featuredPrompts={featuredPrompts}
        />
        <StudioAboutContact />
      </PageIntro>
    </div>
  );
}
