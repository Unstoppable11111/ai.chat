"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useReducedMotion } from "motion/react";
import {
  Terminal as TerminalIcon,
  ArrowLeft,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  ShieldAlert,
  RotateCcw,
  CheckCircle2,
  Crosshair,
} from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { useInViewport, usePageVisible } from "@/components/motion/studio-motion";
import { cn } from "@/lib/utils";

interface NodeTarget {
  id: string;
  ip: string;
  name: string;
  status: "LOCKED" | "PROBED" | "HACKED";
  ports: number[];
  defense: number;
  bounty: string;
}

const INITIAL_NODES: ReadonlyArray<NodeTarget> = [
  {
    id: "NODE-01",
    ip: "192.168.10.4",
    name: "卫星地面中继节点",
    status: "LOCKED",
    ports: [22, 80],
    defense: 30,
    bounty: "获取轨道通信模拟密钥",
  },
  {
    id: "NODE-02",
    ip: "10.0.84.112",
    name: "量子防御校验网关",
    status: "LOCKED",
    ports: [443, 8080],
    defense: 65,
    bounty: "解除仿真防御协议",
  },
  {
    id: "NODE-03",
    ip: "172.16.204.5",
    name: "自主推理算力核心",
    status: "LOCKED",
    ports: [9000, 9999],
    defense: 90,
    bounty: "提取奇点演练证书",
  },
];

function cloneInitialNodes(): NodeTarget[] {
  return INITIAL_NODES.map((n) => ({ ...n, ports: [...n.ports] }));
}

interface LogEntry {
  type: "input" | "output" | "error" | "system";
  text: string;
}

const INITIAL_HISTORY: LogEntry[] = [
  { type: "system", text: "----------------------------------------" },
  { type: "system", text: "CYBER SANDBOX TERMINAL v4.2 // 本地攻防演练" },
  { type: "system", text: "纯前端沙盒：所有 IP 与节点均处于本地内存" },
  { type: "system", text: "输入 'help' 查看命令，或点击右侧节点交互" },
  { type: "system", text: "----------------------------------------" },
];

