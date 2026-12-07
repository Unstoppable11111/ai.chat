"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Users,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  FastForward,
  Megaphone,
  Moon,
  Sun,
  Sunset,
  Send,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { useInViewport, usePageVisible } from "@/components/motion/studio-motion";
import { cn } from "@/lib/utils";

interface Agent {
  id: string;
  name: string;
  shortName: string;
  role: string;
  color: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  speechBubble: string | null;
  bubbleTimer: number;
  dialogueHistory: string[];
  bio: string;
}

const WORLD_W = 960;
const WORLD_H = 600;

interface TownLocation {
  id: string;
  name: string;
  sub: string;
  x: number;
  y: number;
  w: number;
  h: number;
  accent: string;
}

const TOWN_LOCATIONS: TownLocation[] = [
  { id: "cafe", name: "极客咖啡馆", sub: "Café", x: 110, y: 110, w: 170, h: 115, accent: "#d97706" },
  { id: "lab", name: "奇点实验室", sub: "AI Lab", x: 650, y: 100, w: 190, h: 120, accent: "#0284c7" },
  { id: "fountain", name: "中央喷泉广场", sub: "Plaza", x: 390, y: 240, w: 180, h: 120, accent: "#0ea5e9" },
  { id: "quant", name: "量化投研所", sub: "Quant", x: 120, y: 390, w: 175, h: 115, accent: "#10b981" },
  { id: "radar", name: "卫星雷达站", sub: "Telemetry", x: 660, y: 385, w: 180, h: 115, accent: "#8b5cf6" },
];

const INITIAL_AGENTS: ReadonlyArray<Agent> = [
  {
    id: "agent-1",
    name: "爱丽丝 (Alice)",
    shortName: "爱丽丝",
    role: "多模态 AI 架构师",
    color: "#38bdf8",
    x: 200,
    y: 190,
    targetX: 720,
    targetY: 180,
    speed: 1.25,
    speechBubble: "正在优化多模态注意力权重",
    bubbleTimer: 220,
    dialogueHistory: ["你好！我正在奇点实验室和咖啡馆之间验证视觉编码器。"],
    bio: "专注大模型多模态架构设计，喜欢手冲咖啡与图形学推导。",
  },
  {
    id: "agent-2",
    name: "鲍勃 (Bob)",
    shortName: "鲍勃",
    role: "安全与全栈工程师",
    color: "#34d399",
    x: 470,
    y: 300,
    targetX: 210,
    targetY: 440,
    speed: 1.05,
    speechBubble: null,
    bubbleTimer: 0,
    dialogueHistory: ["刚完成一组低延迟网关压测，出来透透气。"],
    bio: "全栈系统工程师，负责小镇基础通信网与安全审计。",
  },
  {
    id: "agent-3",
    name: "查理 (Charlie)",
    shortName: "查理",
    role: "量化宏观策略师",
    color: "#fbbf24",
    x: 220,
    y: 440,
    targetX: 480,
    targetY: 310,
    speed: 0.95,
    speechBubble: "市场广度指标刚刚抬升了",
    bubbleTimer: 210,
    dialogueHistory: ["早盘风控模块一切稳健，多因子回测符合预期。"],
    bio: "管理多因子量化投研策略，对宏观流动性非常敏感。",
  },
  {
    id: "agent-4",
    name: "黛安娜 (Diana)",
    shortName: "黛安娜",
    role: "科幻分镜创作者",
    color: "#f472b6",
    x: 730,
    y: 170,
    targetX: 460,
    targetY: 290,
    speed: 1.1,
    speechBubble: null,
    bubbleTimer: 0,
    dialogueHistory: ["我喜欢把小镇居民的对话写成短篇灵感脚本！"],
    bio: "用 AI 分镜工作流创作科幻故事的导演型作者。",
  },
  {
    id: "agent-5",
    name: "伊芙 (Eve)",
    shortName: "伊芙",
    role: "空间遥测研究员",
    color: "#a78bfa",
    x: 740,
    y: 440,
    targetX: 200,
    targetY: 165,
    speed: 1.2,
    speechBubble: null,
    bubbleTimer: 0,
    dialogueHistory: ["刚在雷达站记录完最新一轮 TLE 轨道星历。"],
    bio: "负责小镇的轨道遥感天线维护与天体观测。",
  },
];

