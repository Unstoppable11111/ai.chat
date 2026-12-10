import Image from "next/image";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { HoverLiftCard } from "@/components/motion/studio-motion";
import { ArrowUpRight } from "lucide-react";
import type { ProjectEntry } from "@/lib/types";
import { resolveProjectCover } from "@/lib/editorial-media";
import { SpotlightCard } from "@/components/ui/spotlight-card";

type ProjectCardProps = {
  item: ProjectEntry;
  eager?: boolean;
};

export function ProjectCard({ item, eager = false }: ProjectCardProps) {
  const coverSrc = resolveProjectCover(item.slug, item.cover);

  return (
    <HoverLiftCard className="h-full">
      <SpotlightCard className="glass-panel group block h-full overflow-hidden rounded-[22px]">
      <HoverPrefetchLink href={`/projects/${item.slug}`} className="flex h-full flex-col">
        <div className="relative aspect-[16/9] overflow-hidden bg-[var(--surface-recessed)] border-b border-[var(--border-subtle)]">
          <Image
            src={coverSrc}
            alt={item.title}
            fill
            loading={eager ? "eager" : "lazy"}
            className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-55 group-hover:opacity-35 transition-opacity" />

          <span className="absolute top-3.5 left-3.5 rounded-full border border-white/15 bg-black/60 backdrop-blur-md text-white px-3 py-1 text-xs font-medium">
            {item.type}
          </span>

          {item.year && (
            <span className="absolute top-3.5 right-3.5 font-mono text-[11px] font-medium px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white/90 border border-white/15 tabular-nums">
              {item.year}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-6">
          <div className="flex items-start justify-between gap-4 mb-3">
            <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors [text-wrap:balance]">
              {item.title}
            </h3>
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-default)] text-[var(--text-secondary)] group-hover:border-[var(--border-hover)] group-hover:text-[var(--text-primary)] transition-colors">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-3 mb-5">
            {item.description}
          </p>

          <div className="mt-auto pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {item.stack.slice(0, 4).map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>
      </HoverPrefetchLink>
    </SpotlightCard>
    </HoverLiftCard>
  );
}
