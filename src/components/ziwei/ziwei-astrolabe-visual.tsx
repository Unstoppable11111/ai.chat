"use client";

import { useRef } from "react";
import { useReducedMotion } from "motion/react";
import { useInViewport, usePageVisible } from "@/components/motion/studio-motion";

const BRANCH_LABELS = ["午", "未", "申", "酉", "戌", "亥", "子", "丑", "寅", "卯", "辰", "巳"];

/**
 * 原创现代东方天文精密星盘主视觉（纯 SVG + CSS 矢量旋转，离开视口或 prefers-reduced-motion 自动静止）
 */
export function ZiweiAstrolabeVisual() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInViewport(wrapRef);
  const visible = usePageVisible();
  const animate = !reduceMotion && inView && visible;

  return (
    <div
      ref={wrapRef}
      className="relative w-full max-w-[330px] sm:max-w-[360px] aspect-square flex items-center justify-center select-none"
      aria-label="天纪十二宫天文精密星盘"
    >
      {/* Subtle warm radial aureole */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(176,141,87,0.16)_0%,rgba(176,141,87,0.03)_55%,transparent_75%)]"
      />

      <svg viewBox="0 0 360 360" className="h-full w-full overflow-visible" aria-hidden="true">
        {/* Outer Meridian & Degree Ticks */}
        <circle
          cx="180"
          cy="180"
          r="164"
          fill="none"
          stroke="var(--accent-gold)"
          strokeOpacity="0.32"
          strokeWidth="1"
        />
        <circle
          cx="180"
          cy="180"
          r="152"
          fill="none"
          stroke="var(--accent-bronze)"
          strokeOpacity="0.22"
          strokeWidth="0.8"
          strokeDasharray="2 4"
        />

        {/* Rotating Celestial Orbit Ring */}
        <g
          className={animate ? "origin-center animate-[spin_90s_linear_infinite]" : ""}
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
                strokeOpacity={idx % 2 === 0 ? 0.6 : 0.3}
                strokeWidth={idx % 2 === 0 ? 1.2 : 0.8}
              />
            );
          })}
          {/* Planetary orbital markers */}
          <circle cx="332" cy="180" r="3.5" fill="var(--accent-gold)" />
          <circle cx="180" cy="28" r="3" fill="var(--accent-cinnabar)" />
          <circle cx="72" cy="287" r="2.5" fill="var(--accent-jade)" />
        </g>

        {/* Twelve Earthly Branches Ring */}
        <circle
          cx="180"
          cy="180"
          r="128"
          fill="none"
          stroke="var(--border-default)"
          strokeWidth="1"
        />
        {BRANCH_LABELS.map((label, idx) => {
          const deg = idx * 30 - 90;
          const rad = (deg * Math.PI) / 180;
          const tx = 180 + Math.cos(rad) * 140;
          const ty = 180 + Math.sin(rad) * 140;
          const lx1 = 180 + Math.cos(rad + Math.PI / 12) * 128;
          const ly1 = 180 + Math.sin(rad + Math.PI / 12) * 128;
          const lx2 = 180 + Math.cos(rad + Math.PI / 12) * 152;
          const ly2 = 180 + Math.sin(rad + Math.PI / 12) * 152;
          return (
            <g key={label}>
              <line
                x1={lx1}
                y1={ly1}
                x2={lx2}
                y2={ly2}
                stroke="var(--accent-gold)"
                strokeOpacity="0.22"
                strokeWidth="0.8"
              />
              <text
                x={tx}
                y={ty + 4}
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontSize="11"
                fontWeight="600"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Inner Star Orbit & San-Fang-Si-Zheng Triad */}
        <g
          className={animate ? "origin-center animate-[spin_60s_linear_infinite_reverse]" : ""}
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

        {/* Triad Geometry & Meridian Axes */}
        <polygon
          points="180,76 270,232 90,232"
          fill="rgba(176,141,87,0.05)"
          stroke="var(--accent-gold)"
          strokeOpacity="0.52"
          strokeWidth="1"
        />
        <line x1="180" y1="62" x2="180" y2="298" stroke="var(--accent-cinnabar)" strokeOpacity="0.35" strokeDasharray="2 3" />
        <line x1="62" y1="180" x2="298" y2="180" stroke="var(--border-default)" strokeDasharray="2 3" />

        {/* Core Meridian Plate */}
        <circle
          cx="180"
          cy="180"
          r="46"
          fill="var(--surface-card)"
          stroke="var(--accent-gold)"
          strokeOpacity="0.6"
          strokeWidth="1.2"
        />
        <circle cx="180" cy="180" r="38" fill="none" stroke="var(--border-subtle)" strokeWidth="0.8" />
        <circle cx="180" cy="76" r="3.5" fill="var(--accent-cinnabar)" />
        <circle cx="270" cy="232" r="3" fill="var(--accent-gold)" />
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
          天纪星盘
        </text>
        <text
          x="180"
          y="194"
          textAnchor="middle"
          fill="var(--accent-bronze)"
          fontSize="9"
          fontFamily="monospace"
          letterSpacing="1.5"
        >
          TRUE SOLAR TIME
        </text>
      </svg>
    </div>
  );
}
