"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Search, FolderGit2, Layers } from "lucide-react";
import { ProjectCard } from "@/components/cards/project-card";
import { Reveal } from "@/components/shared/reveal";
import type { ProjectEntry } from "@/lib/types";

type ProjectsExplorerProps = {
  items: ProjectEntry[];
};

export function ProjectsExplorer({ items }: ProjectsExplorerProps) {
  const [query, setQuery] = useState("");
  const [activeType, setActiveType] = useState<string>("全部");

  const types = useMemo(() => {
    return ["全部", ...Array.from(new Set(items.map((it) => it.type).filter(Boolean)))];
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchType = activeType === "全部" || item.type === activeType;
      const text = [item.title, item.description, item.type, ...item.stack].join(" ").toLowerCase();
      const matchQuery = text.includes(query.toLowerCase());
      return matchType && matchQuery;
    });
  }, [items, activeType, query]);

  return (
    <div className="space-y-6">
      <div className="glass-panel p-5 sm:p-6 rounded-[12px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent-tech)] font-semibold uppercase tracking-wider">
            <FolderGit2 className="w-4 h-4" />
            <span>PROJECT REPOSITORY // ARCHIVE MATRIX</span>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-[var(--text-muted)] tabular-nums">
            <span className="flex items-center gap-1.5 text-[var(--text-primary)] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-live)]" />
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
              placeholder="搜索项目名称、技术栈、架构关键词..."
              className="w-full pl-10 pr-4 py-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-tech)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {types.map((type) => {
              const isSelected = activeType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setActiveType(type)}
                  className={`relative px-3.5 py-1.5 rounded-[8px] text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "text-[var(--cta-primary-fg)] font-semibold"
                      : "bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="projects-filter-pill"
                      className="absolute inset-0 rounded-[8px] bg-[var(--cta-primary-bg)]"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    />
                  )}
                  <span className="relative z-10">{type}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredItems.map((item, index) => (
            <Reveal key={item.slug} delay={index * 0.05} once>
              <ProjectCard item={item} eager={index === 0} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-[12px] border border-dashed border-[var(--border-default)] bg-[var(--surface-card)]">
          <Layers className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2" />
          <p className="text-sm font-medium text-[var(--text-primary)]">未找到符合条件的精选项目</p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">请尝试更换检索关键词或重置筛选类别</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveType("全部");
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
