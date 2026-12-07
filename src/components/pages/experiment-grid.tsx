"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Copy, FlaskConical, Search, X } from "lucide-react";
import { ExperimentCard } from "@/components/cards/experiment-card";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { EmptyStateCard } from "@/components/shared/state-views";
import { resolveExperimentCover } from "@/lib/editorial-media";
import type { ExperimentEntry } from "@/lib/types";

const BASE_ORDER = [
  "全部",
  "产品海报",
  "角色人物",
  "工业设计",
  "网站视觉",
  "品牌战役",
  "提示词研究",
  "空间数字孪生",
  "架构调优",
];

function formatCategoryLabel(category: string) {
  if (category === "架构调优") return "上下文工程";
  return category;
}

export function ExperimentGrid({ items }: { items: ExperimentEntry[] }) {
  const [activeFilter, setActiveFilter] = useState<string>("全部");
  const [query, setQuery] = useState("");
  const [inspectingItem, setInspectingItem] = useState<ExperimentEntry | null>(null);
  const [modalCopied, setModalCopied] = useState(false);
  const reduceMotion = useReducedMotion();

  const filters = useMemo(() => {
    const present = new Set(items.map((i) => i.category).filter(Boolean));
    const ordered = BASE_ORDER.filter((cat) => cat === "全部" || present.has(cat));
    present.forEach((cat) => {
      if (!ordered.includes(cat)) ordered.push(cat);
    });
    return ordered;
  }, [items]);

  const countMap = useMemo(() => {
    const map: Record<string, number> = { 全部: items.length };
    items.forEach((it) => {
      map[it.category] = (map[it.category] || 0) + 1;
    });
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchFilter = activeFilter === "全部" || item.category === activeFilter;
      if (!q) return matchFilter;
      const text = [
        item.title,
        item.excerpt,
        item.category,
        formatCategoryLabel(item.category),
        item.promptPreview,
        ...item.tags,
        ...item.tools,
      ]
        .join(" ")
        .toLowerCase();
      return matchFilter && text.includes(q);
    });
  }, [activeFilter, items, query]);

  const handleCopyModalPrompt = (text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setModalCopied(true);
    window.setTimeout(() => setModalCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-5 sm:p-6 rounded-[20px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
            <FlaskConical className="w-4 h-4 text-[var(--accent-violet)]" aria-hidden="true" />
            <span>视觉构建与提示词工程归档</span>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-[var(--text-muted)] tabular-nums">
            <span>共归档 {items.length} 项</span>
            <span className="text-[var(--border-default)]">·</span>
            <span>匹配 {filteredItems.length}</span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索归档标题、提示词、工具或标签..."
              className="w-full pl-10 pr-4 py-2 rounded-full border border-[var(--border-default)] bg-[var(--surface-recessed)] text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-tech)] focus:outline-none"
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
                  className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "text-[var(--cta-primary-fg)] font-semibold"
                      : "bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {isSelected && !reduceMotion && (
                    <motion.span
                      layoutId="experiment-archive-filter"
                      className="absolute inset-0 rounded-full bg-[var(--cta-primary-bg)]"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    />
                  )}
                  {isSelected && reduceMotion && (
                    <span className="absolute inset-0 rounded-full bg-[var(--cta-primary-bg)]" />
                  )}
                  <span className="relative z-10">{formatCategoryLabel(filter)}</span>
                  <span
                    className={`relative z-10 text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                      isSelected
                        ? "bg-white/20 text-[var(--cta-primary-fg)]"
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
          {filteredItems.map((item) => (
            <ExperimentCard key={item.slug} item={item} onInspect={setInspectingItem} />
          ))}
        </div>
      ) : (
        <EmptyStateCard
          title="未找到符合条件的归档记录"
          description="请尝试更换检索关键词或切换其他研究分类"
          action={
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveFilter("全部");
              }}
              className="btn-studio-primary px-4 py-1.5 text-xs cursor-pointer"
            >
              重置筛选条件
            </button>
          }
        />
      )}

      {/* 高清作品与提示词 Lightbox 预览弹窗 */}
      <AnimatePresence>
        {inspectingItem && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            onClick={() => setInspectingItem(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={inspectingItem.title}
              initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl overflow-hidden rounded-[24px] border border-[var(--border-default)] bg-[var(--surface-card)] shadow-[var(--shadow-lift)]"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[var(--accent-tech)]">
                    {formatCategoryLabel(inspectingItem.category)}
                  </p>
                  <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] truncate">
                    {inspectingItem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectingItem(null)}
                  aria-label="关闭预览"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="relative aspect-[16/9] w-full bg-[#111318]">
                <Image
                  src={resolveExperimentCover(
                    inspectingItem.slug,
                    inspectingItem.cover,
                    inspectingItem.category
                  )}
                  alt={inspectingItem.title}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 95vw, 760px"
                />
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {inspectingItem.excerpt}
                </p>

                {inspectingItem.promptPreview && (
                  <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--text-primary)]">实验提示词与研究记录</span>
                      <button
                        type="button"
                        onClick={() => handleCopyModalPrompt(inspectingItem.promptPreview)}
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-default)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] cursor-pointer"
                      >
                        {modalCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[var(--accent-jade)]" aria-hidden="true" />
                            <span>已复制提示词</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>复制提示词</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)] font-mono">
                      {inspectingItem.promptPreview}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex flex-wrap gap-1.5">
                    {inspectingItem.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-3 py-1 text-xs text-[var(--text-secondary)]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                  <HoverPrefetchLink
                    href={`/experiments/${inspectingItem.slug}`}
                    onClick={() => setInspectingItem(null)}
                    className="btn-studio-primary px-4 py-2 text-xs"
                  >
                    <span>阅读完整实验报告</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </HoverPrefetchLink>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
