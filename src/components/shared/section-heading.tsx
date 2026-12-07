import type { ReactNode } from "react";
import { Reveal } from "@/components/shared/reveal";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  level?: 1 | 2;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  level = 2,
}: SectionHeadingProps) {
  const Heading = level === 1 ? "h1" : "h2";

  return (
    <Reveal
      className="mb-8 flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 md:flex-row md:items-end md:justify-between"
      distance={10}
    >
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="mb-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
            {eyebrow}
          </p>
        ) : null}
        <Heading className="text-3xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] md:text-4xl [text-wrap:balance]">
          {title}
        </Heading>
        {description ? (
          <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)] md:text-[15px]">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </Reveal>
  );
}
