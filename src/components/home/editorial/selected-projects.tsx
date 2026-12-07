import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import {
  HoverLiftCard,
  MotionSection,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/studio-motion";
import { resolveProjectCover } from "@/lib/editorial-media";
import type { ProjectEntry } from "@/lib/types";

export function SelectedProjects({ items }: { items: ProjectEntry[] }) {
  if (!items.length) return null;

  const sorted = [...items].sort((a, b) => {
    if (a.slug === "chen-tech-studio") return -1;
    if (b.slug === "chen-tech-studio") return 1;
    return 0;
  });

  const lead = sorted[0];
  const secondary = sorted.slice(1, 3);

  return (
    <section id="projects" className="container-shell studio-section border-t border-[var(--border-subtle)]">
      <MotionSection className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
            02 — Selected Works
          </p>
          <h2 className="mt-2.5 text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
            精选工程项目作品集
          </h2>
        </div>

        <HoverPrefetchLink
          href="/projects"
          className="inline-flex items-center gap-1.5 border-b border-[var(--border-default)] pb-1 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)] transition-colors self-start sm:self-auto"
        >
          <span>查看全部项目</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </HoverPrefetchLink>
      </MotionSection>

      {/* Flagship 12-Col Magazine Spread */}
      {lead && (
        <MotionSection delay={0.04}>
          <HoverLiftCard>
            <article className="group overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-soft)] hover:border-[var(--border-hover)] hover:shadow-[var(--shadow-panel)] transition-all">
              <HoverPrefetchLink
                href={`/projects/${lead.slug}`}
                className="grid grid-cols-1 lg:grid-cols-12"
              >
                <div className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto lg:min-h-[350px] w-full overflow-hidden bg-[#14161c] border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)]">
                  <Image
                    src={resolveProjectCover(lead.slug, lead.cover)}
                    alt={lead.title}
                    fill
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                  <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 backdrop-blur-md px-3 py-1 text-[11px] font-medium text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                    <span>生产运行中</span>
                  </span>
                </div>

                <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <span className="font-medium uppercase tracking-[0.14em] text-[var(--accent-tech)]">
                        {lead.type}
                      </span>
                      <span className="font-mono tabular-nums">{lead.year || "2026"}</span>
                    </div>

                    <h3 className="text-2xl sm:text-[1.75rem] font-semibold leading-[1.28] tracking-[-0.02em] text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors [text-wrap:balance]">
                      {lead.title}
                    </h3>

                    <p className="text-sm leading-7 text-[var(--text-secondary)]">
                      {lead.description}
                    </p>

                    {lead.stack.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {lead.stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-3 py-1 text-xs text-[var(--text-secondary)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                    <span>查看项目与架构复盘</span>
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </HoverPrefetchLink>
            </article>
          </HoverLiftCard>
        </MotionSection>
      )}

      {/* Staggered Asymmetric Secondary Pair (7:5) */}
      {secondary.length > 0 && (
        <StaggerGroup className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {secondary.map((proj, idx) => {
            const spanCls = idx === 0 ? "lg:col-span-7" : "lg:col-span-5";
            const aspectCls = idx === 0 ? "aspect-[16/9]" : "aspect-[16/10]";
            return (
              <StaggerItem key={proj.slug} className={spanCls}>
                <HoverLiftCard className="h-full">
                  <article className="group flex h-full flex-col justify-between overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-soft)] hover:border-[var(--border-hover)] hover:shadow-[var(--shadow-panel)] transition-all">
                    <HoverPrefetchLink href={`/projects/${proj.slug}`} className="flex h-full flex-col">
                      <div className={`relative ${aspectCls} w-full overflow-hidden bg-[var(--surface-recessed)] border-b border-[var(--border-subtle)]`}>
                        <Image
                          src={resolveProjectCover(proj.slug, proj.cover)}
                          alt={proj.title}
                          fill
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                          sizes="(max-width: 1024px) 100vw, 50vw"
                        />
                        <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-medium text-white">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
                          <span>持续迭代</span>
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                            <span className="font-medium text-[var(--text-secondary)]">{proj.type}</span>
                            <span className="font-mono tabular-nums">{proj.year || "2026"}</span>
                          </div>
                          <h3 className="text-xl font-semibold tracking-[-0.015em] text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors [text-wrap:balance]">
                            {proj.title}
                          </h3>
                          <p className="text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                            {proj.description}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
                          <span className="truncate">{proj.stack.slice(0, 3).join(" · ")}</span>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </HoverPrefetchLink>
                  </article>
                </HoverLiftCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      )}
    </section>
  );
}
