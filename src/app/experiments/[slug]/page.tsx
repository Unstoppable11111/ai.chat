import { notFound } from "next/navigation";
import { getPublishedPost, listPublishedPostSummaries } from "@/lib/posts-repository";
import { PublishedArticle, articleMetadata } from "@/components/mdx/published-article";
export const revalidate = 60;
export async function generateStaticParams() {
  const posts = await listPublishedPostSummaries("experiments");
  return posts.map((post) => ({ slug: post.slug }));
}
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props) { const post=await getPublishedPost("experiments",(await params).slug);return post?articleMetadata(post):{}; }
export default async function Page({params}:Props) { const post=await getPublishedPost("experiments",(await params).slug);if(!post)notFound();return <PublishedArticle post={post}/>; }
