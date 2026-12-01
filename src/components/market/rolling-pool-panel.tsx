"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Radar,
  Plus,
  Sparkles,
  Trash2,
  ArrowRightCircle,
  RefreshCw,
  Bot,
  DatabaseBackup,
  CheckCircle2,
  AlertTriangle,
  Clock,
  CandlestickChart,
  Search,
  Trophy,
  Activity,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { MarketTrafficLightState, SwingSignalItem } from "@/lib/quant-arena/swing-rules";
import { SignalKlineModal, type SignalTradeRecord } from "@/components/market/signal-kline-modal";

interface SearchStockCandidate {
  code: string;
  name: string;
  current_price?: number | null;
  day_change_pct?: number | null;
}

interface SignalWinRateStatsPayload {
  total_trades: number;
  open_count: number;
  closed_count: number;
  win_count: number;
  loss_count: number;
  win_rate_pct: number;
  avg_pnl_pct: number;
  open_avg_pnl_pct: number;
  profit_factor: number | null;
  cumulative_return_pct: number;
  buy_a_stats: { total: number; closed: number; wins: number; win_rate_pct: number; avg_pnl_pct: number };
  buy_b_stats: { total: number; closed: number; wins: number; win_rate_pct: number; avg_pnl_pct: number };
  equity_curve: Array<{ label: string; equity: number; pnl_pct: number; code: string; name: string }>;
}

export interface EnrichedRollingItem {
  id: number;
  stock_code: string;
  stock_name: string;
  board: string;
  sector: string;
  sector_change_pct?: number;
  added_date: string;
  observed_days: number;
  max_days: number;
  entry_ref_price: number;
  buy_low: number | null;
  buy_high: number | null;
  breakout_price: number | null;
  invalid_price: number | null;
  vol_ratio_5_20: number | null;
  limit_up_count_1y: number | null;
  moat_score: number | null;
  structure_score: number | null;
  thesis: string;
  status: string;
  live_price: number | null;
  live_change_pct: number;
  live_vol_ratio: number;
  dist_to_buy_high_pct: number | null;
  dist_to_breakout_pct: number | null;
  dist_to_invalid_pct?: number | null;
  dist_ma20_pct?: number | null;
  amp_20d_pct?: number | null;
  rr_ratio?: number | null;
  triggered_signal: "BUY_A" | "BUY_B" | "INVALIDATED" | null;
  signals: SwingSignalItem[];
  status_summary: string;
  paper_trade?: {
    id: number;
    status: "OPEN" | "CLOSED";
    buy_signal: "BUY_A" | "BUY_B";
    buy_date: string;
    buy_time: string;
    buy_price: number;
    sell_signal: string | null;
    sell_date: string | null;
    sell_time: string | null;
    sell_price: number | null;
    pnl_pct: number;
    hold_days: number;
  } | null;
  drop_date?: string | null;
  drop_reason?: string | null;
  exit_price?: number | null;
}

interface RollingPoolPanelProps {
  onConverted?: () => Promise<void> | void;
  onTriggerAi?: (stockCode: string, stockName: string) => Promise<void> | void;
  onNotify?: (text: string, type?: "info" | "success" | "warning") => void;
}

