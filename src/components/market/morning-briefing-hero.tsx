"use client";

import { useEffect, useState, useCallback } from "react";
import { Calendar, RefreshCw, Sparkles, ShieldAlert, TrendingUp } from "lucide-react";

interface PremarketHeroData {
  report_date: string;
  generated_at: string;
  traffic_light?: {
    light: "RED" | "YELLOW" | "GREEN";
    label: string;
    score: number | null;
    summary: string;
  };
  plan_markdown?: string;
  ai_used?: boolean;
  model_used?: string;
}

export function MorningBriefingHero({
  onOpenReportTab,
  showToast,
}: {
  onOpenReportTab?: () => void;
  showToast?: (text: string, type?: "info" | "success" | "warning") => void;
}) {
  const [premarket, setPremarket] = useState<PremarketHeroData | null>(null);
  const [latestTickSummary, setLatestTickSummary] = useState<string>("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const loadBoard = useCallback(async () => {
    try {
      const res = await fetch("/api-market/daily-board", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (json.success) {
        if (json.premarket) {
          setPremarket(json.premarket as PremarketHeroData);
        }
        const ticks = json.intraday?.entries;
        if (Array.isArray(ticks) && ticks.length > 0) {
          const last = ticks[0];
          setLatestTickSummary(
            `最新巡检 ${last.tick_time} · ${last.traffic_light?.label || ""} · 涨${last.up_count}/跌${last.down_count} · 涨停${last.limit_up_count}`
          );
        }
      }
    } catch {
      // ignore initial transient error
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      if (!active) return;
      await loadBoard();
    };
    void init();
    return () => {
      active = false;
    };
  }, [loadBoard]);

  async function refreshPremarket() {
    setPending(true);
    setError("");
    try {
      const res = await fetch("/api-market/cron", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job: "premarket", force: true }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "生成盘前计划失败，请重试");
      await loadBoard();
      showToast?.("今日盘前全天计划已重新生成", "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "刷新失败");
    } finally {
      setPending(false);
    }
  }

  const lightBadgeCls =
    premarket?.traffic_light?.light === "GREEN"
      ? "bg-[var(--quant-down)]/12 text-[var(--quant-down)] border-[var(--quant-down)]/30"
      : premarket?.traffic_light?.light === "RED"
      ? "bg-[var(--quant-up)]/12 text-[var(--quant-up)] border-[var(--quant-up)]/30"
      : "bg-[var(--quant-warn)]/12 text-[var(--quant-warn)] border-[var(--quant-warn)]/30";

  const previewExcerpt = premarket?.plan_markdown
    ? premarket.plan_markdown
        .replace(/[#>*`]/g, "")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 8)
        .slice(0, 2)
        .join(" ｜ ")
        .slice(0, 180)
    : "每个交易日 08:35 自动拉取 A 股要闻、市场情绪红绿灯与个人持仓/5日观察池纪律生成全天作战计划。";

  return (
    <section className="flex flex-col gap-4 rounded-[10px] border border-[var(--border-default)] border-l-[3px] border-l-[var(--accent-tech)] bg-[var(--surface-card)] p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
            <Sparkles size={15} className="text-[var(--accent-tech)]" aria-hidden="true" />
            <span>今日盘前作战总纲与盘中纪律摘要</span>
          </span>
          {premarket?.traffic_light && (
            <span className={`inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 text-xs font-mono font-semibold ${lightBadgeCls}`}>
              {premarket.traffic_light.light === "RED" ? (
                <ShieldAlert size={12} aria-hidden="true" />
              ) : (
                <TrendingUp size={12} aria-hidden="true" />
              )}
              <span>{premarket.traffic_light.label}</span>
            </span>
          )}
          {premarket?.report_date && (
            <span className="text-xs font-mono text-[var(--text-secondary)] bg-[var(--surface-recessed)] border border-[var(--border-default)] px-2 py-0.5 rounded-[4px] tabular-nums">
              {premarket.report_date}
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-primary)] line-clamp-2">{previewExcerpt}</p>
        {latestTickSummary && (
          <p className="text-xs font-mono text-[var(--text-secondary)] bg-[var(--surface-recessed)] inline-block px-2.5 py-1 rounded-[4px] border border-[var(--border-subtle)] tabular-nums">
            {latestTickSummary}
          </p>
        )}
        {error && (
          <p role="alert" className="text-xs text-[var(--quant-up)]">
            {error}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <button
          type="button"
          onClick={onOpenReportTab}
          className="flex items-center gap-1.5 rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] cursor-pointer"
        >
          <Calendar size={14} aria-hidden="true" />
          <span>打开每日四合一看板</span>
        </button>
        <button
          type="button"
          onClick={refreshPremarket}
          disabled={pending}
          className="flex items-center gap-1.5 rounded-[6px] bg-[var(--cta-primary-bg)] hover:opacity-90 px-3.5 py-2 text-xs font-semibold text-[var(--cta-primary-fg)] disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw size={14} className={pending ? "animate-spin" : ""} aria-hidden="true" />
          <span>{pending ? "生成中..." : "刷新盘前计划"}</span>
        </button>
      </div>
    </section>
  );
}
