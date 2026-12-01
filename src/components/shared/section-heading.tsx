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
          <div className="mb-3 inline-flex items-center gap-2 rounded-[6px] border border-white/10 bg-[#111114] px-2.5 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" aria-hidden="true" />
            <p className="text-xs font-mono font-medium uppercase tracking-[0.16em] text-[#A1A1AA]">
              {eyebrow}
            </p>
          </div>
        ) : null}
        <Heading className="text-2xl font-semibold tracking-tight text-[#F4F4F5] md:text-3xl">
          {title}
        </Heading>
        {description ? (
          <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA] md:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </Reveal>
  );
}
