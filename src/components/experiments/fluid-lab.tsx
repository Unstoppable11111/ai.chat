"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Sparkles,
  Maximize2,
  Minimize2,
  Sliders,
  RotateCcw,
  Zap,
  Flame,
  Droplets,
  Play,
  Pause,
  X,
} from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { useInViewport, usePageVisible } from "@/components/motion/studio-motion";
import { cn } from "@/lib/utils";

interface ColorPalette {
  name: string;
  desc: string;
  colors: string[];
}

const PALETTES: ColorPalette[] = [
  { name: "深海丝绸", desc: "冷静邃蓝与银白微光", colors: ["#38BDF8", "#60A5FA", "#818CF8", "#E0F2FE"] },
  { name: "琥珀墨韵", desc: "东方香槟金与暖铜流沙", colors: ["#D4A955", "#C77D44", "#F59E0B", "#FEF3C7"] },
  { name: "极光青蓝", desc: "苍翠松石与浅青扩散", colors: ["#2DD4BF", "#06B6D4", "#34D399", "#CCFBF1"] },
  { name: "朱砂烟霞", desc: "温润朱红与暮紫余晖", colors: ["#F43F5E", "#FB7185", "#A855F7", "#FFE4E6"] },
  { name: "生光星云", desc: "薄荷微光与星河蓝紫", colors: ["#A78BFA", "#38BDF8", "#F472B6", "#EDE9FE"] },
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
  color: string;
}

