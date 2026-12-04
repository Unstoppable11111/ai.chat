"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Search, Terminal } from "lucide-react";
import { PromptCard } from "@/components/cards/prompt-card";
import { Reveal } from "@/components/shared/reveal";
import type { PromptEntry } from "@/lib/types";

type PromptLibraryExplorerProps = {
  items: PromptEntry[];
};

export function PromptLibraryExplorer({ items }: PromptLibraryExplorerProps) {
  const categories = useMemo(() => {
    return ["全部", ...Array.from(new Set(items.map((item) => item.category)))];
  }, [items]);

  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("全部");

  const countMap = useMemo(() => {
    const map: Record<string, number> = { 全部: items.length };
    items.forEach((it) => {
      map[it.category] = (map[it.category] || 0) + 1;
    });
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const categoryMatch = activeCategory === "全部" || item.category === activeCategory;
      const text = [
        item.title,
        item.model,
        item.summary,
        item.useCase,
        item.notes,
        item.tags.join(" "),
        item.prompt,
      ]
        .join(" ")
        .toLowerCase();
      const queryMatch = text.includes(query.toLowerCase());

      return categoryMatch && queryMatch;
    });
  }, [activeCategory, items, query]);

  return (
    <div className="space-y-6">
      <div className="glass-panel p-5 sm:p-6 rounded-[12px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent-tech)] font-semibold uppercase tracking-wider">
            <Terminal className="w-4 h-4" />
            <span>PROMPT ENGINEERING // REUSABLE PATTERNS</span>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-[var(--text-muted)] tabular-nums">
            <span className="flex items-center gap-1.5 text-[var(--text-primary)] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-tech)]" />
              <span>COLLECTED: {items.length} 组</span>
            </span>
            <span className="text-[var(--border-default)]">|</span>
            <span>FILTERED: {filteredItems.length}</span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索提示词、模型适用度、场景、参数..."
              className="w-full pl-10 pr-4 py-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-tech)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((category) => {
              const isSelected = activeCategory === category;
              const count = countMap[category] || 0;
              return (
                <button
                  type="button"
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "text-[var(--cta-primary-fg)] font-semibold"
                      : "bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="prompt-category-pill"
                      className="absolute inset-0 rounded-[8px] bg-[var(--cta-primary-bg)]"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                  <span
                    className={`relative z-10 text-[10px] font-mono px-1.5 py-0.2 rounded-[4px] ${
                      isSelected
                        ? "bg-black/15 text-[var(--cta-primary-fg)]"
                        : "bg-[var(--surface-card)] text-[var(--text-muted)]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item, index) => (
            <Reveal key={item.id} delay={index * 0.04} once>
              <PromptCard item={item} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-[12px] border border-dashed border-[var(--border-default)] bg-[var(--surface-card)]">
          <Terminal className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2" />
          <p className="text-sm font-medium text-[var(--text-primary)]">未检索到匹配的提示词范式</p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">请尝试更换检索关键词或选择其它类别</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveCategory("全部");
            }}
            className="mt-4 px-4 py-1.5 rounded-[8px] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            重置筛选
          </button>
        </div>
      )}
    </div>
  );
}
