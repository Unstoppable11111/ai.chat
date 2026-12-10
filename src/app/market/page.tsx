"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, useReducedMotion } from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion-config";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  Calendar,
  Clock,
  DatabaseBackup,
  Edit3,
  Flame,
  Layers,
  PieChart,
  Plus,
  Radar,
  RefreshCw,
  Scale,
  ShieldAlert,
  Sparkles,
  Trash2,
  TrendingUp,
  Zap,
} from "lucide-react";
import dynamic from "next/dynamic";
import { SparklineChart } from "@/components/market/sparkline-chart";
import { MorningBriefingHero } from "@/components/market/morning-briefing-hero";
import { MarketSentimentMetricsBar } from "@/components/market/market-sentiment-metrics-bar";
import { HoldingEditModal, type HoldingEditableRecord } from "@/components/market/holding-edit-modal";
import { RollingPoolPanel } from "@/components/market/rolling-pool-panel";
import { DailyBoardView } from "@/components/market/daily-board-view";
import { WorkspaceLogout } from "@/components/market/workspace-access";
import { checkAShareTradingTime, type AShareTradingStatus } from "@/lib/trading-hours";
import type { MarketSentimentMetrics } from "@/lib/quotes-service";
import type {
  MarketTrafficLightState,
  SwingSignalItem,
  StockTechnicals,
} from "@/lib/quant-arena/swing-rules";

const QuantumRadar3D = dynamic(
  () => import("@/components/market/quantum-radar-3d").then((m) => m.QuantumRadar3D),
  { ssr: false, loading: () => <div className="h-[112px] w-full animate-pulse rounded-[8px] bg-[var(--surface-recessed)]" /> }
);

interface HoldingDiagnosed extends HoldingEditableRecord {
  id: number;
  code: string;
  name: string;
  board?: string;
  current_price: number;
  market_value: number;
  pnl: number;
  pnl_pct: number;
  day_change_pct: number;
  amplitude_pct?: number;
  pullback_from_high_pct?: number;
  rebound_from_low_pct?: number;
  vol_ratio?: number;
  turnover_pct?: number;
  sector_change_pct?: number;
  stop_loss_price: number;
  technicals?: StockTechnicals | null;
  signals?: SwingSignalItem[];
  highest_severity?: string;
  llm_escalate?: boolean;
  action: string;
  advice_reason: string;
  risk_level: string;
  quote_available?: boolean;
}

interface PortfolioSummary {
  total_market_value: number;
  total_cost: number;
  total_pnl: number;
  total_pnl_pct: number;
  holdings_count: number;
  market_state: string;
  overall_action: string;
  diagnose_time: string;
}

interface MarketSnapshot {
  market_date: string;
  snapshot_time: string;
  market_score: number;
  market_state: string;
  market_style: string;
  suggested_position: string;
  traffic_light?: MarketTrafficLightState;
  indices: Array<{
    code: string;
    name: string;
    close: number;
    change?: number;
    change_pct: number;
    amount?: number;
  }>;
  total_turnover?: number;
  total_turnover_text?: string;
  up_count?: number;
  down_count?: number;
  flat_count?: number;
  volume_metrics?: Record<string, unknown>;
  sentiment_metrics?: MarketSentimentMetrics | null;
  last_updated: string;
}

type MainTab = "cockpit" | "portfolio" | "pool" | "daily";

