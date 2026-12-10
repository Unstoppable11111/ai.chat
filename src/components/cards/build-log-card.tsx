"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion-config";
import type { BuildLogEntry } from "@/lib/types";
import { formatDate } from "@/lib/utils";

type BuildLogCardProps = {
  item: BuildLogEntry;
  variant?: "default" | "feature";
};

export function BuildLogCard({
  item,
  variant = "default",
}: BuildLogCardProps) {
  const reduceMotion = useReducedMotion();

  if (variant === "feature") {
    return (
      <motion.div
        className="group"
        whileHover={reduceMotion ? undefined : { y: -3 }}
        whileTap={reduceMotion ? undefined : { scale: 0.994 }}
        transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.standard }}
      >
        <Link
          href={`/build-log/${item.slug}`}
          className="glass-panel block overflow-hidden rounded-[16px]"
        >
          <div className="flex flex-col">
            <div className="relative aspect-[16/10] min-h-[220px] overflow-hidden md:aspect-[18/7] md:min-h-[260px] bg-[var(--surface-recessed)] border-b border-[var(--border-subtle)]">
              <Image
                src={item.cover}
                alt={item.title}
                fill
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                sizes="100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            </div>

            <div className="flex flex-col gap-6 p-6 md:p-8">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                <div className="max-w-3xl">
                  <div className="mb-4 flex flex-wrap items-center gap-2.5 text-xs font-mono text-[var(--text-muted)]">
                    <span>{formatDate(item.date)}</span>
                    {item.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-[6px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-2 py-0.5 text-[var(--text-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h3 className="max-w-[22ch] text-2xl font-semibold leading-tight tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors md:text-3xl">
                    {item.title}
                  </h3>
                  <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                    {item.excerpt}
                  </p>
                </div>

                <div className="grid gap-3 xl:min-w-[240px]">
                  <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-4 py-3">
                    <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--text-muted)]">定位</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)]">
                      深度工程实战与 RAG 架构沉淀
                    </p>
                  </div>
                  <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-4 py-3">
                    <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--text-muted)]">状态</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)]">已归档，支持向量召回</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-secondary)] transition-colors group-hover:border-[var(--accent-tech)]/50 group-hover:text-[var(--accent-tech)]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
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
      <Link
        href={`/build-log/${item.slug}`}
        className="glass-panel block h-full overflow-hidden rounded-[16px]"
      >
        <div className="flex h-full flex-col">
          <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-recessed)] border-b border-[var(--border-subtle)]">
            <Image
              src={item.cover}
              alt={item.title}
              fill
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, (max-width: 1400px) 50vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
          </div>

          <div className="flex flex-1 flex-col p-5 md:p-6">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
              <span>{formatDate(item.date)}</span>
              {item.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded-[5px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-2 py-0.5 text-[var(--text-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <h3 className="text-xl font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors">
              {item.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-3">
              {item.excerpt}
            </p>

            <div className="mt-auto flex items-center justify-end pt-5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-secondary)] transition-colors group-hover:border-[var(--accent-tech)]/50 group-hover:text-[var(--accent-tech)]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
