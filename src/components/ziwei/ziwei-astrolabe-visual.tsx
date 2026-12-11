"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useInViewport, usePageVisible } from "@/components/motion/studio-motion";

const BRANCH_LABELS = [
  { name: "午", hour: "11-13时 · 离火" },
  { name: "未", hour: "13-15时 · 坤土" },
  { name: "申", hour: "15-17时 · 申金" },
  { name: "酉", hour: "17-19时 · 兑金" },
  { name: "戌", hour: "19-21时 · 乾土" },
  { name: "亥", hour: "21-23时 · 亥水" },
  { name: "子", hour: "23-01时 · 坎水" },
  { name: "丑", hour: "01-03时 · 艮土" },
  { name: "寅", hour: "03-05时 · 寅木" },
  { name: "卯", hour: "05-07时 · 震木" },
  { name: "辰", hour: "07-09时 · 巽土" },
  { name: "巳", hour: "09-11时 · 巳火" },
] as const;

/**
 * 原创现代东方天文精密星盘主视觉（纯 SVG + 十二地支交互悬停/点击读数，零模糊滤镜，离屏静止）
 */
export function ZiweiAstrolabeVisual() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInViewport(wrapRef);
  const visible = usePageVisible();
  const animate = !reduceMotion && inView && visible;
  const displayIdx = hoveredIdx ?? selectedIdx;
  const activeBranch = displayIdx !== null ? BRANCH_LABELS[displayIdx] : null;

  return (
    <div
      ref={wrapRef}
      className="relative w-full max-w-[330px] sm:max-w-[360px] aspect-square flex items-center justify-center select-none"
      aria-label="天纪十二宫天文精密星盘"
    >
      {/* Subtle static warm radial aureole */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(176,141,87,0.16)_0%,rgba(176,141,87,0.03)_55%,transparent_75%)]"
      />

      <svg
        viewBox="0 0 360 360"
        className="h-full w-full overflow-visible"
        role="img"
        aria-label="天纪十二宫天文精密星盘"
      >
        {/* Outer Meridian & Degree Ticks */}
        <g className="pointer-events-none">
          <circle
            cx="180"
            cy="180"
            r="164"
            fill="none"
            stroke="var(--accent-gold)"
            strokeOpacity="0.34"
            strokeWidth="1"
          />
          <circle
            cx="180"
            cy="180"
            r="152"
            fill="none"
            stroke="var(--accent-bronze)"
            strokeOpacity="0.24"
            strokeWidth="0.8"
            strokeDasharray="2 4"
          />
          <circle
            cx="180"
            cy="180"
            r="128"
            fill="none"
            stroke="var(--border-default)"
            strokeWidth="1"
          />
        </g>

        {/* Rotating Celestial Orbit Ring */}
        <g
          className={
            animate
              ? "pointer-events-none origin-center animate-[spin_90s_linear_infinite]"
              : "pointer-events-none"
          }
          style={{ transformOrigin: "180px 180px" }}
        >
          {Array.from({ length: 24 }).map((_, idx) => {
            const angle = (idx * 15 * Math.PI) / 180;
            const r1 = idx % 2 === 0 ? 156 : 159;
            const r2 = 164;
            return (
              <line
                key={idx}
                x1={180 + Math.cos(angle) * r1}
                y1={180 + Math.sin(angle) * r1}
                x2={180 + Math.cos(angle) * r2}
                y2={180 + Math.sin(angle) * r2}
                stroke="var(--accent-gold)"
                strokeOpacity={idx % 2 === 0 ? 0.62 : 0.3}
                strokeWidth={idx % 2 === 0 ? 1.2 : 0.8}
              />
            );
          })}
          {/* Planetary orbital markers */}
          <circle cx="332" cy="180" r="3.5" fill="var(--accent-gold)" />
          <circle cx="180" cy="28" r="3" fill="var(--accent-cinnabar)" />
          <circle cx="72" cy="287" r="2.5" fill="var(--accent-jade)" />
        </g>

        {/* Inner Star Orbit & San-Fang-Si-Zheng Triad */}
        <g
          className={
            animate
              ? "pointer-events-none origin-center animate-[spin_60s_linear_infinite_reverse]"
              : "pointer-events-none"
          }
          style={{ transformOrigin: "180px 180px" }}
        >
          <ellipse
            cx="180"
            cy="180"
            rx="106"
            ry="68"
            transform="rotate(-24 180 180)"
            fill="none"
            stroke="var(--accent-gold)"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
          <ellipse
            cx="180"
            cy="180"
            rx="106"
            ry="68"
            transform="rotate(36 180 180)"
            fill="none"
            stroke="var(--accent-bronze)"
            strokeOpacity="0.25"
            strokeWidth="0.9"
            strokeDasharray="3 4"
          />
        </g>

        {/* Triad Geometry, Meridian Axes & Core Meridian Plate */}
        <g className="pointer-events-none">
          <polygon
            points="180,76 270,232 90,232"
            fill="rgba(176,141,87,0.05)"
            stroke="var(--accent-gold)"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <line x1="180" y1="62" x2="180" y2="298" stroke="var(--accent-cinnabar)" strokeOpacity="0.35" strokeDasharray="2 3" />
          <line x1="62" y1="180" x2="298" y2="180" stroke="var(--border-default)" strokeDasharray="2 3" />

          <circle
            cx="180"
            cy="180"
            r="48"
            fill="var(--surface-card)"
            stroke="var(--accent-gold)"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          <circle cx="180" cy="180" r="40" fill="none" stroke="var(--border-subtle)" strokeWidth="0.8" />

          {/* Pure-vector double-ring Triad vertices */}
          <circle cx="180" cy="76" r="6" fill="rgba(184,59,46,0.16)" />
          <circle cx="180" cy="76" r="3.4" fill="var(--accent-cinnabar)" />
          <circle cx="270" cy="232" r="5.5" fill="rgba(176,141,87,0.18)" />
          <circle cx="270" cy="232" r="3" fill="var(--accent-gold)" />
          <circle cx="90" cy="232" r="5.5" fill="rgba(176,141,87,0.18)" />
          <circle cx="90" cy="232" r="3" fill="var(--accent-gold)" />

          <text
            x="180"
            y="175"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="14"
            fontWeight="600"
            letterSpacing="2"
          >
            {activeBranch ? `${activeBranch.name}宫星位` : "天纪星盘"}
          </text>
          <text
            x="180"
            y="194"
            textAnchor="middle"
            fill="var(--accent-bronze)"
            fontSize="8.5"
            fontFamily="monospace"
            letterSpacing="1.2"
          >
            {activeBranch ? activeBranch.hour : "TRUE SOLAR TIME"}
          </text>
        </g>

        {/* Topmost Interactive Twelve Earthly Branches Ring */}
        {BRANCH_LABELS.map((item, idx) => {
          const deg = idx * 30 - 90;
          const rad = (deg * Math.PI) / 180;
          const tx = 180 + Math.cos(rad) * 140;
          const ty = 180 + Math.sin(rad) * 140;
          const lx1 = 180 + Math.cos(rad + Math.PI / 12) * 128;
          const ly1 = 180 + Math.sin(rad + Math.PI / 12) * 128;
          const lx2 = 180 + Math.cos(rad + Math.PI / 12) * 152;
          const ly2 = 180 + Math.sin(rad + Math.PI / 12) * 152;
          const isHovered = displayIdx === idx;
          return (
            <g
              key={item.name}
              role="button"
              tabIndex={0}
              aria-label={`${item.name}宫星位 ${item.hour}`}
              className="cursor-pointer outline-none"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              onClick={() => setSelectedIdx((prev) => (prev === idx ? null : idx))}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedIdx((prev) => (prev === idx ? null : idx));
                }
              }}
            >
              <line
                x1={lx1}
                y1={ly1}
                x2={lx2}
                y2={ly2}
                stroke="var(--accent-gold)"
                strokeOpacity={isHovered ? 0.72 : 0.22}
                strokeWidth={isHovered ? 1.2 : 0.8}
                className="pointer-events-none"
              />
              <circle
                cx={tx}
                cy={ty}
                r="14"
                fill={isHovered ? "rgba(176,141,87,0.16)" : "rgba(0,0,0,0.001)"}
              />
              <text
                x={tx}
                y={ty + 4}
                textAnchor="middle"
                fill={isHovered ? "var(--accent-cinnabar)" : "var(--text-secondary)"}
                fontSize={isHovered ? "12.5" : "11"}
                fontWeight="600"
                className="pointer-events-none"
              >
                {item.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
