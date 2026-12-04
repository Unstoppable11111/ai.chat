"use client";

import { useEffect, useState } from "react";
import { Eye, Heart, Share2, Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  postId?: number;
  slug: string;
  title: string;
  initialViews?: number;
  initialLikes?: number;
};

export function PostInteractions({
  slug,
  initialViews = 0,
  initialLikes = 0,
}: Props) {
  const [stats, setStats] = useState(() => ({
    views: initialViews,
    likes: initialLikes,
    liked:
      typeof window !== "undefined"
        ? localStorage.getItem(`studio_liked_${slug}`) === "1"
        : false,
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api-post-like", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, action: "view" }),
    })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data) => {
        if (active && data?.data) {
          setStats(data.data);
          if (typeof window !== "undefined") {
            if (data.data.liked) {
              localStorage.setItem(`studio_liked_${slug}`, "1");
            } else {
              localStorage.removeItem(`studio_liked_${slug}`);
            }
          }
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [slug]);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    setError("");

    const nextLiked = !stats.liked;
    const nextLikes = Math.max(0, stats.likes + (nextLiked ? 1 : -1));

    setStats((prev) => ({ ...prev, liked: nextLiked, likes: nextLikes }));
    if (typeof window !== "undefined") {
      if (nextLiked) {
        localStorage.setItem(`studio_liked_${slug}`, "1");
      } else {
        localStorage.removeItem(`studio_liked_${slug}`);
      }
    }

    try {
      const response = await fetch("/api-post-like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, action: nextLiked ? "like" : "unlike" }),
      });

      if (!response.ok) throw new Error();
      const result = await response.json();
      if (result?.data) {
        setStats(result.data);
      }
    } catch {
      setError("点赞同步暂时受阻，已先在本地为您记录");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("复制链接失败，请手动复制地址栏");
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-4 sm:p-5 text-sm">
      <div className="flex items-center gap-4 text-xs sm:text-sm font-mono text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <Eye className="h-4 w-4 text-[var(--text-muted)]" />
          <span>{stats.views} 次阅读</span>
        </span>
        <span className="text-[var(--border-default)]">|</span>
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-tech)]" />
          <span>{stats.likes} 人赞过</span>
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          disabled={busy}
          aria-pressed={stats.liked}
          onClick={toggle}
          className={cn(
            "group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer border",
            stats.liked
              ? "bg-[var(--quant-up)]/12 border-[var(--quant-up)]/35 text-[var(--quant-up)]"
              : "bg-[var(--surface-card)] border-[var(--border-default)] text-[var(--text-primary)] hover:border-[var(--border-hover)]"
          )}
        >
          <Heart
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              stats.liked
                ? "fill-[var(--quant-up)] text-[var(--quant-up)]"
                : "text-[var(--text-secondary)] group-hover:text-[var(--quant-up)]"
            )}
          />
          <span>{stats.liked ? "已点赞" : "点赞支持"}</span>
        </button>

        <button
          type="button"
          title="复制文章链接"
          aria-label="复制文章链接"
          onClick={copyLink}
          className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          {copied ? (
            <Check className="h-4 w-4 text-[var(--status-live)]" />
          ) : (
            <Share2 className="h-4 w-4" />
          )}
        </button>
      </div>

      {error && (
        <p role="status" className="w-full text-xs text-[var(--quant-warn)] bg-[var(--quant-warn)]/10 border border-[var(--quant-warn)]/30 rounded-[8px] px-3 py-1.5">
          {error}
        </p>
      )}
    </div>
  );
}
