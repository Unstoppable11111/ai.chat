"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { useReducedMotion } from "motion/react";
import {
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCw,
  Camera,
  CameraOff,
  Sliders,
  X,
  Activity,
  Heart,
  Globe,
  Radio,
  Disc,
  Flame,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { useInViewport, usePageVisible } from "@/components/motion/studio-motion";
import { cn } from "@/lib/utils";

export type ParticleShape = "nebula" | "heart" | "saturn" | "helix" | "waves" | "fireworks";

interface ShapeOption {
  id: ParticleShape;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

const SHAPES: ShapeOption[] = [
  { id: "nebula", label: "星云星系", icon: Globe, description: "对数螺旋星系引力场" },
  { id: "heart", label: "量子心动", icon: Heart, description: "3D 立体心形与心跳脉冲" },
  { id: "saturn", label: "土星光环", icon: Disc, description: "行星核心与倾斜轨道环带" },
  { id: "helix", label: "双螺旋DNA", icon: Activity, description: "生命双链与碱基梯级" },
  { id: "waves", label: "量化波浪", icon: Radio, description: "三维相位起伏曲面" },
  { id: "fireworks", label: "超新星", icon: Flame, description: "球面径向能量绽放" },
];

const COLOR_PRESETS = [
  { name: "极光霓虹", c1: "#ec4899", c2: "#7c3aed" },
  { name: "深空电青", c1: "#38bdf8", c2: "#3b82f6" },
  { name: "香槟恒星", c1: "#f59e0b", c2: "#d4a955" },
  { name: "翡翠星环", c1: "#14b8a6", c2: "#22c55e" },
  { name: "星尘微光", c1: "#c4b5fd", c2: "#7dd3fc" },
];

const MUSIC_PLAYLIST = [
  {
    title: "疯狂动物城1 - Try Everything",
    src: "/gesture-assets/music/%E3%80%90Shakira%E3%80%91%E7%96%AF%E7%8B%82%E5%8A%A8%E7%89%A9%E5%9F%8E1%E4%B8%BB%E9%A2%98%E6%9B%B2%E3%80%8ATry%20Everything%E3%80%8B.mp3",
  },
  {
    title: "疯狂动物城2 - Zoo",
    src: "/gesture-assets/music/%E3%80%90Shakira%E3%80%91%E7%96%AF%E7%8B%82%E5%8A%A8%E7%89%A9%E5%9F%8E2%E4%B8%BB%E9%A2%98%E6%9B%B2%E3%80%8AZoo%E3%80%8B.mp3",
  },
  {
    title: "最初的记忆 (DJ Remix)",
    src: "/gesture-assets/music/%E3%80%90%E6%97%A0%E6%8D%9F%E9%9F%B3%E8%B4%A8%E3%80%91%E3%80%8A%E6%9C%80%E5%88%9D%E7%9A%84%E8%AE%B0%E5%BF%86%20(DJ%E7%89%88)%E3%80%8B-%20DJ%E9%98%BF%E6%99%BA%20Remix.mp3",
  },
];

function createParticleTexture(): THREE.Texture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
    gradient.addColorStop(0.25, "rgba(255, 255, 255, 0.85)");
    gradient.addColorStop(0.55, "rgba(255, 255, 255, 0.3)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(32, 32, 32, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function computeShapeData(shape: ParticleShape, count: number, colorIdx: number) {
  const coords = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const preset = COLOR_PRESETS[colorIdx] || COLOR_PRESETS[0];
  const colorA = new THREE.Color(preset.c1);
  const colorB = new THREE.Color(preset.c2);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    let x = 0;
    let y = 0;
    let z = 0;
    const ratio = i / count;

    if (shape === "nebula") {
      const arms = 3;
      const radius = Math.pow(Math.random(), 1.5) * 120 + 5;
      const spinAngle = radius * 0.08;
      const branchAngle = ((i % arms) * (2 * Math.PI)) / arms;
      x = Math.cos(branchAngle + spinAngle) * radius + (Math.random() - 0.5) * (14 + radius * 0.2);
      z = Math.sin(branchAngle + spinAngle) * radius + (Math.random() - 0.5) * (14 + radius * 0.2);
      y = (Math.random() - 0.5) * (10 + radius * 0.14);
    } else if (shape === "heart") {
      const t = Math.PI * 2 * Math.random();
      const u = Math.PI * (Math.random() - 0.5);
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy =
        13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      const depth = Math.cos(u) * (12 - Math.abs(hx) * 0.4);
      const scale = 5.5 + (Math.random() - 0.5) * 0.7;
      x = hx * scale;
      y = hy * scale + 8;
      z = depth * 4.8 * Math.sin(u);
    } else if (shape === "saturn") {
      if (i < count * 0.35) {
        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = Math.cbrt(Math.random()) * 36;
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta);
        z = r * Math.cos(phi);
      } else {
        const angle = Math.random() * Math.PI * 2;
        const r = 52 + Math.random() * 82;
        const tilt = 0.45;
        const rx = Math.cos(angle) * r;
        const rz = Math.sin(angle) * r;
        const ry = (Math.random() - 0.5) * 3;
        x = rx;
        y = ry * Math.cos(tilt) - rz * Math.sin(tilt);
        z = ry * Math.sin(tilt) + rz * Math.cos(tilt);
      }
    } else if (shape === "helix") {
      const t = (i / count) * Math.PI * 18;
      const strand = i % 2 === 0 ? 1 : -1;
      const radius = 28;
      if (Math.random() < 0.15) {
        const lerp = Math.random();
        x = Math.cos(t) * radius * lerp + Math.cos(t + Math.PI) * radius * (1 - lerp);
        z = Math.sin(t) * radius * lerp + Math.sin(t + Math.PI) * radius * (1 - lerp);
      } else {
        x = Math.cos(t + (strand === 1 ? 0 : Math.PI)) * radius + (Math.random() - 0.5) * 3;
        z = Math.sin(t + (strand === 1 ? 0 : Math.PI)) * radius + (Math.random() - 0.5) * 3;
      }
      y = (i / count - 0.5) * 210;
    } else if (shape === "waves") {
      const side = Math.max(10, Math.floor(Math.sqrt(count)));
      const col = i % side;
      const row = Math.floor(i / side);
      const wx = (col / side - 0.5) * 210;
      const wz = (row / side - 0.5) * 210;
      const dist = Math.hypot(wx, wz);
      x = wx;
      y = Math.sin(dist * 0.08) * 18 + Math.cos(wx * 0.05) * 8;
      z = wz;
    } else {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const speed = Math.pow(Math.random(), 0.6) * 120 + 10;
      x = speed * Math.sin(phi) * Math.cos(theta);
      y = speed * Math.sin(phi) * Math.sin(theta);
      z = speed * Math.cos(phi);
    }

    coords[i3] = x;
    coords[i3 + 1] = y;
    coords[i3 + 2] = z;

    tmpColor.copy(colorA).lerp(colorB, (Math.sin(ratio * Math.PI * 2) + 1) * 0.5);
    colors[i3] = tmpColor.r;
    colors[i3 + 1] = tmpColor.g;
    colors[i3 + 2] = tmpColor.b;
  }

  return { coords, colors };
}

