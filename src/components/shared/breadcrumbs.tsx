"use client";

import { Fragment } from "react";
import { ChevronRight } from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  dark = false,
  className,
}: {
  items: BreadcrumbItem[];
  dark?: boolean;
  className?: string;
}) {
  return (
    <nav aria-label="面包屑导航" className={cn("flex flex-wrap items-center gap-1.5 text-xs", className)}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && (
              <ChevronRight
                className={cn("h-3.5 w-3.5 shrink-0", dark ? "text-white/35" : "text-[var(--text-muted)]")}
                aria-hidden="true"
              />
            )}
            {item.href && !isLast ? (
              <HoverPrefetchLink
                href={item.href}
                className={cn(
                  "transition-colors hover:underline underline-offset-4",
                  dark
                    ? "text-white/65 hover:text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {item.label}
              </HoverPrefetchLink>
            ) : (
              <span
                className={cn(
                  "font-medium truncate max-w-[240px] sm:max-w-none",
                  dark ? "text-white" : "text-[var(--text-primary)]"
                )}
                aria-current={isLast ? "page" : undefined}
              >
                {item.label}
              </span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