export function FluidLab() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inViewport = useInViewport(containerRef);
  const pageVisible = usePageVisible();
  const reduceMotion = useReducedMotion();

  // 控制状态（通过 paramsRef 热读取，调节滑块与配色绝不清空或重建画布）
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [viscosity, setViscosity] = useState(0.96);
  const [particleDensity, setParticleDensity] = useState(12);
  const [vorticityStrength, setVorticityStrength] = useState(1.2);
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [fps, setFps] = useState(60);
  const [activeParticles, setActiveParticles] = useState(0);

  const particlesRef = useRef<Particle[]>([]);
  const sizeRef = useRef({ width: 960, height: 560, maxParticles: 1200 });
  const paramsRef = useRef({
    paletteIndex: 0,
    viscosity: 0.96,
    particleDensity: 12,
    vorticityStrength: 1.2,
    isPaused: false,
    activeLoop: true,
    reduceMotion: false,
  });

  useEffect(() => {
    paramsRef.current = {
      paletteIndex,
      viscosity,
      particleDensity,
      vorticityStrength,
      isPaused,
      activeLoop: inViewport && pageVisible && !isPaused,
      reduceMotion: Boolean(reduceMotion),
    };
  }, [paletteIndex, viscosity, particleDensity, vorticityStrength, isPaused, inViewport, pageVisible, reduceMotion]);

  // 桌面端默认打开控制面板，移动端默认收起，避免阻塞小屏视线
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (window.innerWidth >= 1024) {
        setShowControls(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // 同步全屏状态（包括 Esc 退出）
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  const pointerRef = useRef({
    x: 0,
    y: 0,
    prevX: 0,
    prevY: 0,
    vx: 0,
    vy: 0,
    isDown: false,
    colorStep: 0,
  });

  const pushParticleCapped = useCallback((pt: Particle) => {
    const arr = particlesRef.current;
    const cap = sizeRef.current.maxParticles;
    if (arr.length >= cap) {
      // 替换较老粒子保持上限
      arr[Math.floor(Math.random() * arr.length)] = pt;
      return;
    }
    arr.push(pt);
  }, []);

  const clearCanvas = useCallback(() => {
    particlesRef.current = [];
    setActiveParticles(0);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d", { alpha: false });
      if (ctx) {
        ctx.fillStyle = "#080c16";
        ctx.fillRect(0, 0, sizeRef.current.width, sizeRef.current.height);
      }
    }
  }, []);

  // 使用 CSS 逻辑尺寸计算坐标，避免 Retina 2x 屏偏移到画布外
  const triggerVortexBurst = useCallback(() => {
    const { width, height } = sizeRef.current;
    const cx = width / 2;
    const cy = height / 2;
    const currentColors = PALETTES[paramsRef.current.paletteIndex].colors;
    const burstCount = Math.min(260, Math.floor(sizeRef.current.maxParticles * 0.3));

    for (let i = 0; i < burstCount; i++) {
      const angle = (i / burstCount) * Math.PI * 2 * 3;
      const r = Math.random() * Math.min(width, height) * 0.14 + 8;
      const speed = Math.random() * 7 + 3.5;
      pushParticleCapped({
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        vx: -Math.sin(angle) * speed + (Math.random() - 0.5) * 1.8,
        vy: Math.cos(angle) * speed + (Math.random() - 0.5) * 1.8,
        age: 0,
        maxAge: Math.random() * 80 + 60,
        size: Math.random() * 3.5 + 1.8,
        color: currentColors[i % currentColors.length],
      });
    }
    setActiveParticles(particlesRef.current.length);
  }, [pushParticleCapped]);

  const triggerAntiGravity = useCallback(() => {
    const { width, height } = sizeRef.current;
    const currentColors = PALETTES[paramsRef.current.paletteIndex].colors;
    const count = Math.min(280, Math.floor(sizeRef.current.maxParticles * 0.35));

    for (let i = 0; i < count; i++) {
      pushParticleCapped({
        x: Math.random() * width,
        y: height - 12 - Math.random() * 36,
        vx: (Math.random() - 0.5) * 3.5,
        vy: -(Math.random() * 6.5 + 3.8),
        age: 0,
        maxAge: Math.random() * 95 + 65,
        size: Math.random() * 3.2 + 1.5,
        color: currentColors[i % currentColors.length],
      });
    }
    setActiveParticles(particlesRef.current.length);
  }, [pushParticleCapped]);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      void containerRef.current.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  }, []);

  // 画布仅初始化一次，生命周期内绝不随参数滑块重置
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let animId = 0;
    let frameCount = 0;
    let lastFpsTime = performance.now();

    const resizeCanvas = () => {
      const w = Math.max(300, container.clientWidth);
      const h = Math.max(360, container.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = {
        width: w,
        height: h,
        maxParticles: w < 768 ? 450 : 1200,
      };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#080c16";
      ctx.fillRect(0, 0, w, h);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // 初始投放一束柔和丝绸光粒子作为首屏静态/动效预览
    const seedColors = PALETTES[paramsRef.current.paletteIndex].colors;
    for (let i = 0; i < 90; i++) {
      const t = (i / 90) * Math.PI * 2;
      pushParticleCapped({
        x: sizeRef.current.width * 0.5 + Math.cos(t) * 85,
        y: sizeRef.current.height * 0.5 + Math.sin(t * 2) * 42,
        vx: -Math.sin(t) * 2.4,
        vy: Math.cos(t) * 2.4,
        age: 0,
        maxAge: 110,
        size: 3,
        color: seedColors[i % seedColors.length],
      });
    }

    const loop = () => {
      animId = requestAnimationFrame(loop);
      const cfg = paramsRef.current;
      if (!cfg.activeLoop) return;

      const w = sizeRef.current.width;
      const h = sizeRef.current.height;

      // 拖尾衰减
      ctx.fillStyle = "rgba(8, 12, 22, 0.14)";
      ctx.fillRect(0, 0, w, h);

      // 指针流体释放
      const p = pointerRef.current;
      const currentColors = PALETTES[cfg.paletteIndex].colors;
      const speed = Math.hypot(p.vx, p.vy);

      if (p.isDown || speed > 1.1) {
        const emitCount = p.isDown
          ? cfg.particleDensity * 2
          : Math.min(cfg.particleDensity, Math.floor(speed * 0.8));
        for (let i = 0; i < emitCount; i++) {
          p.colorStep += 0.05;
          const colorIdx = Math.floor(p.colorStep) % currentColors.length;
          const spreadAngle = Math.random() * Math.PI * 2;
          const spreadSpeed = Math.random() * (speed * 0.38 + 2);

          pushParticleCapped({
            x: p.x + (Math.random() - 0.5) * 14,
            y: p.y + (Math.random() - 0.5) * 14,
            vx: p.vx * 0.42 + Math.cos(spreadAngle) * spreadSpeed,
            vy: p.vy * 0.42 + Math.sin(spreadAngle) * spreadSpeed,
            age: 0,
            maxAge: Math.random() * 72 + 40,
            size: Math.random() * 3.8 + 1.4,
            color: currentColors[colorIdx],
          });
        }
      }

      p.vx *= 0.88;
      p.vy *= 0.88;

      // 物理更新 + O(1) swap-pop 清理死亡粒子
      const particles = particlesRef.current;
      ctx.globalCompositeOperation = "lighter";
      const motionFactor = cfg.reduceMotion ? 0.45 : 1;

      let i = 0;
      while (i < particles.length) {
        const pt = particles[i];
        pt.age++;

        if (pt.age >= pt.maxAge) {
          particles[i] = particles[particles.length - 1];
          particles.pop();
          continue;
        }

        const curlX = Math.sin(pt.y * 0.015) * cfg.vorticityStrength * motionFactor;
        const curlY = Math.cos(pt.x * 0.015) * cfg.vorticityStrength * motionFactor;
        pt.vx = (pt.vx + curlX * 0.15) * cfg.viscosity;
        pt.vy = (pt.vy + curlY * 0.15) * cfg.viscosity;

        pt.x += pt.vx;
        pt.y += pt.vy;

        if (pt.x < 0) {
          pt.x = 0;
          pt.vx *= -0.7;
        } else if (pt.x > w) {
          pt.x = w;
          pt.vx *= -0.7;
        }
        if (pt.y < 0) {
          pt.y = 0;
          pt.vy *= -0.7;
        } else if (pt.y > h) {
          pt.y = h;
          pt.vy *= -0.7;
        }

        const lifeRatio = 1 - pt.age / pt.maxAge;
        const radius = Math.max(0.5, pt.size * lifeRatio);

        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
        ctx.fill();

        if (i > 0 && i % 4 === 0) {
          const prevPt = particles[i - 1];
          const distSq = (pt.x - prevPt.x) ** 2 + (pt.y - prevPt.y) ** 2;
          if (distSq < 1500) {
            ctx.strokeStyle = pt.color;
            ctx.lineWidth = lifeRatio * 1.3;
            ctx.beginPath();
            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(prevPt.x, prevPt.y);
            ctx.stroke();
          }
        }
        i++;
      }

      ctx.globalCompositeOperation = "source-over";

      frameCount++;
      const now = performance.now();
      if (now - lastFpsTime >= 1000) {
        setFps(frameCount);
        setActiveParticles(particles.length);
        frameCount = 0;
        lastFpsTime = now;
      }
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [pushParticleCapped]);

  const handlePointerDown = (e: React.PointerEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const p = pointerRef.current;
    p.isDown = true;
    p.x = e.clientX - rect.left;
    p.y = e.clientY - rect.top;
    p.prevX = p.x;
    p.prevY = p.y;
    p.vx = 0;
    p.vy = 0;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const p = pointerRef.current;
    const nx = e.clientX - rect.left;
    const ny = e.clientY - rect.top;
    p.vx = nx - p.prevX;
    p.vy = ny - p.prevY;
    p.prevX = nx;
    p.prevY = ny;
    p.x = nx;
    p.y = ny;
  };

  const handlePointerUp = () => {
    pointerRef.current.isDown = false;
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full overflow-hidden select-none touch-none bg-[#080c16]",
        isFullscreen
          ? "fixed inset-0 z-50 h-screen"
          : "h-[540px] sm:h-[600px] lg:h-[640px] rounded-[24px] border border-[var(--border-subtle)] shadow-[var(--shadow-panel)]"
      )}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-full h-full cursor-crosshair block"
      />

      {/* 顶部极简玻璃控制条 */}
      <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <HoverPrefetchLink
            href="/experiments"
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/75 backdrop-blur-md border border-white/12 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white hover:border-sky-400/50 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">实验室</span>
          </HoverPrefetchLink>

          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900/75 backdrop-blur-md border border-white/12 px-3.5 py-1.5 text-xs font-mono text-sky-300">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span className="tabular-nums">{isPaused ? "PAUSED" : `${fps} FPS`}</span>
            <span className="text-white/25">|</span>
            <span className="tabular-nums text-slate-200">{activeParticles.toLocaleString()} 粒子</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={triggerVortexBurst}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/75 backdrop-blur-md border border-white/12 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-amber-200 hover:border-amber-400/40 transition-colors cursor-pointer"
            title="中心涡流爆发"
          >
            <Flame className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            <span className="hidden md:inline">中心涡流</span>
          </button>

          <button
            type="button"
            onClick={triggerAntiGravity}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/75 backdrop-blur-md border border-white/12 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-sky-200 hover:border-sky-400/40 transition-colors cursor-pointer"
            title="底部反重力升腾"
          >
            <Zap className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span className="hidden md:inline">反重力升腾</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPaused((v) => !v)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/75 backdrop-blur-md border border-white/12 text-slate-200 hover:text-white transition-colors cursor-pointer"
            aria-label={isPaused ? "恢复流体模拟" : "暂停流体模拟"}
            title={isPaused ? "继续" : "暂停"}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={clearCanvas}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/75 backdrop-blur-md border border-white/12 text-slate-200 hover:text-white transition-colors cursor-pointer"
            aria-label="清空画布"
            title="清空画布"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/75 backdrop-blur-md border border-white/12 text-slate-200 hover:text-white transition-colors cursor-pointer"
            aria-label={isFullscreen ? "退出全屏" : "全屏展示"}
            title="全屏切换"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setShowControls((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full backdrop-blur-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              showControls
                ? "bg-sky-500/25 border-sky-400/50 text-sky-200"
                : "bg-slate-900/75 border-white/12 text-slate-200 hover:text-white"
            )}
            aria-expanded={showControls}
            aria-label="切换物理参数抽屉"
          >
            <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">参数</span>
          </button>
        </div>
      </div>

      {/* 底部操作提示 */}
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 pointer-events-none max-w-[92%]">
        <div className="rounded-full bg-slate-950/75 backdrop-blur-md border border-white/10 px-4 py-1.5 text-[11px] text-slate-300 text-center truncate">
          划动鼠标或指尖激发流体丝绸光带 · 调参过程画布零重置
        </div>
      </div>

      {/* 可收起物理参数抽屉（调节任意滑块保持当前画布与粒子连续） */}
      {showControls && (
        <aside className="absolute top-14 right-3.5 z-20 w-[calc(100%-1.75rem)] max-w-[290px] rounded-2xl bg-slate-950/88 backdrop-blur-xl border border-white/12 p-4 shadow-2xl text-slate-200 space-y-4">
          <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
            <span className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              流体力学调参
            </span>
            <button
              type="button"
              onClick={() => setShowControls(false)}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
              aria-label="收起参数面板"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">艺术光谱</span>
              <span className="text-sky-300 font-medium">{PALETTES[paletteIndex].name}</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {PALETTES.map((pal, idx) => (
                <button
                  key={pal.name}
                  type="button"
                  onClick={() => setPaletteIndex(idx)}
                  className={cn(
                    "h-7 rounded-lg transition-all cursor-pointer border",
                    paletteIndex === idx
                      ? "border-white scale-105 shadow-md"
                      : "border-white/10 opacity-65 hover:opacity-100"
                  )}
                  style={{
                    background: `linear-gradient(135deg, ${pal.colors[0]}, ${pal.colors[1]})`,
                  }}
                  title={`${pal.name}：${pal.desc}`}
                  aria-label={`选择配色 ${pal.name}`}
                />
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">流体粘度阻尼</span>
              <span className="font-mono text-sky-300 tabular-nums">{viscosity.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.90"
              max="0.99"
              step="0.01"
              value={viscosity}
              onChange={(e) => setViscosity(parseFloat(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">涡度旋流强度</span>
              <span className="font-mono text-sky-300 tabular-nums">{vorticityStrength.toFixed(1)}×</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="3.0"
              step="0.2"
              value={vorticityStrength}
              onChange={(e) => setVorticityStrength(parseFloat(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">喷涌发射密度</span>
              <span className="font-mono text-sky-300 tabular-nums">{particleDensity}</span>
            </div>
            <input
              type="range"
              min="4"
              max="24"
              step="2"
              value={particleDensity}
              onChange={(e) => setParticleDensity(parseInt(e.target.value, 10))}
              className="w-full accent-sky-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </label>
        </aside>
      )}
    </div>
  );
}