export function CyberHackTerminal() {
  const [history, setHistory] = useState<LogEntry[]>(INITIAL_HISTORY);
  const [inputVal, setInputVal] = useState("");
  const [nodes, setNodes] = useState<NodeTarget[]>(cloneInitialNodes);
  const [activeTargetId, setActiveTargetId] = useState<string>("NODE-01");
  const [theme, setTheme] = useState<"green" | "cyan" | "amber">("green");
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [showMatrix, setShowMatrix] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [traceLevel, setTraceLevel] = useState(0);
  const [isHackingActive, setIsHackingActive] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const matrixCanvasRef = useRef<HTMLCanvasElement>(null);
  const logBoxRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timeoutsRef = useRef<Set<number>>(new Set());
  const intervalsRef = useRef<Set<number>>(new Set());

  const inViewport = useInViewport(containerRef);
  const pageVisible = usePageVisible();
  const reduceMotion = useReducedMotion();

  // 清理所有定时器与 AudioContext
  useEffect(() => {
    const timeouts = timeoutsRef.current;
    const intervals = intervalsRef.current;
    return () => {
      timeouts.forEach((id) => window.clearTimeout(id));
      intervals.forEach((id) => window.clearInterval(id));
      timeouts.clear();
      intervals.clear();
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // 同步全屏状态
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // 仅滚动终端输出容器本身，不劫持主页面 scrollIntoView
  useEffect(() => {
    const box = logBoxRef.current;
    if (!box) return;
    box.scrollTop = box.scrollHeight;
  }, [history, isHackingActive]);

  const playBeep = useCallback(
    (freq = 880, duration = 0.05, type: OscillatorType = "sine") => {
      if (!isAudioEnabled) return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") void ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        // 忽略音频限制
      }
    },
    [isAudioEnabled]
  );

  // 背景数字雨（支持 DPR + 离屏暂停 + reduceMotion）
  useEffect(() => {
    if (!showMatrix || reduceMotion || !inViewport || !pageVisible) return;
    const canvas = matrixCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let logicalW = 600;
    let logicalH = 400;
    let drops: number[] = [];
    const fontSize = 14;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      logicalW = Math.max(200, parent.clientWidth);
      logicalH = Math.max(200, parent.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(logicalW * dpr);
      canvas.height = Math.round(logicalH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const columns = Math.max(8, Math.floor(logicalW / fontSize));
      drops = new Array(columns).fill(1);
    };
    resize();
    window.addEventListener("resize", resize);

    const chars = "0123456789ABCDEFﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾍ";

    const draw = () => {
      ctx.fillStyle = "rgba(8, 13, 12, 0.1)";
      ctx.fillRect(0, 0, logicalW, logicalH);

      ctx.fillStyle =
        theme === "green" ? "#34d399" : theme === "cyan" ? "#38bdf8" : "#fbbf24";
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > logicalH && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [showMatrix, theme, inViewport, pageVisible, reduceMotion]);

  const handleResetSandbox = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    intervalsRef.current.forEach((id) => window.clearInterval(id));
    timeoutsRef.current.clear();
    intervalsRef.current.clear();
    setNodes(cloneInitialNodes());
    setTraceLevel(0);
    setIsHackingActive(false);
    setActiveTargetId("NODE-01");
    setHistory([
      ...INITIAL_HISTORY,
      { type: "system", text: "[*] 沙盒环境与节点状态已完全重置。" },
    ]);
  }, []);

  const executeCommand = useCallback(
    (cmdStr: string) => {
      const raw = cmdStr.trim();
      if (!raw) return;
      playBeep(620, 0.04, "square");

      const parts = raw.split(/\s+/);
      const command = parts[0].toLowerCase();
      const args = parts.slice(1);

      const newLogs: LogEntry[] = [
        { type: "input", text: `analyst@sandbox:~# ${raw}` },
      ];

      switch (command) {
        case "help":
        case "?":
          newLogs.push(
            { type: "system", text: "--- 本地演练终端可用命令 ---" },
            { type: "output", text: "  scan          : 扫描沙盒局域网虚拟主机列表" },
            { type: "output", text: "  nodes         : 查看当前全部节点防御与端口状态" },
            { type: "output", text: "  probe <id>    : 探测端口与漏洞指纹 (如 probe NODE-01)" },
            { type: "output", text: "  nuke <id>     : 模拟溢出验证与节点接管 (如 nuke NODE-01)" },
            { type: "output", text: "  trace         : 查看当前反向追踪演练雷达指数" },
            { type: "output", text: "  matrix        : 开关全息矩阵数字雨背景" },
            { type: "output", text: "  theme <color> : 切换荧光主题 (green / cyan / amber)" },
            { type: "output", text: "  reset / clear : 重置演练节点 / 清空屏幕" }
          );
          break;

        case "scan": {
          playBeep(960, 0.08, "sawtooth");
          newLogs.push({
            type: "system",
            text: "[*] 正在向虚拟子网 192.168.0.0/16 广播 SYN 模拟探针...",
          });
          const tid = window.setTimeout(() => {
            timeoutsRef.current.delete(tid);
            setHistory((prev) => [
              ...prev,
              {
                type: "output",
                text: "[+] 扫描完成：发现 3 个演练节点 (NODE-01 ~ NODE-03)。输入 'nodes' 查看详细拓扑。",
              },
            ]);
            playBeep(1180, 0.07);
          }, 480);
          timeoutsRef.current.add(tid);
          break;
        }

        case "nodes":
          newLogs.push({ type: "system", text: "--- 模拟节点清单 ---" });
          nodes.forEach((n) => {
            newLogs.push({
              type: "output",
              text: `[${n.id}] ${n.ip.padEnd(14)} | ${n.name} | 防御: ${n.defense}% | 状态: ${n.status}`,
            });
          });
          break;

        case "probe": {
          const targetId = (args[0] || activeTargetId).toUpperCase();
          const found = nodes.find((n) => n.id === targetId);
          if (!found) {
            newLogs.push({
              type: "error",
              text: `[-] 未找到节点: ${targetId}。可用节点: NODE-01, NODE-02, NODE-03`,
            });
          } else {
            setActiveTargetId(found.id);
            setNodes((prev) =>
              prev.map((n) =>
                n.id === found.id && n.status === "LOCKED"
                  ? { ...n, status: "PROBED" }
                  : n
              )
            );
            playBeep(740, 0.08);
            newLogs.push(
              { type: "system", text: `[*] 正在探测 ${found.id} (${found.ip}) 模拟端口...` },
              { type: "output", text: `[+] 开放端口: [ ${found.ports.join(", ")} ]` },
              { type: "output", text: `[+] 模拟漏洞特征: SANDBOX-CVE-4092` },
              { type: "output", text: `[!] 可执行 'nuke ${found.id}' 继续完成漏洞验证。` }
            );
          }
          break;
        }

        case "nuke": {
          const targetId = (args[0] || activeTargetId).toUpperCase();
          const found = nodes.find((n) => n.id === targetId);
          if (!found) {
            newLogs.push({
              type: "error",
              text: `[-] 目标节点不存在: ${targetId}`,
            });
          } else if (found.status === "HACKED") {
            newLogs.push({
              type: "system",
              text: `[!] 节点 ${found.id} 已完成演练接管。`,
            });
          } else {
            setActiveTargetId(found.id);
            setIsHackingActive(true);
            newLogs.push({
              type: "system",
              text: `[>] 启动本地内存溢出仿真: ${found.name} (${found.ip})...`,
            });

            let step = 0;
            const iid = window.setInterval(() => {
              step++;
              playBeep(320 + step * 80, 0.03, "triangle");
              if (step >= 5) {
                window.clearInterval(iid);
                intervalsRef.current.delete(iid);
                setIsHackingActive(false);
                setNodes((prev) =>
                  prev.map((n) =>
                    n.id === found.id ? { ...n, status: "HACKED", defense: 0 } : n
                  )
                );
                setTraceLevel((prev) => {
                  const nextTrace = Math.min(100, prev + 25);
                  setHistory((h) => [
                    ...h,
                    {
                      type: "system",
                      text: `[SUCCESS] ${found.id} 沙盒演练通过：${found.bounty}`,
                    },
                    {
                      type: "output",
                      text: `[!] 反向追踪雷达读数更新至 ${nextTrace}%`,
                    },
                  ]);
                  return nextTrace;
                });
              }
            }, 340);
            intervalsRef.current.add(iid);
          }
          break;
        }

        case "matrix":
          setShowMatrix((prev) => {
            const next = !prev;
            setHistory((h) => [
              ...h,
              { type: "system", text: `[*] 数字雨背景已${next ? "开启" : "关闭"}` },
            ]);
            return next;
          });
          break;

        case "trace":
          newLogs.push(
            { type: "system", text: `[*] 当前追踪警戒等级: ${traceLevel}%` },
            {
              type: "output",
              text:
                traceLevel >= 75
                  ? "[WARN] 模拟警报接近阈值，建议执行 'reset' 重置演练场。"
                  : "[OK] 沙盒链路伪装正常。",
            }
          );
          break;

        case "theme": {
          const t = args[0]?.toLowerCase();
          if (t === "green" || t === "cyan" || t === "amber") {
            setTheme(t);
            newLogs.push({ type: "system", text: `[*] CRT 荧光已切换至 ${t.toUpperCase()}` });
          } else {
            newLogs.push({
              type: "error",
              text: "[-] 支持参数: green | cyan | amber",
            });
          }
          break;
        }

        case "reset":
          handleResetSandbox();
          return;

        case "clear":
          setHistory([]);
          return;

        default:
          newLogs.push({
            type: "error",
            text: `[-] 未知命令 '${command}'，输入 'help' 查看帮助。`,
          });
      }

      setHistory((prev) => [...prev, ...newLogs]);
    },
    [activeTargetId, handleResetSandbox, nodes, playBeep, traceLevel]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isHackingActive) return;
    executeCommand(inputVal);
    setInputVal("");
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      void containerRef.current.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  };

  const themeColors = {
    green: { text: "text-emerald-400", border: "border-emerald-500/35", bg: "bg-emerald-500/15" },
    cyan: { text: "text-sky-400", border: "border-sky-500/35", bg: "bg-sky-500/15" },
    amber: { text: "text-amber-400", border: "border-amber-500/35", bg: "bg-amber-500/15" },
  }[theme];

  const hackedCount = nodes.filter((n) => n.status === "HACKED").length;

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full overflow-hidden bg-[#0a0f0e] text-slate-200 font-mono text-xs select-none flex flex-col",
        isFullscreen
          ? "fixed inset-0 z-50 h-screen"
          : "min-h-[600px] lg:h-[640px] rounded-[22px] border border-emerald-500/20 shadow-[var(--shadow-panel)]"
      )}
    >
      {showMatrix && (
        <canvas
          ref={matrixCanvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none opacity-20 z-0"
        />
      )}

      {/* 顶部控制栏 */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/15 bg-[#0d1413]/95 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <HoverPrefetchLink
            href="/experiments"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-200 hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">实验室</span>
          </HoverPrefetchLink>

          <div className="flex items-center gap-2">
            <TerminalIcon className={cn("w-4 h-4", themeColors.text)} aria-hidden="true" />
            <span className="font-semibold text-slate-100">SANDBOX-CLI</span>
          </div>

          <span className="hidden md:inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-950/50 px-2.5 py-0.5 text-[10px] text-emerald-300">
            纯本地安全模拟
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setTheme((t) => (t === "green" ? "cyan" : t === "cyan" ? "amber" : "green"))
            }
            className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/12 text-slate-200 hover:bg-white/10 text-[11px] uppercase cursor-pointer"
          >
            CRT:{theme}
          </button>

          <button
            type="button"
            onClick={() => setIsAudioEnabled((v) => !v)}
            className="p-1.5 rounded-lg bg-white/5 border border-white/12 text-slate-200 hover:bg-white/10 cursor-pointer"
            title={isAudioEnabled ? "静音蜂鸣" : "开启蜂鸣音效"}
            aria-label="切换音效"
          >
            {isAudioEnabled ? (
              <Volume2 className={cn("w-3.5 h-3.5", themeColors.text)} />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={handleResetSandbox}
            className="p-1.5 rounded-lg bg-white/5 border border-white/12 text-slate-200 hover:bg-white/10 cursor-pointer"
            title="重置全部节点"
            aria-label="重置全部节点"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg bg-white/5 border border-white/12 text-slate-200 hover:bg-white/10 cursor-pointer"
            title="全屏切换"
            aria-label="全屏切换"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 主分栏工作区 */}
      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* 左侧 CLI 终端 */}
        <div className="lg:col-span-8 flex flex-col min-h-[380px] border-b lg:border-b-0 lg:border-r border-emerald-500/15">
          <div
            ref={logBoxRef}
            className="flex-1 overflow-y-auto p-4 space-y-1.5 no-scrollbar select-text"
          >
            {history.map((log, index) => {
              let colorClass = "text-slate-300";
              if (log.type === "input") colorClass = `${themeColors.text} font-bold`;
              if (log.type === "system") colorClass = "text-sky-300";
              if (log.type === "error") colorClass = "text-rose-400 font-semibold";
              return (
                <div key={index} className={cn("leading-relaxed whitespace-pre-wrap", colorClass)}>
                  {log.text}
                </div>
              );
            })}
            {isHackingActive && (
              <div className="text-amber-300 font-semibold">
                [+] 正在演练溢出注入与指纹校验…
              </div>
            )}
          </div>

          {/* 快捷指令栏 */}
          <div className="px-3 py-2 bg-[#0d1413]/90 border-t border-emerald-500/15 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] text-slate-400 shrink-0 mr-1">
              当前目标 {activeTargetId}:
            </span>
            <button
              type="button"
              onClick={() => executeCommand("scan")}
              className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 hover:bg-white/10 text-slate-200 text-xs shrink-0 cursor-pointer"
            >
              scan
            </button>
            <button
              type="button"
              onClick={() => executeCommand(`probe ${activeTargetId}`)}
              className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 hover:bg-white/10 text-sky-300 text-xs shrink-0 cursor-pointer"
            >
              probe {activeTargetId}
            </button>
            <button
              type="button"
              onClick={() => executeCommand(`nuke ${activeTargetId}`)}
              disabled={isHackingActive}
              className="px-2.5 py-1 rounded-md bg-rose-500/15 border border-rose-500/35 hover:bg-rose-500/25 text-rose-300 text-xs shrink-0 cursor-pointer disabled:opacity-50"
            >
              nuke {activeTargetId}
            </button>
            <button
              type="button"
              onClick={() => executeCommand("matrix")}
              className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 hover:bg-white/10 text-emerald-300 text-xs shrink-0 cursor-pointer"
            >
              matrix
            </button>
            <button
              type="button"
              onClick={() => executeCommand("help")}
              className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 text-xs shrink-0 cursor-pointer"
            >
              help
            </button>
          </div>

          {/* 命令输入框（绝不使用 autoFocus 防止加载滚屏到底部） */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-emerald-500/15 bg-[#080c0b] px-4 py-2.5"
          >
            <span className={cn("font-semibold shrink-0", themeColors.text)}>
              analyst@sandbox:~#
            </span>
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="输入指令 (如 scan / probe NODE-01 / nuke NODE-01)…"
              className="flex-1 bg-transparent text-slate-100 focus:outline-none text-xs placeholder:text-slate-500"
              spellCheck={false}
              autoComplete="off"
              aria-label="终端命令输入"
            />
            <button
              type="submit"
              className={cn(
                "px-3 py-1 rounded-md border text-xs font-semibold cursor-pointer",
                themeColors.bg,
                themeColors.border,
                themeColors.text
              )}
            >
              执行
            </button>
          </form>
        </div>

        {/* 右侧节点状态拓扑与追踪仪 */}
        <aside className="lg:col-span-4 bg-[#0d1413]/75 p-4 flex flex-col justify-between gap-4 overflow-y-auto">
          <div className="space-y-4">
            {/* 追踪警报进度 */}
            <div className="rounded-xl border border-white/10 bg-black/30 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <ShieldAlert
                    className={cn(
                      "w-3.5 h-3.5",
                      traceLevel >= 75 ? "text-rose-400" : "text-emerald-400"
                    )}
                    aria-hidden="true"
                  />
                  反向追踪警戒
                </span>
                <span className="tabular-nums font-semibold text-white">{traceLevel}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className={cn(
                    "h-full transition-all duration-300",
                    traceLevel >= 75 ? "bg-rose-500" : traceLevel >= 50 ? "bg-amber-400" : "bg-emerald-400"
                  )}
                  style={{ width: `${traceLevel}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>已接管演练节点</span>
                <span className="tabular-nums text-emerald-300">
                  {hackedCount} / {nodes.length}
                </span>
              </div>
            </div>

            {/* 节点拓扑列表 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>演练靶机节点（点击选定目标）</span>
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
              </div>

              {nodes.map((node) => {
                const isSelected = activeTargetId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveTargetId(node.id)}
                    className={cn(
                      "w-full text-left rounded-xl border p-3 transition-colors cursor-pointer space-y-1.5",
                      isSelected
                        ? "border-emerald-400/45 bg-emerald-500/10"
                        : "border-white/10 bg-black/25 hover:border-white/20"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-100">
                        {node.id} · {node.ip}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold",
                          node.status === "HACKED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : node.status === "PROBED"
                            ? "bg-sky-500/20 text-sky-300"
                            : "bg-white/10 text-slate-300"
                        )}
                      >
                        {node.status === "HACKED" && <CheckCircle2 className="w-3 h-3" />}
                        {node.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300">{node.name}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>端口: {node.ports.join(", ")}</span>
                      <span>防御 {node.defense}%</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-[10px] leading-relaxed text-slate-400 border-t border-white/10 pt-3">
            提示：所有节点变更均在内存保存，刷新页面或点击右上角重置按钮即可恢复初始状态。
          </p>
        </aside>
      </div>
    </div>
  );
}
