import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { resolveJournalCover } from "@/lib/editorial-media";
import type { BuildLogEntry } from "@/lib/types";

function formatShortDate(raw: string): string {
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "2026.08";
  return d
    .toLocaleDateString("en-US", { year: "numeric", month: "2-digit", day: "2-digit" })
    .replace(/\//g, ".");
}

export function EngineeringJournal({
  buildLogs,
  newsList,
}: {
  buildLogs: BuildLogEntry[];
  newsList: BuildLogEntry[];
}) {
  const leadPost = buildLogs[0];
  const indexPosts = buildLogs.slice(1, 5);

  return (
    <section id="journal" className="container-shell studio-section border-t border-[var(--border-subtle)]">
      {/* Section Header */}
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
            03 — Engineering Journal
          </p>
          <h2 className="mt-2.5 text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
            技术研究与工程白皮书
          </h2>
        </div>

        <HoverPrefetchLink
          href="/build-log"
          className="inline-flex items-center gap-1.5 border-b border-[var(--border-default)] pb-1 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)] transition-colors self-start sm:self-auto"
        >
          <span>阅读全部期刊</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </HoverPrefetchLink>
      </div>

      {/* 5:7 Editorial Magazine Spread */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left 5 Cols: Featured Cover Story (Native 16:9 prevents edge typography clipping) */}
        {leadPost && (
          <article className="lg:col-span-5 group">
            <HoverPrefetchLink
              href={`/build-log/${leadPost.slug}`}
              className="flex h-full flex-col overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-soft)] hover:border-[var(--border-hover)] transition-colors"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--surface-recessed)] border-b border-[var(--border-subtle)]">
                <Image
                  src={resolveJournalCover(leadPost.cover, leadPost.tags, leadPost.title)}
                  alt={leadPost.title}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
                <div className="absolute top-3.5 left-3.5 rounded-full bg-black/65 backdrop-blur-md px-3 py-1 text-[11px] font-medium text-white">
                  {leadPost.tags[0] || "深度专题"}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    <span>{formatShortDate(leadPost.date)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadPost.readingMinutes ?? 6} 分钟阅读</span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors [text-wrap:balance]">
                    {leadPost.title}
                  </h3>

                  <p className="text-sm leading-7 text-[var(--text-secondary)] line-clamp-4">
                    {leadPost.excerpt}
                  </p>
                </div>

                <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)]">
                  <span>阅读封面长文</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </HoverPrefetchLink>
          </article>
        )}

        {/* Right 7 Cols: Clean Hairline-Ruled Publication Index (No Card Boxes) */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {indexPosts.map((post) => (
              <HoverPrefetchLink
                key={post.slug}
                href={`/build-log/${post.slug}`}
                className="group flex items-start justify-between gap-4 py-5 px-2 -mx-2 rounded-[14px] hover:bg-[var(--surface-recessed)]/75 transition-colors"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--text-muted)]">
                    <span className="font-mono tabular-nums">{formatShortDate(post.date)}</span>
                    <span aria-hidden="true" className="opacity-40">/</span>
                    <span className="font-medium text-[var(--accent-tech)]">
                      {post.tags[0] || "工程研究"}
                    </span>
                    <span aria-hidden="true" className="opacity-40">·</span>
                    <span>{post.readingMinutes ?? 5} min</span>
                  </div>

                  <h3 className="text-base sm:text-lg font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors [text-wrap:balance]">
                    {post.title}
                  </h3>

                  <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-1">
                    {post.excerpt}
                  </p>
                </div>

                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-muted)] group-hover:border-[var(--border-hover)] group-hover:text-[var(--text-primary)] transition-colors">
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </HoverPrefetchLink>
            ))}
          </div>

          {/* Compact Tech Radar News Strip (Clean Stacked Rows prevent mid-word clipping) */}
          {newsList.length > 0 && (
            <div className="mt-6 flex flex-col gap-3 rounded-[18px] bg-[var(--surface-recessed)] px-5 py-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-secondary)]">前沿科技资讯速递</span>
                <HoverPrefetchLink
                  href="/news"
                  className="inline-flex items-center gap-1 font-medium text-[var(--accent-tech)] hover:underline"
                >
                  <span>全部资讯</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </HoverPrefetchLink>
              </div>
              <div className="divide-y divide-[var(--border-subtle)] rounded-[12px] bg-[var(--surface-card)] border border-[var(--border-subtle)]">
                {newsList.slice(0, 2).map((item) => (
                  <HoverPrefetchLink
                    key={item.slug}
                    href={`/news/${item.slug}`}
                    className="group flex items-center justify-between gap-3 px-4 py-2.5 text-xs hover:bg-[var(--surface-recessed)]/50 transition-colors"
                  >
                    <span className="font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] line-clamp-1">
                      {item.title}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0 tabular-nums">
                      {formatShortDate(item.date)}
                    </span>
                  </HoverPrefetchLink>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