export function GestureSystem() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const spectrumCanvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const cvCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const inViewport = useInViewport(containerRef);
  const pageVisible = usePageVisible();
  const reduceMotion = useReducedMotion();

  const [currentShape, setCurrentShape] = useState<ParticleShape>("nebula");
  const [colorIndex, setColorIndex] = useState(0);
  const [particleSize, setParticleSize] = useState(2.2);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isUIPanelOpen, setIsUIPanelOpen] = useState(false);
  const [particleCountDisplay, setParticleCountDisplay] = useState(6000);
  const [currentGestureText, setCurrentGestureText] = useState("触控 / 鼠标交互就绪");

  // WebGL & 音频核心引用（绝不因 React 调参而重建）
  const particlesRef = useRef<THREE.Points | null>(null);
  const positionsRef = useRef<Float32Array | null>(null);
  const targetPositionsRef = useRef<Float32Array | null>(null);
  const particleCountRef = useRef(6000);
  const animFrameIdRef = useRef<number>(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioDataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  const liveRef = useRef({
    shape: "nebula" as ParticleShape,
    colorIndex: 0,
    isPlayingAudio: false,
    activeLoop: true,
    reduceMotion: false,
    gestureText: "触控 / 鼠标交互就绪",
  });

  useEffect(() => {
    liveRef.current.shape = currentShape;
    liveRef.current.colorIndex = colorIndex;
    liveRef.current.isPlayingAudio = isPlayingAudio;
    liveRef.current.activeLoop = inViewport && pageVisible;
    liveRef.current.reduceMotion = Boolean(reduceMotion);
  }, [currentShape, colorIndex, isPlayingAudio, inViewport, pageVisible, reduceMotion]);

  const touchStateRef = useRef({
    isDown: false,
    prevX: 0,
    prevY: 0,
    rotX: 0,
    rotY: 0,
    targetRotX: 0,
    targetRotY: 0,
    scale: 1,
    targetScale: 1,
    attractor: new THREE.Vector3(9999, 9999, 0),
    pulseStrength: 0,
  });

  // 桌面端首次挂载后展开面板，移动端默认收起
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (window.innerWidth >= 1024) setIsUIPanelOpen(true);
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const stopCameraTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCameraTracks();
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        void audioContextRef.current.close().catch(() => {});
      }
    };
  }, [stopCameraTracks]);

  const applyShapeAndColor = useCallback((shape: ParticleShape, colIdx: number, pulse = false) => {
    const count = particleCountRef.current;
    const { coords, colors } = computeShapeData(shape, count, colIdx);
    if (targetPositionsRef.current) {
      targetPositionsRef.current.set(coords);
    }
    if (particlesRef.current) {
      const colAttr = particlesRef.current.geometry.attributes.color as THREE.BufferAttribute | undefined;
      if (colAttr) {
        colAttr.copyArray(colors);
        colAttr.needsUpdate = true;
      }
    }
    if (pulse) {
      touchStateRef.current.pulseStrength = 1.0;
    }
  }, []);

  const handleSelectShape = useCallback(
    (shape: ParticleShape) => {
      setCurrentShape(shape);
      applyShapeAndColor(shape, liveRef.current.colorIndex, true);
    },
    [applyShapeAndColor]
  );

  const handleSelectColor = useCallback(
    (idx: number) => {
      setColorIndex(idx);
      applyShapeAndColor(liveRef.current.shape, idx, false);
    },
    [applyShapeAndColor]
  );

  // 粒子尺寸仅更新材质 size，绝不重建 WebGLRenderer
  useEffect(() => {
    if (particlesRef.current) {
      const mat = particlesRef.current.material as THREE.PointsMaterial;
      mat.size = particleSize;
    }
  }, [particleSize]);

  // WebGLRenderer 单次初始化（空依赖数组 []）
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 4 : 4;
    const isMobile = window.innerWidth < 768;
    const count = isMobile || cores <= 4 ? 3500 : cores <= 8 ? 6000 : 10000;
    particleCountRef.current = count;
    const countTimer = window.setTimeout(() => setParticleCountDisplay(count), 0);

    const w0 = Math.max(300, host.clientWidth);
    const h0 = Math.max(360, host.clientHeight);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x090b16, 0.003);

    const camera = new THREE.PerspectiveCamera(60, w0 / h0, 1, 1000);
    camera.position.set(0, 0, 185);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(w0, h0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x090b16, 1);
    renderer.domElement.dataset.webglInstance = "single-mount";
    host.appendChild(renderer.domElement);

    const geometry = new THREE.BufferGeometry();
    const initial = computeShapeData("nebula", count, 0);
    const currentCoords = new Float32Array(initial.coords);
    const targetCoords = new Float32Array(initial.coords);
    const colors = new Float32Array(initial.colors);

    positionsRef.current = currentCoords;
    targetPositionsRef.current = targetCoords;

    geometry.setAttribute("position", new THREE.BufferAttribute(currentCoords, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const texture = createParticleTexture();
    const material = new THREE.PointsMaterial({
      size: 2.2,
      vertexColors: true,
      map: texture,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particleSystem = new THREE.Points(geometry, material);
    scene.add(particleSystem);
    particlesRef.current = particleSystem;

    const touch = touchStateRef.current;
    const onPointerDown = (e: PointerEvent) => {
      touch.isDown = true;
      touch.prevX = e.clientX;
      touch.prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      touch.attractor.set(nx * 100, ny * 100, 0);

      if (touch.isDown) {
        touch.targetRotY += (e.clientX - touch.prevX) * 0.005;
        touch.targetRotX += (e.clientY - touch.prevY) * 0.005;
        touch.prevX = e.clientX;
        touch.prevY = e.clientY;
      }
    };
    const onPointerUp = () => {
      touch.isDown = false;
      touch.attractor.set(9999, 9999, 0);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      touch.targetScale = Math.max(0.45, Math.min(2.4, touch.targetScale - e.deltaY * 0.0014));
    };

    let pinchDist = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (pinchDist > 0) {
          touch.targetScale = Math.max(0.45, Math.min(2.4, touch.targetScale + (dist - pinchDist) * 0.004));
          pinchDist = dist;
        }
      }
    };
    const onDblClick = () => {
      touch.pulseStrength = 1.2;
    };
    const onResize = () => {
      const w = Math.max(300, host.clientWidth);
      const h = Math.max(360, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    host.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    host.addEventListener("wheel", onWheel, { passive: false });
    host.addEventListener("touchstart", onTouchStart, { passive: true });
    host.addEventListener("touchmove", onTouchMove, { passive: true });
    host.addEventListener("dblclick", onDblClick);
    window.addEventListener("resize", onResize);

    let clockTime = 0;
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      const live = liveRef.current;
      if (!live.activeLoop) return;

      clockTime += 0.015;

      let audioBass = 0;
      let audioHigh = 0;
      if (analyserRef.current && audioDataArrayRef.current && live.isPlayingAudio) {
        analyserRef.current.getByteFrequencyData(audioDataArrayRef.current);
        const data = audioDataArrayRef.current;
        let bassSum = 0;
        for (let i = 0; i < 8; i++) bassSum += data[i];
        audioBass = bassSum / 8 / 255;

        let highSum = 0;
        for (let i = 16; i < 32; i++) highSum += data[i];
        audioHigh = highSum / 16 / 255;

        const specCanvas = spectrumCanvasRef.current;
        if (specCanvas) {
          const sctx = specCanvas.getContext("2d");
          if (sctx) {
            const sw = specCanvas.width;
            const sh = specCanvas.height;
            sctx.clearRect(0, 0, sw, sh);
            const bars = 16;
            const barW = sw / bars - 2;
            for (let b = 0; b < bars; b++) {
              const val = data[b * 2] / 255;
              const bh = Math.max(2, val * sh);
              sctx.fillStyle = b < 6 ? "#a78bfa" : "#38bdf8";
              sctx.fillRect(b * (barW + 2), sh - bh, barW, bh);
            }
          }
        }
      }

      touch.rotX += (touch.targetRotX - touch.rotX) * 0.08;
      touch.rotY += (touch.targetRotY - touch.rotY) * 0.08;
      touch.scale += (touch.targetScale - touch.scale) * 0.08;

      if (!touch.isDown && !live.reduceMotion) {
        touch.targetRotY += 0.0022;
      }
      touch.pulseStrength *= 0.94;

      particleSystem.rotation.x = touch.rotX;
      particleSystem.rotation.y = touch.rotY;

      const dynamicScale = touch.scale * (1 + audioBass * 0.25 + touch.pulseStrength * 0.32);
      particleSystem.scale.set(dynamicScale, dynamicScale, dynamicScale);

      const posAttr = particleSystem.geometry.attributes.position as THREE.BufferAttribute;
      const curPos = positionsRef.current!;
      const tgtPos = targetPositionsRef.current!;
      const attractor = touch.attractor;
      const pulse = touch.pulseStrength * 36;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        let tx = tgtPos[i3];
        let ty = tgtPos[i3 + 1];
        let tz = tgtPos[i3 + 2];

        if (pulse > 0.05) {
          tx += tx * 0.018 * pulse;
          ty += ty * 0.018 * pulse;
          tz += tz * 0.018 * pulse;
        }
        if (audioHigh > 0.1) {
          tx += Math.sin(clockTime * 5 + i) * audioHigh * 3;
          ty += Math.cos(clockTime * 5 + i) * audioHigh * 3;
        }
        if (attractor.x < 1000) {
          const dx = attractor.x - curPos[i3];
          const dy = attractor.y - curPos[i3 + 1];
          const distSq = dx * dx + dy * dy;
          if (distSq < 2500 && distSq > 4) {
            const force = (1 - distSq / 2500) * 1.4;
            tx += dx * force;
            ty += dy * force;
          }
        }

        curPos[i3] += (tx - curPos[i3]) * 0.068;
        curPos[i3 + 1] += (ty - curPos[i3 + 1]) * 0.068;
        curPos[i3 + 2] += (tz - curPos[i3 + 2]) * 0.068;
      }

      posAttr.needsUpdate = true;
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.clearTimeout(countTimer);
      cancelAnimationFrame(animFrameIdRef.current);
      window.removeEventListener("resize", onResize);
      host.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      host.removeEventListener("wheel", onWheel);
      host.removeEventListener("touchstart", onTouchStart);
      host.removeEventListener("touchmove", onTouchMove);
      host.removeEventListener("dblclick", onDblClick);

      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      particlesRef.current = null;
    };
  }, []);

  const initAudioContext = () => {
    if (!audioRef.current) return;
    if (!audioContextRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const source = ctx.createMediaElementSource(audioRef.current);
      source.connect(analyser);
      analyser.connect(ctx.destination);
      audioContextRef.current = ctx;
      analyserRef.current = analyser;
      audioDataArrayRef.current = dataArray;
    } else if (audioContextRef.current.state === "suspended") {
      void audioContextRef.current.resume();
    }
  };

  const togglePlayAudio = () => {
    if (!audioRef.current) return;
    initAudioContext();
    if (audioRef.current.paused) {
      void audioRef.current.play().catch(() => {});
      setIsPlayingAudio(true);
    } else {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    }
  };

  const nextTrack = () => {
    const nextIdx = (currentTrackIndex + 1) % MUSIC_PLAYLIST.length;
    setCurrentTrackIndex(nextIdx);
    if (audioRef.current) {
      audioRef.current.src = MUSIC_PLAYLIST[nextIdx].src;
      audioRef.current.load();
      if (isPlayingAudio) {
        initAudioContext();
        void audioRef.current.play().catch(() => {});
      }
    }
  };

  const prevFrameDataRef = useRef<Uint8ClampedArray | null>(null);
  const lastWaveTimeRef = useRef<number>(0);
  const prevHandXRef = useRef<number>(0);

  const toggleCamera = async () => {
    if (isCameraActive) {
      stopCameraTracks();
      setIsCameraActive(false);
      liveRef.current.gestureText = "触控 / 鼠标交互就绪";
      setCurrentGestureText("触控 / 鼠标交互就绪");
      touchStateRef.current.attractor.set(9999, 9999, 0);
      return;
    }

    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("当前浏览器环境不支持摄像头访问");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: "user" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          void videoRef.current?.play().catch(() => {});
        };
      }
      setIsCameraActive(true);
      liveRef.current.gestureText = "摄像头手势追踪已启用";
      setCurrentGestureText("摄像头手势追踪已启用");
    } catch (err: unknown) {
      stopCameraTracks();
      const errMsg = err instanceof Error ? err.message : "未能获取摄像头权限";
      setCameraError(errMsg);
      setIsCameraActive(false);
    }
  };

  useEffect(() => {
    if (!isCameraActive) return;

    let gestureAnimId = 0;
    const setThrottledGestureText = (txt: string) => {
      if (liveRef.current.gestureText !== txt) {
        liveRef.current.gestureText = txt;
        setCurrentGestureText(txt);
      }
    };

    const processVideoFrame = () => {
      gestureAnimId = requestAnimationFrame(processVideoFrame);
      if (!liveRef.current.activeLoop) return;

      const video = videoRef.current;
      const cvCanvas = cvCanvasRef.current;
      if (!video || !cvCanvas || video.readyState < 2) return;

      const ctx = cvCanvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      const width = 160;
      const height = 120;
      if (cvCanvas.width !== width) cvCanvas.width = width;
      if (cvCanvas.height !== height) cvCanvas.height = height;

      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(video, -width, 0, width, height);
      ctx.restore();

      const frame = ctx.getImageData(0, 0, width, height);
      const data = frame.data;
      const prev = prevFrameDataRef.current;

      let skinCount = 0;
      let sumX = 0;
      let sumY = 0;
      let minX = width;
      let maxX = 0;
      let minY = height;
      let maxY = 0;

      for (let y = 0; y < height; y += 2) {
        for (let x = 0; x < width; x += 2) {
          const idx = (y * width + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const isSkin = r > 75 && g > 40 && b > 20 && r > g && r > b && r - g > 15 && r - b > 15;
          let hasMotion = false;
          if (prev) {
            const diff = Math.abs(r - prev[idx]) + Math.abs(g - prev[idx + 1]) + Math.abs(b - prev[idx + 2]);
            if (diff > 50) hasMotion = true;
          }
          if (isSkin || (hasMotion && r > 60)) {
            skinCount++;
            sumX += x;
            sumY += y;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      prevFrameDataRef.current = new Uint8ClampedArray(data);
      ctx.fillStyle = "rgba(9, 11, 22, 0.35)";
      ctx.fillRect(0, 0, width, height);

      if (skinCount > 120 && maxX > minX && maxY > minY) {
        const handX = sumX / skinCount;
        const handY = sumY / skinCount;
        const handSpread = ((maxX - minX) * (maxY - minY)) / (width * height);
        touchStateRef.current.attractor.set(((handX / width) * 2 - 1) * 120, (-(handY / height) * 2 + 1) * 100, 0);

        ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
        ctx.lineWidth = 1.8;
        ctx.strokeRect(minX, minY, maxX - minX, maxY - minY);

        const now = performance.now();
        if (Math.abs(handX - prevHandXRef.current) > 35 && now - lastWaveTimeRef.current > 1200) {
          lastWaveTimeRef.current = now;
          const curIdx = SHAPES.findIndex((s) => s.id === liveRef.current.shape);
          const nextShape = SHAPES[(curIdx + 1) % SHAPES.length].id;
          handleSelectShape(nextShape);
          setThrottledGestureText("快速挥手 · 已切换粒子形态");
        } else if (handSpread > 0.18) {
          touchStateRef.current.targetScale = Math.min(2.0, touchStateRef.current.targetScale + 0.02);
          setThrottledGestureText("手掌张开 · 粒子场扩散");
        } else if (handSpread < 0.08) {
          touchStateRef.current.targetScale = Math.max(0.6, touchStateRef.current.targetScale - 0.02);
          setThrottledGestureText("手掌握拢 · 引力场压缩");
        } else {
          setThrottledGestureText("手势引导中 · 粒子随动");
        }
        prevHandXRef.current = handX;
      } else {
        touchStateRef.current.attractor.set(9999, 9999, 0);
        setThrottledGestureText("手势监测中：请将手伸入镜头");
      }
    };

    gestureAnimId = requestAnimationFrame(processVideoFrame);
    return () => cancelAnimationFrame(gestureAnimId);
  }, [isCameraActive, handleSelectShape]);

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
        "relative w-full overflow-hidden bg-[#090b16] select-none touch-none",
        isFullscreen
          ? "fixed inset-0 z-50 h-screen"
          : "h-[560px] sm:h-[620px] lg:h-[660px] rounded-[24px] border border-violet-500/20 shadow-[var(--shadow-panel)]"
      )}
    >
      <div ref={canvasHostRef} className="absolute inset-0 w-full h-full" />

      <audio
        ref={audioRef}
        src={MUSIC_PLAYLIST[currentTrackIndex].src}
        loop
        preload="none"
        muted={isMuted}
      />

      <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <HoverPrefetchLink
            href="/experiments"
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">实验室</span>
          </HoverPrefetchLink>

          <div className="inline-flex items-center gap-2 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-xs text-slate-200">
            <Sparkles className="w-3.5 h-3.5 text-violet-300" aria-hidden="true" />
            <span>{currentGestureText}</span>
            <span className="hidden md:inline text-[11px] font-mono text-violet-300">
              · {particleCountDisplay.toLocaleString()} 粒子
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={toggleCamera}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full backdrop-blur-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              isCameraActive
                ? "bg-rose-500/20 border-rose-400/50 text-rose-200"
                : "bg-slate-950/75 border-white/15 text-slate-200 hover:border-violet-400/50"
            )}
          >
            {isCameraActive ? <CameraOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isCameraActive ? "关闭摄像头" : "开启摄像头手势"}</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/75 backdrop-blur-md border border-white/15 text-slate-200 hover:text-white cursor-pointer"
            aria-label="全屏切换"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setIsUIPanelOpen((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full backdrop-blur-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              isUIPanelOpen
                ? "bg-violet-500/25 border-violet-400/50 text-violet-200"
                : "bg-slate-950/75 border-white/15 text-slate-200 hover:text-white"
            )}
            aria-expanded={isUIPanelOpen}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">调参</span>
          </button>
        </div>
      </div>

      {cameraError && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-30 max-w-[92%] rounded-xl bg-slate-950/90 border border-amber-400/40 px-4 py-2 text-xs text-amber-200 shadow-xl flex items-center gap-3">
          <span>{cameraError}。您可直接使用鼠标拖拽旋转、滚轮缩放与双击脉冲交互。</span>
          <button
            type="button"
            onClick={() => setCameraError(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
            aria-label="关闭提示"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {isCameraActive && (
        <div className="absolute bottom-24 right-4 z-20 w-40 h-28 sm:w-52 sm:h-36 rounded-2xl overflow-hidden border border-violet-400/45 shadow-2xl bg-black/90">
          <video ref={videoRef} className="hidden" playsInline muted autoPlay />
          <canvas ref={cvCanvasRef} className="w-full h-full object-cover" />
          <div className="absolute bottom-1.5 left-2 right-2 rounded bg-slate-950/80 px-2 py-0.5 text-[10px] text-slate-200 truncate">
            {currentGestureText}
          </div>
        </div>
      )}

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[94%] max-w-2xl">
        <div className="p-2 rounded-2xl bg-slate-950/82 backdrop-blur-xl border border-white/12 shadow-2xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {SHAPES.map((item) => {
              const Icon = item.icon;
              const active = currentShape === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectShape(item.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium shrink-0 transition-colors cursor-pointer",
                    active
                      ? "bg-violet-500/85 text-white shadow-sm"
                      : "text-slate-300 hover:text-white hover:bg-white/10"
                  )}
                  title={item.description}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 pl-2 border-l border-white/12">
            <canvas
              ref={spectrumCanvasRef}
              width={64}
              height={22}
              className={cn(
                "hidden sm:block rounded bg-white/5",
                isPlayingAudio ? "opacity-100" : "opacity-35"
              )}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={togglePlayAudio}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-xl transition-colors cursor-pointer",
                isPlayingAudio
                  ? "bg-violet-500 text-white"
                  : "bg-white/10 text-slate-200 hover:bg-white/15"
              )}
              aria-label={isPlayingAudio ? "暂停音频律动" : "播放音频律动"}
            >
              {isPlayingAudio ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={nextTrack}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-200 hover:bg-white/15 cursor-pointer"
              title="切换下一首音轨"
              aria-label="切换下一首音轨"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {isUIPanelOpen && (
        <aside className="absolute top-14 right-3.5 z-20 w-[calc(100%-1.75rem)] max-w-[276px] rounded-2xl bg-slate-950/90 backdrop-blur-xl border border-white/15 p-4 shadow-2xl text-slate-200 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <span className="text-xs font-semibold text-white">空间粒子调参</span>
            <button
              type="button"
              onClick={() => setIsUIPanelOpen(false)}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
              aria-label="关闭调参面板"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">粒子色谱</span>
              <span className="text-violet-300">{COLOR_PRESETS[colorIndex].name}</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {COLOR_PRESETS.map((preset, idx) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handleSelectColor(idx)}
                  className={cn(
                    "h-6 rounded-lg border transition-all cursor-pointer",
                    colorIndex === idx ? "border-white scale-105" : "border-transparent opacity-65 hover:opacity-100"
                  )}
                  style={{ background: `linear-gradient(135deg, ${preset.c1}, ${preset.c2})` }}
                  title={preset.name}
                  aria-label={`切换配色 ${preset.name}`}
                />
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">粒子光晕半径</span>
              <span className="font-mono text-violet-300 tabular-nums">{particleSize.toFixed(1)}px</span>
            </div>
            <input
              type="range"
              min="0.8"
              max="5.0"
              step="0.2"
              value={particleSize}
              onChange={(e) => setParticleSize(parseFloat(e.target.value))}
              className="w-full accent-violet-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </label>

          <div className="rounded-xl bg-white/5 border border-white/10 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-300 truncate max-w-[180px]">
                {MUSIC_PLAYLIST[currentTrackIndex].title}
              </span>
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                className="text-slate-300 hover:text-white cursor-pointer"
                aria-label={isMuted ? "取消静音" : "静音"}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-violet-300" />}
              </button>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              点击底部播放后按需加载音轨，提取低/高频能量驱动星云律动。
            </p>
          </div>

          <div className="text-[11px] text-slate-400 space-y-1 pt-1 border-t border-white/10">
            <p>• 单指/鼠标拖拽：360° 空间轨道旋转</p>
            <p>• 滚轮 / 双指捏合：缩放粒子场视距</p>
            <p>• 双击画布：触发超新星脉冲波</p>
          </div>
        </aside>
      )}
    </div>
  );
}
