"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ModernBlogCard } from "@/components/cards/modern-blog-card";
import { Pagination } from "@/components/shared/pagination";
import { Reveal } from "@/components/shared/reveal";
import type { BuildLogEntry } from "@/lib/types";
import { Search, BookOpen } from "lucide-react";

interface PaginatedBlogListProps {
  items: BuildLogEntry[];
  pageSize?: number;
  basePath?: string;
}

export function PaginatedBlogList({
  items,
  pageSize = 6,
  basePath = "/build-log",
}: PaginatedBlogListProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("全部");

  const tags = useMemo(() => {
    const set = new Set<string>();
    items.forEach((it) => {
      it.tags?.forEach((t) => set.add(t));
    });
    return ["全部", ...Array.from(set).slice(0, 8)];
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchTag = activeTag === "全部" || item.tags?.includes(activeTag);
      const text = [item.title, item.excerpt, ...(item.tags || [])].join(" ").toLowerCase();
      const matchQuery = text.includes(query.toLowerCase());
      return matchTag && matchQuery;
    });
  }, [items, activeTag, query]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const currentItems = filteredItems.slice(startIndex, startIndex + pageSize);

  return (
    <div className="w-full space-y-6">
      <div className="glass-panel p-4 sm:p-5 rounded-[12px] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="搜索白皮书架构、算法解析、技术关键词..."
            className="w-full pl-10 pr-4 py-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-tech)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {tags.map((tag) => {
            const isSelected = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setActiveTag(tag);
                  setCurrentPage(1);
                }}
                className={`relative px-3 py-1.5 rounded-[8px] text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? "text-[var(--cta-primary-fg)] font-semibold"
                    : "bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="blog-tag-pill"
                    className="absolute inset-0 rounded-[8px] bg-[var(--cta-primary-bg)]"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  />
                )}
                <span className="relative z-10">{tag}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {currentItems.map((item, index) => (
            <Reveal key={item.slug} delay={index * 0.04} once>
              <ModernBlogCard item={item} basePath={basePath} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-[12px] border border-dashed border-[var(--border-default)] bg-[var(--surface-card)]">
          <BookOpen className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2" />
          <p className="text-sm font-medium text-[var(--text-primary)]">未检索到匹配的深度白皮书</p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">请尝试更换检索关键词或点击重置</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveTag("全部");
              setCurrentPage(1);
            }}
            className="mt-4 px-4 py-1.5 rounded-[8px] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            重置筛选
          </button>
        </div>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
}
