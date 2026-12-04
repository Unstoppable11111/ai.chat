import type { ReactNode } from "react";
import { TableOfContents } from "@/components/mdx/table-of-contents";
import { PostInteractions } from "@/components/posts/post-interactions";
import type { TocItem } from "@/lib/types";

type ArticleShellProps = {
  postId?: number;
  slug?: string;
  initialViews?: number;
  initialLikes?: number;
  title: string;
  kicker: string;
  description: string;
  meta: string[];
  tags: string[];
  toc: TocItem[];
  children: ReactNode;
};

export function ArticleShell({
  postId,
  slug,
  initialViews,
  initialLikes,
  title,
  kicker,
  description,
  meta,
  tags,
  toc,
  children,
}: ArticleShellProps) {
  return (
    <div className="container-shell page-flow pb-20">
      <div className="mb-10 max-w-4xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-tech)]" aria-hidden="true" />
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[var(--accent-tech)]">
            {kicker}
          </p>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl md:text-5xl leading-[1.15]">
          {title}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
          {description}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[var(--text-muted)] font-mono">
          {meta.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-[6px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-mono text-[var(--text-secondary)]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <article className="glass-panel rounded-[16px] p-6 md:p-10">
          <div className="prose-studio max-w-none">{children}</div>

          {slug && (
            <div className="mt-14 pt-8 border-t border-[var(--border-subtle)]">
              <div className="mb-4">
                <p className="text-sm font-semibold text-[var(--text-primary)]">感谢阅读本文</p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  如果你觉得内容有帮助，欢迎点赞支持或分享给同行开发者。
                </p>
              </div>
              <PostInteractions
                postId={postId}
                slug={slug}
                title={title}
                initialViews={initialViews}
                initialLikes={initialLikes}
              />
            </div>
          )}
        </article>

        <div className="hidden lg:block">
          <TableOfContents items={toc} />
        </div>
      </div>
    </div>
  );
}
