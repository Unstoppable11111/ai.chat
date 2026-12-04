"use client";

import { useState } from "react";
import { BookOpen, Check, Loader2, Sparkles, X, ArrowUpRight } from "lucide-react";
import Link from "next/link";

interface CuratePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTitle: string;
  assistantContent: string;
}

export function CuratePostModal({
  isOpen,
  onClose,
  defaultTitle,
  assistantContent,
}: CuratePostModalProps) {
  const [title, setTitle] = useState(defaultTitle || "对话沉淀：前沿技术研报");
  const [slug, setSlug] = useState("");
  const [tags, setTags] = useState("AI研报, 贾维斯沉淀, 技术白皮书");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ url: string; title: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCurate = async () => {
    setLoading(true);
    setError(null);

    try {
      const tagList = tags.split(/[,，]/).map((t) => t.trim()).filter(Boolean);
      const res = await fetch("/api/curate-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          slug: slug.trim(),
          excerpt: `基于贾维斯深度对话沉淀的前沿技术研报：${title.trim()}`,
          tags: tagList,
          content: `## 核心议题背景\n\n本文基于与贾维斯 AI 助手的深度研讨，聚焦于：**${title.trim()}**。\n\n## 深度推导与核心阐述\n\n${assistantContent.trim()}\n\n## 生产实践建议\n\n在将上述方案投入生产环境时，建议进行灰度放量并密切监控延迟与准确率指标。\n`,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "沉淀失败");

      setResult({ url: data.url, title: title.trim() });
    } catch (err) {
      setError(err instanceof Error ? err.message : "请求失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
      <div className="relative w-full max-w-md rounded-[16px] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-5 shadow-[var(--shadow-lift)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭"
          className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[var(--accent-tech)]/12 text-[var(--accent-tech)] border border-[var(--accent-tech)]/25">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-[var(--text-primary)]">沉淀为技术白皮书</h3>
            <p className="text-[11px] text-[var(--text-secondary)]">将此条优质对话转化为站内正式白皮书并接入 RAG 知识库</p>
          </div>
        </div>

        {result ? (
          <div className="space-y-4 py-2">
            <div className="rounded-[10px] bg-[var(--quant-down)]/12 border border-[var(--quant-down)]/30 p-3 text-[var(--quant-down)] text-xs">
              <p className="font-semibold flex items-center gap-1.5 mb-1">
                <Check className="w-4 h-4" />
                成功归档并切块注入 RAG 引擎！
              </p>
              <p>文章已在站内技术白皮书模块正式发布，随时可供所有人查阅与语义索引。</p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                关闭
              </button>
              <Link
                href={result.url}
                target="_blank"
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-[8px] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                <span>前往查看文章</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {error && (
              <p className="text-xs text-[var(--quant-up)] bg-[var(--quant-up)]/12 border border-[var(--quant-up)]/30 px-3 py-1.5 rounded-[8px]">
                {error}
              </p>
            )}

            <div>
              <label className="block text-xs font-medium text-[var(--text-primary)] mb-1">文章标题</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：KV Cache 动态压缩工程实战"
                className="w-full text-xs rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-primary)] px-3 py-2 focus:border-[var(--accent-tech)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-primary)] mb-1">自定义 URL Slug（可选）</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="例如：kv-cache-compression-guide"
                className="w-full text-xs font-mono rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-primary)] px-3 py-2 focus:border-[var(--accent-tech)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-primary)] mb-1">文章标签（逗号隔开）</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="AI对话, 架构分析, 性能优化"
                className="w-full text-xs rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-primary)] px-3 py-2 focus:border-[var(--accent-tech)]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleCurate}
                disabled={loading || !title.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[8px] bg-[var(--cta-primary-bg)] hover:opacity-90 text-[var(--cta-primary-fg)] text-xs font-semibold transition-opacity disabled:opacity-50 cursor-pointer"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-[var(--accent-tech)]" />}
                <span>确认沉淀为白皮书</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
