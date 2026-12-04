"use client";

import type { TocItem } from "@/lib/types";
import { cn } from "@/lib/utils";

type TableOfContentsProps = {
  items: TocItem[];
};

export function TableOfContents({ items }: TableOfContentsProps) {
  if (!items.length) {
    return null;
  }

  return (
    <aside className="glass-panel sticky top-24 rounded-[12px] p-5">
      <p className="mb-3.5 text-xs font-mono uppercase tracking-[0.18em] text-[var(--text-muted)]">
        目录 · ON THIS PAGE
      </p>
      <nav className="space-y-1.5 border-l border-[var(--border-subtle)] pl-3">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={cn(
              "block py-0.5 text-xs sm:text-sm text-[var(--text-secondary)] hover:text-[var(--accent-tech)] transition-colors",
              item.level === 3 && "pl-3 text-xs",
            )}
          >
            {item.text}
          </a>
        ))}
      </nav>
    </aside>
  );
}
