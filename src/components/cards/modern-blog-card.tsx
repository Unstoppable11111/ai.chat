"use client";

import { useState } from "react";
import Image from "next/image";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { ArrowUpRight, Clock, Eye, Heart } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion-config";
import type { BuildLogEntry } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { resolveJournalCover } from "@/lib/editorial-media";
import { SpotlightCard } from "@/components/ui/spotlight-card";

interface ModernBlogCardProps {
  item: BuildLogEntry;
  basePath?: string;
}

export function ModernBlogCard({
  item,
  basePath = "/build-log",
}: ModernBlogCardProps) {
  const reduceMotion = useReducedMotion();

  const viewsCount = item.views ?? 0;
  const likesCount = item.likes ?? 0;
  const minutes = item.readingMinutes ?? 5;
  const resolvedCover = resolveJournalCover(item.cover, item.tags, item.title);
  const [imgSrc, setImgSrc] = useState(resolvedCover);

  return (
    <motion.div
      className="group h-full flex flex-col"
      whileHover={reduceMotion ? undefined : { y: -3 }}
      whileTap={reduceMotion ? undefined : { scale: 0.992 }}
      transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.standard }}
    >
      <SpotlightCard className="glass-panel flex flex-col h-full overflow-hidden rounded-[20px]">
        <HoverPrefetchLink
          href={`${basePath}/${item.slug}`}
          className="flex flex-col h-full"
        >
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--surface-recessed)] border-b border-[var(--border-subtle)]">
            <Image
              src={imgSrc}
              alt={item.title}
              fill
              onError={() => setImgSrc("/images/blog-covers/enterprise-rag.webp")}
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />

            {item.tags?.[0] && (
              <div className="absolute top-3 left-3 z-10">
                <span className="rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-[11px] font-mono font-medium tracking-wide text-white backdrop-blur-md">
                  {item.tags[0]}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col p-5">
            <div className="mb-2.5 flex items-center gap-2.5 text-xs text-[var(--text-muted)] font-mono">
              <span>{formatDate(item.date)}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" aria-hidden="true" />
                <span>{minutes} 分钟</span>
              </span>
            </div>

            <h3 className="text-lg font-semibold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-tech)] line-clamp-2">
              {item.title}
            </h3>

            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-3">
              {item.excerpt}
            </p>

            <div className="mt-auto pt-4 flex items-center justify-between border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] font-mono">
              <div className="flex items-center gap-3.5">
                <span className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors tabular-nums">
                  <Eye className="h-3.5 w-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                  <span>{viewsCount} 阅读</span>
                </span>
                <span className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors tabular-nums">
                  <Heart className="h-3.5 w-3.5 text-[var(--quant-up)]" aria-hidden="true" />
                  <span>{likesCount} 赞</span>
                </span>
              </div>

              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-secondary)] transition-colors group-hover:border-[var(--accent-tech)]/50 group-hover:text-[var(--accent-tech)]">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </div>
        </HoverPrefetchLink>
      </SpotlightCard>
    </motion.div>
  );
}
