import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/shared/breadcrumbs";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { MotionSection } from "@/components/motion/studio-motion";
import { cn } from "@/lib/utils";

export type ExperimentTheme =
  | "oriental"
  | "studio"
  | "spatial"
  | "physics"
  | "terminal"
  | "town"
  | "geo"
  | "gesture"
  | "arena";

export interface ExperimentMetric {
  label: string;
  value: string;
}

interface ThemeStyle {
  wrapper: string;
  headerSurface: string;
  kicker: string;
  title: string;
  subtitle: string;
  metricBox: string;
  metricLabel: string;
  metricValue: string;
  backLink: string;
  darkBreadcrumbs: boolean;
}

const THEME_MAP: Record<ExperimentTheme, ThemeStyle> = {
  oriental: {
    wrapper: "bg-[var(--surface-canvas)]",
    headerSurface:
      "rounded-[28px] border border-[color-mix(in_srgb,var(--accent-gold)_28%,var(--border-subtle))] bg-[var(--surface-ivory)] p-6 sm:p-8 lg:p-10 shadow-[var(--shadow-soft)]",
    kicker: "text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]",
    title: "text-[var(--text-primary)]",
    subtitle: "text-[var(--text-secondary)]",
    metricBox:
      "border-t border-[color-mix(in_srgb,var(--accent-gold)_22%,var(--border-subtle))] pt-4",
    metricLabel: "text-[var(--text-muted)]",
    metricValue: "text-[var(--text-primary)]",
    backLink:
      "border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)]",
    darkBreadcrumbs: false,
  },
  studio: {
    wrapper: "bg-[var(--surface-canvas)]",
    headerSurface:
      "rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 sm:p-8 shadow-[var(--shadow-soft)]",
    kicker: "text-[var(--accent-violet)]",
    title: "text-[var(--text-primary)]",
    subtitle: "text-[var(--text-secondary)]",
    metricBox: "border-t border-[var(--border-subtle)] pt-4",
    metricLabel: "text-[var(--text-muted)]",
    metricValue: "text-[var(--text-primary)]",
    backLink:
      "border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
    darkBreadcrumbs: false,
  },
  spatial: {
    wrapper: "bg-[var(--surface-canvas)]",
    headerSurface:
      "rounded-[24px] border border-sky-500/20 bg-gradient-to-br from-[#0c1322] via-[#101a2e] to-[#0a101d] p-6 sm:p-8 text-[#eef3fb] shadow-[var(--shadow-panel)]",
    kicker: "text-sky-300",
    title: "text-white",
    subtitle: "text-slate-300",
    metricBox: "border-t border-white/10 pt-4",
    metricLabel: "text-slate-400",
    metricValue: "text-sky-200",
    backLink:
      "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 hover:text-white",
    darkBreadcrumbs: true,
  },
  physics: {
    wrapper: "bg-[var(--surface-canvas)]",
    headerSurface:
      "rounded-[24px] border border-[var(--border-subtle)] bg-gradient-to-br from-[var(--surface-card)] to-[var(--surface-recessed)] p-6 sm:p-8 shadow-[var(--shadow-soft)]",
    kicker: "text-[var(--accent-tech)]",
    title: "text-[var(--text-primary)]",
    subtitle: "text-[var(--text-secondary)]",
    metricBox: "border-t border-[var(--border-subtle)] pt-4",
    metricLabel: "text-[var(--text-muted)]",
    metricValue: "text-[var(--text-primary)]",
    backLink:
      "border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
    darkBreadcrumbs: false,
  },
  terminal: {
    wrapper: "bg-[var(--surface-canvas)]",
    headerSurface:
      "rounded-[22px] border border-emerald-500/25 bg-[#0c1110] p-6 sm:p-8 text-emerald-50 shadow-[var(--shadow-panel)]",
    kicker: "text-emerald-400 font-mono",
    title: "text-emerald-50",
    subtitle: "text-emerald-100/75",
    metricBox: "border-t border-emerald-500/20 pt-4",
    metricLabel: "text-emerald-300/60",
    metricValue: "text-emerald-300 font-mono",
    backLink:
      "border-emerald-500/25 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/50 hover:text-white",
    darkBreadcrumbs: true,
  },
  town: {
    wrapper: "bg-[var(--surface-canvas)]",
    headerSurface:
      "rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-6 sm:p-8 shadow-[var(--shadow-soft)]",
    kicker: "text-[var(--accent-jade)]",
    title: "text-[var(--text-primary)]",
    subtitle: "text-[var(--text-secondary)]",
    metricBox: "border-t border-[var(--border-subtle)] pt-4",
    metricLabel: "text-[var(--text-muted)]",
    metricValue: "text-[var(--text-primary)]",
    backLink:
      "border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
    darkBreadcrumbs: false,
  },
  geo: {
    wrapper: "bg-[var(--surface-canvas)]",
    headerSurface:
      "rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 sm:p-8 shadow-[var(--shadow-soft)]",
    kicker: "text-[var(--accent-tech)]",
    title: "text-[var(--text-primary)]",
    subtitle: "text-[var(--text-secondary)]",
    metricBox: "border-t border-[var(--border-subtle)] pt-4",
    metricLabel: "text-[var(--text-muted)]",
    metricValue: "text-[var(--text-primary)]",
    backLink:
      "border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
    darkBreadcrumbs: false,
  },
  gesture: {
    wrapper: "bg-[var(--surface-canvas)]",
    headerSurface:
      "rounded-[24px] border border-violet-500/20 bg-gradient-to-br from-[#12111d] via-[#151624] to-[#0e1019] p-6 sm:p-8 text-slate-100 shadow-[var(--shadow-panel)]",
    kicker: "text-violet-300",
    title: "text-white",
    subtitle: "text-slate-300",
    metricBox: "border-t border-white/10 pt-4",
    metricLabel: "text-slate-400",
    metricValue: "text-violet-200",
    backLink:
      "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 hover:text-white",
    darkBreadcrumbs: true,
  },
  arena: {
    wrapper: "bg-[var(--surface-canvas)]",
    headerSurface:
      "rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 sm:p-8 shadow-[var(--shadow-soft)]",
    kicker: "text-[var(--accent-amber)]",
    title: "text-[var(--text-primary)]",
    subtitle: "text-[var(--text-secondary)]",
    metricBox: "border-t border-[var(--border-subtle)] pt-4",
    metricLabel: "text-[var(--text-muted)]",
    metricValue: "text-[var(--text-primary)]",
    backLink:
      "border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
    darkBreadcrumbs: false,
  },
};

