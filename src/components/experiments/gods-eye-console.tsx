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
} from "lucide-react";
import { useInViewport } from "@/components/motion/studio-motion";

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
  const inView = useInViewport(containerRef, "200px");

  // 延迟加载 Cesium：确保首屏渲染先完成且进入视口后再加载 5.4MB Cesium 资源
  const [shouldMountIframe, setShouldMountIframe] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);
  const [showTips, setShowTips] = useState(false);

  useEffect(() => {
    if (!inView || shouldMountIframe) return;
    const timer = window.setTimeout(() => {
      setShouldMountIframe(true);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [inView, shouldMountIframe]);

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

  const handleReload = () => {
    setIsLoading(true);
    setShouldMountIframe(true);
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
      <div className="relative flex-1 bg-[#080d1a]">
        {(!shouldMountIframe || isLoading) && (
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
              {shouldMountIframe ? "正在载入 Cesium 3D 卫星地球…" : "空间视窗已就绪，正在延迟挂载三维引擎…"}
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
            onLoad={() => setIsLoading(false)}
            allow="fullscreen; geolocation"
            title="God's Eye View 3D Globe"
          />
        )}
      </div>

      {/* 简洁底部状态条 */}
      <div className="flex items-center justify-between border-t border-white/10 bg-[#080d1a] px-4 py-1.5 text-[11px] font-mono text-slate-400 shrink-0 z-10">
        <span className="truncate">CHEN TECH STUDIO · 3D SPATIAL TWIN · 114.05°E 22.54°N</span>
        <span className="hidden sm:inline text-emerald-400 shrink-0">● 按需渲染引擎已启用</span>
      </div>
    </div>
  );
}
