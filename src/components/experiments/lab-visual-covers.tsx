"use client";

import Image from "next/image";

/**
 * 为 9 个实验室各自提供专属视觉封面，确保视觉气质各异、无需等待大型 3D/WebGL 资源即可秒出。
 */
export function LabVisualCover({ id, compact = false }: { id: string; compact?: boolean }) {
  switch (id) {
    case "ziwei-studio":
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#faf6ee] dark:bg-[#191612] flex items-center justify-center">
          <div
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 50%, rgba(176,141,87,0.18), transparent 68%)",
            }}
          />
          <svg viewBox="0 0 280 180" className="h-full w-full" aria-hidden="true">
            <circle cx="140" cy="90" r="74" fill="none" stroke="#b08d57" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 4" />
            <circle cx="140" cy="90" r="56" fill="none" stroke="#8e6e46" strokeOpacity="0.45" strokeWidth="1" />
            <circle cx="140" cy="90" r="34" fill="none" stroke="#b08d57" strokeOpacity="0.65" strokeWidth="1.2" />
            <line x1="56" y1="90" x2="224" y2="90" stroke="#8e6e46" strokeOpacity="0.22" />
            <line x1="140" y1="8" x2="140" y2="172" stroke="#8e6e46" strokeOpacity="0.22" />
            <polygon points="140,34 188,118 92,118" fill="none" stroke="#b83b2e" strokeOpacity="0.45" strokeWidth="1" />
            <circle cx="196" cy="90" r="3.5" fill="#b08d57" />
            <circle cx="140" cy="34" r="3" fill="#b83b2e" />
            <circle cx="112" cy="112" r="2.5" fill="#1f7a5c" />
            <text x="140" y="94" textAnchor="middle" fill="#6b5233" fontSize="11" fontWeight="600">
              天纪星盘
            </text>
          </svg>
        </div>
      );

    case "image-studio":
      return (
        <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#f3f0ea] via-[#ebe5dc] to-[#dfd7cb] dark:from-[#1b1922] dark:to-[#131318] p-4 flex items-center justify-center">
          <div className="relative flex items-center gap-2.5">
            <div className="h-24 w-20 rounded-[12px] border border-black/10 dark:border-white/15 bg-gradient-to-br from-violet-500/25 via-fuchsia-400/20 to-amber-300/25 shadow-sm -rotate-3" />
            <div className="relative h-28 w-24 overflow-hidden rounded-[12px] border border-black/15 dark:border-white/20 shadow-md z-10 bg-[#14161c]">
              <Image
                src="/images/blog-covers/flux-synthesis.webp"
                alt="AI 创意视觉生成预览"
                fill
                loading={compact ? "lazy" : "eager"}
                className="object-cover"
                sizes="160px"
              />
            </div>
            <div className="h-24 w-16 rounded-[12px] border border-black/10 dark:border-white/15 bg-gradient-to-br from-sky-400/25 to-emerald-400/20 shadow-sm rotate-3" />
          </div>
        </div>
      );

    case "gods-eye":
      return (
        <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#0a1324] via-[#0e1b33] to-[#08101e] flex items-center justify-center">
          <svg viewBox="0 0 280 180" className="h-full w-full" aria-hidden="true">
            <defs>
              <radialGradient id="labEarthGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="140" cy="90" r="76" fill="url(#labEarthGlow)" />
            <circle cx="140" cy="90" r="56" fill="none" stroke="rgba(56,189,248,0.45)" strokeWidth="1.2" />
            <ellipse cx="140" cy="90" rx="56" ry="22" fill="none" stroke="rgba(56,189,248,0.3)" strokeWidth="1" />
            <ellipse cx="140" cy="90" rx="24" ry="56" fill="none" stroke="rgba(56,189,248,0.28)" strokeWidth="1" />
            <path d="M52 120 Q 140 24 228 64" fill="none" stroke="#d4b47a" strokeWidth="1.2" strokeDasharray="3 4" />
            <circle cx="172" cy="57" r="3.5" fill="#d4b47a" />
            <circle cx="112" cy="82" r="3" fill="#34d399" />
            <text x="14" y="24" fill="rgba(186,230,253,0.7)" fontSize="9" fontFamily="monospace">
              22.54°N · 114.05°E
            </text>
          </svg>
        </div>
      );

    case "fluid-lab":
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#0c111e]">
          <Image
            src="/images/studio-previews/lab-fluid.png"
            alt="霓虹流体与粒子动力学预览"
            fill
            loading="lazy"
            className="object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 92vw, 380px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c111e]/80 via-transparent to-transparent" />
        </div>
      );

    case "cyber-hack":
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#090f0e] p-4 font-mono text-[10px] leading-relaxed text-emerald-400/90 flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-500/60 border-b border-emerald-500/20 pb-1.5">
            <span>CRT // NODE-MATRIX</span>
            <span>READY</span>
          </div>
          <div className="space-y-1 my-auto py-2">
            <p>$ scan --subnet 192.168.10.0/24</p>
            <p className="text-cyan-300/90">&gt; NODE-01 [22, 80] · DEFENSE 30%</p>
            <p className="text-emerald-300/80">&gt; NODE-02 [443, 8080] · PROBED</p>
            <p className="text-amber-300/80">&gt; TRACE_LEVEL: 0%</p>
          </div>
          <div className="h-1 w-full rounded-full bg-emerald-500/20 overflow-hidden">
            <div className="h-full w-2/3 bg-emerald-400/75" />
          </div>
        </div>
      );

    case "ai-town":
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#0f172a]">
          <Image
            src="/images/studio-previews/lab-ai-town.png"
            alt="AI 智能体虚拟小镇预览"
            fill
            loading="lazy"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 92vw, 380px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>
      );

    case "geo-detective":
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#eef3f6] dark:bg-[#131a24] flex items-center justify-center">
          <svg viewBox="0 0 280 180" className="h-full w-full" aria-hidden="true">
            <g stroke="currentColor" className="text-slate-400/25" strokeWidth="0.8" fill="none">
              <line x1="0" y1="45" x2="280" y2="45" />
              <line x1="0" y1="90" x2="280" y2="90" />
              <line x1="0" y1="135" x2="280" y2="135" />
              <line x1="70" y1="0" x2="70" y2="180" />
              <line x1="140" y1="0" x2="140" y2="180" />
              <line x1="210" y1="0" x2="210" y2="180" />
            </g>
            <path
              d="M36 52 L72 44 L88 68 L62 82 Z M124 44 L175 38 L210 62 L192 92 L154 88 L136 118 L118 96 Z M205 110 L234 114 L238 136 L208 134 Z"
              className="fill-[#0b6bcb]/15 stroke-[#0b6bcb]/45"
              strokeWidth="1.2"
            />
            <path d="M138 60 Q 175 45 208 70" fill="none" stroke="#b83b2e" strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="138" cy="60" r="4" fill="#0b6bcb" />
            <circle cx="208" cy="70" r="4" fill="#b83b2e" />
          </svg>
        </div>
      );

    case "gesture-system":
      return (
        <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#141122] via-[#18172c] to-[#0e101c] flex items-center justify-center">
          <svg viewBox="0 0 280 180" className="h-full w-full" aria-hidden="true">
            <circle cx="140" cy="90" r="52" fill="none" stroke="rgba(167,139,250,0.35)" strokeWidth="1" strokeDasharray="2 4" />
            <circle cx="140" cy="90" r="32" fill="none" stroke="rgba(56,189,248,0.4)" strokeWidth="1" />
            {[
              [96, 68], [116, 48], [148, 42], [176, 56], [190, 86],
              [182, 118], [154, 136], [118, 134], [94, 110], [140, 90],
              [124, 78], [158, 80], [152, 108], [122, 106],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={idx === 9 ? 4 : 2.2}
                fill={idx % 2 === 0 ? "#a78bfa" : "#38bdf8"}
                opacity="0.88"
              />
            ))}
          </svg>
        </div>
      );

    case "pelican-arena":
    default:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[var(--surface-ivory)] p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)]">
            <span>BLIND EVAL · 5 MODELS</span>
            <span className="text-[var(--accent-amber)] font-semibold">SVG BENCHMARK</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 my-auto py-2">
            <div className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] p-2.5 text-center">
              <span className="block font-mono text-[10px] text-[var(--text-muted)]">MODEL A</span>
              <span className="mt-1 block text-xs font-semibold text-[var(--text-primary)]">机械连杆</span>
            </div>
            <div className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] p-2.5 text-center">
              <span className="block font-mono text-[10px] text-[var(--text-muted)]">MODEL B</span>
              <span className="mt-1 block text-xs font-semibold text-[var(--text-primary)]">情境动画</span>
            </div>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--surface-stone)] overflow-hidden flex">
            <div className="h-full w-1/2 bg-[var(--accent-tech)]" />
            <div className="h-full w-1/3 bg-[var(--accent-gold)]" />
          </div>
        </div>
      );
  }
}