export default function MarketDashboardPage() {
  const [activeTab, setActiveTab] = useState<MainTab>("cockpit");
  const [marketData, setMarketData] = useState<MarketSnapshot | null>(null);
  const [diagnoseSummary, setDiagnoseSummary] = useState<PortfolioSummary | null>(null);
  const [holdings, setHoldings] = useState<HoldingDiagnosed[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const reduceMotion = useReducedMotion();
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [tradingStatus, setTradingStatus] = useState<AShareTradingStatus>({
    isTrading: false,
    phase: "PRE_OPEN",
    statusText: "正在校准时钟",
    detail: "正在读取北京时间",
    cstTimeStr: "--:--:--",
    nextSessionHint: "",
  });
  const [toastMsg, setToastMsg] = useState<{ text: string; type: "info" | "success" | "warning" } | null>(null);

  const [holdingModalOpen, setHoldingModalOpen] = useState(false);
  const [editingHolding, setEditingHolding] = useState<HoldingEditableRecord | null>(null);
  const [dailyRefreshSignal, setDailyRefreshSignal] = useState(0);
  const [aiBusyCode, setAiBusyCode] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const showToast = useCallback((text: string, type: "info" | "success" | "warning" = "info") => {
    setToastMsg({ text, type });
    setTimeout(() => {
      setToastMsg((prev) => (prev?.text === text ? null : prev));
    }, 3400);
  }, []);

  useEffect(() => {
    const initialTimer = setTimeout(() => setTradingStatus(checkAShareTradingTime()), 0);
    const timer = setInterval(() => {
      setTradingStatus(checkAShareTradingTime());
    }, 10000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(timer);
    };
  }, []);

  const fetchMarketData = useCallback(async () => {
    try {
      const res = await fetch("/api-market/latest", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json.success) setMarketData(json);
      }
    } catch (err) {
      console.error("加载大盘数据失败:", err);
    }
  }, []);

  const fetchPortfolioData = useCallback(async () => {
    try {
      const res = await fetch("/api-portfolio", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.diagnose) {
          setDiagnoseSummary(json.diagnose.summary || null);
          setHoldings(json.diagnose.diagnosed_holdings || []);
        }
      }
    } catch (err) {
      console.error("加载持仓诊断失败:", err);
    }
  }, []);

  const loadAll = useCallback(
    async (manual = false) => {
      setIsRefreshing(true);
      if (manual) showToast("正在刷新全市场实时盘口、情绪红绿灯与持仓风控...", "info");
      await Promise.all([fetchMarketData(), fetchPortfolioData()]);
      setIsLoading(false);
      setIsRefreshing(false);
      if (manual) showToast("实时行情与风控诊断已同步", "success");
    },
    [fetchMarketData, fetchPortfolioData, showToast]
  );

  useEffect(() => {
    let ignore = false;
    async function init() {
      await Promise.all([fetchMarketData(), fetchPortfolioData()]);
      if (!ignore) setIsLoading(false);
    }
    void init();

    if (!autoRefresh || !tradingStatus.isTrading) return;
    const timer = setInterval(() => {
      void fetchMarketData();
      void fetchPortfolioData();
    }, 300000);

    return () => {
      ignore = true;
      clearInterval(timer);
    };
  }, [fetchMarketData, fetchPortfolioData, autoRefresh, tradingStatus.isTrading]);

  const handleDeleteHolding = async (id?: number) => {
    if (!id) return;
    if (!confirm("确定要删除这笔实盘持仓吗？")) return;
    try {
      const res = await fetch(`/api-portfolio?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("已移除持仓记录", "info");
        await fetchPortfolioData();
      }
    } catch {
      showToast("移除持仓失败", "warning");
    }
  };

  const handleSeedSelect = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api-market/rolling-pool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed_select" }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        showToast(json.message || "初始账本导入成功", "success");
        await fetchPortfolioData();
      } else {
        showToast(json.error || "导入失败", "warning");
      }
    } finally {
      setSeeding(false);
    }
  };

  const handleTriggerAiAnalyze = async (stockCode?: string, stockName?: string) => {
    const busyKey = stockCode || "ALL";
    setAiBusyCode(busyKey);
    showToast(`正在唤醒 AI 分析 ${stockName || "全盘与持仓"}...`, "info");
    try {
      const res = await fetch("/api-market/daily-board", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "analyze",
          stock_code: stockCode,
          stock_name: stockName,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        showToast("AI 深度研判已生成，已归档至每日看板「04 异常与AI研判」", "success");
        setDailyRefreshSignal((n) => n + 1);
        setActiveTab("daily");
      } else {
        showToast(json.error || "AI 研判失败", "warning");
      }
    } finally {
      setAiBusyCode(null);
    }
  };

  const formatMoney = (num: number) =>
    new Intl.NumberFormat("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);

  const trafficLight = marketData?.traffic_light;
  const escalatedCount = holdings.filter((h) => h.llm_escalate).length;
  const actionCount = holdings.filter((h) => h.highest_severity === "ACTION").length;

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--text-primary)] pt-6 pb-20 px-4 sm:px-6 lg:px-8 relative">
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-hover)] text-xs text-[var(--text-primary)] shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
        >
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent-tech)] shrink-0" aria-hidden="true" />
          <span>{toastMsg.text}</span>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto space-y-5">
        {/* 顶部主工作台标头 */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 sm:p-5 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-default)]">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] text-[var(--accent-tech)]">
                <Activity className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[var(--text-primary)] flex flex-wrap items-center gap-2 font-mono">
                  <span>QUANT LAB ｜ A股波段纪律与5日轮动看板</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-[4px] bg-[var(--surface-recessed)] border border-[var(--border-default)] text-[var(--text-secondary)]">
                    主板+创业板
                  </span>
                </h1>
                <p className="text-xs text-[var(--text-secondary)]">
                  盘前全天计划 · 盘中5分钟规则监控 · 5日轮动观察池 · 异常自动唤醒AI研判
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <div
              className={`text-xs font-mono px-2.5 py-1.5 rounded-[6px] border flex items-center gap-1.5 ${
                tradingStatus.isTrading
                  ? "bg-[var(--quant-down)]/10 border-[var(--quant-down)]/30 text-[var(--quant-down)]"
                  : "bg-[var(--surface-recessed)] border-[var(--border-default)] text-[var(--text-secondary)]"
              }`}
              title={tradingStatus.detail}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  tradingStatus.isTrading ? "bg-[var(--status-live)]" : "bg-[var(--text-muted)]"
                }`}
                aria-hidden="true"
              />
              <span className="font-semibold">{tradingStatus.statusText}</span>
              <span className="text-xs text-[var(--text-secondary)] hidden sm:inline tabular-nums">
                ({tradingStatus.cstTimeStr})
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!tradingStatus.isTrading) {
                  showToast(`非开盘时段自动停刷：${tradingStatus.detail}`, "info");
                  return;
                }
                const next = !autoRefresh;
                setAutoRefresh(next);
                showToast(next ? "已开启盘中 5 分钟自动轮询" : "已暂停前端自动轮询（后台定时任务照常运行）", "info");
              }}
              disabled={!tradingStatus.isTrading}
              className={`text-xs font-mono px-2.5 py-1.5 rounded-[6px] border transition-colors flex items-center gap-1.5 ${
                !tradingStatus.isTrading
                  ? "bg-[var(--surface-recessed)] text-[var(--text-secondary)] border-[var(--border-subtle)] cursor-not-allowed opacity-70"
                  : autoRefresh
                  ? "bg-[var(--surface-elevated)] text-[var(--accent-tech)] border-[var(--accent-tech)]/40 font-semibold cursor-pointer"
                  : "bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-default)] cursor-pointer"
              }`}
            >
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{!tradingStatus.isTrading ? "5分轮询: 自动停刷" : autoRefresh ? "5分轮询: 开启" : "5分轮询: 关闭"}</span>
            </button>

            <button
              type="button"
              onClick={() => void loadAll(true)}
              disabled={isRefreshing || isLoading}
              className="px-3 py-1.5 rounded-[6px] border bg-[var(--surface-elevated)] hover:border-[var(--border-hover)] text-[var(--text-primary)] border-[var(--border-default)] text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing || isLoading ? "animate-spin text-[var(--accent-tech)]" : ""}`} aria-hidden="true" />
              <span>刷新</span>
            </button>

            <button
              type="button"
              onClick={() => void handleTriggerAiAnalyze()}
              disabled={aiBusyCode !== null}
              className="text-xs font-medium px-3 py-1.5 rounded-[6px] bg-[var(--surface-elevated)] hover:border-[var(--border-hover)] text-[var(--text-primary)] border border-[var(--border-default)] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Bot className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
              <span>{aiBusyCode === "ALL" ? "AI研判中..." : "AI 立即看盘"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingHolding(null);
                setHoldingModalOpen(true);
              }}
              className="text-xs font-semibold px-3 py-1.5 rounded-[6px] bg-[var(--cta-primary-bg)] hover:opacity-90 text-[var(--cta-primary-fg)] flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>录入持仓</span>
            </button>

            <WorkspaceLogout />
          </div>
        </div>

        {/* 投研晨报快捷入口 */}
        <MorningBriefingHero onOpenReportTab={() => setActiveTab("daily")} showToast={showToast} />

        {/* 主导航 Tabs */}
        <div
          role="tablist"
          aria-label="量化看板功能分区"
          className="flex items-center gap-1.5 p-1 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-default)] w-full overflow-x-auto no-scrollbar"
        >
          {[
            { id: "cockpit", label: "实盘看盘总览", icon: Activity },
            { id: "portfolio", label: `实盘持仓与风控 (${holdings.length})`, icon: TrendingUp },
            { id: "pool", label: "5日轮动观察池", icon: Radar },
            { id: "daily", label: "每日四合一看板", icon: Calendar },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id as MainTab)}
                className={`relative flex items-center gap-2 px-3.5 py-2 rounded-[6px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
                  isActive
                    ? "text-[var(--text-primary)] border-[var(--border-hover)]"
                    : "bg-transparent text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--surface-recessed)]"
                }`}
              >
                {isActive && !reduceMotion && (
                  <motion.span
                    layoutId="market-tab-indicator"
                    transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.standard }}
                    className="absolute inset-0 rounded-[6px] bg-[var(--surface-elevated)] shadow-[var(--shadow-soft)]"
                  />
                )}
                {isActive && reduceMotion && (
                  <span className="absolute inset-0 rounded-[6px] bg-[var(--surface-elevated)]" />
                )}
                <Icon className={`relative z-10 w-3.5 h-3.5 ${isActive ? "text-[var(--accent-tech)]" : "text-[var(--text-secondary)]"}`} aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: 实盘看盘总览 */}
        {activeTab === "cockpit" && (
          <div className="space-y-5">
            {/* 全市场短线量化盘口与情绪红绿灯总闸门 (优先呈现红绿灯闸门) */}
            <MarketSentimentMetricsBar initialMetrics={marketData?.sentiment_metrics} />

            {/* 持仓风控摘要条与资产总览 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-default)] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-[var(--quant-warn)]" aria-hidden="true" />
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">实盘持仓波段纪律监控</h2>
                    {actionCount > 0 && (
                      <span className="px-2 py-0.5 rounded-[4px] bg-[var(--quant-up)]/12 text-[var(--quant-up)] border border-[var(--quant-up)]/30 text-xs font-mono font-semibold">
                        {actionCount} 只触发行动线
                      </span>
                    )}
                    {escalatedCount > 0 && (
                      <span className="px-2 py-0.5 rounded-[4px] bg-[var(--quant-warn)]/12 text-[var(--quant-warn)] border border-[var(--quant-warn)]/30 text-xs font-mono font-semibold">
                        {escalatedCount} 只盘中异动
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("portfolio")}
                    className="text-xs text-[var(--accent-tech)] font-medium hover:underline cursor-pointer"
                  >
                    进入持仓详情 →
                  </button>
                </div>

                {holdings.length === 0 ? (
                  <div className="py-6 text-center space-y-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-4">
                    <p className="text-xs text-[var(--text-secondary)]">当前账户暂未录入实盘持仓，可一键导入兴森科技与3只观察股或手动录入。</p>
                    <div className="flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSeedSelect()}
                        disabled={seeding}
                        className="px-3 py-1.5 rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--border-default)] hover:border-[var(--border-hover)] text-[var(--text-primary)] font-medium text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <DatabaseBackup className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{seeding ? "导入中..." : "导入兴森科技+3只初始观察股"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingHolding(null);
                          setHoldingModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-[6px] bg-[var(--cta-primary-bg)] hover:opacity-90 text-[var(--cta-primary-fg)] font-semibold text-xs cursor-pointer"
                      >
                        + 手动录入持仓
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {holdings.map((h) => (
                      <div
                        key={h.id}
                        className={`p-3.5 rounded-[8px] border space-y-2 text-xs ${
                          h.highest_severity === "ACTION"
                            ? "bg-[var(--quant-up)]/[0.06] border-[var(--quant-up)]/30"
                            : h.llm_escalate
                            ? "bg-[var(--quant-warn)]/[0.05] border-[var(--quant-warn)]/30"
                            : "bg-[var(--surface-recessed)] border-[var(--border-default)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 truncate">
                            <span className="font-semibold text-[var(--text-primary)] text-sm">{h.name}</span>
                            <span className="ml-1.5 font-mono text-[var(--text-secondary)]">{h.code}</span>
                            <span className="ml-2 text-[11px] px-1.5 py-0.5 rounded-[4px] bg-[var(--surface-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)]">
                              {h.position_mode === "deep_drawdown_recovery" ? "深套修复" : "标准波段"}
                            </span>
                          </div>
                          <div className="text-right font-mono tabular-nums shrink-0">
                            <span className="font-semibold text-[var(--text-primary)]">¥{h.current_price.toFixed(2)}</span>
                            <span
                              className={`ml-1.5 font-semibold ${
                                h.day_change_pct >= 0 ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"
                              }`}
                            >
                              {h.day_change_pct >= 0 ? "+" : ""}
                              {h.day_change_pct.toFixed(2)}%
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                          <span>
                            浮盈{" "}
                            <strong className={h.pnl >= 0 ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"}>
                              {h.pnl >= 0 ? "+" : ""}
                              {h.pnl_pct.toFixed(2)}%
                            </strong>
                          </span>
                          <span>
                            振幅 {h.amplitude_pct ?? 0}% · 高撤 -{h.pullback_from_high_pct ?? 0}%
                          </span>
                        </div>
                        <div className="text-xs text-[var(--text-primary)] bg-[var(--surface-card)] px-2.5 py-1.5 rounded-[6px] border border-[var(--border-subtle)]">
                          {h.advice_reason}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 右侧：快捷操作与资产总览 */}
              <div className="rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-default)] p-4 sm:p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <div className="text-xs text-[var(--text-secondary)]">账户持仓总市值</div>
                  <div className="text-2xl font-semibold text-[var(--text-primary)] font-mono tabular-nums">
                    ¥ {formatMoney(diagnoseSummary?.total_market_value || 0)}
                  </div>
                  <div
                    className={`text-xs font-mono tabular-nums font-semibold ${
                      (diagnoseSummary?.total_pnl || 0) >= 0 ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"
                    }`}
                  >
                    累计浮盈 {(diagnoseSummary?.total_pnl || 0) >= 0 ? "+" : ""}
                    {formatMoney(diagnoseSummary?.total_pnl || 0)} ({(diagnoseSummary?.total_pnl_pct || 0).toFixed(2)}%)
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[var(--border-subtle)] text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab("pool")}
                    className="p-3 rounded-[8px] bg-[var(--surface-recessed)] hover:bg-[var(--surface-elevated)] border border-[var(--border-default)] hover:border-[var(--border-hover)] text-left cursor-pointer"
                  >
                    <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Radar className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                      <span>5日观察池</span>
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] mt-1">查看买点A/B触发</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("daily")}
                    className="p-3 rounded-[8px] bg-[var(--surface-recessed)] hover:bg-[var(--surface-elevated)] border border-[var(--border-default)] hover:border-[var(--border-hover)] text-left cursor-pointer"
                  >
                    <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                      <span>每日看板</span>
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] mt-1">盘前 / 巡检 / AI</div>
                  </button>
                </div>
              </div>
            </div>

            {/* 全景核心 4 联指标看板 */}
            {marketData && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 sm:p-5 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-default)] flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                      情绪温度与红绿灯
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-[4px] bg-[var(--surface-recessed)] border border-[var(--border-default)] text-[var(--text-primary)] font-mono">
                      {marketData.market_state}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-semibold text-[var(--text-primary)] font-mono tabular-nums">
                      {trafficLight?.score ?? marketData.market_score}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)] font-mono">/ 100</span>
                  </div>
                  <QuantumRadar3D
                    score={trafficLight?.score ?? marketData.market_score}
                    marketState={trafficLight?.label ?? marketData.market_state}
                  />
                  <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
                    <Flame className="w-3.5 h-3.5 text-[var(--quant-up)] shrink-0" aria-hidden="true" />
                    <span className="text-[var(--text-primary)] font-medium truncate">{marketData.market_style}</span>
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-default)] flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                      <PieChart className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                      建议总仓位
                    </span>
                    <div className="mt-2 text-2xl font-semibold text-[var(--text-primary)] font-mono tabular-nums">
                      {marketData.suggested_position}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                      {trafficLight?.summary || diagnoseSummary?.overall_action}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] space-y-1.5">
                    <span className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-[var(--quant-up)]" aria-hidden="true" />
                      两市成交额
                    </span>
                    <div className="text-xl font-semibold text-[var(--text-primary)] font-mono tabular-nums">
                      {marketData.total_turnover_text || "--"}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] font-mono">
                      {(marketData.volume_metrics as { status_detail?: string })?.status_detail || "实时统计中"}
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-default)] md:col-span-2 flex flex-col justify-between space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                      四大核心股指实时全景
                    </span>
                    <span className="text-xs text-[var(--text-secondary)] font-mono tabular-nums">
                      更新时间: {marketData.snapshot_time}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {marketData.indices.slice(0, 4).map((idx) => {
                      const isUp = idx.change_pct >= 0;
                      return (
                        <div
                          key={idx.code}
                          className="p-3 rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-semibold text-[var(--text-primary)] truncate">{idx.name}</span>
                              <span className="text-[11px] text-[var(--text-secondary)] font-mono">{idx.code}</span>
                            </div>
                            <div className="text-base font-semibold text-[var(--text-primary)] mt-1 font-mono tabular-nums">
                              {idx.close.toFixed(2)}
                            </div>
                            <div
                              className={`text-xs font-mono tabular-nums font-semibold flex items-center gap-0.5 mt-0.5 ${
                                isUp ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"
                              }`}
                            >
                              {isUp ? (
                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>{idx.change_pct > 0 ? `+${idx.change_pct}%` : `${idx.change_pct}%`}</span>
                            </div>
                          </div>
                          <div className="mt-2 pt-1.5 border-t border-[var(--border-subtle)]">
                            <SparklineChart changePct={idx.change_pct} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                    <span className="text-[var(--text-secondary)] font-medium flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                      全市场涨跌分布
                    </span>
                    <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                      <span className="text-[var(--quant-up)] font-semibold">涨 {marketData.up_count ?? "--"}</span>
                      <span className="text-[var(--text-secondary)]">平 {marketData.flat_count ?? "--"}</span>
                      <span className="text-[var(--quant-down)] font-semibold">跌 {marketData.down_count ?? "--"}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: 实盘持仓与风控 */}
        {activeTab === "portfolio" && (
          <div className="p-4 sm:p-6 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-default)] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[var(--accent-tech)]" aria-hidden="true" />
                  <span>我的实盘持仓与波段纪律穿透</span>
                  <span className="text-xs font-mono font-normal text-[var(--text-secondary)]">({holdings.length} 只)</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  支持标准波段（+15%/+25%止盈、-8%止损、MA20+板块防守）与深套修复双模式，实时捕获日内冲高回落与深V异动。
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleSeedSelect()}
                  disabled={seeding}
                  className="px-3 py-2 rounded-[6px] bg-[var(--surface-elevated)] hover:border-[var(--border-hover)] text-[var(--text-primary)] border border-[var(--border-default)] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <DatabaseBackup className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{seeding ? "导入中..." : "导入兴森科技+3只观察股"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingHolding(null);
                    setHoldingModalOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-[6px] bg-[var(--cta-primary-bg)] hover:opacity-90 text-[var(--cta-primary-fg)] font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>录入新持仓</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-[8px] border border-[var(--border-default)]">
              <table className="w-full text-left text-xs text-[var(--text-primary)] min-w-[1060px]">
                <thead className="bg-[var(--surface-recessed)] text-[var(--text-secondary)] font-medium border-b border-[var(--border-default)]">
                  <tr>
                    <th className="py-3 px-3">标的 / 模式</th>
                    <th className="py-3 px-3">板块 / 强度</th>
                    <th className="py-3 px-3 text-right">持股 / 可卖 (T+1)</th>
                    <th className="py-3 px-3 text-right">成本 / 现价</th>
                    <th className="py-3 px-3 text-right">浮盈亏</th>
                    <th className="py-3 px-3 text-right">日内振幅 / 高撤</th>
                    <th className="py-3 px-3 text-right">防守 / 止损位</th>
                    <th className="py-3 px-3 min-w-[320px]">规则信号与操作建议</th>
                    <th className="py-3 px-3 text-center">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {holdings.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-[var(--text-secondary)]">
                        暂无实盘持仓，点击右上角「录入新持仓」或「导入兴森科技+3只观察股」。
                      </td>
                    </tr>
                  ) : (
                    holdings.map((item) => {
                      const isProfit = item.pnl >= 0;
                      return (
                        <tr key={item.id || item.code} className="hover:bg-[var(--surface-elevated)]/70 align-top">
                          <td className="py-3 px-3 whitespace-nowrap">
                            <div className="font-semibold text-[var(--text-primary)]">
                              {item.name} <span className="font-mono text-[var(--text-secondary)]">{item.code}</span>
                            </div>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span
                                className={`text-[11px] px-1.5 py-0.5 rounded-[4px] border font-medium ${
                                  item.position_mode === "deep_drawdown_recovery"
                                    ? "bg-[var(--quant-warn)]/12 text-[var(--quant-warn)] border-[var(--quant-warn)]/30"
                                    : "bg-[var(--surface-recessed)] text-[var(--text-secondary)] border-[var(--border-default)]"
                                }`}
                              >
                                {item.position_mode === "deep_drawdown_recovery" ? "深套修复" : "标准波段"}
                              </span>
                              {item.board && <span className="text-[11px] text-[var(--text-secondary)]">{item.board}</span>}
                            </div>
                          </td>

                          <td className="py-3 px-3 whitespace-nowrap">
                            <div className="text-[var(--text-primary)] font-medium">{item.sector || "--"}</div>
                            {typeof item.sector_change_pct === "number" && (
                              <div
                                className={`text-xs font-mono tabular-nums font-semibold ${
                                  item.sector_change_pct >= 0 ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"
                                }`}
                              >
                                {item.sector_change_pct >= 0 ? "+" : ""}
                                {item.sector_change_pct.toFixed(2)}%
                              </div>
                            )}
                          </td>

                          <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            <div className="text-[var(--text-primary)] font-semibold">{item.quantity.toLocaleString()}</div>
                            <div className="text-xs text-[var(--text-secondary)]">
                              可卖 {(item.available_quantity ?? item.quantity).toLocaleString()}
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            <div className="text-[var(--text-secondary)]">成本 ¥{item.cost_price.toFixed(2)}</div>
                            <div className="text-[var(--text-primary)] font-semibold">
                              现价 ¥{item.current_price.toFixed(2)}
                              <span
                                className={`ml-1 text-xs font-semibold ${
                                  item.day_change_pct >= 0 ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"
                                }`}
                              >
                                {item.day_change_pct >= 0 ? "+" : ""}
                                {item.day_change_pct.toFixed(2)}%
                              </span>
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            <div className={`font-semibold ${isProfit ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"}`}>
                              {isProfit ? "+" : ""}
                              {item.pnl.toFixed(0)}
                            </div>
                            <div className={`text-xs font-semibold ${isProfit ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"}`}>
                              {isProfit ? "+" : ""}
                              {item.pnl_pct.toFixed(2)}%
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            <div className="text-[var(--text-primary)]">振幅 {item.amplitude_pct ?? 0}%</div>
                            <div
                              className={`text-xs ${
                                (item.pullback_from_high_pct ?? 0) >= 5 ? "text-[var(--quant-up)] font-semibold" : "text-[var(--text-secondary)]"
                              }`}
                            >
                              高撤 -{item.pullback_from_high_pct ?? 0}%
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            <div className="text-[var(--text-primary)] font-semibold">¥{item.stop_loss_price.toFixed(2)}</div>
                            {item.technicals?.ma20 && (
                              <div className="text-xs text-[var(--text-secondary)]">
                                MA20 ¥{item.technicals.ma20.toFixed(2)}
                              </div>
                            )}
                          </td>

                          <td className="py-3 px-3 min-w-[320px] max-w-[420px] space-y-1.5">
                            <div className="font-semibold text-[var(--text-primary)]">{item.action}</div>
                            {(item.signals || []).map((sig, idx) => (
                              <div
                                key={`${sig.key}-${idx}`}
                                className={`text-xs px-2 py-1 rounded-[4px] border ${
                                  sig.severity === "ACTION"
                                    ? "bg-[var(--quant-up)]/10 border-[var(--quant-up)]/30 text-[var(--quant-up)] font-medium"
                                    : "bg-[var(--surface-recessed)] border-[var(--border-subtle)] text-[var(--text-secondary)]"
                                }`}
                              >
                                {sig.message}
                              </div>
                            ))}
                            {item.thesis && <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{item.thesis}</p>}
                          </td>

                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleTriggerAiAnalyze(item.code, item.name)}
                                disabled={aiBusyCode !== null}
                                className="p-2 rounded-[6px] bg-[var(--surface-recessed)] hover:bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--accent-tech)] border border-[var(--border-default)] cursor-pointer"
                                title="AI 深度研判"
                                aria-label={`AI 深度研判 ${item.name}`}
                              >
                                <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingHolding(item);
                                  setHoldingModalOpen(true);
                                }}
                                className="p-2 rounded-[6px] bg-[var(--surface-recessed)] hover:bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border-default)] cursor-pointer"
                                title="编辑成本与风控参数"
                                aria-label={`编辑持仓 ${item.name}`}
                              >
                                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteHolding(item.id)}
                                className="p-2 rounded-[6px] text-[var(--text-secondary)] hover:text-[var(--quant-up)] hover:bg-[var(--quant-up)]/10 border border-transparent hover:border-[var(--quant-up)]/30 cursor-pointer"
                                title="删除持仓"
                                aria-label={`删除持仓 ${item.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: 5日轮动观察池 */}
        {activeTab === "pool" && (
          <RollingPoolPanel
            onConverted={fetchPortfolioData}
            onTriggerAi={handleTriggerAiAnalyze}
            onNotify={showToast}
          />
        )}

        {/* TAB 4: 每日四合一看板 */}
        {activeTab === "daily" && (
          <DailyBoardView onNotify={showToast} refreshSignal={dailyRefreshSignal} />
        )}
      </div>

      {holdingModalOpen && (
        <HoldingEditModal
          key={editingHolding?.id ? `edit-${editingHolding.id}` : "new-holding"}
          open={holdingModalOpen}
          initial={editingHolding}
          onClose={() => {
            setHoldingModalOpen(false);
            setEditingHolding(null);
          }}
          onSaved={fetchPortfolioData}
          onNotify={showToast}
        />
      )}
    </div>
  );
}
