"use client";

interface QuantumRadar3DProps {
  score?: number;
  marketState?: string;
}

/**
 * 瑞士精密情绪仪表盘 (Swiss Precision Sentiment Arc & Telemetry Gauge)
 * 纯矢量 SVG 零帧损耗替代原 WebGL 雷达，保持完全相同的导出名称与 Props：
 * - 210° 精密刻度孤线与 21 道表盘刻线
 * - 严格遵守 A 股色彩映射与高对比度双主题自适应
 * - 零 Three.js 依赖、零 rAF 常驻循环、零鼠标全局监听
 */
export function QuantumRadar3D({
  score = 50,
  marketState = "震荡蓄势",
}: QuantumRadar3DProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const cx = 110;
  const cy = 92;
  const r = 68;
  const startDeg = 165;
  const sweepDeg = 210;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const arcPoint = (deg: number, radius = r) => ({
    x: cx + Math.cos(toRad(deg)) * radius,
    y: cy + Math.sin(toRad(deg)) * radius,
  });

  const buildArcPath = (fromPct: number, toPct: number, radius = r) => {
    const a1 = startDeg + (fromPct / 100) * sweepDeg;
    const a2 = startDeg + (toPct / 100) * sweepDeg;
    const p1 = arcPoint(a1, radius);
    const p2 = arcPoint(a2, radius);
    const largeArc = a2 - a1 > 180 ? 1 : 0;
    return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  };

  const needleDeg = startDeg + (clamped / 100) * sweepDeg;
  const needleTip = arcPoint(needleDeg, r - 12);

  const toneColor =
    clamped >= 65
      ? "var(--quant-up)"
      : clamped >= 35
      ? "var(--accent-gold)"
      : "var(--quant-down)";

  const zoneLabel =
    clamped >= 65 ? "进攻区" : clamped >= 35 ? "均衡区" : "防守区";

  return (
    <div className="relative w-full rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-3 pt-2.5 pb-2 select-none">
      <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)] mb-1">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: toneColor }}
            aria-hidden="true"
          />
          <span>SENTIMENT GAUGE · {zoneLabel}</span>
        </span>
        <span className="tabular-nums text-[var(--text-secondary)]">{clamped}/100</span>
      </div>

      <svg
        viewBox="0 0 220 112"
        className="w-full h-[96px] overflow-visible"
        role="img"
        aria-label={`市场情绪仪表盘 ${clamped} 分，状态 ${marketState}`}
      >
        {/* 21 Hairline Precision Degree Ticks */}
        {Array.from({ length: 21 }).map((_, i) => {
          const deg = startDeg + (i / 20) * sweepDeg;
          const isMajor = i % 5 === 0;
          const pIn = arcPoint(deg, r + 6);
          const pOut = arcPoint(deg, r + (isMajor ? 12 : 9));
          return (
            <line
              key={i}
              x1={pIn.x}
              y1={pIn.y}
              x2={pOut.x}
              y2={pOut.y}
              stroke="var(--border-hover)"
              strokeWidth={isMajor ? 1.3 : 0.8}
              strokeOpacity={isMajor ? 0.85 : 0.45}
            />
          );
        })}

        {/* Segmented Base Risk Track (Defensive / Neutral / Active) */}
        <path
          d={buildArcPath(0, 35)}
          fill="none"
          stroke="var(--quant-down)"
          strokeOpacity={0.25}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d={buildArcPath(35, 65)}
          fill="none"
          stroke="var(--accent-gold)"
          strokeOpacity={0.28}
          strokeWidth="6"
          strokeLinecap="butt"
        />
        <path
          d={buildArcPath(65, 100)}
          fill="none"
          stroke="var(--quant-up)"
          strokeOpacity={0.28}
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Active Progress Arc */}
        {clamped > 0 && (
          <path
            d={buildArcPath(0, clamped)}
            fill="none"
            stroke={toneColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
        )}

        {/* Inner Fine Hairline Ring */}
        <path
          d={buildArcPath(0, 100, r - 12)}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />

        {/* Calibrated Pointer Needle */}
        <line
          x1={cx}
          y1={cy}
          x2={needleTip.x}
          y2={needleTip.y}
          stroke="var(--text-primary)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx={needleTip.x} cy={needleTip.y} r="2.5" fill={toneColor} />
        <circle
          cx={cx}
          cy={cy}
          r="5"
          fill="var(--surface-card)"
          stroke="var(--text-primary)"
          strokeWidth="1.6"
        />

        {/* Regime Text Readout */}
        <text
          x={cx}
          y={cy + 16}
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="9.5"
          fontFamily="monospace"
          letterSpacing="0.8"
        >
          {marketState}
        </text>
      </svg>
    </div>
  );
}
