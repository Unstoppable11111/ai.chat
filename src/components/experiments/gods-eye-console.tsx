"use client";

import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Globe2,
  Maximize2,
  Minimize2,
  RotateCw,
  ExternalLink,
  SlidersHorizontal,
  Satellite,
  Compass,
  Navigation,
  Play,
  ShieldCheck,
} from "lucide-react";

interface GodsEyeConsoleProps {
  initialUrl?: string;
}

export function GodsEyeConsole({ initialUrl }: GodsEyeConsoleProps) {
  const defaultUrl =
    initialUrl ||
    process.env.NEXT_PUBLIC_GODS_EYE_URL ||
    "/apps/gods-eye/index.html?embed=1";

  const targetUrl = defaultUrl;
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  // 严格按需门控：用户明确点击「启动 3D 空间引擎」后才挂载 iframe 并请求 Cesium.js 与卫星瓦片
  const [engineState, setEngineState] = useState<"idle" | "loading" | "ready">("idle");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [showTips, setShowTips] = useState(false);

  const shouldMountIframe = engineState !== "idle";
  const isLoading = engineState === "loading";

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      try {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } catch {}
    } else {
      try {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } catch {}
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const handleLaunch = () => {
    if (engineState !== "idle") return;
    setEngineState("loading");
  };

  const handleReload = () => {
    setEngineState("loading");
    setIframeKey((prev) => prev + 1);
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col border border-sky-500/20 bg-[#090f1c] text-slate-100 shadow-[var(--shadow-panel)] transition-all duration-300 overflow-hidden ${
        isFullscreen
          ? "fixed inset-0 z-50 rounded-none h-screen w-screen"
          : "rounded-[24px] min-h-[580px] h-[76vh] w-full"
      }`}
    >
      {/* 顶部单层精密控制条（无冗余重复大标题） */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 bg-[#0d1527]/95 px-4 py-2.5 backdrop-blur-md z-10 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 border border-sky-400/30 text-sky-300">
            <Globe2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex items-center gap-2">
            <span className="text-xs font-semibold tracking-wide text-white truncate">
              3D 空间数字孪生视窗
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300 border border-emerald-500/25">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              多源 4K 卫星遥感
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setShowTips((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition cursor-pointer ${
              showTips
                ? "border-sky-400/50 bg-sky-500/15 text-sky-200"
                : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">图层与操作指引</span>
          </button>

          <button
            type="button"
            onClick={handleReload}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
            title="重载三维视窗"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">重载</span>
          </button>

          <a
            href={targetUrl.replace("?embed=1", "").replace("&embed=1", "")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-300 hover:bg-white/10 hover:text-white transition"
            title="独立窗口打开"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">独立窗口</span>
          </a>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1 text-xs font-medium text-sky-200 hover:bg-sky-500/25 transition cursor-pointer"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>退出</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>全屏</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 可折叠说明抽屉（仅按需展开，绝不常驻遮挡地球） */}
      <AnimatePresence>
        {showTips && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-white/10 bg-[#0d1527]/95 z-10 shrink-0"
          >
            <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <Satellite className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-white">多源 4K 卫星图源</div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    右上角可切换微软 Bing 航拍、Esri 全球高精遥感、高德卫星图与国家天地图影像。
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Navigation className="h-4 w-4 text-[#d4b47a] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-white">地名检索与快捷飞抵</div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    顶部支持输入全球城市/坐标检索，或一键飞往北京、上海、深圳、纽约、东京等焦点坐标。
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Compass className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-white">视角控制与按需渲染</div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    右侧按钮控制俯视/倾斜、正北复位与太阳真实晨昏线光照；静止时自动停止空转渲染以节能。
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D 地球主体视窗 */}
      <div className="relative flex-1 bg-[#080d1a] overflow-hidden">
        {/* 初始高质量静态地球封面（零 Cesium / 零瓦片预加载） */}
        {engineState === "idle" && (
          <div className="relative flex h-full w-full flex-col items-center justify-center px-5 py-8 text-center">
            {/* 深空坐标网格与极光辉光背景 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 50% 44%, rgba(56,189,248,0.16), transparent 54%), radial-gradient(circle at 72% 24%, rgba(212,180,122,0.10), transparent 42%), linear-gradient(rgba(148,163,184,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px)",
                backgroundSize: "100% 100%, 100% 100%, 40px 40px, 40px 40px",
              }}
            />

            <div className="relative z-10 flex max-w-xl flex-col items-center">
              {/* 矢量三维经纬地球仪与轨道环 */}
              <div className="relative mb-5 flex h-44 w-44 sm:h-52 sm:w-52 items-center justify-center">
                <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
                  <defs>
                    <radialGradient id="godsEyeStaticAtmosphere" cx="45%" cy="40%" r="55%">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.34" />
                      <stop offset="65%" stopColor="#0284c7" stopOpacity="0.12" />
                      <stop offset="100%" stopColor="#080d1a" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="godsEyeOrbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.7" />
                      <stop offset="50%" stopColor="#d4b47a" stopOpacity="0.65" />
                      <stop offset="100%" stopColor="#34d399" stopOpacity="0.4" />
                    </linearGradient>
                  </defs>
                  <circle cx="120" cy="120" r="98" fill="url(#godsEyeStaticAtmosphere)" />
                  <circle cx="120" cy="120" r="82" fill="rgba(9,17,34,0.72)" stroke="rgba(56,189,248,0.45)" strokeWidth="1.2" />
                  <ellipse cx="120" cy="120" rx="82" ry="26" fill="none" stroke="rgba(56,189,248,0.28)" strokeWidth="1" />
                  <ellipse cx="120" cy="120" rx="82" ry="54" fill="none" stroke="rgba(56,189,248,0.18)" strokeWidth="0.9" />
                  <ellipse cx="120" cy="120" rx="28" ry="82" fill="none" stroke="rgba(56,189,248,0.26)" strokeWidth="1" />
                  <ellipse cx="120" cy="120" rx="58" ry="82" fill="none" stroke="rgba(56,189,248,0.18)" strokeWidth="0.9" />
                  <line x1="38" y1="120" x2="202" y2="120" stroke="rgba(186,230,253,0.2)" strokeWidth="0.9" />
                  <line x1="120" y1="38" x2="120" y2="202" stroke="rgba(186,230,253,0.2)" strokeWidth="0.9" />
                  <ellipse
                    cx="120"
                    cy="120"
                    rx="106"
                    ry="38"
                    transform="rotate(-22 120 120)"
                    fill="none"
                    stroke="url(#godsEyeOrbitGrad)"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  {/* 焦点坐标点 */}
                  <circle cx="152" cy="96" r="4" fill="#d4b47a" />
                  <circle cx="152" cy="96" r="9" fill="none" stroke="rgba(212,180,122,0.45)" strokeWidth="1" />
                  <circle cx="86" cy="108" r="3" fill="#38bdf8" />
                  <circle cx="138" cy="144" r="2.8" fill="#34d399" />
                </svg>
                <span className="absolute -bottom-1 rounded-full border border-sky-400/30 bg-[#0d1527]/90 px-2.5 py-0.5 font-mono text-[10px] text-sky-300">
                  CESIUM 3D · STANDBY
                </span>
              </div>

              <h2 className="text-base sm:text-lg font-semibold tracking-tight text-white">
                全球空间数字孪生地球 · 按需装载引擎
              </h2>
              <p className="mt-2 max-w-md text-xs sm:text-[13px] leading-relaxed text-slate-300">
                为保证首屏极速开启，Cesium 3D 核心引擎（约 1.7 MB）与 4K 卫星遥感瓦片已延迟就绪，仅在您点击启动后加载。
              </p>

              {/* 影像源预览胶囊 */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-mono text-slate-300">
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1">Bing 4K 航拍</span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1">Esri 全球遥感</span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1">高德卫星</span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1">国家天地图</span>
              </div>

              <button
                type="button"
                onClick={handleLaunch}
                className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_8px_30px_rgba(56,189,248,0.35)] hover:bg-sky-300 active:scale-[0.99] transition cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>启动 3D 空间引擎</span>
              </button>

              <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>启动后保留全部图层切换、全球地名搜索与全屏遥测功能</span>
              </p>
            </div>
          </div>
        )}

        {/* 点击启动后挂载加载遮罩直至 iframe 就绪 */}
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#090f1c] z-20 text-center px-4">
            <div className="relative mb-4 flex h-20 w-20 items-center justify-center">
              <svg viewBox="0 0 80 80" className="h-20 w-20" aria-hidden="true">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(56,189,248,0.22)" strokeWidth="1" />
                <ellipse cx="40" cy="40" rx="34" ry="14" fill="none" stroke="rgba(56,189,248,0.35)" strokeWidth="1" />
                <ellipse cx="40" cy="40" rx="14" ry="34" fill="none" stroke="rgba(212,180,122,0.35)" strokeWidth="1" />
              </svg>
              <div className="absolute h-8 w-8 rounded-full border-2 border-sky-400/30 border-t-sky-300 animate-spin" />
            </div>
            <p className="text-sm font-semibold text-white">
              正在载入 Cesium 3D 卫星地球…
            </p>
            <p className="mt-1 text-xs text-slate-400">
              正在按需连接多源 4K 遥感瓦片与空间坐标系
            </p>
          </div>
        )}

        {shouldMountIframe && (
          <iframe
            key={iframeKey}
            src={targetUrl}
            className="h-full w-full border-0"
            onLoad={() => setEngineState("ready")}
            allow="fullscreen; geolocation"
            title="God's Eye View 3D Globe"
          />
        )}
      </div>

      {/* 简洁底部状态条 */}
      <div className="flex items-center justify-between border-t border-white/10 bg-[#080d1a] px-4 py-1.5 text-[11px] font-mono text-slate-400 shrink-0 z-10">
        <span className="truncate">CHEN TECH STUDIO · 3D SPATIAL TWIN · 114.05°E 22.54°N</span>
        <span
          className={`hidden sm:inline shrink-0 ${
            engineState === "ready"
              ? "text-emerald-400"
              : engineState === "loading"
              ? "text-sky-300"
              : "text-slate-300"
          }`}
        >
          {engineState === "ready"
            ? "● 按需渲染引擎运行中"
            : engineState === "loading"
            ? "◌ 正在挂载三维引擎…"
            : "○ 待机封面（零额外资源加载）"}
        </span>
      </div>
    </div>
  );
}