export function ExperimentPageFrame({
  theme,
  breadcrumbs,
  kicker,
  title,
  subtitle,
  metrics = [],
  heroRightSlot,
  children,
}: {
  theme: ExperimentTheme;
  breadcrumbs: BreadcrumbItem[];
  kicker: string;
  title: string;
  subtitle: string;
  metrics?: ExperimentMetric[];
  heroRightSlot?: ReactNode;
  children: ReactNode;
}) {
  const s = THEME_MAP[theme];

  return (
    <div className={cn("container-shell page-flow pt-6 pb-20", s.wrapper)}>
      <MotionSection profile={theme === "oriental" ? "oriental" : "lab"} distance={8}>
        <header className={cn(s.headerSurface, "mb-7")}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <Breadcrumbs items={breadcrumbs} dark={s.darkBreadcrumbs} />
          <HoverPrefetchLink
            href="/experiments"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              s.backLink
            )}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>返回实验室门户</span>
          </HoverPrefetchLink>
        </div>

        <div
          className={cn(
            "grid grid-cols-1 gap-6 items-center",
            heroRightSlot ? "lg:grid-cols-12 lg:gap-8" : ""
          )}
        >
          <div className={heroRightSlot ? "lg:col-span-7 space-y-4" : "max-w-3xl space-y-3.5"}>
            <p className={cn("text-xs font-medium tracking-[0.16em] uppercase", s.kicker)}>
              {kicker}
            </p>
            <h1
              className={cn(
                "text-2xl sm:text-3xl lg:text-[2.35rem] font-semibold leading-[1.2] tracking-[-0.025em] [text-wrap:balance]",
                s.title
              )}
            >
              {title}
            </h1>
            <p className={cn("text-sm sm:text-[15px] leading-[1.75]", s.subtitle)}>
              {subtitle}
            </p>

            {metrics.length > 0 && (
              <dl
                className={cn(
                  "grid grid-cols-2 sm:grid-cols-3 gap-4 mt-5",
                  s.metricBox
                )}
              >
                {metrics.map((m) => (
                  <div key={m.label}>
                    <dt className={cn("text-[11px]", s.metricLabel)}>{m.label}</dt>
                    <dd className={cn("mt-0.5 text-xs sm:text-sm font-semibold", s.metricValue)}>
                      {m.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {heroRightSlot && (
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              {heroRightSlot}
            </div>
          )}
        </div>
        </header>
      </MotionSection>

      <div>{children}</div>
    </div>
  );
}
