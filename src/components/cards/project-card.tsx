import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { ProjectEntry } from "@/lib/types";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Badge } from "@/components/ui/badge";

type ProjectCardProps = {
  item: ProjectEntry;
  eager?: boolean;
};

export function ProjectCard({ item, eager = false }: ProjectCardProps) {
  return (
    <SpotlightCard className="glass-panel group block h-full overflow-hidden rounded-[16px]">
      <Link href={`/projects/${item.slug}`} className="flex h-full flex-col">
        <div className="relative aspect-[16/9] overflow-hidden bg-[var(--surface-recessed)] border-b border-[var(--border-subtle)]">
          <Image
            src={item.cover}
            alt={item.title}
            fill
            loading={eager ? "eager" : "lazy"}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-65 group-hover:opacity-45 transition-opacity" />

          <Badge
            variant="secondary"
            className="absolute top-3.5 left-3.5 rounded-[8px] border border-white/15 bg-black/60 backdrop-blur-md text-white px-2.5 py-1 text-xs font-medium"
          >
            <Sparkles className="w-3 h-3 text-[#22d3ee]" aria-hidden="true" />
            <span>{item.type}</span>
          </Badge>

          <span className="absolute top-3.5 right-3.5 font-mono text-[11px] font-semibold px-2.5 py-1 rounded-[6px] bg-black/60 backdrop-blur-md text-white/90 border border-white/15 tabular-nums">
            {item.year}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-6">
          <div className="flex items-start justify-between gap-4 mb-3">
            <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors">
              {item.title}
            </h3>
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-secondary)] group-hover:border-[var(--accent-tech)]/50 group-hover:text-[var(--accent-tech)] transition-colors">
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
                  className="rounded-[6px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-2 py-0.5 text-[11px] font-mono text-[var(--text-secondary)] group-hover:border-[var(--border-default)] group-hover:text-[var(--text-primary)] transition-colors"
                >
                  {tool}
                </span>
              ))}
            </div>
            <span className="text-[11px] font-mono text-[var(--accent-tech)] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              ARCHITECTURE →
            </span>
          </div>
        </div>
      </Link>
    </SpotlightCard>
  );
}
