"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion-config";
import type { BuildLogEntry } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { resolveJournalCover } from "@/lib/editorial-media";
import { SpotlightCard } from "@/components/ui/spotlight-card";

type NewsCardProps = {
  item: BuildLogEntry;
  variant?: "default" | "feature";
};

export function NewsCard({
  item,
  variant = "default",
}: NewsCardProps) {
  const reduceMotion = useReducedMotion();
  const coverSrc = resolveJournalCover(item.cover, item.tags, item.title);

  if (variant === "feature") {
    return (
      <motion.div
        className="group"
        whileHover={reduceMotion ? undefined : { y: -3 }}
        whileTap={reduceMotion ? undefined : { scale: 0.994 }}
        transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.standard }}
      >
        <Link
          href={`/news/${item.slug}`}
          className="glass-panel block overflow-hidden rounded-[24px]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 relative aspect-[16/9] lg:aspect-auto lg:min-h-[300px] overflow-hidden bg-[var(--surface-recessed)] border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)]">
              <Image
                src={coverSrc}
                alt={item.title}
                fill
                loading="lazy"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
              <div>
                <div className="mb-4 flex flex-wrap items-center gap-2.5 text-xs font-mono text-[var(--text-muted)]">
                  <span>{formatDate(item.date)}</span>
                  {item.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-2.5 py-0.5 text-[var(--text-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <h3 className="text-2xl font-semibold leading-snug tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors [text-wrap:balance]">
                  {item.title}
                </h3>
                <p className="mt-3.5 text-sm sm:text-[15px] leading-7 text-[var(--text-secondary)]">
                  {item.excerpt}
                </p>
              </div>

              <div className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                <span>阅读完整速递</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="group h-full"
      whileHover={reduceMotion ? undefined : { y: -3 }}
      whileTap={reduceMotion ? undefined : { scale: 0.992 }}
      transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.standard }}
    >
      <SpotlightCard className="glass-panel block h-full overflow-hidden rounded-[22px]">
        <Link href={`/news/${item.slug}`} className="flex h-full flex-col">
          <div className="relative aspect-[16/9] overflow-hidden bg-[var(--surface-recessed)] border-b border-[var(--border-subtle)]">
            <Image
              src={coverSrc}
              alt={item.title}
              fill
              loading="lazy"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>

          <div className="flex flex-1 flex-col p-6">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
              <span>{formatDate(item.date)}</span>
              {item.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-2.5 py-0.5 text-[var(--text-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <h3 className="text-lg font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors [text-wrap:balance]">
              {item.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-3">
              {item.excerpt}
            </p>

            <div className="mt-auto flex items-center justify-end pt-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-default)] text-[var(--text-secondary)] transition-colors group-hover:border-[var(--border-hover)] group-hover:text-[var(--text-primary)]">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </div>
        </Link>
      </SpotlightCard>
    </motion.div>
  );
}
