"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  User,
  MapPin,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Eye,
  Download,
  Maximize2,
  Clock,
  Upload,
  Link as LinkIcon,
  X,
  Zap,
  ArrowRight,
} from "lucide-react";
import type { BibleData, ChapterData, CharacterCard, VisualAssetItem, WorkflowConfig } from "@/types/workflow";

interface VisualAssetsBoardProps {
  projectId?: string;
  bible: BibleData | null;
  coverUrl?: string;
  visualAssets: VisualAssetItem[];
  chapters?: ChapterData[];
  config: WorkflowConfig;
  onSaveVisualAsset: (asset: VisualAssetItem, projectId?: string) => void;
  onUpdateCover?: (newCoverUrl: string, projectId?: string) => void;
  onQueueBusy?: (message?: string) => void;
  onSecurityAlert?: (message: string) => void;
  onQuotaLimit?: (message: string) => void;
}

const COOLDOWN_STORAGE_KEY = "chen_workflow_image_cooldown_until";

/**
 * 前端 Canvas 极速无损压缩，将本地巨型图片限制在 1024px 并压缩为轻量 WebP，杜绝数兆 Base64 卡死主线程
 */
function compressImageFile(file: File, maxDimension = 1024, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        // 压缩为轻量 WebP，体积从 5MB 缩减至 80KB~150KB
        const compressedDataUrl = canvas.toDataURL("image/webp", quality);
        resolve(compressedDataUrl);
      };
      img.onerror = () => resolve(e.target?.result as string);
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function VisualAssetsBoard({
  projectId,
  bible,
  coverUrl,
  visualAssets = [],
  chapters = [],
  config,
  onSaveVisualAsset,
  onUpdateCover,
  onQueueBusy,
  onSecurityAlert,
  onQuotaLimit,
}: VisualAssetsBoardProps) {
  const [generationStates, setGenerationStates] = useState<Record<string, { status: "loading" | "error" | "cancelled" | "fallback"; message?: string }>>({});
  const controllersRef = React.useRef(new Map<string, AbortController>());
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [cooldownRemaining] = useState<number>(0);
  const [selectedProvider, setSelectedProvider] = useState<"cloudflare" | "pollinations" | "gemini" | "auto">("gemini");

  // 防止浏览器强缓存旧图导致"延迟并返回上一张图片"
  const getRenderUrl = (url?: string, createdAt?: string) => {
    if (!url) return "";
    if (url.startsWith("/generated/")) {
      const ts = createdAt ? new Date(createdAt).getTime() : Date.now();
      return `${url}?v=${ts}`;
    }
    return url;
  };

  // 替换封面模态框与输入状态
  const [isReplaceModalOpen, setIsReplaceModalOpen] = useState(false);
  const [replaceUrlInput, setReplaceUrlInput] = useState("");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Leaving a book or tab cancels its requests before callbacks can update another book.
  useEffect(() => {
    const controllers = controllersRef.current;
    try {
      localStorage.removeItem(COOLDOWN_STORAGE_KEY);
    } catch {
      // 忽略
    }
    return () => { for (const controller of controllers.values()) controller.abort(); controllers.clear(); };
  }, []);

  // 保存图片到本地
  const handleDownloadImage = async (url: string, filename: string) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objectUrl);
    } catch {
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.target = "_blank";
      a.click();
    }
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (!bible) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center text-[var(--text-secondary)] rounded-3xl border border-dashed border-[var(--border-hover)] bg-[var(--surface-card)]">
        <ImageIcon className="w-10 h-10 text-[var(--text-secondary)] mb-3" />
        <h3 className="text-sm font-bold text-[var(--text-primary)]">暂无小说资产</h3>
        <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-sm">
          在左侧启动工业化工作流生成小说大纲后，此处将解锁主人公立绘画像与核心场景概念图生成功能。
        </p>
      </div>
    );
  }

  const generateAsset = async (
    assetId: string,
    type: "character" | "scene",
    title: string,
    subtitle: string,
    description: string,
    details: { name: string; role: string; personality: string; appearance: string; plot?: string }
  ) => {
    if (!projectId || controllersRef.current.has(assetId)) return;
    const controller = new AbortController();
    controllersRef.current.set(assetId, controller);
    setGenerationStates((previous) => ({ ...previous, [assetId]: { status: "loading" } }));
    const timeout = setTimeout(() => controller.abort(new DOMException("生图请求超时，请重试", "TimeoutError")), 180_000);
    try {
      const response = await fetch("/api-workflow/generate-assets", {
        method: "POST", headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          projectId,
          type,
          ...details,
          description,
          style: config.style || "",
          worldview: bible.worldview,
          genre: config.genre || "都市异能",
          provider: selectedProvider,
        }),
      });
      const data = await response.json().catch(() => null);
      if (controller.signal.aborted) return;
      if (!response.ok || !data?.success || !data.image_url) {
        const message =
          data?.error ||
          (response.status === 502
            ? "生图服务暂时不可用或网络异常（HTTP 502），请稍后重试。"
            : response.status === 504
              ? "生图服务响应超时（HTTP 504），请稍后重试。"
              : `生图服务请求未完成（HTTP ${response.status}），请重试。`);
        if (data?.code === "DAILY_ASSET_QUOTA_EXCEEDED") onQuotaLimit?.(message);
        else if (response.status === 401 || data?.code === "PROMPT_INJECTION_DETECTED") onSecurityAlert?.(message);
        else if (response.status === 429) onQueueBusy?.(message);
        throw new Error(message);
      }
      const isFallback = Boolean(data.isFallback || data.status === "fallback");
      onSaveVisualAsset({
        id: assetId, type, title, subtitle, description,
        image_url: data.image_url, created_at: new Date().toISOString(),
        status: isFallback ? "fallback" : "generated",
        metadata: data.metadata,
      }, projectId);
      setGenerationStates((previous) => {
        const next = { ...previous };
        if (isFallback) next[assetId] = { status: "fallback", message: data?.warning || "当前为降级矢量预览图，可随时重新生成。" };
        else delete next[assetId];
        return next;
      });
    } catch (error) {
      const timedOut = controller.signal.reason?.name === "TimeoutError";
      const cancelled = controller.signal.aborted && !timedOut;
      setGenerationStates((previous) => ({ ...previous, [assetId]: {
        status: cancelled ? "cancelled" : "error",
        message: timedOut ? "生成超时，原图已保留，可重试。" : cancelled ? "已取消，原图已保留。" : error instanceof Error ? error.message : "生成失败，原图已保留。",
      } }));
    } finally {
      clearTimeout(timeout);
      controllersRef.current.delete(assetId);
    }
  };

  const handleGenerateCharacterPortrait = (char: CharacterCard, idx: number) =>
    generateAsset(`char_${char.name}_${idx}`, "character", char.name, char.role,
      `${char.personality} | ${char.appearance || char.visual_traits || ""}`,
      { name: char.name, role: char.role, personality: char.personality, appearance: char.appearance || char.visual_traits || char.motivation });

  const handleGenerateSceneConcept = (sceneTitle: string, idx: number) => {
    const outline = bible.outlines?.[idx];
    const chapter = chapters.find((item) => item.chapter_number === outline?.chapter_number);
    const plot = [outline?.goal, outline?.conflict, outline?.hook, chapter?.summary, ...(chapter?.video_prompts || []).map((shot) => `${shot.scene_title}: ${shot.visual_description}`)].filter(Boolean).join("\n").slice(0, 8000);
    return generateAsset(`scene_${idx}`, "scene", sceneTitle, "核心剧情场景",
      [outline?.goal, outline?.conflict, outline?.hook].filter(Boolean).join(" | "),
      { name: sceneTitle, role: outline?.goal || "", personality: outline?.conflict || "", appearance: outline?.hook || "", plot });
  };

  const renderGenerationStatus = (assetId: string, asset?: VisualAssetItem) => {
    const state = generationStates[assetId];
    return (
      <>
        {state?.status === "loading" && <button type="button" onClick={() => controllersRef.current.get(assetId)?.abort()} className="inline-flex items-center gap-1 text-xs text-[var(--quant-up)]"><X className="h-3.5 w-3.5" />取消生成</button>}
        {state?.message && <p role="status" className={state.status === "error" ? "text-xs text-[var(--quant-up)]" : "text-xs text-[var(--quant-warn)]"}>{state.message}</p>}
        {!!asset?.previous_versions?.length && <div className="flex flex-wrap gap-2 pt-1">{asset.previous_versions.map((version, index) => <button key={version.created_at + index} type="button" title={`查看候选图 ${index + 1}`} onClick={() => setPreviewImage(version.image_url)} className="relative h-12 w-12 shrink-0 overflow-hidden rounded border border-[var(--border-default)]"><Image src={version.image_url} alt={`候选图 ${index + 1}`} fill unoptimized sizes="48px" className="object-cover" /></button>)}</div>}
      </>
    );
  };

  // 提取小说中的主要场景列表
  const scenes = bible.outlines?.map((o) => o.title) || ["第一章 核心交锋地", "第二章 阴谋深处"];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* 冷却警告通知条 */}
      {cooldownRemaining > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3 text-[var(--quant-warn)] animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-[var(--quant-warn)] shrink-0">
              <Clock className="w-4 h-4 animate-spin" />
            </div>
            <div>
              <h4 className="text-xs font-bold">生图并发/超时冷却保护生效中</h4>
              <p className="text-[11px] text-[var(--quant-warn)]/80">
                由于检测到上游并发上限或超时，系统已启用指数退避保护，期间暂停提交视觉资产生成。
              </p>
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-[var(--quant-warn)] font-mono text-xs font-bold shrink-0">
            剩余 {formatSeconds(cooldownRemaining)}
          </div>
        </div>
      )}

      {/* 顶部通告与引擎配置条 */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-cyan-500/10 border border-purple-500/20 flex flex-col gap-3.5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/20 text-[var(--accent-tech)] shrink-0">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold text-[var(--text-primary)]">
                  小说视觉资产库 & 生图引擎中枢
                </h4>
                <span className="text-[10px] font-mono text-[var(--accent-tech)] bg-[var(--accent-tech)]/12 border border-purple-300/60 px-1.5 py-0.2 rounded-full font-semibold">
                  FLUX.1 级联优化
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                人物立绘与场景概念图生成服务。支持自由切换底层出图引擎，优先推荐使用 Cloudflare 极速通道。
              </p>
            </div>
          </div>

          <Link
            href="/experiments/image-studio"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-xs hover:shadow transition-all shrink-0 self-start sm:self-auto cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-200" />
            <span>独立 AI 生图工坊</span>
            <ArrowRight className="w-3.5 h-3.5 text-purple-200" />
          </Link>
        </div>

        {/* 模型/引擎选择器 */}
        <div className="pt-2 border-t border-purple-500/10 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)] flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-[var(--accent-tech)]" />
            <span>出图通道：</span>
          </span>
          <button
            type="button"
            onClick={() => setSelectedProvider("gemini")}
            className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedProvider === "gemini"
                ? "bg-purple-600 text-white shadow-xs"
                : "bg-[var(--surface-card)] hover:bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-default)]"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            <span>星绘引擎 (本站AI专线·电影级质感)</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedProvider("cloudflare")}
            className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedProvider === "cloudflare"
                ? "bg-purple-600 text-white shadow-xs"
                : "bg-[var(--surface-card)] hover:bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-default)]"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Cloudflare FLUX.1 (4秒极速)</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedProvider("pollinations")}
            className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedProvider === "pollinations"
                ? "bg-purple-600 text-white shadow-xs"
                : "bg-[var(--surface-card)] hover:bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-default)]"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            <span>Pollinations FLUX (开源备用)</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedProvider("auto")}
            className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedProvider === "auto"
                ? "bg-purple-600 text-white shadow-xs"
                : "bg-[var(--surface-card)] hover:bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-default)]"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>智能多通道均衡容灾</span>
          </button>
        </div>
      </div>

      {/* 1. 商业级小说封面海报 (融合主角与核心场景) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-600" />
            <h3 className="text-sm font-bold text-[var(--text-primary)]">出版级电影封面海报</h3>
            <span className="text-[10px] text-[var(--text-secondary)] font-mono">已融合主角剪影与主场景 · 支持无损放大与本地保存</span>
          </div>
        </div>

        <div className="p-4 sm:p-6 rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] flex flex-col sm:flex-row items-center gap-6 shadow-xs">
          <div className="relative w-40 h-60 sm:w-48 sm:h-72 rounded-2xl overflow-hidden shadow-xl border border-[var(--border-hover)] shrink-0 bg-slate-900 group">
            {coverUrl ? (
              <>
                <Image
                  src={coverUrl}
                  alt={bible.title}
                  fill
                  unoptimized
                  loading="lazy"
                  className="object-cover  transition-transform duration-300"
                />
                <button
                  type="button"
                  onClick={() => setPreviewImage(coverUrl)}
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1.5 cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>放大封面</span>
                </button>
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[var(--text-secondary)] text-xs p-4 text-center">
                <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
                <span>全书生成完毕后自动精美出炉</span>
              </div>
            )}
          </div>

          <div className="space-y-2.5 text-center sm:text-left flex-1">
            <div className="inline-block px-2.5 py-0.5 rounded-full bg-[var(--accent-tech)]/12 text-[var(--accent-tech)] border border-[var(--accent-tech)]/30 text-[10px] font-semibold">
              {config.genre || "都市异能"} · 出版级精装海报
            </div>
            <h4 className="text-lg font-black text-[var(--text-primary)]">{bible.title}</h4>
            <p className="text-xs text-[var(--text-secondary)] max-w-md leading-relaxed">
              {bible.logline || "暂无一句话故事钩子"}
            </p>
            <div className="text-[11px] text-[var(--text-secondary)] space-y-1 pt-1 font-mono">
              <p>主角：{bible.characters?.[0]?.name || "核心逆行者"}</p>
              <p>核心发生地：{scenes[0] || "高能剧情现场"}</p>
            </div>

            {/* 封面操作区: 替换封面、放大与保存本地 */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsReplaceModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-600 text-white hover:bg-cyan-700 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>替换封面 (与书架同步)</span>
              </button>

              {coverUrl && (
                <>
                  <button
                    type="button"
                    onClick={() => setPreviewImage(coverUrl)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--accent-tech)]/12 text-[var(--accent-tech)] hover:bg-[var(--accent-tech)]/12 border border-[var(--accent-tech)]/30 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>放大查看封面</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleDownloadImage(coverUrl, `《${bible.title}》_出版级电影封面.png`)
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>保存封面到本地</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. 主要人物立绘画像资产 (按需手动触发) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[var(--accent-tech)]" />
            <h3 className="text-sm font-bold text-[var(--text-primary)]">主要人物专属立绘画像</h3>
            <span className="text-[10px] text-[var(--text-secondary)]">点击卡片下方按钮手动确认生成</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {bible.characters?.map((char, idx) => {
            const assetId = `char_${char.name}_${idx}`;
            const existingAsset = visualAssets.find((a) => a.id === assetId);
            const isGenerating = generationStates[assetId]?.status === "loading";

            return (
              <div
                key={char.name}
                className="p-4 rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                {/* 立绘图像区域 */}
                <div className="relative w-full h-56 rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 to-indigo-950 border border-[var(--border-default)] flex items-center justify-center">
                  {existingAsset?.image_url ? (
                    <>
                      <Image
                        src={getRenderUrl(existingAsset.image_url, existingAsset.created_at)}
                        alt={char.name}
                        fill
                        unoptimized
                        loading="lazy"
                        className="object-cover"
                      />
                      {/* 出图通道标识徽章 */}
                      {existingAsset.status === "fallback" ? (
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-amber-500/85 backdrop-blur-xs text-[10px] font-bold text-white shadow-xs">
                          矢量预览保底
                        </div>
                      ) : existingAsset.metadata?.provider === "gemini" ? (
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-blue-600/85 backdrop-blur-xs text-[10px] font-bold text-white shadow-xs flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5 text-cyan-200" />
                          <span>本站 星绘</span>
                        </div>
                      ) : existingAsset.metadata?.provider === "cloudflare" ? (
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-purple-600/85 backdrop-blur-xs text-[10px] font-bold text-white shadow-xs flex items-center gap-1">
                          <Zap className="w-2.5 h-2.5 text-yellow-300 fill-yellow-300" />
                          <span>CF FLUX.1</span>
                        </div>
                      ) : existingAsset.metadata?.provider === "pollinations" ? (
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-cyan-600/85 backdrop-blur-xs text-[10px] font-bold text-white shadow-xs">
                          Pollinations FLUX
                        </div>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setPreviewImage(getRenderUrl(existingAsset.image_url, existingAsset.created_at))}
                        className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/60 text-white hover:bg-black/80 transition-colors cursor-pointer"
                        title="查看大图"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className="text-center p-4 space-y-2 text-[var(--text-secondary)]">
                      <User className="w-8 h-8 mx-auto opacity-40" />
                      <p className="text-xs font-medium">尚未生成视觉立绘</p>
                      <p className="text-[10px] text-[var(--text-secondary)]">点击下方按钮手动确认渲染</p>
                    </div>
                  )}

                  {isGenerating && (
                    <div className="absolute inset-0 bg-black/70  flex flex-col items-center justify-center text-white text-xs gap-2 z-10">
                      <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
                      <span>正在渲染角色立绘...</span>
                      <button type="button" onClick={() => controllersRef.current.get(assetId)?.abort()} title="取消生成" className="rounded p-2 hover:bg-[var(--surface-card)]"><X className="h-4 w-4" /></button>
                    </div>
                  )}
                </div>

                {/* 角色信息与手动生成按钮 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[var(--text-primary)]">{char.name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[var(--accent-tech)]/12 text-[var(--accent-tech)] text-[10px] font-semibold border border-[var(--accent-tech)]/30">
                      {char.role}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                    {char.personality} · {char.appearance || char.visual_traits || char.motivation}
                  </p>

                  <button
                    type="button"
                    disabled={isGenerating || cooldownRemaining > 0}
                    onClick={() => handleGenerateCharacterPortrait(char, idx)}
                    className="w-full mt-2 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border shadow-2xs disabled:opacity-50 border-purple-500/30 bg-[var(--accent-tech)]/12 hover:bg-[var(--accent-tech)]/12 text-[var(--accent-tech)] disabled:cursor-not-allowed"
                  >
                    {cooldownRemaining > 0 ? (
                      <>
                        <Clock className="w-3.5 h-3.5 text-amber-600 animate-spin" />
                        <span className="text-[var(--quant-warn)]">冷却保护中 ({formatSeconds(cooldownRemaining)})</span>
                      </>
                    ) : existingAsset ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>重新生成立绘画像</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-[var(--accent-tech)]" />
                        <span>手动确认生成人物立绘</span>
                      </>
                    )}
                  </button>
                  {renderGenerationStatus(assetId, existingAsset)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. 核心场景概念图资产 (按需手动触发) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[var(--accent-tech)]" />
            <h3 className="text-sm font-bold text-[var(--text-primary)]">核心剧情场景概念透视</h3>
            <span className="text-[10px] text-[var(--text-secondary)]">点击卡片手动确认生成</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {scenes.slice(0, 4).map((sceneTitle, idx) => {
            const assetId = `scene_${idx}`;
            const existingAsset = visualAssets.find((a) => a.id === assetId);
            const isGenerating = generationStates[assetId]?.status === "loading";

            return (
              <div
                key={sceneTitle}
                className="p-4 rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] shadow-2xs hover:shadow-md transition-all space-y-3"
              >
                <div className="relative w-full h-44 rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 to-cyan-950 border border-[var(--border-default)] flex items-center justify-center">
                  {existingAsset?.image_url ? (
                    <>
                      <Image
                        src={getRenderUrl(existingAsset.image_url, existingAsset.created_at)}
                        alt={sceneTitle}
                        fill
                        unoptimized
                        loading="lazy"
                        className="object-cover"
                      />
                      {/* 出图通道标识徽章 */}
                      {existingAsset.status === "fallback" ? (
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-amber-500/85 backdrop-blur-xs text-[10px] font-bold text-white shadow-xs">
                          矢量预览保底
                        </div>
                      ) : existingAsset.metadata?.provider === "gemini" ? (
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-blue-600/85 backdrop-blur-xs text-[10px] font-bold text-white shadow-xs flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5 text-cyan-200" />
                          <span>本站 星绘</span>
                        </div>
                      ) : existingAsset.metadata?.provider === "cloudflare" ? (
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-purple-600/85 backdrop-blur-xs text-[10px] font-bold text-white shadow-xs flex items-center gap-1">
                          <Zap className="w-2.5 h-2.5 text-yellow-300 fill-yellow-300" />
                          <span>CF FLUX.1</span>
                        </div>
                      ) : existingAsset.metadata?.provider === "pollinations" ? (
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-cyan-600/85 backdrop-blur-xs text-[10px] font-bold text-white shadow-xs">
                          Pollinations FLUX
                        </div>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setPreviewImage(getRenderUrl(existingAsset.image_url, existingAsset.created_at))}
                        className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/60 text-white hover:bg-black/80 transition-colors cursor-pointer"
                        title="查看大图"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className="text-center p-4 space-y-1.5 text-[var(--text-secondary)]">
                      <MapPin className="w-7 h-7 mx-auto opacity-40" />
                      <p className="text-xs font-medium">尚未渲染场景概念图</p>
                      <p className="text-[10px] text-[var(--text-secondary)]">点击下方按钮手动确认生成</p>
                    </div>
                  )}

                  {isGenerating && (
                    <div className="absolute inset-0 bg-black/70  flex flex-col items-center justify-center text-white text-xs gap-2 z-10">
                      <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
                      <span>正在绘制场景概念图...</span>
                      <button type="button" onClick={() => controllersRef.current.get(assetId)?.abort()} title="取消生成" className="rounded p-2 hover:bg-[var(--surface-card)]"><X className="h-4 w-4" /></button>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="truncate">
                    <h5 className="text-xs font-bold text-[var(--text-primary)] truncate">{sceneTitle}</h5>
                    <p className="text-[10px] text-[var(--text-secondary)]">高能剧情场景 · 宽幅概念透视</p>
                  </div>

                  <button
                    type="button"
                    disabled={isGenerating || cooldownRemaining > 0}
                    onClick={() => handleGenerateSceneConcept(sceneTitle, idx)}
                    className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border shadow-2xs disabled:opacity-50 border-cyan-500/30 bg-[var(--accent-tech)]/12 hover:bg-[var(--accent-tech)]/12 text-[var(--accent-tech)] cursor-pointer disabled:cursor-not-allowed"
                  >
                    {cooldownRemaining > 0
                      ? `冷却中 (${formatSeconds(cooldownRemaining)})`
                      : existingAsset
                      ? "重新生成"
                      : "生成场景图"}
                  </button>
                </div>
                {renderGenerationStatus(assetId, existingAsset)}
              </div>
            );
          })}
        </div>
      </div>

      {/* 原图弹窗查看 (支持无损放大与一键本地保存) */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80  animate-in fade-in duration-200"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-2xl max-h-[85vh] w-full p-2 bg-slate-900 rounded-3xl border border-[var(--border-hover)] shadow-2xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full h-[70vh] rounded-2xl overflow-hidden">
              <Image
                src={previewImage}
                alt="预览资产"
                fill
                unoptimized
                className="object-contain"
              />
            </div>
            <div className="pt-3 pb-1 flex flex-wrap items-center justify-between w-full px-4 text-white text-xs gap-2">
              <span className="text-[var(--text-secondary)] font-mono text-[11px]">
                Studio Ultra-HD 工业级超清视觉资产 (无水印认证)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadImage(
                      previewImage,
                      `《${bible.title}》_视觉资产_${Date.now()}.png`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-colors cursor-pointer shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>保存到本地</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  className="px-3 py-1.5 rounded-xl bg-[var(--surface-card)] hover:bg-[var(--surface-card)] transition-colors cursor-pointer font-medium"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 替换封面交互模态框 */}
      {isReplaceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4  animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-[var(--surface-card)] p-6 shadow-2xl border border-[var(--border-default)] space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-[var(--accent-tech)]/12 text-[var(--accent-tech)]">
                  <RefreshCw className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">替换小说封面</h3>
                  <p className="text-[11px] text-muted-foreground">
                    替换后与顶部书架封面实时联动双向同步入库
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsReplaceModalOpen(false)}
                className="p-1.5 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-secondary)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 途径 1: 本地图片文件上传 */}
            <div className="p-4 rounded-2xl border border-[var(--border-default)] bg-[var(--surface-recessed)] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-[var(--accent-tech)]" />
                  从本地电脑上传新封面
                </span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    try {
                      const compressedUrl = await compressImageFile(file);
                      if (compressedUrl) {
                        onUpdateCover?.(compressedUrl, projectId);
                        setIsReplaceModalOpen(false);
                      }
                    } catch (err) {
                      console.error("压缩本地封面图片失败:", err);
                    }
                  }
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-4 rounded-xl border border-dashed border-cyan-400 bg-[var(--accent-tech)]/12 hover:bg-[var(--accent-tech)]/12 text-xs font-semibold text-[var(--accent-tech)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>选择本地图片 (PNG / JPG / WEBP)</span>
              </button>
            </div>

            {/* 途径 2: 输入网络图片链接 */}
            <div className="p-4 rounded-2xl border border-[var(--border-default)] bg-[var(--surface-recessed)] space-y-2">
              <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-[var(--accent-tech)]" />
                输入网络图片 URL
              </span>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={replaceUrlInput}
                  onChange={(e) => setReplaceUrlInput(e.target.value)}
                  placeholder="https://example.com/cover.png"
                  className="flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-cyan-500 focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (replaceUrlInput.trim()) {
                      onUpdateCover?.(replaceUrlInput.trim(), projectId);
                      setReplaceUrlInput("");
                      setIsReplaceModalOpen(false);
                    }
                  }}
                  disabled={!replaceUrlInput.trim()}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  应用
                </button>
              </div>
            </div>

            {/* 途径 3: 从已生成的视觉资产中选择 */}
            {visualAssets && visualAssets.length > 0 && (
              <div className="p-4 rounded-2xl border border-[var(--border-default)] bg-[var(--surface-recessed)] space-y-2.5">
                <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent-tech)]" />
                  从已生成的人物画像或场景图中一键设为封面
                </span>
                <div className="grid grid-cols-3 gap-2.5 max-h-44 overflow-y-auto pr-1">
                  {visualAssets.map((asset) => (
                    <div
                      key={asset.id}
                      onClick={() => {
                        onUpdateCover?.(asset.image_url, projectId);
                        setIsReplaceModalOpen(false);
                      }}
                      className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-[var(--border-hover)] hover:border-cyan-500 transition-all cursor-pointer shadow-2xs"
                      title={`设为封面: ${asset.title}`}
                    >
                      <Image
                        src={asset.image_url}
                        alt={asset.title}
                        fill
                        unoptimized
                        className="object-cover  transition-transform"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-black/60 p-1 text-[10px] text-white text-center truncate">
                        {asset.title}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
