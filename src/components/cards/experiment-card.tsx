"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ExperimentEntry } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { resolveExperimentCover } from "@/lib/editorial-media";
import { SpotlightCard } from "@/components/ui/spotlight-card";

type ExperimentCardProps = {
  item: ExperimentEntry;
};

export function ExperimentCard({ item }: ExperimentCardProps) {
  const reduceMotion = useReducedMotion();
  const coverSrc = resolveExperimentCover(item.slug, item.cover, item.category);

  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="group h-full"
    >
      <SpotlightCard className="glass-panel block h-full overflow-hidden rounded-[22px]">
        <Link href={`/experiments/${item.slug}`} className="flex flex-col h-full">
          <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-recessed)] border-b border-[var(--border-subtle)]">
            <Image
              src={coverSrc}
              alt={item.title}
              fill
              unoptimized
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
            <div className="absolute left-3.5 top-3.5 rounded-full border border-white/15 bg-black/60 backdrop-blur-md px-3 py-1 text-xs font-medium text-white">
              {item.category}
            </div>
            {item.promptPreview && (
              <div className="absolute inset-x-3.5 bottom-3.5 rounded-[14px] border border-white/15 bg-black/75 p-3.5 opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
                <p className="line-clamp-2 text-xs leading-relaxed text-zinc-200">
                  {item.promptPreview}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col p-6">
            <div className="mb-2.5 flex items-center justify-between gap-3 text-xs font-mono text-[var(--text-muted)]">
              <span>{formatDate(item.date)}</span>
              <span className="truncate">{item.tools.slice(0, 2).join(" · ")}</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors [text-wrap:balance]">
                {item.title}
              </h3>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors mt-1" aria-hidden="true" />
            </div>
            <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {item.excerpt}
            </p>
            <div className="mt-auto pt-4 flex flex-wrap gap-1.5">
              {item.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-2.5 py-0.5 text-xs text-[var(--text-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </Link>
      </SpotlightCard>
    </motion.div>
  );
}