export function RollingPoolPanel({ onConverted, onTriggerAi, onNotify }: RollingPoolPanelProps) {
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [trafficLight, setTrafficLight] = useState<MarketTrafficLightState | null>(null);
  const [activeList, setActiveList] = useState<EnrichedRollingItem[]>([]);
  const [archiveList, setArchiveList] = useState<EnrichedRollingItem[]>([]);
  const [stats, setStats] = useState<{
    active_count: number;
    max_active: number;
    buy_ready_count: number;
    converted_count: number;
    expired_count: number;
    invalidated_count: number;
  } | null>(null);

  const [paperStats, setPaperStats] = useState<SignalWinRateStatsPayload | null>(null);
  const [paperTrades, setPaperTrades] = useState<SignalTradeRecord[]>([]);
  const [klineTarget, setKlineTarget] = useState<{ code: string; name: string } | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [addSearchQuery, setAddSearchQuery] = useState("");
  const [addSearchResults, setAddSearchResults] = useState<SearchStockCandidate[]>([]);
  const [addSearching, setAddSearching] = useState(false);
  const [addCode, setAddCode] = useState("");
  const [addName, setAddName] = useState("");
  const [addSector, setAddSector] = useState("");
  const [addThesis, setAddThesis] = useState("");

  const [convertTarget, setConvertTarget] = useState<EnrichedRollingItem | null>(null);
  const [convertShares, setConvertShares] = useState("500");
  const [convertPrice, setConvertPrice] = useState("");

  const loadPool = useCallback(async () => {
    try {
      const [poolRes, tradeRes] = await Promise.all([
        fetch("/api-market/rolling-pool", { cache: "no-store" }),
        fetch("/api-market/signal-trades", { cache: "no-store" }),
      ]);
      if (poolRes.ok) {
        const json = await poolRes.json();
        if (json.success) {
          setTrafficLight(json.traffic_light || null);
          setActiveList(json.active || []);
          setArchiveList(json.archive || []);
          setStats(json.stats || null);
        }
      }
      if (tradeRes.ok) {
        const tJson = await tradeRes.json();
        if (tJson.success) {
          setPaperStats(tJson.stats || null);
          setPaperTrades(tJson.all_trades || []);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const [poolRes, tradeRes] = await Promise.all([
          fetch("/api-market/rolling-pool", { cache: "no-store" }),
          fetch("/api-market/signal-trades", { cache: "no-store" }),
        ]);
        if (poolRes.ok && active) {
          const json = await poolRes.json();
          if (json.success) {
            setTrafficLight(json.traffic_light || null);
            setActiveList(json.active || []);
            setArchiveList(json.archive || []);
            setStats(json.stats || null);
          }
        }
        if (tradeRes.ok && active) {
          const tJson = await tradeRes.json();
          if (tJson.success) {
            setPaperStats(tJson.stats || null);
            setPaperTrades(tJson.all_trades || []);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const q = addSearchQuery.trim();
    if (!q || !showAddForm) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setAddSearching(true);
      try {
        const res = await fetch(`/api-market/stock-search?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (res.ok && !controller.signal.aborted) {
          const json = await res.json();
          setAddSearchResults(json.items || json.results || []);
        }
      } catch {
        // ignore abort
      } finally {
        if (!controller.signal.aborted) setAddSearching(false);
      }
    }, 240);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [addSearchQuery, showAddForm]);

  const handleSyncSignals = async () => {
    setBusyAction("sync-signals");
    try {
      const res = await fetch("/api-market/signal-trades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync" }),
      });
      const json = await res.json();
      if (json.success) {
        onNotify?.(json.message || "已完成信号巡检同步", "success");
        await loadPool();
      } else {
        onNotify?.(json.error || "同步失败", "warning");
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleManualCloseTrade = async (trade: SignalTradeRecord) => {
    setBusyAction(`close-${trade.id}`);
    try {
      const res = await fetch("/api-market/signal-trades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "manual_close", id: trade.id }),
      });
      const json = await res.json();
      if (json.success) {
        onNotify?.(json.message || "已平仓", "success");
        await loadPool();
      } else {
        onNotify?.(json.error || "平仓失败", "warning");
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleSeedSelect = async () => {
    setBusyAction("seed");
    try {
      const res = await fetch("/api-market/rolling-pool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed_select" }),
      });
      const json = await res.json();
      if (json.success) {
        onNotify?.(json.message || "初始波段账本导入成功", "success");
        await loadPool();
        await onConverted?.();
      } else {
        onNotify?.(json.error || "导入失败", "warning");
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleRunScreener = async () => {
    setBusyAction("screener");
    try {
      const res = await fetch("/api-market/rolling-pool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "run_postmarket" }),
      });
      const json = await res.json();
      if (json.success) {
        onNotify?.(json.message || "盘后选股轮动完成", "success");
        await loadPool();
      } else {
        onNotify?.(json.error || "选股执行失败", "warning");
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction("add");
    try {
      const res = await fetch("/api-market/rolling-pool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add",
          stock_code: addCode.trim(),
          stock_name: addName.trim(),
          sector: addSector.trim(),
          thesis: addThesis.trim(),
        }),
      });
      const json = await res.json();
      if (json.success) {
        onNotify?.("已加入 5 日观察池并自动计算低吸/突破位", "success");
        setAddCode("");
        setAddName("");
        setAddSector("");
        setAddThesis("");
        setShowAddForm(false);
        await loadPool();
      } else {
        onNotify?.(json.error || "加入失败", "warning");
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleDrop = async (item: EnrichedRollingItem) => {
    setBusyAction(`drop-${item.id}`);
    try {
      const res = await fetch("/api-market/rolling-pool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "drop", id: item.id, reason: "用户手动移除" }),
      });
      if (res.ok) {
        onNotify?.(`已将 ${item.stock_name} 移出观察池并归档`, "info");
        await loadPool();
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleConvertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertTarget) return;
    setBusyAction(`convert-${convertTarget.id}`);
    try {
      const res = await fetch("/api-market/rolling-pool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "convert",
          id: convertTarget.id,
          quantity: Number(convertShares),
          price: Number(convertPrice),
          signal: convertTarget.triggered_signal || "MANUAL_BUY",
        }),
      });
      const json = await res.json();
      if (json.success) {
        onNotify?.(`${convertTarget.stock_name} 已转入实盘持仓风控监控`, "success");
        setConvertTarget(null);
        await loadPool();
        await onConverted?.();
      } else {
        onNotify?.(json.error || "转持仓失败", "warning");
      }
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* 顶部控制栏与情绪闸门 */}
      <div className="rounded-[10px] bg-[#111114] border border-white/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Radar className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#F4F4F5]">5 日轮动观察池（账户独立）</h2>
            <span className="text-xs px-2 py-0.5 rounded-[4px] bg-[#0D0D10] text-[#A1A1AA] border border-white/10 font-mono">
              沪深主板 + 创业板 · 排除科创/ST
            </span>
            {trafficLight && (
              <span
                role="status"
                className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-[4px] border font-semibold font-mono ${
                  trafficLight.light === "RED"
                    ? "bg-[#F43F5E]/12 text-[#F43F5E] border-[#F43F5E]/30"
                    : trafficLight.light === "YELLOW"
                    ? "bg-[#F59E0B]/12 text-[#F59E0B] border-[#F59E0B]/30"
                    : "bg-[#10B981]/12 text-[#10B981] border-[#10B981]/30"
                }`}
              >
                {trafficLight.light === "RED" ? (
                  <ShieldAlert className="w-3 h-3" aria-hidden="true" />
                ) : trafficLight.light === "YELLOW" ? (
                  <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                )}
                <span>{trafficLight.label}</span>
              </span>
            )}
          </div>
          <p className="text-xs text-[#A1A1AA]">
            盘后精选放量科技成长股滚入观察池，跟踪 5 个交易日内的买点 A（缩量回踩低吸）与买点 B（放量突破共振），满 5 天或破位自动淘汰。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadPool()}
            disabled={busyAction !== null}
            className="px-3 py-1.5 rounded-[6px] bg-[#18181C] hover:border-white/25 text-[#F4F4F5] text-xs font-medium border border-white/10 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#38BDF8]" : ""}`} aria-hidden="true" />
            <span>刷新买点</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="px-3 py-1.5 rounded-[6px] bg-[#18181C] hover:border-white/25 text-[#F4F4F5] text-xs font-medium border border-white/10 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>手动加池</span>
          </button>
          <button
            type="button"
            onClick={handleSeedSelect}
            disabled={busyAction !== null}
            className="px-3 py-1.5 rounded-[6px] bg-[#18181C] hover:border-white/25 text-[#F4F4F5] text-xs font-medium border border-white/10 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <DatabaseBackup className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{busyAction === "seed" ? "导入中..." : "导入初始标的"}</span>
          </button>
          <button
            type="button"
            onClick={handleRunScreener}
            disabled={busyAction !== null}
            className="px-3.5 py-1.5 rounded-[6px] bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{busyAction === "screener" ? "全市场扫描中..." : "执行盘后选股轮动"}</span>
          </button>
        </div>
      </div>

      {/* 统计 KPI 行 */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-[8px] bg-[#111114] border border-white/10">
            <span className="text-xs text-[#A1A1AA] block">活跃观察池</span>
            <span className="text-xl font-semibold text-[#F4F4F5] font-mono tabular-nums">
              {stats.active_count} <span className="text-xs font-normal text-[#A1A1AA]">/ {stats.max_active}</span>
            </span>
          </div>
          <div className="p-3.5 rounded-[8px] bg-[#111114] border border-white/10">
            <span className="text-xs text-[#A1A1AA] block">当前触发买点</span>
            <span className="text-xl font-semibold text-[#F43F5E] font-mono tabular-nums">{stats.buy_ready_count}</span>
          </div>
          <div className="p-3.5 rounded-[8px] bg-[#111114] border border-white/10">
            <span className="text-xs text-[#A1A1AA] block">已转实盘买入</span>
            <span className="text-xl font-semibold text-[#38BDF8] font-mono tabular-nums">{stats.converted_count}</span>
          </div>
          <div className="p-3.5 rounded-[8px] bg-[#111114] border border-white/10">
            <span className="text-xs text-[#A1A1AA] block">满5日自动放弃</span>
            <span className="text-xl font-semibold text-[#A1A1AA] font-mono tabular-nums">{stats.expired_count}</span>
          </div>
          <div className="p-3.5 rounded-[8px] bg-[#111114] border border-white/10">
            <span className="text-xs text-[#A1A1AA] block">破位提前淘汰</span>
            <span className="text-xl font-semibold text-[#F59E0B] font-mono tabular-nums">{stats.invalidated_count}</span>
          </div>
        </div>
      )}

      {/* 手动加池表单 */}
      {showAddForm && (
        <form
          onSubmit={handleAddManual}
          className="rounded-[10px] bg-[#111114] border border-white/[0.14] p-4 space-y-3 text-xs"
        >
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#A1A1AA] absolute left-3 top-2.5" aria-hidden="true" />
            <input
              type="text"
              aria-label="搜股联想"
              value={addSearchQuery}
              onChange={(e) => {
                setAddSearchQuery(e.target.value);
                if (!e.target.value.trim()) setAddSearchResults([]);
              }}
              placeholder="快速搜股联想（输入代码 / 简称 / 拼音，如 002916 或 深南电路）"
              className="w-full pl-8 pr-16 py-2 rounded-[6px] bg-[#0D0D10] border border-white/10 text-[#F4F4F5] placeholder:text-[#A1A1AA]/70 focus:border-[#38BDF8]"
            />
            {addSearching && (
              <span className="absolute right-3 top-2 text-xs text-[#38BDF8] font-medium">搜索中...</span>
            )}
            {addSearchResults.length > 0 && (
              <div className="mt-1 rounded-[6px] border border-white/15 bg-[#18181C] max-h-40 overflow-y-auto divide-y divide-white/[0.06]">
                {addSearchResults.map((cand) => (
                  <button
                    key={cand.code}
                    type="button"
                    onClick={() => {
                      setAddCode(cand.code);
                      setAddName(cand.name);
                      setAddSearchQuery("");
                      setAddSearchResults([]);
                    }}
                    className="w-full px-3 py-2 flex items-center justify-between hover:bg-[#111114] text-left cursor-pointer"
                  >
                    <span>
                      <strong className="text-[#F4F4F5]">{cand.name}</strong>
                      <span className="ml-2 font-mono text-[#A1A1AA]">{cand.code}</span>
                    </span>
                    {cand.current_price ? (
                      <span className="font-mono font-semibold text-[#F4F4F5] tabular-nums">
                        ¥{cand.current_price.toFixed(2)}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <input
              type="text"
              required
              aria-label="股票代码"
              value={addCode}
              onChange={(e) => setAddCode(e.target.value)}
              placeholder="6位代码 (如 002916)"
              className="px-3 py-2 rounded-[6px] bg-[#0D0D10] border border-white/10 text-[#F4F4F5] placeholder:text-[#A1A1AA]/70 font-mono"
            />
            <input
              type="text"
              aria-label="股票名称"
              value={addName}
              onChange={(e) => setAddName(e.target.value)}
              placeholder="股票名称 (自动填充)"
              className="px-3 py-2 rounded-[6px] bg-[#0D0D10] border border-white/10 text-[#F4F4F5] placeholder:text-[#A1A1AA]/70"
            />
            <input
              type="text"
              aria-label="所属板块"
              value={addSector}
              onChange={(e) => setAddSector(e.target.value)}
              placeholder="所属板块 (如 元件)"
              className="px-3 py-2 rounded-[6px] bg-[#0D0D10] border border-white/10 text-[#F4F4F5] placeholder:text-[#A1A1AA]/70"
            />
            <input
              type="text"
              aria-label="跟踪逻辑备注"
              value={addThesis}
              onChange={(e) => setAddThesis(e.target.value)}
              placeholder="跟踪逻辑备注"
              className="px-3 py-2 rounded-[6px] bg-[#0D0D10] border border-white/10 text-[#F4F4F5] placeholder:text-[#A1A1AA]/70"
            />
            <button
              type="submit"
              disabled={busyAction === "add"}
              className="px-4 py-2 rounded-[6px] bg-[#F4F4F5] hover:bg-white text-[#09090B] font-semibold cursor-pointer"
            >
              {busyAction === "add" ? "计算点位中..." : "加入观察池"}
            </button>
          </div>
        </form>
      )}

      {/* 活跃 5 日观察池列表 */}
      <div className="rounded-[10px] bg-[#111114] border border-white/10 overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.08] bg-[#0D0D10] flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#F4F4F5]">当前活跃观察标的（按买点距离与状态实时监控）</span>
          <span className="text-xs text-[#A1A1AA]">买点A：缩量回踩低吸 · 买点B：放量突破共振</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-[#A1A1AA]">正在加载观察池与日K点位...</div>
        ) : activeList.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-[#F4F4F5]">当前账户 5 日观察池为空</p>
            <p className="text-xs text-[#A1A1AA]">
              点击右上角「执行盘后选股轮动」从全市场筛选科技成长股，或点击「导入初始标的」同步数据。
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {activeList.map((item) => {
              const isBuy = item.triggered_signal === "BUY_A" || item.triggered_signal === "BUY_B";
              const isInvalid = item.triggered_signal === "INVALIDATED";
              const dayProgress = Math.min(100, Math.round((item.observed_days / Math.max(1, item.max_days)) * 100));

              return (
                <div
                  key={item.id}
                  className={`p-4 transition-colors ${
                    isBuy ? "bg-[#F43F5E]/[0.05]" : isInvalid ? "bg-[#F59E0B]/[0.04]" : "hover:bg-[#18181C]/60"
                  }`}
                >
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                    {/* 左侧：标的基本面与5日进度 */}
                    <div className="space-y-2 min-w-0 xl:min-w-[280px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#F4F4F5]">{item.stock_name}</span>
                        <span className="text-xs font-mono text-[#A1A1AA]">{item.stock_code}</span>
                        <span className="text-xs px-1.5 py-0.5 rounded-[4px] bg-[#0D0D10] text-[#A1A1AA] border border-white/10">
                          {item.board}
                        </span>
                        <span className="text-xs px-1.5 py-0.5 rounded-[4px] bg-[#0D0D10] text-[#D4D4D8] border border-white/10 font-mono tabular-nums">
                          {item.sector}
                          {item.sector_change_pct !== undefined
                            ? ` (${item.sector_change_pct >= 0 ? "+" : ""}${item.sector_change_pct.toFixed(2)}%)`
                            : ""}
                        </span>
                        {isBuy && (
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-[4px] bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/35 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{item.triggered_signal === "BUY_A" ? "触发买点A·低吸" : "触发买点B·突破"}</span>
                          </span>
                        )}
                        {isInvalid && (
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-[4px] bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/35 font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>破位预警</span>
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#A1A1AA] font-mono tabular-nums">
                        <span className="inline-flex items-center gap-1 text-[#F4F4F5]">
                          <Clock className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
                          <span>Day {item.observed_days}/{item.max_days}</span>
                        </span>
                        <div className="w-24 h-1.5 rounded-[4px] bg-[#09090B] border border-white/10 overflow-hidden">
                          <div
                            className={`h-full ${
                              item.observed_days >= item.max_days - 1 ? "bg-[#F43F5E]" : "bg-[#38BDF8]"
                            }`}
                            style={{ width: `${dayProgress}%` }}
                          />
                        </div>
                        <span>入池 {item.added_date}</span>
                        {item.vol_ratio_5_20 && <span>堆量 {item.vol_ratio_5_20}x</span>}
                        {item.limit_up_count_1y !== null && <span>1Y涨停 {item.limit_up_count_1y}次</span>}
                        {item.amp_20d_pct !== undefined && item.amp_20d_pct !== null && (
                          <span>20D振幅 {item.amp_20d_pct}%</span>
                        )}
                        {item.paper_trade && (
                          <span
                            className={`px-1.5 py-0.5 rounded-[4px] font-semibold border ${
                              item.paper_trade.status === "OPEN"
                                ? "bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/35"
                                : "bg-[#0D0D10] text-[#A1A1AA] border-white/10"
                            }`}
                          >
                            {item.paper_trade.status === "OPEN" ? "模拟持仓" : "模拟已平"}{" "}
                            {item.paper_trade.pnl_pct >= 0 ? "+" : ""}
                            {item.paper_trade.pnl_pct}%
                          </span>
                        )}
                      </div>

                      {item.thesis && <p className="text-xs text-[#D4D4D8] line-clamp-2">{item.thesis}</p>}
                    </div>

                    {/* 中间：5日推荐股实战多维指标（高可读凹槽网格） */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono tabular-nums">
                      <div className="p-2.5 rounded-[6px] bg-[#0D0D10] border border-white/[0.08]">
                        <span className="text-[11px] text-[#A1A1AA] block mb-0.5">现价 / MA20偏离</span>
                        <span className="text-sm font-semibold text-[#F4F4F5]">
                          {item.live_price !== null ? `¥${item.live_price.toFixed(2)}` : "--"}
                        </span>
                        <span
                          className={`ml-1.5 text-xs font-semibold ${
                            item.live_change_pct >= 0 ? "text-[#F43F5E]" : "text-[#10B981]"
                          }`}
                        >
                          {item.live_change_pct >= 0 ? "+" : ""}
                          {item.live_change_pct.toFixed(2)}%
                        </span>
                        <span className="text-[11px] text-[#A1A1AA] block mt-0.5">
                          MA20{" "}
                          {item.dist_ma20_pct !== undefined && item.dist_ma20_pct !== null
                            ? `${item.dist_ma20_pct >= 0 ? "+" : ""}${item.dist_ma20_pct}%`
                            : "--"}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-[6px] bg-[#0D0D10] border border-white/[0.08]">
                        <span className="text-[11px] text-[#38BDF8] font-medium block mb-0.5">买点A 低吸区间</span>
                        <span className="text-sm text-[#F4F4F5] font-semibold">
                          {item.buy_low?.toFixed(2) ?? "--"}~{item.buy_high?.toFixed(2) ?? "--"}
                        </span>
                        <span className="text-[11px] text-[#A1A1AA] block mt-0.5">
                          量比 {item.live_vol_ratio}x · 距{" "}
                          {item.dist_to_buy_high_pct !== null
                            ? `${item.dist_to_buy_high_pct >= 0 ? "+" : ""}${item.dist_to_buy_high_pct}%`
                            : "--"}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-[6px] bg-[#0D0D10] border border-white/[0.08]">
                        <span className="text-[11px] text-[#F43F5E] font-medium block mb-0.5">买点B 突破 / R:R</span>
                        <span className="text-sm text-[#F4F4F5] font-semibold">
                          ¥{item.breakout_price?.toFixed(2) ?? "--"}
                        </span>
                        <span className="text-[11px] text-[#A1A1AA] block mt-0.5">
                          {item.rr_ratio ? `R:R ${item.rr_ratio}:1` : "--"} ·{" "}
                          {item.dist_to_breakout_pct !== null
                            ? item.dist_to_breakout_pct > 0
                              ? `+${item.dist_to_breakout_pct}%`
                              : "已突破"
                            : ""}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-[6px] bg-[#0D0D10] border border-white/[0.08]">
                        <span className="text-[11px] text-[#10B981] font-medium block mb-0.5">失效防守 / 护城河</span>
                        <span className="text-sm text-[#F4F4F5] font-semibold">
                          ¥{item.invalid_price?.toFixed(2) ?? "--"}
                        </span>
                        <span className="text-[11px] text-[#A1A1AA] block mt-0.5">
                          距线{" "}
                          {item.dist_to_invalid_pct !== undefined && item.dist_to_invalid_pct !== null
                            ? `+${item.dist_to_invalid_pct}%`
                            : "--"}{" "}
                          · 护{item.moat_score ?? "--"}
                        </span>
                      </div>
                    </div>

                    {/* 右侧：操作按钮 */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setKlineTarget({ code: item.stock_code, name: item.stock_name })}
                        className="px-2.5 py-1.5 rounded-[6px] bg-[#18181C] hover:border-white/25 text-[#F4F4F5] border border-white/10 text-xs font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <CandlestickChart className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
                        <span>K线买卖点</span>
                      </button>
                      {onTriggerAi && (
                        <button
                          type="button"
                          onClick={() => void onTriggerAi(item.stock_code, item.stock_name)}
                          className="px-2.5 py-1.5 rounded-[6px] bg-[#18181C] hover:border-white/25 text-[#F4F4F5] border border-white/10 text-xs font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <Bot className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
                          <span>AI研判</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setConvertTarget(item);
                          setConvertPrice(String(item.live_price || item.entry_ref_price));
                        }}
                        className="px-2.5 py-1.5 rounded-[6px] bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowRightCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>买入转持仓</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDrop(item)}
                        disabled={busyAction === `drop-${item.id}`}
                        className="p-2 rounded-[6px] text-[#A1A1AA] hover:text-[#F43F5E] hover:bg-[#F43F5E]/10 border border-transparent hover:border-[#F43F5E]/30 cursor-pointer"
                        title="移出观察池"
                        aria-label={`将 ${item.stock_name} 移出观察池`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-white/[0.06] text-xs text-[#D4D4D8]">
                    <span className="font-semibold text-[#F4F4F5]">规则状态：</span>
                    {item.status_summary}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 推荐股自动模拟账户 & 买卖点胜率验证台 */}
      <div className="rounded-[10px] bg-[#111114] border border-white/10 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.06] pb-3">
          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-semibold text-[#F4F4F5] flex flex-wrap items-center gap-2">
              <Trophy className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
              <span>推荐股模拟验证账户 · 自动买卖点与胜率追踪</span>
              <span className="text-xs px-2 py-0.5 rounded-[4px] bg-[#0D0D10] text-[#A1A1AA] border border-white/10 font-mono">
                严格 A 股 T+1
              </span>
            </h3>
            <p className="text-xs text-[#A1A1AA]">
              触发 BUY_A/BUY_B 后自动模拟买入，次日起执行 -8%止损 / +20%止盈 / +10%回撤5%移动止盈 / 跌破MA20(-3%) / 满10日结算。
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleSyncSignals()}
            disabled={busyAction !== null}
            className="px-3.5 py-2 rounded-[6px] bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
          >
            <Activity className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{busyAction === "sync-signals" ? "同步巡检中..." : "立即同步模拟买卖"}</span>
          </button>
        </div>

        {/* 胜率 KPI 卡片 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono tabular-nums">
          <div className="p-3 rounded-[8px] bg-[#0D0D10] border border-white/[0.08]">
            <span className="text-xs text-[#A1A1AA] block">已平仓胜率</span>
            <span className="text-xl font-semibold text-[#F43F5E]">
              {paperStats?.closed_count ? `${paperStats.win_rate_pct}%` : "--"}
            </span>
            <span className="text-xs text-[#A1A1AA] block mt-0.5">
              胜 {paperStats?.win_count ?? 0} / 负 {paperStats?.loss_count ?? 0}
            </span>
          </div>
          <div className="p-3 rounded-[8px] bg-[#0D0D10] border border-white/[0.08]">
            <span className="text-xs text-[#A1A1AA] block">总信号笔数</span>
            <span className="text-xl font-semibold text-[#F4F4F5]">{paperStats?.total_trades ?? 0}</span>
            <span className="text-xs text-[#A1A1AA] block mt-0.5">
              持仓 {paperStats?.open_count ?? 0} · 平仓 {paperStats?.closed_count ?? 0}
            </span>
          </div>
          <div className="p-3 rounded-[8px] bg-[#0D0D10] border border-white/[0.08]">
            <span className="text-xs text-[#A1A1AA] block">已结算单笔均益</span>
            <span
              className={`text-xl font-semibold ${
                (paperStats?.avg_pnl_pct ?? 0) >= 0 ? "text-[#F43F5E]" : "text-[#10B981]"
              }`}
            >
              {paperStats?.closed_count
                ? `${paperStats.avg_pnl_pct >= 0 ? "+" : ""}${paperStats.avg_pnl_pct}%`
                : "--"}
            </span>
            <span className="text-xs text-[#A1A1AA] block mt-0.5">
              在途 {paperStats?.open_count ? `${paperStats.open_avg_pnl_pct >= 0 ? "+" : ""}${paperStats.open_avg_pnl_pct}%` : "--"}
            </span>
          </div>
          <div className="p-3 rounded-[8px] bg-[#0D0D10] border border-white/[0.08]">
            <span className="text-xs text-[#A1A1AA] block">盈亏比 / 累计</span>
            <span className="text-xl font-semibold text-[#F4F4F5]">
              {paperStats?.profit_factor ? `${paperStats.profit_factor}x` : "--"}
            </span>
            <span className="text-xs text-[#A1A1AA] block mt-0.5">
              累计 {(paperStats?.cumulative_return_pct ?? 0) >= 0 ? "+" : ""}
              {paperStats?.cumulative_return_pct ?? 0}%
            </span>
          </div>
          <div className="p-3 rounded-[8px] bg-[#0D0D10] border border-white/[0.08]">
            <span className="text-xs text-[#38BDF8] font-medium block">BUY_A 低吸</span>
            <span className="text-xl font-semibold text-[#F4F4F5]">
              {paperStats?.buy_a_stats.closed ? `${paperStats.buy_a_stats.win_rate_pct}%` : `${paperStats?.buy_a_stats.total ?? 0}笔`}
            </span>
            <span className="text-xs text-[#A1A1AA] block mt-0.5">
              胜 {paperStats?.buy_a_stats.wins ?? 0}/{paperStats?.buy_a_stats.closed ?? 0} · 均{" "}
              {paperStats?.buy_a_stats.avg_pnl_pct ?? 0}%
            </span>
          </div>
          <div className="p-3 rounded-[8px] bg-[#0D0D10] border border-white/[0.08]">
            <span className="text-xs text-[#F43F5E] font-medium block">BUY_B 突破</span>
            <span className="text-xl font-semibold text-[#F4F4F5]">
              {paperStats?.buy_b_stats.closed ? `${paperStats.buy_b_stats.win_rate_pct}%` : `${paperStats?.buy_b_stats.total ?? 0}笔`}
            </span>
            <span className="text-xs text-[#A1A1AA] block mt-0.5">
              胜 {paperStats?.buy_b_stats.wins ?? 0}/{paperStats?.buy_b_stats.closed ?? 0} · 均{" "}
              {paperStats?.buy_b_stats.avg_pnl_pct ?? 0}%
            </span>
          </div>
        </div>

        {/* 模拟交易明细列表 */}
        {!paperTrades.length ? (
          <div className="p-6 text-center text-xs text-[#A1A1AA] rounded-[8px] bg-[#0D0D10] border border-white/[0.06]">
            暂无已触发买点的模拟交易记录；一旦观察池任一标的盘中触发 BUY_A 或 BUY_B，系统将自动买入并生成 K 线买卖点。
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[8px] border border-white/10">
            <table className="w-full text-left text-xs text-[#F4F4F5] min-w-[780px]">
              <thead className="bg-[#0D0D10] text-xs text-[#A1A1AA] border-b border-white/[0.08]">
                <tr>
                  <th className="px-3 py-2.5">标的</th>
                  <th className="px-3 py-2.5">买点 / 时间</th>
                  <th className="px-3 py-2.5">买入价</th>
                  <th className="px-3 py-2.5">卖点 / 时间</th>
                  <th className="px-3 py-2.5">现价 / 卖价</th>
                  <th className="px-3 py-2.5">持仓 / 盈亏</th>
                  <th className="px-3 py-2.5 text-right">复盘操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] font-mono tabular-nums">
                {paperTrades.slice(0, 30).map((tr) => (
                  <tr key={tr.id} className="hover:bg-[#18181C]/70">
                    <td className="px-3 py-2.5 font-sans">
                      <span className="font-semibold text-[#F4F4F5]">{tr.stock_name}</span>
                      <span className="ml-1.5 font-mono text-[#A1A1AA]">{tr.stock_code}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="px-1.5 py-0.5 rounded-[4px] bg-[#F43F5E]/12 text-[#F43F5E] border border-[#F43F5E]/30 text-[11px] font-semibold mr-1.5">
                        {tr.buy_signal}
                      </span>
                      <span className="text-[#D4D4D8]">
                        {tr.buy_date} {tr.buy_time}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[#F4F4F5] font-semibold">¥{tr.buy_price.toFixed(2)}</td>
                    <td className="px-3 py-2.5">
                      {tr.status === "CLOSED" ? (
                        <>
                          <span className="px-1.5 py-0.5 rounded-[4px] bg-[#18181C] text-[#F4F4F5] border border-white/15 text-[11px] font-semibold mr-1.5">
                            {tr.sell_signal}
                          </span>
                          <span className="text-[#D4D4D8]">
                            {tr.sell_date} {tr.sell_time}
                          </span>
                        </>
                      ) : (
                        <span className="text-[#38BDF8] font-sans font-medium">T+{tr.hold_days} 持仓跟踪中</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-[#F4F4F5]">
                      ¥{(tr.status === "CLOSED" ? tr.sell_price : tr.live_price ?? tr.buy_price)?.toFixed(2)}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`font-semibold ${tr.pnl_pct >= 0 ? "text-[#F43F5E]" : "text-[#10B981]"}`}>
                        {tr.pnl_pct >= 0 ? `+${tr.pnl_pct.toFixed(2)}%` : `${tr.pnl_pct.toFixed(2)}%`}
                      </span>
                      {tr.status === "CLOSED" && (
                        <span className={`ml-1.5 text-xs font-semibold ${tr.is_win ? "text-[#F43F5E]" : "text-[#10B981]"}`}>
                          {tr.is_win ? "胜" : "负"}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-sans">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setKlineTarget({ code: tr.stock_code, name: tr.stock_name })}
                          className="px-2 py-1 rounded-[6px] bg-[#18181C] hover:border-white/25 text-[#F4F4F5] border border-white/10 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CandlestickChart className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
                          <span>看K线</span>
                        </button>
                        {tr.status === "OPEN" && (
                          <button
                            type="button"
                            onClick={() => void handleManualCloseTrade(tr)}
                            disabled={busyAction === `close-${tr.id}`}
                            className="px-2 py-1 rounded-[6px] bg-[#0D0D10] hover:border-white/25 text-[#A1A1AA] hover:text-[#F4F4F5] border border-white/10 text-xs cursor-pointer"
                          >
                            平仓
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 历史轮动归档 */}
      {archiveList.length > 0 && (
        <div className="rounded-[10px] bg-[#111114] border border-white/10 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-white/[0.08] bg-[#0D0D10] text-xs font-semibold text-[#F4F4F5]">
            5 日轮动淘汰 / 转实盘归档记录（最近 {archiveList.length} 条）
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#D4D4D8] min-w-[640px]">
              <thead className="bg-[#0D0D10] text-xs text-[#A1A1AA] border-b border-white/[0.08]">
                <tr>
                  <th className="px-3 py-2">标的</th>
                  <th className="px-3 py-2">入池日</th>
                  <th className="px-3 py-2">归档日</th>
                  <th className="px-3 py-2">结果状态</th>
                  <th className="px-3 py-2">原因说明</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {archiveList.slice(0, 20).map((a) => (
                  <tr key={a.id} className="hover:bg-[#18181C]/60">
                    <td className="px-3 py-2 font-medium text-[#F4F4F5]">
                      {a.stock_name} <span className="font-mono text-[#A1A1AA]">{a.stock_code}</span>
                    </td>
                    <td className="px-3 py-2 font-mono tabular-nums">{a.added_date}</td>
                    <td className="px-3 py-2 font-mono tabular-nums">{a.drop_date || "--"}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-[4px] border font-medium ${
                          a.status === "CONVERTED"
                            ? "bg-[#38BDF8]/12 text-[#38BDF8] border-[#38BDF8]/30"
                            : a.status === "INVALIDATED"
                            ? "bg-[#F43F5E]/12 text-[#F43F5E] border-[#F43F5E]/30"
                            : "bg-[#0D0D10] text-[#A1A1AA] border-white/10"
                        }`}
                      >
                        {a.status === "CONVERTED"
                          ? "已转持仓"
                          : a.status === "EXPIRED"
                          ? "满5日放弃"
                          : a.status === "INVALIDATED"
                          ? "破位淘汰"
                          : a.status === "ROTATED"
                          ? "满额换出"
                          : "手动移除"}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-[#A1A1AA]">{a.drop_reason || "--"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 一键转持仓弹窗 */}
      {convertTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <form
            onSubmit={handleConvertSubmit}
            className="w-full max-w-md rounded-[14px] bg-[#18181C] border border-white/[0.16] p-5 space-y-4 text-xs text-[#F4F4F5] shadow-[0_24px_64px_rgba(0,0,0,0.72)]"
          >
            <h4 className="text-sm font-semibold text-[#F4F4F5]">
              转入实盘持仓 · {convertTarget.stock_name} ({convertTarget.stock_code})
            </h4>
            <p className="text-[#A1A1AA]">
              将自动沿用该标的失效线（¥{convertTarget.invalid_price?.toFixed(2) ?? "--"}）并按 A 股 T+1 初始化今日可卖股数为 0。
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#A1A1AA] mb-1">实际成交均价 (元)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={convertPrice}
                  onChange={(e) => setConvertPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-[6px] bg-[#0D0D10] border border-white/10 text-[#F4F4F5] font-mono"
                />
              </div>
              <div>
                <label className="block text-[#A1A1AA] mb-1">买入股数 (100整数倍)</label>
                <input
                  type="number"
                  step="100"
                  min="100"
                  required
                  value={convertShares}
                  onChange={(e) => setConvertShares(e.target.value)}
                  className="w-full px-3 py-2 rounded-[6px] bg-[#0D0D10] border border-white/10 text-[#F4F4F5] font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConvertTarget(null)}
                className="px-4 py-1.5 rounded-[6px] border border-white/10 bg-[#111114] text-[#F4F4F5] cursor-pointer"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={busyAction !== null}
                className="px-4 py-1.5 rounded-[6px] bg-[#F4F4F5] hover:bg-white text-[#09090B] font-semibold cursor-pointer"
              >
                确认买入入仓
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 模拟账户 K 线买卖点弹窗 */}
      <SignalKlineModal
        open={Boolean(klineTarget)}
        stockCode={klineTarget?.code || ""}
        stockName={klineTarget?.name || ""}
        onClose={() => setKlineTarget(null)}
      />
    </div>
  );
}
