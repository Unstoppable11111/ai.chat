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
    <Reveal className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between" distance={12}>
      <div className="max-w-2xl">
        {eyebrow ? (
          <div className="mb-3 inline-flex items-center gap-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-tech)]" aria-hidden="true" />
            <p className="text-xs font-mono font-medium uppercase tracking-[0.16em] text-[var(--text-secondary)]">
              {eyebrow}
            </p>
          </div>
        ) : null}
        <Heading className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] md:text-3xl">
          {title}
        </Heading>
        {description ? (
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </Reveal>
  );
}
