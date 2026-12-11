"use client";

import { useState, useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ZiweiChart, Palace, Star, SiHua } from "@/lib/ziwei/types";
import { STEMS, BRANCHES, STAR_DESCRIPTIONS, PALACE_NAMES_ORDER } from "@/lib/ziwei/constants";
import { STAR_MASTER_ARCHIVE, BRANCH_ORGAN_MAP } from "@/lib/ziwei/db-analysis";
import {
  getSiHuaByStem,
  getDaXianSiHua,
  getLiuNianSiHua,
  getYearBranchIndex,
} from "@/lib/ziwei/sihua";
import {
  boshiShenName,
  suiQianShenName,
  jiangQianShenName,
} from "@/lib/ziwei/shier-shen";
import {
  Sparkles,
  Compass,
  Clock,
  Calendar,
  X,
  BookOpen,
  Flame,
  Eye,
} from "lucide-react";

const BRANCH_GRID_MAP: Record<
  number,
  { row: number; col: number; cx: number; cy: number; gridClass: string }
> = {
  5:  { row: 1, col: 1, cx: 12.5, cy: 12.5, gridClass: "col-start-1 row-start-1" }, // 巳
  6:  { row: 1, col: 2, cx: 37.5, cy: 12.5, gridClass: "col-start-2 row-start-1" }, // 午
  7:  { row: 1, col: 3, cx: 62.5, cy: 12.5, gridClass: "col-start-3 row-start-1" }, // 未
  8:  { row: 1, col: 4, cx: 87.5, cy: 12.5, gridClass: "col-start-4 row-start-1" }, // 申
  4:  { row: 2, col: 1, cx: 12.5, cy: 37.5, gridClass: "col-start-1 row-start-2" }, // 辰
  9:  { row: 2, col: 4, cx: 87.5, cy: 37.5, gridClass: "col-start-4 row-start-2" }, // 酉
  3:  { row: 3, col: 1, cx: 12.5, cy: 62.5, gridClass: "col-start-1 row-start-3" }, // 卯
  10: { row: 3, col: 4, cx: 87.5, cy: 62.5, gridClass: "col-start-4 row-start-3" }, // 戌
  2:  { row: 4, col: 1, cx: 12.5, cy: 87.5, gridClass: "col-start-1 row-start-4" }, // 寅
  1:  { row: 4, col: 2, cx: 37.5, cy: 87.5, gridClass: "col-start-2 row-start-4" }, // 丑
  0:  { row: 4, col: 3, cx: 62.5, cy: 87.5, gridClass: "col-start-3 row-start-4" }, // 子
  11: { row: 4, col: 4, cx: 87.5, cy: 87.5, gridClass: "col-start-4 row-start-4" }, // 亥
};

const SIHUA_BADGE_STYLE: Record<SiHua, string> = {
  禄: "bg-[#1f7a5c] text-white",
  权: "bg-[#b08d57] text-white",
  科: "bg-[#0b6bcb] text-white",
  忌: "bg-[#b83b2e] text-white",
};

const BRIGHTNESS_COLOR: Record<string, string> = {
  庙: "text-[#b08d57] dark:text-[#d4b47a] font-bold",
  旺: "text-[#b45309] dark:text-amber-400 font-bold",
  得: "text-[var(--accent-jade)] font-semibold",
  利: "text-teal-700 dark:text-teal-300",
  平: "text-[var(--text-muted)]",
  不: "text-[var(--text-muted)]",
  闲: "text-[var(--text-muted)]",
  陷: "text-[var(--accent-cinnabar)] font-semibold",
};

interface ZiweiChartBoardProps {
  chart: ZiweiChart;
  selectedBranch: number;
  onSelectBranch: (branch: number) => void;
  onAskPalaceAI: (palace: Palace) => void;
  onAskStarAI: (starName: string, palace: Palace) => void;
}

