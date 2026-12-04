"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ExperimentCard } from "@/components/cards/experiment-card";
import { Reveal } from "@/components/shared/reveal";
import type { ExperimentCategory, ExperimentEntry } from "@/lib/types";
import { FlaskConical, Search } from "lucide-react";

const filters: Array<"全部" | ExperimentCategory> = [
  "全部",
  "产品海报",
  "角色人物",
  "工业设计",
  "网站视觉",
  "品牌战役",
  "提示词研究",
];

type ExperimentGridProps = {
  items: ExperimentEntry[];
};

export function ExperimentGrid({ items }: ExperimentGridProps) {
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>("全部");
  const [query, setQuery] = useState("");

  const countMap = useMemo(() => {
    const map: Record<string, number> = { 全部: items.length };
    items.forEach((it) => {
      map[it.category] = (map[it.category] || 0) + 1;
    });
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchFilter = activeFilter === "全部" || item.category === activeFilter;
      const text = [
        item.title,
        item.excerpt,
        item.category,
        item.promptPreview,
        ...item.tags,
        ...item.tools,
      ]
        .join(" ")
        .toLowerCase();
      const matchQuery = text.includes(query.toLowerCase());
      return matchFilter && matchQuery;
    });
  }, [activeFilter, items, query]);

  return (
    <div className="space-y-6">
      <div className="glass-panel p-5 sm:p-6 rounded-[12px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent-violet)] font-semibold uppercase tracking-wider">
            <FlaskConical className="w-4 h-4" />
            <span>VISUAL LAB // SHADER & PROMPT SPECIMENS</span>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-[var(--text-muted)] tabular-nums">
            <span className="flex items-center gap-1.5 text-[var(--text-primary)] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-violet)]" />
              <span>TOTAL: {items.length}</span>
            </span>
            <span className="text-[var(--border-default)]">|</span>
            <span>FILTERED: {filteredItems.length}</span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索实验名称、提示词、工具、风格..."
              className="w-full pl-10 pr-4 py-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-tech)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {filters.map((filter) => {
              const isSelected = activeFilter === filter;
              const count = countMap[filter] || 0;
              return (
                <button
                  type="button"
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "text-[var(--cta-primary-fg)] font-semibold"
                      : "bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="experiment-filter-pill"
                      className="absolute inset-0 rounded-[8px] bg-[var(--cta-primary-bg)]"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    />
                  )}
                  <span className="relative z-10">{filter}</span>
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
            <Reveal key={item.slug} delay={index * 0.04} once>
              <ExperimentCard item={item} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-[12px] border border-dashed border-[var(--border-default)] bg-[var(--surface-card)]">
          <FlaskConical className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2" />
          <p className="text-sm font-medium text-[var(--text-primary)]">未找到符合该维度的实验记录</p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">请尝试更换检索关键词或选择其它实验分类</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveFilter("全部");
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
