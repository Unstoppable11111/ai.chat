"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion-config";
import type { PromptEntry } from "@/lib/types";
import { CopyButton } from "@/components/ui/copy-button";

type PromptCardProps = {
  item: PromptEntry;
};

export function PromptCard({ item }: PromptCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      id={item.id}
      className="group h-full"
      style={{ scrollMarginTop: "7rem" }}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      whileTap={reduceMotion ? undefined : { scale: 0.992 }}
      transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.standard }}
    >
      <div className="glass-panel flex h-full flex-col rounded-[16px] p-5">
        <div className="relative mb-5 aspect-[16/10] overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)]">
          <Image
            src={item.exampleImage}
            alt={item.title}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        </div>

        <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">
          <span className="rounded-[5px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-2 py-0.5 text-[var(--accent-tech)]">
            {item.category}
          </span>
          <span>{item.model}</span>
        </div>

        <h3 className="text-lg font-semibold text-[var(--text-primary)]">{item.title}</h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">{item.summary}</p>

        <div className="mt-4 grid gap-2.5 text-sm">
          <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-3.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">适用场景</p>
            <p className="mt-1.5 leading-relaxed text-[var(--text-primary)]">{item.useCase}</p>
          </div>
          <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-3.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">使用建议</p>
            <p className="mt-1.5 leading-relaxed text-[var(--text-primary)]">{item.notes}</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-[6px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-2.5 py-0.5 text-xs text-[var(--text-secondary)]"
            >
              {tag}
            </span>
          ))}
        </div>

        <details className="mt-4 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-3.5">
          <summary className="cursor-pointer list-none text-xs font-mono font-medium text-[var(--text-primary)]">
            展开完整 Prompt ↗
          </summary>
          <p className="mt-3 whitespace-pre-wrap text-xs font-mono leading-relaxed text-[var(--text-secondary)]">
            {item.prompt}
          </p>
        </details>

        <div className="mt-auto pt-4">
          <CopyButton value={item.prompt} />
        </div>
      </div>
    </motion.div>
  );
}