export function ZiweiChartBoard({
  chart,
  selectedBranch,
  onSelectBranch,
  onAskPalaceAI,
  onAskStarAI,
}: ZiweiChartBoardProps) {
  const reduceMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState<"mingpan" | "daxian" | "liunian">("mingpan");
  const [activeDaXianIdx, setActiveDaXianIdx] = useState<number>(() =>
    chart.currentDaXianIndex >= 0 ? chart.currentDaXianIndex : 0
  );
  const [liunianYear, setLiunianYear] = useState<number>(() => new Date().getFullYear());
  const [inspectingStar, setInspectingStar] = useState<{ star: Star; palace: Palace } | null>(null);
  const [mobileViewMode, setMobileViewMode] = useState<"palace" | "matrix">("palace");

  const sanFangBranches = useMemo(() => {
    const b = ((selectedBranch % 12) + 12) % 12;
    return {
      self: b,
      opposite: (b + 6) % 12,
      triad1: (b + 4) % 12,
      triad2: (b + 8) % 12,
    };
  }, [selectedBranch]);

  const natalSiHua = useMemo(() => getSiHuaByStem(chart.lunarInfo.yearStem), [chart.lunarInfo.yearStem]);

  const daXianSiHuaInfo = useMemo(() => {
    if (viewMode === "mingpan") return null;
    const idx =
      viewMode === "daxian"
        ? activeDaXianIdx
        : chart.daXians.findIndex((dx) => {
            const age = liunianYear - chart.lunarInfo.lunarYear + 1;
            return age >= dx.startAge && age <= dx.endAge;
          });
    if (idx < 0) return null;
    return getDaXianSiHua(chart, idx, liunianYear);
  }, [chart, viewMode, activeDaXianIdx, liunianYear]);

  const liuNianInfo = useMemo(() => {
    if (viewMode !== "liunian") return null;
    const sh = getLiuNianSiHua(liunianYear);
    const branch = getYearBranchIndex(liunianYear);
    return { ...sh, branch };
  }, [viewMode, liunianYear]);

  const anchorBranch = useMemo(() => {
    if (viewMode === "liunian" && liuNianInfo) return liuNianInfo.branch;
    if (viewMode === "daxian" && chart.daXians[activeDaXianIdx]) {
      return chart.daXians[activeDaXianIdx].palaceBranch;
    }
    return chart.lunarInfo.yearBranch;
  }, [viewMode, liuNianInfo, chart.daXians, activeDaXianIdx, chart.lunarInfo.yearBranch]);

  const getOverlayPalaceLabel = (palaceBranch: number): { daxian?: string; liunian?: string } => {
    const res: { daxian?: string; liunian?: string } = {};
    if (viewMode === "daxian" || viewMode === "liunian") {
      const dxIdx =
        viewMode === "daxian"
          ? activeDaXianIdx
          : chart.daXians.findIndex((dx) => {
              const age = liunianYear - chart.lunarInfo.lunarYear + 1;
              return age >= dx.startAge && age <= dx.endAge;
            });
      const dx = chart.daXians[dxIdx];
      if (dx) {
        const offset = (dx.palaceBranch - palaceBranch + 12) % 12;
        res.daxian = `大${PALACE_NAMES_ORDER[offset]?.replace("宫", "") || ""}`;
      }
    }
    if (viewMode === "liunian" && liuNianInfo) {
      const offset = (liuNianInfo.branch - palaceBranch + 12) % 12;
      res.liunian = `流${PALACE_NAMES_ORDER[offset]?.replace("宫", "") || ""}`;
    }
    return res;
  };

  const selectedPalace =
    chart.palaces.find((p) => p.branch === selectedBranch) || chart.palaces[0];

  return (
    <div className="space-y-4">
      {/* ─── TimeNav：本命 / 大限 / 流年 运限切换导航栏 ─── */}
      <div className="atelier-panel-warm rounded-[22px] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-full bg-[var(--surface-recessed)] border border-[var(--border-subtle)] p-1">
            {(
              [
                { id: "mingpan", label: "本命盘（先天格局）", icon: Compass },
                { id: "daxian", label: "大限盘（十年运限）", icon: Clock },
                { id: "liunian", label: "流年盘（太岁流转）", icon: Calendar },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setViewMode(tab.id);
                    if (tab.id === "mingpan") {
                      onSelectBranch(chart.mingGongBranch);
                    } else if (tab.id === "daxian") {
                      const targetDx = chart.daXians[activeDaXianIdx];
                      if (targetDx) onSelectBranch(targetDx.palaceBranch);
                    } else if (tab.id === "liunian") {
                      onSelectBranch(getYearBranchIndex(liunianYear));
                    }
                  }}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? "bg-[var(--surface-ink-brown)] text-[#faf8f3] shadow-xs font-semibold"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[var(--text-muted)] font-medium">生年四化：</span>
            {(["禄", "权", "科", "忌"] as SiHua[]).map((sh) => (
              <span
                key={sh}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-card)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)] border border-[var(--border-subtle)]"
              >
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${SIHUA_BADGE_STYLE[sh]}`}>
                  {sh}
                </span>
                <span>{natalSiHua[sh]}</span>
              </span>
            ))}
          </div>
        </div>

        {/* 大限选择条 */}
        {viewMode === "daxian" && (
          <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] mr-1">
              选择十年大限：
            </span>
            {chart.daXians.map((dx, idx) => {
              const isSelected = idx === activeDaXianIdx;
              const isCurrent = idx === chart.currentDaXianIndex;
              return (
                <button
                  key={`${dx.palaceBranch}-${dx.startAge}`}
                  type="button"
                  onClick={() => {
                    setActiveDaXianIdx(idx);
                    onSelectBranch(dx.palaceBranch);
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                    isSelected
                      ? "bg-[var(--surface-ink-brown)] text-[#faf8f3] border-[var(--accent-gold)] font-semibold"
                      : isCurrent
                      ? "bg-[var(--accent-gold)]/15 text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] border-[var(--accent-gold)]/45 font-semibold"
                      : "bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--accent-gold)]"
                  }`}
                >
                  {dx.startAge}–{dx.endAge}岁 · {dx.palaceName.replace("宫", "")}
                  {isCurrent ? " (当运)" : ""}
                </button>
              );
            })}
            {daXianSiHuaInfo && (
              <div className="ml-auto flex items-center gap-1.5 text-[11px] text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] bg-[var(--surface-card)] px-3 py-1 rounded-full border border-[var(--accent-gold)]/35">
                <span className="font-semibold">大限（{daXianSiHuaInfo.stemName}干）四化：</span>
                <span>禄[{daXianSiHuaInfo.transforms["禄"]}]</span>
                <span>权[{daXianSiHuaInfo.transforms["权"]}]</span>
                <span>科[{daXianSiHuaInfo.transforms["科"]}]</span>
                <span>忌[{daXianSiHuaInfo.transforms["忌"]}]</span>
              </div>
            )}
          </div>
        )}

        {/* 流年选择条 */}
        {viewMode === "liunian" && (
          <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                选择流年（太岁）：
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = liunianYear - 1;
                  setLiunianYear(next);
                  onSelectBranch(getYearBranchIndex(next));
                }}
                className="px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-default)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] cursor-pointer"
              >
                ← 上一年
              </button>
              <select
                value={liunianYear}
                onChange={(e) => {
                  const y = Number(e.target.value);
                  setLiunianYear(y);
                  onSelectBranch(getYearBranchIndex(y));
                }}
                className="rounded-full border border-[var(--accent-gold)]/60 bg-[var(--surface-card)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)]"
              >
                {Array.from({ length: 90 }, (_, i) => chart.birthInfo.year + i).map((yr) => {
                  const stem = STEMS[((yr - 4) % 10 + 10) % 10];
                  const branch = BRANCHES[((yr - 4) % 12 + 12) % 12];
                  const nominalAge = yr - chart.lunarInfo.lunarYear + 1;
                  return (
                    <option key={yr} value={yr}>
                      {yr}年（{stem}{branch}年 · 虚岁 {nominalAge} 岁）
                    </option>
                  );
                })}
              </select>
              <button
                type="button"
                onClick={() => {
                  const next = liunianYear + 1;
                  setLiunianYear(next);
                  onSelectBranch(getYearBranchIndex(next));
                }}
                className="px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-default)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] cursor-pointer"
              >
                下一年 →
              </button>
              <button
                type="button"
                onClick={() => {
                  const cur = new Date().getFullYear();
                  setLiunianYear(cur);
                  onSelectBranch(getYearBranchIndex(cur));
                }}
                className="px-3 py-1 rounded-full bg-[var(--surface-ink-brown)] text-[#faf8f3] text-xs font-medium hover:opacity-90 cursor-pointer"
              >
                回到今年 ({new Date().getFullYear()})
              </button>
            </div>

            {liuNianInfo && (
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--accent-tech)] bg-[var(--surface-card)] px-3 py-1 rounded-full border border-[var(--accent-tech)]/30">
                <span className="font-semibold">
                  {liunianYear}流年（{liuNianInfo.stemName}
                  {BRANCHES[liuNianInfo.branch]}）四化：
                </span>
                <span>流禄[{liuNianInfo.transforms["禄"]}]</span>
                <span>流权[{liuNianInfo.transforms["权"]}]</span>
                <span>流科[{liuNianInfo.transforms["科"]}]</span>
                <span>流忌[{liuNianInfo.transforms["忌"]}]</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── 移动端专属双视图切换 bar ─── */}
      <div className="flex items-center justify-between gap-2 md:hidden rounded-2xl border border-[color-mix(in_srgb,var(--accent-gold)_28%,var(--border-subtle))] bg-[var(--surface-ivory)] px-3.5 py-2 shadow-2xs">
        <span className="text-[11px] font-medium text-[var(--text-secondary)]">
          移动端排盘视图
        </span>
        <div className="inline-flex rounded-full bg-[var(--surface-recessed)] p-0.5 border border-[var(--border-subtle)] text-[11px]">
          <button
            type="button"
            onClick={() => setMobileViewMode("palace")}
            className={`px-3 py-1 rounded-full font-medium transition cursor-pointer ${
              mobileViewMode === "palace"
                ? "bg-[var(--surface-ink-brown)] text-[#faf8f3] font-semibold"
                : "text-[var(--text-secondary)]"
            }`}
          >
            星宫精览
          </button>
          <button
            type="button"
            onClick={() => setMobileViewMode("matrix")}
            className={`px-3 py-1 rounded-full font-medium transition cursor-pointer ${
              mobileViewMode === "matrix"
                ? "bg-[var(--surface-ink-brown)] text-[#faf8f3] font-semibold"
                : "text-[var(--text-secondary)]"
            }`}
          >
            4×4 全盘
          </button>
        </div>
      </div>

      {/* ─── 移动端：零横滑星宫精览模式 ─── */}
      {mobileViewMode === "palace" && (
        <div className="space-y-3 md:hidden">
          <div className="atelier-panel-warm rounded-[22px] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-ink-brown)] text-xs font-semibold text-[#d4b47a]">
                  天纪
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {chart.birthInfo.name || "命主"}
                    </span>
                    <span className="rounded-md bg-[var(--accent-gold)]/15 px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                      {chart.yinYangGender || (chart.birthInfo.gender === "male" ? "男命" : "女命")}
                    </span>
                    <span className="rounded-md bg-[var(--surface-ink-brown)] px-1.5 py-0.5 text-[10px] font-medium text-[#d4b47a]">
                      {chart.wuxingJuName}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                    {STEMS[chart.lunarInfo.yearStem]}
                    {BRANCHES[chart.lunarInfo.yearBranch]}年 · 虚岁 {chart.currentAge} · 命主 {chart.mingZhu || "-"}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-2.5">
                <span className="text-[10px] text-[var(--text-muted)] block">四柱八字</span>
                <span className="font-mono font-semibold text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                  {chart.lunarInfo.fourPillars?.join(" · ") || "-"}
                </span>
              </div>
              <div className="rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-2.5">
                <span className="text-[10px] text-[var(--text-muted)] block">农历生辰</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {chart.lunarInfo.isLeapMonth ? "闰" : ""}
                  {Math.abs(chart.lunarInfo.lunarMonth)}月{chart.lunarInfo.lunarDay}日 · {BRANCHES[chart.birthInfo.hour]}时
                </span>
              </div>
            </div>
          </div>

          {/* 十二宫快选触控矩阵 (3x4) */}
          <div className="grid grid-cols-3 gap-2">
            {chart.palaces.map((palace) => {
              const isSelected = palace.branch === sanFangBranches.self;
              const isOpposite = palace.branch === sanFangBranches.opposite;
              const isTriad =
                palace.branch === sanFangBranches.triad1 ||
                palace.branch === sanFangBranches.triad2;
              const majors = palace.stars.filter((s) => s.type === "major");
              return (
                <button
                  key={`m-${palace.branch}`}
                  type="button"
                  onClick={() => onSelectBranch(palace.branch)}
                  className={`rounded-2xl border p-2.5 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "border-[var(--accent-gold)] bg-[var(--accent-gold)]/12 ring-2 ring-[var(--accent-gold)]/25"
                      : isOpposite
                      ? "border-[var(--accent-cinnabar)]/55 bg-[var(--accent-cinnabar)]/[0.06]"
                      : isTriad
                      ? "border-[var(--accent-gold)]/45 bg-[var(--accent-gold)]/[0.06]"
                      : "border-[var(--border-subtle)] bg-[var(--surface-card)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {palace.name}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      {STEMS[palace.stem]}
                      {BRANCHES[palace.branch]}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] text-[var(--accent-cinnabar)] dark:text-[var(--accent-gold)] truncate">
                    {majors.length > 0 ? majors.map((s) => s.name).join(" ") : `借${palace.borrowedStars?.join("") || "对宫"}`}
                  </p>
                  {(isSelected || isOpposite || isTriad) && (
                    <span className="mt-1 inline-block text-[9px] font-medium text-[var(--text-muted)]">
                      {isSelected ? "● 本宫" : isOpposite ? "◎ 对宫" : "△ 三合"}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* 当前聚焦宫位详尽星曜卡片 */}
          {selectedPalace && (
            <div className="atelier-panel-warm rounded-[22px] p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                    <span>【{selectedPalace.name}】</span>
                    <span className="font-mono text-xs text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                      {STEMS[selectedPalace.stem]}
                      {BRANCHES[selectedPalace.branch]}宫
                    </span>
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    三方四正：{chart.palaces.find((p) => p.branch === sanFangBranches.opposite)?.name} ·{" "}
                    {chart.palaces.find((p) => p.branch === sanFangBranches.triad1)?.name} ·{" "}
                    {chart.palaces.find((p) => p.branch === sanFangBranches.triad2)?.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onAskPalaceAI(selectedPalace)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface-ink-brown)] px-3 py-1.5 text-[11px] font-medium text-[#faf8f3] cursor-pointer"
                >
                  <Sparkles className="h-3 w-3 text-[#d4b47a]" aria-hidden="true" />
                  <span>AI 精批</span>
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-medium text-[var(--text-muted)]">主星与辅煞星曜（点击星名查《天纪》星解）</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedPalace.stars.map((star) => (
                    <button
                      key={`ms-${star.name}`}
                      type="button"
                      onClick={() => setInspectingStar({ star, palace: selectedPalace })}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium cursor-pointer ${
                        star.type === "major"
                          ? "border-[var(--accent-gold)]/45 bg-[var(--surface-card)] text-[var(--accent-cinnabar)] dark:text-[#f1efe9]"
                          : star.type === "lucky"
                          ? "border-[var(--accent-jade)]/30 bg-[var(--accent-jade)]/10 text-[var(--accent-jade)]"
                          : star.type === "sha"
                          ? "border-[var(--accent-cinnabar)]/30 bg-[var(--accent-cinnabar)]/10 text-[var(--accent-cinnabar)]"
                          : "border-[var(--border-subtle)] bg-[var(--surface-recessed)] text-[var(--text-secondary)]"
                      }`}
                    >
                      <span>{star.name}</span>
                      {star.brightnessRaw && (
                        <span className="text-[10px] opacity-75">{star.brightnessRaw}</span>
                      )}
                      {star.siHua && (
                        <span className={`rounded px-1 text-[9px] font-bold ${SIHUA_BADGE_STYLE[star.siHua]}`}>
                          {star.siHua}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── 传统 4×4 十二宫紫微斗数排盘矩阵 ─── */}
      <div
        className={`atelier-panel-warm relative rounded-[28px] p-2.5 sm:p-4 shadow-[var(--shadow-panel)] overflow-x-auto ${
          mobileViewMode === "palace" ? "hidden md:block" : "block"
        }`}
      >
        <div className="relative min-w-[680px] grid grid-cols-4 grid-rows-4 gap-1.5 sm:gap-2">
          {/* SVG 三方四正飞线连接层 */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          >
            <defs>
              <linearGradient id="ziweiLineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#b08d57" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#b83b2e" stopOpacity="0.55" />
              </linearGradient>
            </defs>
            {(() => {
              const pSelf = BRANCH_GRID_MAP[sanFangBranches.self];
              const pOpp = BRANCH_GRID_MAP[sanFangBranches.opposite];
              const pT1 = BRANCH_GRID_MAP[sanFangBranches.triad1];
              const pT2 = BRANCH_GRID_MAP[sanFangBranches.triad2];
              if (!pSelf || !pOpp || !pT1 || !pT2) return null;
              return (
                <g>
                  <line
                    x1={pSelf.cx}
                    y1={pSelf.cy}
                    x2={pOpp.cx}
                    y2={pOpp.cy}
                    stroke="#b83b2e"
                    strokeWidth="0.45"
                    strokeDasharray="1.5 1"
                    strokeOpacity="0.55"
                  />
                  <polygon
                    points={`${pSelf.cx},${pSelf.cy} ${pT1.cx},${pT1.cy} ${pT2.cx},${pT2.cy}`}
                    fill="rgba(176, 141, 87, 0.045)"
                    stroke="url(#ziweiLineGrad)"
                    strokeWidth="0.45"
                  />
                  <circle cx={pSelf.cx} cy={pSelf.cy} r="1.15" fill="#b08d57" fillOpacity="0.88" />
                  <circle cx={pOpp.cx} cy={pOpp.cy} r="0.9" fill="#b83b2e" fillOpacity="0.82" />
                  <circle cx={pT1.cx} cy={pT1.cy} r="0.8" fill="#b08d57" fillOpacity="0.72" />
                  <circle cx={pT2.cx} cy={pT2.cy} r="0.8" fill="#b08d57" fillOpacity="0.72" />
                </g>
              );
            })()}
          </svg>

          {/* 中央天心太极中宫（占据 2x2） */}
          <div className="col-start-2 col-end-4 row-start-2 row-end-4 z-20 flex flex-col justify-between rounded-[20px] border border-[color-mix(in_srgb,var(--accent-gold)_30%,var(--border-subtle))] bg-[var(--surface-card)] p-4 sm:p-5 shadow-[var(--shadow-soft)]">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-ink-brown)] text-xs font-semibold text-[#d4b47a]">
                    天纪
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] flex flex-wrap items-center gap-1.5">
                      <span>{chart.birthInfo.name || "命主"}</span>
                      <span className="rounded-md bg-[var(--accent-gold)]/15 px-1.5 py-0.5 text-[11px] font-medium text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                        {chart.yinYangGender || (chart.birthInfo.gender === "male" ? "男命" : "女命")}
                      </span>
                      <span className="rounded-md bg-[var(--surface-ink-brown)] px-1.5 py-0.5 text-[11px] font-medium text-[#d4b47a]">
                        {chart.wuxingJuName}
                      </span>
                    </h3>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      公历 {chart.birthInfo.year}-{String(chart.birthInfo.month).padStart(2, "0")}-
                      {String(chart.birthInfo.day).padStart(2, "0")} · {BRANCHES[chart.birthInfo.hour]}时
                      {chart.birthInfo.city ? ` · ${chart.birthInfo.province || ""}${chart.birthInfo.city}` : ""}
                    </p>
                  </div>
                </div>

                <div className="text-right text-[11px] text-[var(--text-secondary)]">
                  <div>
                    命主：<strong className="text-[var(--text-primary)]">{chart.mingZhu || "-"}</strong> · 身主：
                    <strong className="text-[var(--text-primary)]">{chart.shenZhu || "-"}</strong>
                  </div>
                  <div className="font-mono">当前虚岁：{chart.currentAge} 岁</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[var(--surface-ivory)] border border-[var(--border-subtle)] p-2.5 text-xs">
                <div>
                  <span className="text-[10px] text-[var(--text-muted)] block">农历生辰（正月初一换年）</span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {STEMS[chart.lunarInfo.yearStem]}
                    {BRANCHES[chart.lunarInfo.yearBranch]}年{" "}
                    {chart.lunarInfo.isLeapMonth ? "闰" : ""}
                    {Math.abs(chart.lunarInfo.lunarMonth)}月{chart.lunarInfo.lunarDay}日
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--text-muted)] block">四柱八字（节气干支）</span>
                  <span className="font-mono font-semibold text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                    {chart.lunarInfo.fourPillars?.join(" · ") || "-"}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[color-mix(in_srgb,var(--accent-gold)_30%,var(--border-subtle))] bg-[var(--surface-ivory)] p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      聚焦：【{selectedPalace.name}】（{STEMS[selectedPalace.stem]}
                      {BRANCHES[selectedPalace.branch]}宫）
                    </span>
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    子午流注：{BRANCH_ORGAN_MAP[selectedPalace.branch]?.organ.split("（")[0]}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                  三方四正：对宫【
                  {chart.palaces.find((p) => p.branch === sanFangBranches.opposite)?.name}】、三合【
                  {chart.palaces.find((p) => p.branch === sanFangBranches.triad1)?.name} ·{" "}
                  {chart.palaces.find((p) => p.branch === sanFangBranches.triad2)?.name}】
                  {selectedPalace.isEmpty && selectedPalace.borrowedStars?.length
                    ? `（本宫借对宫${selectedPalace.borrowedStars.join("、")}）`
                    : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[var(--border-subtle)]">
              <div className="text-[11px] text-[var(--text-muted)]">
                点击<strong>宫位</strong>聚焦三方四正，点击<strong>星曜</strong>查阅星解
              </div>
              <button
                type="button"
                onClick={() => onAskPalaceAI(selectedPalace)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-ink-brown)] px-3.5 py-1.5 text-xs font-medium text-[#faf8f3] hover:opacity-90 transition cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#d4b47a]" aria-hidden="true" />
                <span>AI 精批【{selectedPalace.name}】</span>
              </button>
            </div>
          </div>

          {/* 十二地支宫位格 */}
          {chart.palaces.map((palace) => {
            const pos = BRANCH_GRID_MAP[palace.branch];
            if (!pos) return null;

            const isSelected = palace.branch === sanFangBranches.self;
            const isOpposite = palace.branch === sanFangBranches.opposite;
            const isTriad =
              palace.branch === sanFangBranches.triad1 ||
              palace.branch === sanFangBranches.triad2;

            const majorStars = palace.stars.filter((s) => s.type === "major");
            const luckyStars = palace.stars.filter((s) => s.type === "lucky");
            const shaStars = palace.stars.filter((s) => s.type === "sha");
            const minorStars = palace.stars.filter((s) => s.type === "minor");

            const overlayLabels = getOverlayPalaceLabel(palace.branch);
            const boshi = boshiShenName(
              chart.lunarInfo.yearStem,
              chart.birthInfo.gender,
              palace.branch
            );
            const suiqian = suiQianShenName(anchorBranch, palace.branch);
            const jiangqian = jiangQianShenName(anchorBranch, palace.branch);

            const getStarOverlaySiHua = (starName: string) => {
              const badges: { label: string; cls: string }[] = [];
              if (daXianSiHuaInfo) {
                (["禄", "权", "科", "忌"] as SiHua[]).forEach((sh) => {
                  if (daXianSiHuaInfo.transforms[sh] === starName) {
                    badges.push({ label: `大${sh}`, cls: "bg-[#b08d57] text-white" });
                  }
                });
              }
              if (liuNianInfo) {
                (["禄", "权", "科", "忌"] as SiHua[]).forEach((sh) => {
                  if (liuNianInfo.transforms[sh] === starName) {
                    badges.push({ label: `流${sh}`, cls: "bg-[#0b6bcb] text-white" });
                  }
                });
              }
              return badges;
            };

            return (
              <div
                key={palace.branch}
                onClick={() => onSelectBranch(palace.branch)}
                className={`${pos.gridClass} relative z-20 flex min-h-[160px] sm:min-h-[178px] flex-col justify-between rounded-2xl border p-2.5 transition-colors duration-150 cursor-pointer select-none ${
                  isSelected
                    ? "border-2 border-[var(--accent-gold)] bg-[var(--surface-card)] shadow-[var(--shadow-panel)] ring-2 ring-[var(--accent-gold)]/20"
                    : isOpposite
                    ? "border-[var(--accent-cinnabar)]/55 bg-[var(--accent-cinnabar)]/[0.04]"
                    : isTriad
                    ? "border-[var(--accent-gold)]/55 bg-[var(--accent-gold)]/[0.06]"
                    : "border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[var(--accent-gold)]/60"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="min-w-0 flex-1 flex flex-wrap items-center gap-1">
                      {majorStars.length > 0 ? (
                        majorStars.map((star) => {
                          const overBadges = getStarOverlaySiHua(star.name);
                          return (
                            <button
                              key={star.name}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setInspectingStar({ star, palace });
                              }}
                              className="group inline-flex items-center gap-0.5 rounded-md bg-[var(--surface-recessed)] hover:bg-[var(--accent-gold)]/20 px-1.5 py-0.5 text-xs font-semibold text-[var(--text-primary)] transition cursor-pointer"
                              title={`点击查看【${star.name}】《天纪》详解`}
                            >
                              <span className="text-[var(--accent-cinnabar)] group-hover:text-[var(--text-primary)]">
                                {star.name}
                              </span>
                              {star.brightnessRaw && (
                                <span
                                  className={`text-[10px] ${
                                    BRIGHTNESS_COLOR[star.brightnessRaw] || "text-[var(--text-muted)]"
                                  }`}
                                >
                                  {star.brightnessRaw}
                                </span>
                              )}
                              {star.siHua && (
                                <span
                                  className={`ml-0.5 rounded px-1 text-[10px] font-bold leading-tight ${
                                    SIHUA_BADGE_STYLE[star.siHua]
                                  }`}
                                >
                                  {star.siHua}
                                </span>
                              )}
                              {overBadges.map((b) => (
                                <span
                                  key={b.label}
                                  className={`ml-0.5 rounded px-1 text-[9px] font-bold leading-tight ${b.cls}`}
                                >
                                  {b.label}
                                </span>
                              ))}
                            </button>
                          );
                        })
                      ) : (
                        <span className="text-[11px] italic text-[var(--text-muted)]">
                          空宫（借{palace.borrowedStars?.join("") || "对宫"}）
                        </span>
                      )}
                    </div>

                    {isSelected && (
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--surface-ink-brown)] px-1.5 py-0.5 text-[9px] font-semibold text-[#d4b47a]">
                        本宫
                      </span>
                    )}
                    {isOpposite && (
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--accent-cinnabar)] px-1.5 py-0.5 text-[9px] font-semibold text-white">
                        对宫
                      </span>
                    )}
                    {isTriad && (
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--accent-gold)] px-1.5 py-0.5 text-[9px] font-semibold text-white">
                        三合
                      </span>
                    )}
                  </div>

                  {(luckyStars.length > 0 || shaStars.length > 0) && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {luckyStars.map((star) => {
                        const overBadges = getStarOverlaySiHua(star.name);
                        return (
                          <button
                            key={star.name}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setInspectingStar({ star, palace });
                            }}
                            className="inline-flex items-center gap-0.5 rounded bg-[var(--accent-jade)]/10 border border-[var(--accent-jade)]/25 px-1 py-0.2 text-[10px] font-medium text-[var(--accent-jade)] hover:bg-[var(--accent-jade)]/20 cursor-pointer"
                          >
                            <span>{star.name}</span>
                            {star.brightnessRaw && (
                              <span className="text-[9px] opacity-75">{star.brightnessRaw}</span>
                            )}
                            {star.siHua && (
                              <span
                                className={`rounded px-0.5 text-[9px] font-bold ${
                                  SIHUA_BADGE_STYLE[star.siHua]
                                }`}
                              >
                                {star.siHua}
                              </span>
                            )}
                            {overBadges.map((b) => (
                              <span
                                key={b.label}
                                className={`rounded px-0.5 text-[8px] font-bold ${b.cls}`}
                              >
                                {b.label}
                              </span>
                            ))}
                          </button>
                        );
                      })}
                      {shaStars.map((star) => (
                        <button
                          key={star.name}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInspectingStar({ star, palace });
                          }}
                          className="inline-flex items-center gap-0.5 rounded bg-[var(--accent-cinnabar)]/10 border border-[var(--accent-cinnabar)]/25 px-1 py-0.2 text-[10px] font-medium text-[var(--accent-cinnabar)] hover:bg-[var(--accent-cinnabar)]/20 cursor-pointer"
                        >
                          <span>{star.name}</span>
                          {star.brightnessRaw && (
                            <span className="text-[9px] opacity-75">{star.brightnessRaw}</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  {minorStars.length > 0 && (
                    <div className="flex flex-wrap gap-x-1.5 gap-y-0.5 text-[10px] text-[var(--text-muted)] leading-tight">
                      {minorStars.slice(0, 7).map((s) => (
                        <span key={s.name}>{s.name}</span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-1.5 pt-1.5 border-t border-[var(--border-subtle)] space-y-1">
                  <div className="flex items-center justify-between text-[9px] text-[var(--text-muted)]">
                    <span className="truncate">
                      {boshi} · {suiqian} · {jiangqian}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {overlayLabels.daxian && (
                        <span className="rounded bg-[var(--accent-gold)]/15 px-1 text-[9px] font-semibold text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                          {overlayLabels.daxian}
                        </span>
                      )}
                      {overlayLabels.liunian && (
                        <span className="rounded bg-[var(--accent-tech)]/15 px-1 text-[9px] font-semibold text-[var(--accent-tech)]">
                          {overlayLabels.liunian}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold text-[var(--text-secondary)]">
                      {STEMS[palace.stem]}
                      {BRANCHES[palace.branch]}
                    </span>

                    {palace.daXianAge && (
                      <span
                        className={`text-[10px] font-mono px-1.5 rounded ${
                          palace.isCurrentDaXian
                            ? "bg-[var(--surface-ink-brown)] text-[#d4b47a] font-semibold"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {palace.daXianAge[0]}–{palace.daXianAge[1]}
                      </span>
                    )}

                    <div className="flex items-center gap-1">
                      {palace.isShenGong && (
                        <span className="rounded bg-[var(--accent-cinnabar)] px-1 py-0.2 text-[9px] font-bold text-white">
                          身
                        </span>
                      )}
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-xs font-semibold ${
                          palace.isMingGong
                            ? "bg-[var(--surface-ink-brown)] text-[#faf8f3]"
                            : "bg-[var(--surface-recessed)] text-[var(--text-primary)]"
                        }`}
                      >
                        {palace.name}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── 星曜《天纪》详解弹窗 (Animated Modal) ─── */}
      <AnimatePresence>
        {inspectingStar && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setInspectingStar(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${inspectingStar.star.name} 详解`}
              initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-lg rounded-[24px] border border-[color-mix(in_srgb,var(--accent-gold)_35%,var(--border-default))] bg-[var(--surface-card)] p-6 shadow-[var(--shadow-lift)] space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xl font-semibold text-[var(--text-primary)]">
                      【{inspectingStar.star.name}】
                    </span>
                    {inspectingStar.star.brightnessRaw && (
                      <span className="rounded-full bg-[var(--accent-gold)]/15 px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                        亮度：{inspectingStar.star.brightnessRaw}
                      </span>
                    )}
                    {inspectingStar.star.siHua && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          SIHUA_BADGE_STYLE[inspectingStar.star.siHua]
                        }`}
                      >
                        生年化{inspectingStar.star.siHua}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    当前落入：{inspectingStar.palace.name}（
                    {STEMS[inspectingStar.palace.stem]}
                    {BRANCHES[inspectingStar.palace.branch]}宫）
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectingStar(null)}
                  aria-label="关闭星曜详情"
                  className="rounded-full p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-recessed)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {STAR_MASTER_ARCHIVE[inspectingStar.star.name] ? (
                <div className="space-y-3 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-[var(--surface-recessed)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]">
                      星系：{STAR_MASTER_ARCHIVE[inspectingStar.star.name].group}
                    </span>
                    <span className="rounded-full bg-[var(--surface-recessed)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]">
                      五行：{STAR_MASTER_ARCHIVE[inspectingStar.star.name].element}（
                      {STAR_MASTER_ARCHIVE[inspectingStar.star.name].yinYang}）
                    </span>
                    <span className="rounded-full bg-[var(--accent-gold)]/15 px-3 py-1 text-xs font-medium text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                      司职：{STAR_MASTER_ARCHIVE[inspectingStar.star.name].role}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-[var(--surface-ivory)] border border-[color-mix(in_srgb,var(--accent-gold)_30%,var(--border-subtle))] p-4 space-y-1.5">
                    <div className="font-semibold text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] flex items-center gap-1.5">
                      <Flame className="h-4 w-4" aria-hidden="true" />
                      <span>倪海厦《天纪》核心心法</span>
                    </div>
                    <p className="text-[var(--text-primary)] text-xs leading-relaxed">
                      {STAR_MASTER_ARCHIVE[inspectingStar.star.name].niTeaching}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[var(--surface-recessed)] border border-[var(--border-subtle)] p-4 space-y-1.5">
                    <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      <span>古籍原典断语</span>
                    </div>
                    <p className="text-[var(--text-secondary)] text-xs italic">
                      {STAR_MASTER_ARCHIVE[inspectingStar.star.name].classicQuote}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-3">
                      <span className="font-semibold text-[var(--text-primary)] block mb-0.5">事业特质</span>
                      <span>{STAR_MASTER_ARCHIVE[inspectingStar.star.name].careerTrait}</span>
                    </div>
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-3">
                      <span className="font-semibold text-[var(--text-primary)] block mb-0.5">财帛特质</span>
                      <span>{STAR_MASTER_ARCHIVE[inspectingStar.star.name].wealthTrait}</span>
                    </div>
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-3">
                      <span className="font-semibold text-[var(--text-primary)] block mb-0.5">婚恋情感</span>
                      <span>{STAR_MASTER_ARCHIVE[inspectingStar.star.name].loveTrait}</span>
                    </div>
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-3">
                      <span className="font-semibold text-[var(--text-primary)] block mb-0.5">中医脏腑关联</span>
                      <span>{STAR_MASTER_ARCHIVE[inspectingStar.star.name].healthOrgan}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 text-xs text-[var(--text-secondary)]">
                  <p>
                    <strong className="text-[var(--text-primary)]">{inspectingStar.star.name}</strong>{" "}
                    为紫微斗数中的重要辅曜/杂曜，当前落入【{inspectingStar.palace.name}】，与本宫主星及三方四正共同作用。
                  </p>
                  {STAR_DESCRIPTIONS[inspectingStar.star.name] && (
                    <p>
                      关键词：{STAR_DESCRIPTIONS[inspectingStar.star.name].keywords} · 五行：
                      {STAR_DESCRIPTIONS[inspectingStar.star.name].element}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setInspectingStar(null)}
                  className="rounded-full px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-recessed)] cursor-pointer"
                >
                  关闭
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const { star, palace } = inspectingStar;
                    setInspectingStar(null);
                    onAskStarAI(star.name, palace);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-ink-brown)] px-4 py-2 text-xs font-semibold text-[#faf8f3] hover:opacity-90 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#d4b47a]" aria-hidden="true" />
                  <span>AI 结合本盘精批【{inspectingStar.star.name}】</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
