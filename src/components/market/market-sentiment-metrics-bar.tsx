"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Flame,
  AlertTriangle,
  Activity,
  Gauge,
  Layers,
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  Scale,
  Bot,
  Sparkles,
  CheckCircle2,
  Ban,
} from "lucide-react";
import type { MarketSentimentMetrics } from "@/lib/quotes-service";
import { evaluateMarketTrafficLight } from "@/lib/quant-arena/swing-rules";

interface MarketSentimentMetricsBarProps {
  initialMetrics?: MarketSentimentMetrics | null;
}

export function MarketSentimentMetricsBar({ initialMetrics }: MarketSentimentMetricsBarProps) {
  const [metrics, setMetrics] = useState<MarketSentimentMetrics | null>(initialMetrics || null);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>("");

  const handleManualRefresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api-market/latest", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json.sentiment_metrics) {
          setMetrics(json.sentiment_metrics);
          setLastUpdate(json.snapshot_time || new Date().toTimeString().slice(0, 8));
        }
      }
    } catch (err) {
      console.warn("[MarketSentimentMetricsBar] 刷新情绪大屏异常:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const refreshData = async () => {
      try {
        const res = await fetch("/api-market/latest", { cache: "no-store" });
        if (res.ok && isMounted) {
          const json = await res.json();
          if (json.sentiment_metrics) {
            setMetrics(json.sentiment_metrics);
            setLastUpdate(json.snapshot_time || new Date().toTimeString().slice(0, 8));
          }
        }
      } catch (err) {
        console.warn("[MarketSentimentMetricsBar] 轮询异常:", err);
      }
    };

    if (!initialMetrics) {
      void refreshData();
    }
    const timer = setInterval(() => {
      void refreshData();
    }, 30000);

    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, [initialMetrics]);

  const multiVol = metrics?.multi_day_volume;
  const hasLive = Boolean(metrics);

  const limitUp = metrics?.limit_up_count ?? 0;
  const limitDown = metrics?.limit_down_count ?? 0;
  const brokenCount = metrics?.broken_limit_count ?? 0;
  const brokenRatio = metrics?.broken_limit_ratio ?? 0;
  const sealRate =
    metrics?.seal_rate_pct ??
    (limitUp + brokenCount > 0 ? Number(((limitUp / (limitUp + brokenCount)) * 100).toFixed(1)) : 0);
  const tiers = metrics?.limit_up_tiers;
  const upRatioPct = metrics?.up_ratio_pct ?? null;

  const volumeRatio = multiVol?.ma5_ratio ?? metrics?.volume_ma5_ratio ?? 0;
  const volumeDiffPct = multiVol?.ma5_diff_pct ?? metrics?.volume_diff_pct ?? 0;
  const t1Ratio = multiVol?.t1_ratio ?? 0;
  const t1DiffPct = multiVol?.t1_diff_pct ?? 0;
  const ma10Ratio = multiVol?.ma10_ratio ?? 0;
  const ma10DiffPct = multiVol?.ma10_diff_pct ?? 0;

  const todayVolYi = multiVol?.today_volume_yi_shou ?? 0;
  const projectedVolYi = multiVol?.projected_volume_yi_shou ?? todayVolYi;
  const yesterdayVolYi = multiVol?.t1_volume_yi_shou ?? 0;
  const ma5VolYi = multiVol?.ma5_volume_yi_shou ?? 0;
  const ma10VolYi = multiVol?.ma10_volume_yi_shou ?? 0;

  const hasSameTime = Boolean(
    multiVol?.today_amount_yi && multiVol?.yesterday_same_time_yi && multiVol?.as_of_time
  );
  const sameTimeDiffPct = multiVol?.same_time_diff_pct ?? 0;
  const sameTimeDiffYi = multiVol?.same_time_diff_yi ?? 0;
  const dailySeries = multiVol?.daily_series || [];
  const maxSeriesVol = Math.max(1, ...dailySeries.map((d) => Number(d.volume_yi_shou) || 0));

  const mainlinePct = metrics?.mainline_concentration_pct ?? 0;
  const mainlineName = metrics?.mainline_name ?? "等待行业主线数据...";
  const mainlineEval = metrics?.mainline_evaluation ?? "正在计算行业板块资金集中度";
  const mainlineGainers = metrics?.mainline_top_gainers ?? "--";

  const highRiskIndex = metrics?.high_risk_index ?? 0;
  const highRiskLevel = metrics?.high_risk_level ?? "LOW";
  const highRiskDesc = metrics?.high_risk_desc ?? "正在统计全市场深跌核按钮强度...";

  const temp = metrics?.sentiment_temperature ?? 50;
  const tempPhase = metrics?.temperature_phase ?? "多空情绪实时测算中...";

  const midCapDefense = metrics?.mid_cap_defense_coefficient ?? 0;
  const defenseStatus = metrics?.defense_status ?? "正在监测沪深300与国证2000剪刀差";

  const leaders =
    metrics?.highest_limit_leaders && metrics.highest_limit_leaders.length > 0
      ? metrics.highest_limit_leaders
      : [];

  const trafficLight = evaluateMarketTrafficLight(temp);
  const trafficStyle =
    trafficLight.light === "RED"
      ? {
          wrap: "bg-[var(--quant-up)]/[0.07] border-[var(--quant-up)]/35",
          text: "text-[var(--quant-up)]",
          badge: "bg-[var(--quant-up)]/15 text-[var(--quant-up)] border-[var(--quant-up)]/35",
          Icon: ShieldAlert,
        }
      : trafficLight.light === "YELLOW"
      ? {
          wrap: "bg-[var(--quant-warn)]/[0.07] border-[var(--quant-warn)]/35",
          text: "text-[var(--quant-warn)]",
          badge: "bg-[var(--quant-warn)]/15 text-[var(--quant-warn)] border-[var(--quant-warn)]/35",
          Icon: AlertTriangle,
        }
      : {
          wrap: "bg-[var(--quant-down)]/[0.07] border-[var(--quant-down)]/35",
          text: "text-[var(--quant-down)]",
          badge: "bg-[var(--quant-down)]/15 text-[var(--quant-down)] border-[var(--quant-down)]/35",
          Icon: ShieldCheck,
        };
  const GateIcon = trafficStyle.Icon;

  const aiSummary = metrics?.ai_summary;

  return (
    <div className="rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-default)] p-4 sm:p-5 space-y-4">
      {/* 强化版市场情绪红绿灯买点总闸门 (Bullet 阈值刻度 + 独立买点放行徽章) */}
      <div
        role="status"
        aria-live="polite"
        className={`rounded-[8px] border p-3.5 sm:p-4 space-y-3 ${trafficStyle.wrap}`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            {/* 三色信号灯物理指示组 */}
            <div
              className="flex flex-col gap-1.5 rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-canvas)] p-1.5 shrink-0"
              aria-hidden="true"
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  trafficLight.light === "RED" ? "bg-[var(--quant-up)]" : "bg-[var(--surface-elevated)]"
                }`}
              />
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  trafficLight.light === "YELLOW" ? "bg-[var(--quant-warn)]" : "bg-[var(--surface-elevated)]"
                }`}
              />
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  trafficLight.light === "GREEN" ? "bg-[var(--status-live)]" : "bg-[var(--surface-elevated)]"
                }`}
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${trafficStyle.text}`}>
                  <GateIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>情绪红绿灯总闸门：{trafficLight.label}</span>
                </span>
                <span className="rounded-[4px] border border-[var(--border-default)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono tabular-nums text-xs text-[var(--text-primary)]">
                  温度 {temp}°C
                </span>
              </div>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed">{trafficLight.summary}</p>
            </div>
          </div>

          {/* 买点 A / B 独立权限放行徽章 */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1.5 text-xs font-mono font-medium ${
                trafficLight.allow_pullback_buy
                  ? "bg-[var(--quant-down)]/12 text-[var(--quant-down)] border-[var(--quant-down)]/35"
                  : "bg-[var(--quant-up)]/12 text-[var(--quant-up)] border-[var(--quant-up)]/35"
              }`}
            >
              {trafficLight.allow_pullback_buy ? (
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Ban className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>买点A 低吸: {trafficLight.allow_pullback_buy ? "放行" : "屏蔽"}</span>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1.5 text-xs font-mono font-medium ${
                trafficLight.allow_breakout_buy
                  ? "bg-[var(--quant-down)]/12 text-[var(--quant-down)] border-[var(--quant-down)]/35"
                  : "bg-[var(--quant-up)]/12 text-[var(--quant-up)] border-[var(--quant-up)]/35"
              }`}
            >
              {trafficLight.allow_breakout_buy ? (
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Ban className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>买点B 突破: {trafficLight.allow_breakout_buy ? "放行" : "屏蔽"}</span>
            </span>
          </div>
        </div>

        {/* Bullet 三段式阈值刻度标尺 (<30 红灯 / 30~55 黄灯 / >=55 绿灯) */}
        <div className="space-y-1">
          <div className="relative h-2 w-full rounded-[4px] bg-[var(--surface-canvas)] overflow-hidden flex border border-[var(--border-default)]">
            <div className="h-full w-[30%] bg-[var(--quant-up)]/30 border-r border-[var(--border-hover)]" />
            <div className="h-full w-[25%] bg-[var(--quant-warn)]/30 border-r border-[var(--border-hover)]" />
            <div className="h-full w-[45%] bg-[var(--quant-down)]/30" />
            <div
              className="absolute top-0 bottom-0 w-1 bg-[var(--cta-primary-bg)]"
              style={{ left: `calc(${Math.max(1, Math.min(99, temp))}% - 2px)` }}
              title={`当前情绪温度 ${temp}°C`}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--text-secondary)]">
            <span>0°C 冰点 (&lt;30 红灯屏蔽)</span>
            <span>30~55°C 分歧控仓 (黄灯仅低吸)</span>
            <span>≥55°C 主升共振 (绿灯全放行)</span>
          </div>
        </div>
      </div>

      {/* 头部标题与即时状态栏 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center justify-center w-8 h-8 rounded-[6px] bg-[var(--quant-up)]/12 text-[var(--quant-up)] border border-[var(--quant-up)]/30 shrink-0">
            <Flame className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)] flex flex-wrap items-center gap-2">
              <span>全市场短线量化盘口与情绪大屏</span>
              <span className="text-xs px-2 py-0.5 rounded-[4px] bg-[var(--surface-recessed)] border border-[var(--border-default)] text-[var(--text-secondary)] font-mono">
                双通道实时计算
              </span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              整合涨跌停、炸板率、多周期量能比 (T-1 / MA5 / MA10) 与 4 大量化雷达
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-xs font-mono text-[var(--text-secondary)] flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-[var(--status-live)]" aria-hidden="true" />
            <span>新浪/腾讯双通道</span>
            {lastUpdate && <span className="text-[var(--text-primary)] font-semibold tabular-nums">({lastUpdate})</span>}
          </div>
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={loading}
            className="px-3 py-1.5 rounded-[6px] bg-[var(--surface-elevated)] hover:border-[var(--border-hover)] text-[var(--text-primary)] text-xs font-medium border border-[var(--border-default)] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="手动刷新实时盘口指标"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[var(--accent-tech)]" : ""}`} aria-hidden="true" />
            <span>刷新</span>
          </button>
        </div>
      </div>

      {/* 第一行：短线必看 4 大基础盘口要素 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {/* 指标 1: 实时涨停与连板梯队 */}
        <div className="p-3.5 rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-secondary)] font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--quant-up)]" aria-hidden="true" />
              涨停与连板梯队
            </span>
            <span className="text-xs px-2 py-0.5 rounded-[4px] bg-[var(--quant-up)]/12 text-[var(--quant-up)] border border-[var(--quant-up)]/30 font-mono font-semibold tabular-nums">
              最高 {metrics?.highest_limit_height ?? 0} 板
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div className="text-2xl font-semibold text-[var(--quant-up)] font-mono tabular-nums">
              {hasLive ? limitUp : "--"}
              <span className="text-xs font-normal text-[var(--text-secondary)] ml-1">家涨停</span>
            </div>
            {upRatioPct !== null && (
              <span className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                涨家占比{" "}
                <strong className={upRatioPct >= 50 ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"}>
                  {upRatioPct}%
                </strong>
              </span>
            )}
          </div>
          {tiers && (
            <div className="mt-2.5 grid grid-cols-4 gap-1.5 text-xs font-mono tabular-nums text-center">
              <div className="rounded-[4px] bg-[var(--surface-card)] py-1 border border-[var(--border-subtle)]">
                <div className="text-[var(--text-secondary)] text-[11px]">首板</div>
                <div className="text-[var(--quant-up)] font-semibold">{tiers.first_board}</div>
              </div>
              <div className="rounded-[4px] bg-[var(--surface-card)] py-1 border border-[var(--border-subtle)]">
                <div className="text-[var(--text-secondary)] text-[11px]">2板</div>
                <div className="text-[var(--quant-up)] font-semibold">{tiers.second_board}</div>
              </div>
              <div className="rounded-[4px] bg-[var(--surface-card)] py-1 border border-[var(--border-subtle)]">
                <div className="text-[var(--text-secondary)] text-[11px]">3板</div>
                <div className="text-[var(--text-primary)] font-semibold">{tiers.third_board}</div>
              </div>
              <div className="rounded-[4px] bg-[var(--surface-card)] py-1 border border-[var(--border-subtle)]">
                <div className="text-[var(--text-secondary)] text-[11px]">4板+</div>
                <div className="text-[var(--text-primary)] font-semibold">{tiers.high_board}</div>
              </div>
            </div>
          )}
          <div className="mt-2.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-primary)] truncate">
            <span className="text-[var(--quant-up)] font-medium">前排标杆: </span>
            {leaders.length > 0 ? leaders.join(" · ") : "暂无连板高标"}
          </div>
        </div>

        {/* 指标 2: 空头跌停与深跌亏钱效应 */}
        <div className="p-3.5 rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-secondary)] font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--quant-down)]" aria-hidden="true" />
              跌停与亏钱效应
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-[4px] font-mono font-semibold border ${
                limitDown > 15
                  ? "bg-[var(--quant-down)]/20 text-[var(--quant-down)] border-[var(--quant-down)]/40"
                  : "bg-[var(--surface-card)] text-[var(--quant-down)] border-[var(--quant-down)]/25"
              }`}
            >
              {limitDown > 15 ? "空头杀跌" : "跌停受控"}
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div className="text-2xl font-semibold text-[var(--quant-down)] font-mono tabular-nums">
              {hasLive ? limitDown : "--"}
              <span className="text-xs font-normal text-[var(--text-secondary)] ml-1">家跌停</span>
            </div>
            <span className="text-xs text-[var(--text-secondary)] font-mono tabular-nums">
              深跌(&lt;-5%) {metrics?.deep_drop_count ?? 0} 家
            </span>
          </div>
          {metrics?.up_count !== undefined && metrics?.down_count !== undefined && (
            <div className="mt-2.5 space-y-1">
              <div className="flex justify-between text-xs font-mono tabular-nums">
                <span className="text-[var(--quant-up)] font-semibold">涨 {metrics.up_count}</span>
                <span className="text-[var(--quant-down)] font-semibold">跌 {metrics.down_count}</span>
              </div>
              <div className="w-full h-1.5 rounded-[4px] bg-[var(--surface-elevated)] overflow-hidden">
                <div
                  className="h-full bg-[var(--quant-up)] transition-all duration-300"
                  style={{ width: `${upRatioPct ?? 50}%` }}
                />
              </div>
            </div>
          )}
          <div className="mt-2.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-primary)] truncate">
            <span className="text-[var(--quant-down)] font-medium">风控研判: </span>
            {limitDown <= 15 ? "跌停较温和，严防高位退潮" : "跌停扩容，严禁接力防核按钮"}
          </div>
        </div>

        {/* 指标 3: 实时封板率与炸板率 */}
        <div className="p-3.5 rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-secondary)] font-medium flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[var(--quant-warn)]" aria-hidden="true" />
              封板率与炸板率
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-[4px] font-mono font-semibold border ${
                brokenRatio <= 22
                  ? "bg-[var(--quant-up)]/12 text-[var(--quant-up)] border-[var(--quant-up)]/30"
                  : "bg-[var(--quant-warn)]/12 text-[var(--quant-warn)] border-[var(--quant-warn)]/30"
              }`}
            >
              {brokenRatio <= 22 ? "封板坚挺" : "分歧炸板"}
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div
              className={`text-2xl font-semibold font-mono tabular-nums ${
                sealRate >= 75 ? "text-[var(--quant-up)]" : "text-[var(--text-primary)]"
              }`}
            >
              {hasLive ? `${sealRate}%` : "--"}
              <span className="text-xs font-normal text-[var(--text-secondary)] ml-1">封板</span>
            </div>
            <span className="text-xs text-[var(--text-secondary)] font-mono tabular-nums">
              炸板 {brokenRatio}% ({brokenCount}/{limitUp + brokenCount})
            </span>
          </div>
          <div className="mt-2.5 w-full bg-[var(--surface-elevated)] rounded-[4px] h-1.5 overflow-hidden">
            <div
              className="bg-[var(--quant-up)] h-full transition-all duration-300"
              style={{ width: `${Math.min(100, sealRate)}%` }}
            />
          </div>
          <div className="mt-2.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-primary)] truncate">
            <span className="text-[var(--text-primary)] font-medium">接力容错: </span>
            {brokenRatio <= 22 ? "触板封死率高，接力情绪良性" : "炸板增多，谨防冲高派发"}
          </div>
        </div>

        {/* 指标 4: 昨日同期 + 5日/10日量比 */}
        <div className="p-3.5 rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-secondary)] font-medium flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
              {hasSameTime ? `昨日同期 (${multiVol?.as_of_time})` : "多周期量能比"}
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-[4px] border font-mono font-semibold ${
                (hasSameTime ? sameTimeDiffPct : volumeDiffPct) >= 0
                  ? "bg-[var(--quant-up)]/12 text-[var(--quant-up)] border-[var(--quant-up)]/30"
                  : "bg-[var(--quant-down)]/12 text-[var(--quant-down)] border-[var(--quant-down)]/30"
              }`}
            >
              {(hasSameTime ? sameTimeDiffPct : volumeDiffPct) >= 0 ? "放量博弈" : "缩量整固"}
            </span>
          </div>

          <div className="mt-2 flex items-baseline justify-between gap-2">
            <div className="text-2xl font-semibold text-[var(--text-primary)] font-mono tabular-nums">
              {hasSameTime ? (
                <span className={sameTimeDiffPct >= 0 ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"}>
                  {sameTimeDiffPct >= 0 ? `+${sameTimeDiffPct}%` : `${sameTimeDiffPct}%`}
                </span>
              ) : (
                <>
                  {volumeRatio}
                  <span className="text-xs font-normal text-[var(--text-secondary)] ml-1">x (MA5)</span>
                </>
              )}
            </div>
            <div className="text-right font-mono tabular-nums text-xs leading-tight">
              {hasSameTime ? (
                <>
                  <div className={sameTimeDiffYi >= 0 ? "text-[var(--quant-up)] font-semibold" : "text-[var(--quant-down)] font-semibold"}>
                    {sameTimeDiffYi >= 0 ? `+${sameTimeDiffYi}` : sameTimeDiffYi}亿 较昨同期
                  </div>
                  <div className="text-[var(--text-secondary)]">
                    预计 <span className="text-[var(--text-primary)] font-semibold">{multiVol?.projected_full_yi}亿</span>
                  </div>
                </>
              ) : (
                <span className={volumeDiffPct >= 0 ? "text-[var(--quant-up)] font-semibold" : "text-[var(--quant-down)] font-semibold"}>
                  {volumeDiffPct >= 0 ? `+${volumeDiffPct}%` : `${volumeDiffPct}%`}
                </span>
              )}
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] grid grid-cols-3 gap-1 text-xs font-mono tabular-nums">
            <div className="bg-[var(--surface-card)] rounded-[4px] px-1.5 py-1 border border-[var(--border-subtle)] flex flex-col items-center">
              <span className="text-[var(--text-secondary)] text-[11px]">较昨全天</span>
              <span className={`font-semibold ${t1DiffPct >= 0 ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"}`}>
                {t1Ratio}x
              </span>
            </div>
            <div className="bg-[var(--surface-card)] rounded-[4px] px-1.5 py-1 border border-[var(--border-subtle)] flex flex-col items-center">
              <span className="text-[var(--text-secondary)] text-[11px]">5日量比</span>
              <span className={`font-semibold ${volumeDiffPct >= 0 ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"}`}>
                {volumeRatio}x
              </span>
            </div>
            <div className="bg-[var(--surface-card)] rounded-[4px] px-1.5 py-1 border border-[var(--border-subtle)] flex flex-col items-center">
              <span className="text-[var(--text-secondary)] text-[11px]">10日量比</span>
              <span className={`font-semibold ${ma10DiffPct >= 0 ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"}`}>
                {ma10Ratio}x
              </span>
            </div>
          </div>

          {dailySeries.length > 0 && (
            <div className="mt-2 flex items-end gap-1 h-5 pt-0.5" title="近10日两市全天/折算量能对比">
              {dailySeries.map((pt) => {
                const h = Math.max(15, Math.round((pt.volume_yi_shou / maxSeriesVol) * 100));
                return (
                  <div
                    key={pt.date}
                    title={`${pt.date}: ${pt.volume_yi_shou}亿手${pt.is_projected ? " (全天折算)" : ""}`}
                    className={`flex-1 rounded-t-[2px] transition-colors ${
                      pt.is_projected ? "bg-[var(--accent-tech)]" : "bg-[var(--border-hover)] hover:bg-[var(--border-active)]"
                    }`}
                    style={{ height: `${h}%` }}
                  />
                );
              })}
            </div>
          )}

          <div className="mt-1.5 text-xs text-[var(--text-secondary)] font-mono tabular-nums truncate">
            {hasSameTime
              ? `实盘 ${multiVol?.today_amount_yi}亿 / 昨同期 ${multiVol?.yesterday_same_time_yi}亿`
              : `折算 ${projectedVolYi}亿手 · 昨 ${yesterdayVolYi} · 5日均 ${ma5VolYi} · 10日均 ${ma10VolYi}`}
          </div>
        </div>
      </div>

      {/* 第二行：4 大独家量化雷达指标 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
              主线资金集聚度
            </span>
            <span className="text-xs px-2 py-0.5 rounded-[4px] bg-[var(--surface-card)] border border-[var(--border-default)] text-[var(--text-secondary)] font-mono">
              Top3 占比
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-semibold text-[var(--text-primary)] font-mono tabular-nums">{mainlinePct}%</div>
            <span className="text-xs text-[var(--quant-up)] font-mono font-semibold">
              {mainlinePct >= 35 ? "超强主线聚焦" : mainlinePct >= 28 ? "结构性抱团" : "分散轮动"}
            </span>
          </div>
          <div className="w-full bg-[var(--surface-elevated)] rounded-[4px] h-1.5 overflow-hidden">
            <div
              className="bg-[var(--accent-tech)] h-full transition-all duration-300"
              style={{ width: `${Math.min(100, (mainlinePct / 50) * 100)}%` }}
            />
          </div>
          <div className="text-xs text-[var(--text-primary)] truncate">
            <span className="text-[var(--text-secondary)]">吸金: </span>
            <span className="text-[var(--text-primary)] font-medium">{mainlineName}</span>
          </div>
          <div className="text-xs text-[var(--quant-up)] truncate font-medium">
            <span className="text-[var(--text-secondary)] font-normal">领涨: </span>
            {mainlineGainers}
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-snug truncate">{mainlineEval}</p>
        </div>

        <div className="p-3.5 rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--quant-down)]" aria-hidden="true" />
              高标核按钮风险指数
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-[4px] font-mono font-semibold border ${
                highRiskLevel === "LOW"
                  ? "bg-[var(--quant-down)]/12 text-[var(--quant-down)] border-[var(--quant-down)]/30"
                  : highRiskLevel === "MEDIUM"
                  ? "bg-[var(--quant-warn)]/12 text-[var(--quant-warn)] border-[var(--quant-warn)]/30"
                  : "bg-[var(--quant-up)]/12 text-[var(--quant-up)] border-[var(--quant-up)]/30"
              }`}
            >
              {highRiskLevel === "LOW" ? "低风险" : highRiskLevel === "MEDIUM" ? "中风险" : "高风险"}
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <div
              className={`text-2xl font-semibold font-mono tabular-nums ${
                highRiskLevel === "LOW"
                  ? "text-[var(--quant-down)]"
                  : highRiskLevel === "MEDIUM"
                  ? "text-[var(--quant-warn)]"
                  : "text-[var(--quant-up)]"
              }`}
            >
              {highRiskIndex}%
            </div>
            <span className="text-xs text-[var(--text-secondary)] font-mono">深跌强度</span>
          </div>
          <div className="w-full bg-[var(--surface-elevated)] rounded-[4px] h-1.5 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                highRiskLevel === "LOW"
                  ? "bg-[var(--quant-down)]"
                  : highRiskLevel === "MEDIUM"
                  ? "bg-[var(--quant-warn)]"
                  : "bg-[var(--quant-up)]"
              }`}
              style={{ width: `${Math.min(100, highRiskIndex)}%` }}
            />
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-snug line-clamp-2">{highRiskDesc}</p>
        </div>

        <div className="p-3.5 rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-[var(--quant-up)]" aria-hidden="true" />
              多空情绪温度计
            </span>
            <span className="text-xs px-2 py-0.5 rounded-[4px] bg-[var(--surface-card)] border border-[var(--border-default)] text-[var(--text-secondary)] font-mono">
              全景加权
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <div
              className={`text-2xl font-semibold font-mono tabular-nums flex items-baseline gap-0.5 ${
                temp >= 55 ? "text-[var(--quant-up)]" : temp >= 30 ? "text-[var(--quant-warn)]" : "text-[var(--quant-down)]"
              }`}
            >
              {temp}
              <span className="text-xs font-normal text-[var(--text-secondary)]">°C</span>
            </div>
            <span className="text-xs text-[var(--text-secondary)] font-mono">0°C ~ 100°C</span>
          </div>
          <div className="w-full bg-[var(--surface-elevated)] rounded-[4px] h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[var(--quant-down)] via-[#F59E0B] to-[var(--quant-up)] h-full transition-all duration-300"
              style={{ width: `${Math.min(100, temp)}%` }}
            />
          </div>
          <p className="text-xs text-[var(--text-primary)] leading-snug line-clamp-2 font-medium">{tempPhase}</p>
        </div>

        <div className="p-3.5 rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
              百亿中军护盘系数
            </span>
            <span className="text-xs px-2 py-0.5 rounded-[4px] bg-[var(--surface-card)] border border-[var(--border-default)] text-[var(--text-secondary)] font-mono">
              剪刀差
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <div
              className={`text-2xl font-semibold font-mono tabular-nums ${
                midCapDefense >= 0 ? "text-[var(--quant-up)]" : "text-[var(--quant-down)]"
              }`}
            >
              {midCapDefense >= 0 ? `+${midCapDefense}%` : `${midCapDefense}%`}
            </div>
            <span className="text-xs text-[var(--text-secondary)] font-mono">沪深300 vs 国证2000</span>
          </div>
          <div className="w-full bg-[var(--surface-elevated)] rounded-[4px] h-1.5 overflow-hidden">
            <div
              className="bg-[var(--cta-primary-bg)] h-full transition-all duration-300"
              style={{ width: `${Math.min(100, Math.abs(midCapDefense) * 50 + 20)}%` }}
            />
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-snug line-clamp-2">
            <span className="text-[var(--text-primary)] font-medium">结构研判: </span>
            {defenseStatus}
          </p>
        </div>
      </div>

      {/* 第三行：AI 动态全景量化研判 */}
      {aiSummary && (
        <div className="rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
            <div className="flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--border-default)] text-[var(--accent-tech)]">
                <Bot className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-[var(--text-primary)] flex flex-wrap items-center gap-2">
                <span>AI 盘口研判与量化纪律总结</span>
                <span className="text-xs px-2 py-0.5 rounded-[4px] bg-[var(--surface-card)] text-[var(--text-secondary)] border border-[var(--border-default)] font-mono">
                  多维实测推导
                </span>
              </span>
            </div>
            <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
              <span>动态交叉验证 · 拒绝假数据</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
            <div className="bg-[var(--surface-card)] p-3.5 rounded-[8px] border border-[var(--border-subtle)]">
              <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5 mb-1">
                <Activity className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                多周期量能真实研判
              </span>
              <p className="text-[var(--text-primary)] leading-relaxed">{aiSummary.volume_analysis}</p>
            </div>

            <div className="bg-[var(--surface-card)] p-3.5 rounded-[8px] border border-[var(--border-subtle)]">
              <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5 mb-1">
                <Gauge className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                多空温度与梯队情绪
              </span>
              <p className="text-[var(--text-primary)] leading-relaxed">{aiSummary.breadth_analysis}</p>
            </div>

            <div className="bg-[var(--surface-card)] p-3.5 rounded-[8px] border border-[var(--border-subtle)]">
              <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5 mb-1">
                <Scale className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                中军大盘与主线赛道
              </span>
              <p className="text-[var(--text-primary)] leading-relaxed">{aiSummary.defense_analysis}</p>
            </div>

            <div className="bg-[var(--surface-card)] p-3.5 rounded-[8px] border border-[var(--quant-up)]/30">
              <span className="font-semibold text-[var(--quant-up)] flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--quant-up)]" aria-hidden="true" />
                短线接力纪律与仓位指导
              </span>
              <p className="text-[var(--text-primary)] leading-relaxed">{aiSummary.tactical_guidance}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