function cloneAgents(): Agent[] {
  return INITIAL_AGENTS.map((a) => ({
    ...a,
    dialogueHistory: [...a.dialogueHistory],
  }));
}

type DayPhase = "day" | "dusk" | "night";

export function AITownCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inViewport = useInViewport(containerRef);
  const pageVisible = usePageVisible();
  const reduceMotion = useReducedMotion();

  // 全部高频模拟状态放入 refs，绝不在 RAF 中触发 setState
  const agentsRef = useRef<Agent[]>(cloneAgents());
  const playerRef = useRef({ x: 480, y: 310, targetX: 480, targetY: 310 });
  const cameraRef = useRef({ zoom: 1, panX: 0, panY: 0, scaleFit: 1, offsetX: 0, offsetY: 0 });
  const dragRef = useRef({ down: false, dragged: false, startX: 0, startY: 0, basePanX: 0, basePanY: 0 });

  const [selectedAgentId, setSelectedAgentId] = useState<string | null>("agent-1");
  const [selectedSnapshot, setSelectedSnapshot] = useState<Agent | null>(() => ({
    ...INITIAL_AGENTS[0],
    dialogueHistory: [...INITIAL_AGENTS[0].dialogueHistory],
  }));
  const [chatInput, setChatInput] = useState("");
  const [broadcastText, setBroadcastText] = useState("");
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [simSpeed, setSimSpeed] = useState<1 | 2>(1);
  const [isPaused, setIsPaused] = useState(false);
  const [dayPhase, setDayPhase] = useState<DayPhase>("day");
  const [zoomUi, setZoomUi] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const simRef = useRef({
    simSpeed: 1,
    isPaused: false,
    dayPhase: "day" as DayPhase,
    selectedAgentId: "agent-1" as string | null,
    activeLoop: true,
    reduceMotion: false,
  });

  useEffect(() => {
    simRef.current = {
      simSpeed,
      isPaused,
      dayPhase,
      selectedAgentId,
      activeLoop: inViewport && pageVisible && !isPaused,
      reduceMotion: Boolean(reduceMotion),
    };
  }, [simSpeed, isPaused, dayPhase, selectedAgentId, inViewport, pageVisible, reduceMotion]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const syncSelectedSnapshot = useCallback((id: string | null) => {
    if (!id) {
      setSelectedSnapshot(null);
      return;
    }
    const found = agentsRef.current.find((a) => a.id === id);
    if (found) {
      setSelectedSnapshot({ ...found, dialogueHistory: [...found.dialogueHistory] });
    }
  }, []);

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    const rumor = broadcastText.trim();
    if (!rumor) return;
    agentsRef.current = agentsRef.current.map((a) => ({
      ...a,
      speechBubble: `📢 ${rumor.slice(0, 14)}${rumor.length > 14 ? "…" : ""}`,
      bubbleTimer: 260,
      dialogueHistory: [...a.dialogueHistory, `【全镇广播】${rumor}`],
    }));
    syncSelectedSnapshot(selectedAgentId);
    setBroadcastText("");
    setShowBroadcastModal(false);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedAgentId) return;
    const userMsg = chatInput.trim();
    const replies = [
      `关于“${userMsg}”，我觉得非常有启发，稍后去奇点实验室验证下。`,
      `说得太对了！我正好也打算把这个写进今天的日志。`,
      `很有意思的视角！喝杯咖啡慢慢聊？`,
      `收到，已经记入小镇居民协作备忘录了。`,
    ];
    const reply = replies[Math.floor(Math.random() * replies.length)];

    const idx = agentsRef.current.findIndex((a) => a.id === selectedAgentId);
    if (idx !== -1) {
      const target = agentsRef.current[idx];
      target.speechBubble = reply.slice(0, 16) + "…";
      target.bubbleTimer = 240;
      target.dialogueHistory = [
        ...target.dialogueHistory,
        `你: ${userMsg}`,
        `${target.shortName}: ${reply}`,
      ];
      syncSelectedSnapshot(selectedAgentId);
    }
    setChatInput("");
  };

  const adjustZoom = (delta: number) => {
    const next = Math.max(0.7, Math.min(1.8, Number((cameraRef.current.zoom + delta).toFixed(2))));
    cameraRef.current.zoom = next;
    setZoomUi(next);
  };

  const resetCamera = () => {
    cameraRef.current.zoom = 1;
    cameraRef.current.panX = 0;
    cameraRef.current.panY = 0;
    setZoomUi(1);
  };

  // 主 Canvas 仅挂载一次（零 React 状态更新循环，60fps 丝滑无撕裂）
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = 800;
    let height = 520;

    const resize = () => {
      width = Math.max(300, canvas.clientWidth);
      height = Math.max(320, canvas.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const drawScene = () => {
      animId = requestAnimationFrame(drawScene);
      const cfg = simRef.current;
      // 仅在活动时推动位置与状态，离屏时跳过重绘
      if (!inViewport || !pageVisible) return;

      const phase = cfg.dayPhase;
      const bgColor = phase === "day" ? "#f4efe6" : phase === "dusk" ? "#26212c" : "#0f1624";
      const roadColor = phase === "day" ? "#e5ddd0" : phase === "dusk" ? "#362f3e" : "#182235";
      const gridColor = phase === "day" ? "rgba(31,29,26,0.06)" : "rgba(255,255,255,0.06)";
      const labelColor = phase === "day" ? "#1f1d1a" : "#e7edf5";

      ctx.save();
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);

      // 计算逻辑世界到画布的响应式映射
      const fitScale = Math.min(width / WORLD_W, height / WORLD_H) * 0.96;
      const totalScale = fitScale * cameraRef.current.zoom;
      const offsetX = width / 2 - (WORLD_W * totalScale) / 2 + cameraRef.current.panX;
      const offsetY = height / 2 - (WORLD_H * totalScale) / 2 + cameraRef.current.panY;
      cameraRef.current.scaleFit = totalScale;
      cameraRef.current.offsetX = offsetX;
      cameraRef.current.offsetY = offsetY;

      ctx.translate(offsetX, offsetY);
      ctx.scale(totalScale, totalScale);

      // 园区底板 + 格网
      ctx.fillStyle = phase === "day" ? "#faf7f0" : phase === "dusk" ? "#2d2735" : "#131c2e";
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(24, 24, WORLD_W - 48, WORLD_H - 48, 28);
      ctx.fill();
      ctx.stroke();

      // 十字石板主步道
      ctx.fillStyle = roadColor;
      ctx.fillRect(190, 286, 580, 28);
      ctx.fillRect(466, 110, 28, 380);

      // 绿植树影点缀
      const trees = [
        [80, 80], [330, 95], [590, 85], [885, 85],
        [80, 310], [880, 310], [80, 520], [345, 515], [600, 515], [885, 520],
      ];
      trees.forEach(([tx, ty]) => {
        ctx.fillStyle = phase === "day" ? "rgba(22, 163, 74, 0.22)" : "rgba(52, 211, 153, 0.16)";
        ctx.beginPath();
        ctx.arc(tx, ty, 18, 0, Math.PI * 2);
        ctx.fill();
      });

      // 绘制建筑
      TOWN_LOCATIONS.forEach((loc) => {
        ctx.fillStyle = phase === "day" ? "#ffffff" : "rgba(255,255,255,0.06)";
        ctx.strokeStyle = `${loc.accent}66`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(loc.x, loc.y, loc.w, loc.h, 16);
        ctx.fill();
        ctx.stroke();

        // 顶部色带装饰
        ctx.fillStyle = loc.accent;
        ctx.beginPath();
        ctx.roundRect(loc.x + 14, loc.y + 12, 34, 4, 2);
        ctx.fill();

        // 建筑文字
        ctx.fillStyle = labelColor;
        ctx.font = "600 13px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(loc.name, loc.x + 14, loc.y + 38);

        ctx.fillStyle = phase === "day" ? "#6b665d" : "#94a3b8";
        ctx.font = "10px monospace";
        ctx.fillText(loc.sub.toUpperCase(), loc.x + 14, loc.y + 56);
      });

      // 中央喷泉水波
      const f = TOWN_LOCATIONS[2];
      ctx.strokeStyle = "rgba(14,165,233,0.45)";
      ctx.beginPath();
      ctx.arc(f.x + f.w - 34, f.y + f.h / 2 + 6, 18, 0, Math.PI * 2);
      ctx.stroke();

      // 玩家光标平滑移动
      const player = playerRef.current;
      player.x += (player.targetX - player.x) * 0.12;
      player.y += (player.targetY - player.y) * 0.12;

      ctx.fillStyle = "rgba(2, 132, 199, 0.2)";
      ctx.beginPath();
      ctx.arc(player.x, player.y, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.arc(player.x, player.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = labelColor;
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("YOU", player.x, player.y - 13);

      // 更新智能体物理
      const agents = agentsRef.current;
      if (cfg.activeLoop && !cfg.reduceMotion) {
        for (let i = 0; i < agents.length; i++) {
          const a = agents[i];
          const dx = a.targetX - a.x;
          const dy = a.targetY - a.y;
          const dist = Math.hypot(dx, dy);

          if (dist > 4) {
            const step = a.speed * cfg.simSpeed;
            a.x += (dx / dist) * step;
            a.y += (dy / dist) * step;
          } else if (Math.random() < 0.02 * cfg.simSpeed) {
            const nextLoc = TOWN_LOCATIONS[Math.floor(Math.random() * TOWN_LOCATIONS.length)];
            a.targetX = nextLoc.x + 20 + Math.random() * (nextLoc.w - 40);
            a.targetY = nextLoc.y + 45 + Math.random() * (nextLoc.h - 60);
          }

          // 相遇对话触发
          for (let j = i + 1; j < agents.length; j++) {
            const b = agents[j];
            if (Math.hypot(a.x - b.x, a.y - b.y) < 52 && !a.speechBubble && Math.random() < 0.012) {
              const topics = [
                `${b.shortName}，新实验跑得如何？`,
                `待会儿一起去咖啡馆聊聊吗？`,
                `刚才雷达站捕获了新信号！`,
                `今天的策略回测指标很稳定。`,
              ];
              a.speechBubble = topics[Math.floor(Math.random() * topics.length)];
              a.bubbleTimer = 190;
            }
          }

          if (a.speechBubble) {
            a.bubbleTimer -= cfg.simSpeed;
            if (a.bubbleTimer <= 0) a.speechBubble = null;
          }
        }
      }

      // 绘制所有居民
      agents.forEach((agent) => {
        const isSelected = cfg.selectedAgentId === agent.id;
        if (isSelected) {
          ctx.strokeStyle = "#b88a36";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(agent.x, agent.y, 16, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 阴影与主体
        ctx.fillStyle = "rgba(0,0,0,0.16)";
        ctx.beginPath();
        ctx.ellipse(agent.x, agent.y + 9, 9, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = agent.color;
        ctx.beginPath();
        ctx.arc(agent.x, agent.y, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = labelColor;
        ctx.font = "600 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(agent.shortName, agent.x, agent.y + 24);

        if (agent.speechBubble) {
          ctx.font = "11px sans-serif";
          const txt = agent.speechBubble.slice(0, 14) + (agent.speechBubble.length > 14 ? "…" : "");
          const bw = Math.max(84, Math.min(188, ctx.measureText(txt).width + 18));
          const bx = Math.max(30, Math.min(WORLD_W - bw - 30, agent.x - bw / 2));
          const by = Math.max(30, agent.y - 42);

          ctx.fillStyle = phase === "day" ? "rgba(31, 29, 26, 0.92)" : "rgba(15, 23, 42, 0.94)";
          ctx.strokeStyle = agent.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(bx, by, bw, 22, 8);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.fillText(txt, bx + bw / 2, by + 15);
        }
      });

      ctx.restore();
    };

    animId = requestAnimationFrame(drawScene);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [inViewport, pageVisible]);

  // 将屏幕点击坐标精确转换回 960x600 逻辑世界坐标
  const screenToWorld = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { wx: 480, wy: 300 };
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const { scaleFit, offsetX, offsetY } = cameraRef.current;
    return {
      wx: (sx - offsetX) / (scaleFit || 1),
      wy: (sy - offsetY) / (scaleFit || 1),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      down: true,
      dragged: false,
      startX: e.clientX,
      startY: e.clientY,
      basePanX: cameraRef.current.panX,
      basePanY: cameraRef.current.panY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.down) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 6) {
      dragRef.current.dragged = true;
      cameraRef.current.panX = dragRef.current.basePanX + dx;
      cameraRef.current.panY = dragRef.current.basePanY + dy;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasDragged = dragRef.current.dragged;
    dragRef.current.down = false;
    dragRef.current.dragged = false;
    if (wasDragged) return;

    const { wx, wy } = screenToWorld(e.clientX, e.clientY);
    const clicked = agentsRef.current.find((a) => Math.hypot(a.x - wx, a.y - wy) < 26);
    if (clicked) {
      setSelectedAgentId(clicked.id);
      syncSelectedSnapshot(clicked.id);
    } else {
      playerRef.current.targetX = Math.max(40, Math.min(WORLD_W - 40, wx));
      playerRef.current.targetY = Math.max(40, Math.min(WORLD_H - 40, wy));
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      void containerRef.current.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-panel)] flex flex-col lg:flex-row select-none",
        isFullscreen ? "fixed inset-0 z-50 h-screen rounded-none" : "min-h-[600px] lg:h-[640px]"
      )}
    >
      {/* 左侧/主体沙盒画布 */}
      <div className="relative flex-1 min-h-[380px] sm:min-h-[460px]">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            dragRef.current.down = false;
          }}
          className="w-full h-full cursor-grab active:cursor-grabbing block"
        />

        {/* 顶部工具栏 */}
        <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto">
            <HoverPrefetchLink
              href="/experiments"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-card)]/90 backdrop-blur-md border border-[var(--border-default)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">实验室</span>
            </HoverPrefetchLink>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-card)]/90 backdrop-blur-md border border-[var(--border-default)] px-3 py-1.5 text-xs text-[var(--text-primary)] shadow-xs">
              <Users className="w-3.5 h-3.5 text-[var(--accent-jade)]" aria-hidden="true" />
              <span className="font-medium">5 位智能体自治中</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => setShowBroadcastModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-gold)]/15 border border-[var(--accent-gold)]/40 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--accent-gold)]/25 transition-colors cursor-pointer"
            >
              <Megaphone className="w-3.5 h-3.5 text-[var(--accent-bronze)]" aria-hidden="true" />
              <span className="hidden sm:inline">全镇广播</span>
            </button>

            <button
              type="button"
              onClick={() => setSimSpeed((s) => (s === 1 ? 2 : 1))}
              className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-card)]/90 border border-[var(--border-default)] px-2.5 py-1.5 text-xs font-mono text-[var(--text-primary)] cursor-pointer"
              title="切换时间流速"
            >
              <FastForward className="w-3 h-3 text-[var(--accent-tech)]" aria-hidden="true" />
              <span>{simSpeed}×</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setDayPhase((p) => (p === "day" ? "dusk" : p === "dusk" ? "night" : "day"))
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-card)]/90 border border-[var(--border-default)] text-[var(--text-primary)] cursor-pointer"
              title="切换昼/暮/夜"
              aria-label="切换小镇昼夜光影"
            >
              {dayPhase === "day" ? (
                <Sun className="w-3.5 h-3.5 text-amber-500" />
              ) : dayPhase === "dusk" ? (
                <Sunset className="w-3.5 h-3.5 text-orange-500" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-sky-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-card)]/90 border border-[var(--border-default)] text-[var(--text-primary)] cursor-pointer"
              aria-label={isPaused ? "恢复模拟" : "暂停模拟"}
            >
              {isPaused ? (
                <Play className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Pause className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-card)]/90 border border-[var(--border-default)] text-[var(--text-primary)] cursor-pointer"
              aria-label="全屏切换"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* 左下角视角缩放与提示 */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-card)]/90 backdrop-blur-md border border-[var(--border-default)] p-1 pointer-events-auto shadow-xs">
            <button
              type="button"
              onClick={() => adjustZoom(-0.2)}
              className="p-1 rounded-full hover:bg-[var(--surface-recessed)] text-[var(--text-secondary)] cursor-pointer"
              aria-label="缩小"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 text-[11px] font-mono tabular-nums text-[var(--text-primary)]">
              {Math.round(zoomUi * 100)}%
            </span>
            <button
              type="button"
              onClick={() => adjustZoom(0.2)}
              className="p-1 rounded-full hover:bg-[var(--surface-recessed)] text-[var(--text-secondary)] cursor-pointer"
              aria-label="放大"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={resetCamera}
              className="p-1 rounded-full hover:bg-[var(--surface-recessed)] text-[var(--text-secondary)] cursor-pointer"
              title="重置视角"
              aria-label="重置视角"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="rounded-full bg-[var(--surface-card)]/90 backdrop-blur-md border border-[var(--border-default)] px-3 py-1 text-[11px] text-[var(--text-secondary)]">
            拖拽平移地图 · 点击地面移动 · 点击居民对话
          </span>
        </div>
      </div>

      {/* 非遮挡侧边居民对话面板 */}
      <aside className="w-full lg:w-[320px] border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4 flex flex-col justify-between gap-3">
        {/* 居民快捷切换 */}
        <div className="space-y-2.5">
          <div className="text-[11px] font-medium text-[var(--text-muted)]">选择小镇居民</div>
          <div className="flex flex-wrap items-center gap-1.5 pb-1">
            {INITIAL_AGENTS.map((a) => {
              const active = selectedAgentId === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    setSelectedAgentId(a.id);
                    syncSelectedSnapshot(a.id);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs shrink-0 cursor-pointer transition-colors",
                    active
                      ? "border-[var(--border-hover)] bg-[var(--surface-card)] font-semibold text-[var(--text-primary)]"
                      : "border-[var(--border-subtle)] bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-card)]"
                  )}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: a.color }} />
                  <span>{a.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {selectedSnapshot ? (
          <div className="flex-1 flex flex-col min-h-0 space-y-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {selectedSnapshot.name}
                </span>
                <span className="text-[11px] font-mono text-[var(--accent-tech)]">
                  {selectedSnapshot.role}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {selectedSnapshot.bio}
              </p>
            </div>

            <div className="flex-1 min-h-[120px] max-h-[240px] overflow-y-auto space-y-2 pr-1">
              {selectedSnapshot.dialogueHistory.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-3 py-2 text-xs text-[var(--text-primary)] leading-relaxed"
                >
                  {item}
                </div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`与 ${selectedSnapshot.shortName} 对话…`}
                className="flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-tech)]"
              />
              <button
                type="submit"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-tech)] text-white hover:opacity-90 cursor-pointer shrink-0"
                aria-label="发送消息"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-xs text-[var(--text-muted)]">
            请在画布中点击任意居民查看档案
          </div>
        )}
      </aside>

      {/* 全镇广播独立弹窗 */}
      {showBroadcastModal && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setShowBroadcastModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[var(--surface-card)] border border-[var(--border-default)] p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[var(--accent-bronze)]" />
                全镇大喇叭广播
              </span>
              <button
                type="button"
                onClick={() => setShowBroadcastModal(false)}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label="关闭广播弹窗"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              广播发出后，全镇 5 位智能体将同步收到消息并展示头顶响应气泡。
            </p>
            <form onSubmit={handleBroadcast} className="space-y-3">
              <textarea
                value={broadcastText}
                onChange={(e) => setBroadcastText(e.target.value)}
                placeholder="例如：今晚 20:00 奇点实验室开源聚会开始"
                rows={3}
                className="w-full rounded-xl border border-[var(--border-default)] bg-[var(--surface-recessed)] p-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-tech)]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBroadcastModal(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="btn-studio-primary px-4 py-1.5 text-xs cursor-pointer"
                >
                  立即广播
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
