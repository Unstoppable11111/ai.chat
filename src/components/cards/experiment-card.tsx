"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Check, Copy, Expand, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion-config";
import type { ExperimentEntry } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { resolveExperimentCover } from "@/lib/editorial-media";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";

type ExperimentCardProps = {
  item: ExperimentEntry;
  onInspect?: (item: ExperimentEntry) => void;
};

export function ExperimentCard({ item, onInspect }: ExperimentCardProps) {
  const reduceMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const coverSrc = resolveExperimentCover(item.slug, item.cover, item.category);
  const displayCategory = item.category === "架构调优" ? "上下文工程" : item.category;

  const handleCopyPrompt = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!item.promptPreview) return;
    navigator.clipboard.writeText(item.promptPreview).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { y: -3 }}
      whileTap={reduceMotion ? undefined : { scale: 0.992 }}
      transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.standard }}
      className="group h-full"
    >
      <article className="glass-panel flex h-full flex-col overflow-hidden rounded-[22px] hover:shadow-[var(--shadow-panel)]">
        <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-recessed)] border-b border-[var(--border-subtle)]">
          <HoverPrefetchLink href={`/experiments/${item.slug}`} className="block h-full w-full">
            <Image
              src={coverSrc}
              alt={item.title}
              fill
              loading="lazy"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </HoverPrefetchLink>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

          <span className="pointer-events-none absolute left-3.5 top-3.5 rounded-full border border-white/15 bg-black/60 backdrop-blur-md px-3 py-1 text-[11px] font-medium text-white">
            {displayCategory}
          </span>

          {onInspect && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onInspect(item);
              }}
              aria-label={`高清预览 ${item.title}`}
              className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md hover:bg-black/80 transition-colors cursor-pointer"
            >
              <Expand className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="mb-2 flex items-center justify-between gap-3 text-xs font-mono text-[var(--text-muted)]">
            <span>{formatDate(item.date)}</span>
            <span className="truncate">{item.tools.slice(0, 2).join(" · ")}</span>
          </div>

          <HoverPrefetchLink
            href={`/experiments/${item.slug}`}
            className="flex items-start justify-between gap-3"
          >
            <h3 className="text-lg font-semibold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors [text-wrap:balance]">
              {item.title}
            </h3>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors mt-1" aria-hidden="true" />
          </HoverPrefetchLink>

          <p className="mt-2 line-clamp-2 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
            {item.excerpt}
          </p>

          {item.promptPreview && (
            <div className="mt-3.5 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)]">
                  <Sparkles className="h-3 w-3 text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>提示词摘要</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[var(--accent-jade)]" aria-hidden="true" />
                      <span>已复制</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>复制</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                {item.promptPreview}
              </p>
            </div>
          )}

          <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {item.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
            <HoverPrefetchLink
              href={`/experiments/${item.slug}`}
              className="text-xs font-medium text-[var(--accent-tech)] hover:underline shrink-0"
            >
              完整记录 →
            </HoverPrefetchLink>
          </div>
        </div>
      </article>
    </motion.div>
  );
}
