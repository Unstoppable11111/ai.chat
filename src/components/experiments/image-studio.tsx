"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Sparkles,
  Wand2,
  Download,
  Copy,
  Check,
  RefreshCw,
  Sliders,
  Layers,
  Cpu,
  Maximize2,
  X,
  History,
  AlertTriangle,
  Key,
  ShieldCheck,
  Eye,
  EyeOff,
  RotateCcw,
} from "lucide-react";
import { fetchPublicJsonWithCache } from "@/lib/client-cache";

interface GenerationHistoryItem {
  id: string;
  url: string;
  prompt: string;
  provider: string;
  model: string;
  aspectRatio: string;
  durationMs: number;
  failover?: boolean;
  createdAt: string;
}

const INSPIRATION_PROMPTS = [
  "赛博雨夜街头，霓虹水洼倒映着全息广告牌与机械仿生义体行者，电影级逆光氛围",
  "深空双星运转的巨型戴森环结构，星际巡洋舰在引力光辉中破空而行，史诗级天体物理尺度",
  "东方仙侠悬浮仙岛宗门，白衣剑修御剑穿行于千丈云海与破晓金色朝霞之间，高精度国风奇幻",
  "水墨工笔与重工业赛博机甲融合，青铜铭文战铠在深山幽篁竹林落叶中肃穆峙立，大师级笔触",
  "微距摄影，晨露晶莹剔透的水滴凝结在夜光多肉植物尖端，折射微型星系，85mm镜头光斑",
  "复古蒸汽朋克飞艇破开暴风云层，黄铜齿轮与高压蒸汽喷射，落日余晖洒在木质甲板上，吉卜力光影质感",
];

const STYLES = [
  { id: "none", name: "原味直出", desc: "忠实提示词", swatch: "from-stone-300 to-stone-500" },
  { id: "cinematic", name: "电影光影", desc: "宽银幕色调", swatch: "from-amber-600 via-stone-800 to-cyan-700" },
  { id: "anime", name: "新海诚二次元", desc: "通透晴空光影", swatch: "from-sky-400 via-indigo-400 to-rose-300" },
  { id: "photorealistic", name: "85mm 超写实", desc: "物理质感景深", swatch: "from-neutral-600 via-stone-400 to-amber-200" },
  { id: "cyberpunk", name: "赛博霓虹", desc: "冷青与洋红对撞", swatch: "from-cyan-400 via-blue-600 to-fuchsia-600" },
  { id: "fantasy", name: "史诗奇幻", desc: "圣光与粒子氛围", swatch: "from-violet-500 via-purple-700 to-amber-400" },
  { id: "ink", name: "东方水墨", desc: "宣纸留白意境", swatch: "from-[#e7e2d8] via-[#8e6e46] to-[#231e1a]" },
];

const ASPECT_RATIOS = [
  { id: "1:1", label: "1:1", name: "正方", boxClass: "w-4 h-4" },
  { id: "16:9", label: "16:9", name: "横幅", boxClass: "w-5 h-3" },
  { id: "9:16", label: "9:16", name: "竖屏", boxClass: "w-3 h-5" },
  { id: "4:3", label: "4:3", name: "标准", boxClass: "w-4 h-3" },
  { id: "3:4", label: "3:4", name: "海报", boxClass: "w-3 h-4" },
];

export function ImageStudio() {
  const reduceMotion = useReducedMotion();
  const [prompt, setPrompt] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("cinematic");
  const [selectedRatio, setSelectedRatio] = useState("1:1");
  const [selectedProvider, setSelectedProvider] = useState<"auto" | "gemini" | "cloudflare" | "pollinations">("gemini");
  const [isGenerating, setIsGenerating] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [currentResult, setCurrentResult] = useState<GenerationHistoryItem | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [history, setHistory] = useState<GenerationHistoryItem[]>([]);
  const [copied, setCopied] = useState(false);
  const [previewModalUrl, setPreviewModalUrl] = useState<string | null>(null);
  const [balancerStatus, setBalancerStatus] = useState<{
    cloudflareConfigured: boolean;
    pollinationsAvailable: boolean;
    geminiConfigured: boolean;
  }>({ cloudflareConfigured: true, pollinationsAvailable: true, geminiConfigured: true });

  const [cfAccountId, setCfAccountId] = useState("");
  const [cfApiToken, setCfApiToken] = useState("");
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [isSavingCreds, setIsSavingCreds] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState("");
  const generateAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let active = true;
    const initStudio = async () => {
      let currentId = "";
      let currentToken = "";
      try {
        currentId = localStorage.getItem("chen_cf_account_id") || "";
        currentToken = localStorage.getItem("chen_cf_api_token") || "";
      } catch {}

      if (active) {
        setCfAccountId(currentId);
        setCfApiToken(currentToken);
      }

      const data = await fetchPublicJsonWithCache<{
        success?: boolean;
        status?: {
          cloudflareConfigured?: boolean;
          pollinationsAvailable?: boolean;
          geminiConfigured?: boolean;
        };
      }>("/api-generate-image", 60_000, 5000);

      if (!active || !data?.success || !data.status) return;

      const isConfigured = Boolean(data.status.cloudflareConfigured);
      setBalancerStatus({
        cloudflareConfigured: isConfigured,
        pollinationsAvailable: Boolean(data.status.pollinationsAvailable),
        geminiConfigured: Boolean(data.status.geminiConfigured ?? true),
      });

      if (!isConfigured && currentId && currentToken) {
        try {
          const syncRes = await fetch("/api-generate-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "save-credentials",
              cfAccountId: currentId,
              cfApiToken: currentToken,
            }),
          });
          const syncData = await syncRes.json();
          if (syncData.success && active) {
            setBalancerStatus((prev) => ({ ...prev, cloudflareConfigured: true }));
          }
        } catch {}
      }
    };

    void initStudio();
    return () => {
      active = false;
      generateAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!isGenerating) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isGenerating]);

  const handleSaveCredentials = async () => {
    if (!cfAccountId.trim() || !cfApiToken.trim()) {
      setErrorMsg("Cloudflare Account ID 与 API Token 不能为空。");
      return;
    }
    setIsSavingCreds(true);
    setSaveSuccessMsg("");
    try {
      const res = await fetch("/api-generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save-credentials",
          cfAccountId: cfAccountId.trim(),
          cfApiToken: cfApiToken.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "保存凭据失败");
      }

      try {
        localStorage.setItem("chen_cf_account_id", cfAccountId.trim());
        localStorage.setItem("chen_cf_api_token", cfApiToken.trim());
      } catch {}

      setBalancerStatus((prev) => ({ ...prev, cloudflareConfigured: true }));
      setSaveSuccessMsg("凭证已成功保存并激活！");
      setTimeout(() => {
        setShowConfigModal(false);
        setSaveSuccessMsg("");
      }, 1200);
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || "激活凭证失败");
    } finally {
      setIsSavingCreds(false);
    }
  };

  const handleGenerate = async (targetPrompt?: string) => {
    const finalPrompt = (targetPrompt || prompt).trim();
    if (!finalPrompt) {
      setErrorMsg("请输入画面描述提示词后再生成。");
      return;
    }
    setErrorMsg("");
    setElapsedSeconds(0);
    setIsGenerating(true);

    generateAbortRef.current?.abort();
    const controller = new AbortController();
    generateAbortRef.current = controller;

    try {
      const res = await fetch("/api-generate-image", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: finalPrompt,
          style: selectedStyle,
          aspectRatio: selectedRatio,
          provider: selectedProvider,
          cfAccountId: cfAccountId.trim() || undefined,
          cfApiToken: cfApiToken.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "生成失败，请稍后重试");
      }

      const item: GenerationHistoryItem = {
        id: `img_${Date.now()}`,
        url: data.imageUrl,
        prompt: finalPrompt,
        provider: data.provider,
        model: data.model,
        aspectRatio: data.aspectRatio,
        durationMs: data.durationMs,
        failover: data.failover,
        createdAt: new Date().toLocaleTimeString("zh-CN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      };

      setCurrentResult(item);
      setHistory((prev) => [item, ...prev.slice(0, 7)]);
    } catch (err: unknown) {
      if ((err as Error).name !== "AbortError") {
        setErrorMsg((err as Error).message || "请求失败，当前生成通道暂时不可用。");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyLink = () => {
    if (!currentResult) return;
    const fullUrl = `${window.location.origin}${currentResult.url}`;
    void navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    if (!currentResult) return;
    try {
      const res = await fetch(currentResult.url);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `studio-art-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(currentResult.url, "_blank");
    }
  };

  const pickRandomInspiration = () => {
    const random = INSPIRATION_PROMPTS[Math.floor(Math.random() * INSPIRATION_PROMPTS.length)];
    setPrompt(random);
  };

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* 左侧 5 列：专业创意控制面板 */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6 shadow-[var(--shadow-soft)] space-y-5">
          <div className="space-y-5">
            {/* 提示词输入区 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5 text-[var(--accent-violet)]" aria-hidden="true" />
                  <span>视觉提示词 (Prompt)</span>
                </label>
                <button
                  type="button"
                  onClick={pickRandomInspiration}
                  className="text-xs text-[var(--accent-tech)] hover:underline flex items-center gap-1 font-medium cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  <span>随机灵感</span>
                </button>
              </div>

              <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="描述主体、光影氛围、材质细节与构图方式，例如：雨夜霓虹街景，电影感 35mm 逆光…"
                  rows={3}
                  maxLength={1000}
                  className="w-full px-3.5 py-3 text-sm rounded-2xl bg-[var(--surface-recessed)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-violet)] focus:bg-[var(--surface-card)] focus:outline-none transition-colors resize-none leading-relaxed"
                />
                <span className="absolute right-3 bottom-2.5 text-[10px] text-[var(--text-muted)] font-mono">
                  {prompt.length}/1000
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-[var(--text-muted)]">快捷预设:</span>
                {["赛博雨夜", "戴森环", "白衣仙侠", "水墨机甲", "微距露珠"].map((kw, idx) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => setPrompt(INSPIRATION_PROMPTS[idx])}
                    className="text-[11px] px-2.5 py-0.5 rounded-full bg-[var(--surface-recessed)] hover:bg-[var(--surface-stone)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors cursor-pointer"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </div>

            {/* 艺术风格视觉预览卡片 */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[var(--accent-violet)]" aria-hidden="true" />
                <span>艺术风格视觉预设</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-3 gap-2">
                {STYLES.map((style) => {
                  const active = selectedStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setSelectedStyle(style.id)}
                      className={`group flex items-center gap-2 rounded-xl border p-2 text-left transition-all cursor-pointer ${
                        active
                          ? "border-[var(--accent-violet)] bg-[var(--accent-violet)]/8 shadow-2xs"
                          : "border-[var(--border-subtle)] bg-[var(--surface-recessed)] hover:border-[var(--border-hover)]"
                      }`}
                    >
                      <span
                        className={`h-7 w-7 shrink-0 rounded-lg bg-gradient-to-br ${style.swatch} border border-black/10`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                          {style.name}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">{style.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 画幅比例直观图示 */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[var(--accent-violet)]" aria-hidden="true" />
                <span>画幅比例</span>
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {ASPECT_RATIOS.map((ratio) => {
                  const active = selectedRatio === ratio.id;
                  return (
                    <button
                      key={ratio.id}
                      type="button"
                      onClick={() => setSelectedRatio(ratio.id)}
                      className={`flex flex-col items-center justify-center gap-1.5 py-2 px-1 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? "border-[var(--accent-violet)] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] font-semibold"
                          : "border-[var(--border-subtle)] bg-[var(--surface-recessed)] text-[var(--text-secondary)] hover:border-[var(--border-hover)]"
                      }`}
                    >
                      <span
                        className={`rounded-[3px] border ${
                          active ? "border-current" : "border-[var(--text-muted)]"
                        } ${ratio.boxClass}`}
                        aria-hidden="true"
                      />
                      <span className="text-[11px] font-mono leading-none">{ratio.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 多通道调度状态与引擎选择 */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[var(--accent-violet)]" aria-hidden="true" />
                  <span>生图推理通道</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowConfigModal(true)}
                  className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border flex items-center gap-1 transition cursor-pointer ${
                    balancerStatus.cloudflareConfigured
                      ? "border-[var(--accent-jade)]/30 bg-[var(--accent-jade)]/10 text-[var(--accent-jade)]"
                      : "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                  }`}
                >
                  <Key className="w-3 h-3" aria-hidden="true" />
                  <span>
                    {balancerStatus.cloudflareConfigured ? "CF + FLUX 双通道就绪" : "配置 CF 凭据"}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5">
                {(
                  [
                    { id: "gemini", label: "本站星绘专线", ready: balancerStatus.geminiConfigured },
                    { id: "auto", label: "双通道智能均衡", ready: true },
                    { id: "cloudflare", label: "Cloudflare Workers AI", ready: balancerStatus.cloudflareConfigured },
                    { id: "pollinations", label: "Pollinations FLUX", ready: balancerStatus.pollinationsAvailable },
                  ] as const
                ).map((prov) => {
                  const active = selectedProvider === prov.id;
                  return (
                    <button
                      key={prov.id}
                      type="button"
                      onClick={() => {
                        if (prov.id === "cloudflare" && !balancerStatus.cloudflareConfigured) {
                          setShowConfigModal(true);
                        }
                        setSelectedProvider(prov.id);
                        setErrorMsg("");
                      }}
                      className={`flex items-center justify-between gap-1.5 px-3 py-2 rounded-xl border text-xs transition cursor-pointer ${
                        active
                          ? "border-[var(--accent-violet)] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] font-semibold"
                          : "border-[var(--border-subtle)] bg-[var(--surface-recessed)] text-[var(--text-secondary)] hover:border-[var(--border-hover)]"
                      }`}
                    >
                      <span className="truncate">{prov.label}</span>
                      <span
                        className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                          prov.ready ? "bg-emerald-400" : "bg-amber-400"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl bg-[var(--surface-recessed)] border border-[var(--border-subtle)] px-3 py-2 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-jade)] shrink-0" aria-hidden="true" />
                  <span>每日生成配额：每人每日 3 张（站长不限量）</span>
                </span>
                <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0">0 点重置</span>
              </div>
            </div>
          </div>

          {/* 错误与提交按钮 */}
          <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
            {errorMsg && (
              <div className="p-3 rounded-2xl bg-[var(--quant-up)]/10 border border-[var(--quant-up)]/30 text-[var(--quant-up)] text-xs flex items-center justify-between gap-3">
                <div className="flex items-start gap-2 min-w-0">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="leading-snug">{errorMsg}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleGenerate()}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--cta-primary-bg)] px-3 py-1 text-[11px] font-medium text-[var(--cta-primary-fg)] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>重试</span>
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={isGenerating || !prompt.trim()}
              onClick={() => void handleGenerate()}
              className="btn-studio-primary w-full py-3.5 px-6 text-sm font-semibold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shadow-[var(--shadow-soft)]"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>正在调度神经渲染… ({elapsedSeconds}s)</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>生成高精视觉作品</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 右侧 7 列：视觉主体作品画布与画廊 */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-5 sm:p-6 shadow-[var(--shadow-soft)]">
          <div className="relative flex-1 min-h-[380px] sm:min-h-[460px] rounded-[18px] bg-[#13161f] border border-white/10 flex flex-col justify-center items-center overflow-hidden p-3 sm:p-4">
            <AnimatePresence mode="wait">
              {isGenerating ? (
                <motion.div
                  key="generating"
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0 }}
                  className="flex flex-col items-center justify-center p-8 text-center space-y-4 text-white"
                >
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full border-2 border-white/15 border-t-[#a78bfa] animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-[#d4b47a]" aria-hidden="true" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold">正在执行多通道神经渲染</h3>
                    <p className="text-xs text-slate-300 mt-1 max-w-xs">
                      {selectedProvider === "gemini"
                        ? "本站星绘专线正在构图渲染…"
                        : selectedProvider === "cloudflare"
                        ? "Cloudflare Workers AI 正在生成…"
                        : selectedProvider === "pollinations"
                        ? "Pollinations FLUX.1 正在多步降噪…"
                        : "智能均衡调度器正在择优渲染…"}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-mono text-[#d4b47a] tabular-nums">
                    已耗时 {elapsedSeconds}s
                  </span>
                </motion.div>
              ) : currentResult ? (
                <motion.div
                  key={currentResult.id}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="relative w-full h-full flex flex-col justify-between items-center group"
                >
                  <div className="relative w-full flex-1 min-h-[320px] flex items-center justify-center overflow-hidden rounded-xl">
                    <Image
                      src={currentResult.url}
                      alt={currentResult.prompt}
                      width={1024}
                      height={1024}
                      unoptimized
                      priority
                      className="max-h-[420px] w-auto max-w-full object-contain rounded-xl transition-transform duration-300 group-hover:scale-[1.01]"
                    />
                    <button
                      type="button"
                      onClick={() => setPreviewModalUrl(currentResult.url)}
                      className="absolute top-3 right-3 p-2.5 rounded-full bg-black/65 hover:bg-black/85 text-white backdrop-blur-md border border-white/15 transition cursor-pointer"
                      title="放大查看原图"
                      aria-label="放大查看原图"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="w-full mt-3 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-xs text-slate-200">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[#d4b47a] font-medium">
                        {currentResult.provider === "gemini"
                          ? "本站星绘专线"
                          : currentResult.provider === "cloudflare"
                          ? "Cloudflare AI"
                          : "Pollinations FLUX"}
                      </span>
                      <span className="font-mono text-slate-300 tabular-nums">
                        {(currentResult.durationMs / 1000).toFixed(1)}s · {currentResult.aspectRatio}
                      </span>
                      {currentResult.failover && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px]">
                          已触发自动容灾切换
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition flex items-center gap-1 cursor-pointer"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? "已复制" : "复制链接"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDownload()}
                        className="px-3.5 py-1 rounded-full bg-[#f5f3ed] hover:bg-white text-[#13161f] font-semibold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>下载原图</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center p-8 text-center text-slate-300 space-y-3"
                >
                  <div className="p-4 rounded-2xl bg-white/[0.06] border border-white/10">
                    <Sparkles className="w-7 h-7 text-[#d4b47a]" aria-hidden="true" />
                  </div>
                  <div className="text-sm font-semibold text-white">创意画布已就绪</div>
                  <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                    在左侧选择艺术风格与画幅比例，输入画面描述或使用「随机灵感」，生成结果将在此画廊舞台高清呈现。
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 历史生成作品画廊胶片条 */}
          {history.length > 0 && (
            <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] mb-2.5">
                <span className="flex items-center gap-1.5 font-medium">
                  <History className="w-3.5 h-3.5 text-[var(--accent-violet)]" aria-hidden="true" />
                  <span>本次会话作品画廊 ({history.length})</span>
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">点击缩略图切换检视</span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentResult(item)}
                    className={`relative aspect-square rounded-xl overflow-hidden border transition-all cursor-pointer ${
                      currentResult?.id === item.id
                        ? "border-[var(--accent-violet)] ring-2 ring-[var(--accent-violet)]/35 scale-[1.03]"
                        : "border-[var(--border-subtle)] hover:border-[var(--border-hover)] opacity-80 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={item.url}
                      alt={item.prompt}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 全屏放大 Modal */}
      <AnimatePresence>
        {previewModalUrl && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setPreviewModalUrl(null)}
          >
            <div className="relative max-w-5xl max-h-[90vh] w-full flex items-center justify-center">
              <button
                type="button"
                onClick={() => setPreviewModalUrl(null)}
                aria-label="关闭大图预览"
                className="absolute -top-12 right-0 p-2 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
              <div className="relative w-full max-h-[85vh] aspect-square flex items-center justify-center">
                <Image
                  src={previewModalUrl}
                  alt="AI 视觉生成大图"
                  fill
                  unoptimized
                  className="object-contain rounded-2xl shadow-2xl"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cloudflare Workers AI 凭证弹窗 */}
      <AnimatePresence>
        {showConfigModal && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowConfigModal(false)}
          >
            <div
              className="relative max-w-md w-full rounded-[24px] bg-[var(--surface-card)] border border-[var(--border-default)] p-6 shadow-[var(--shadow-lift)] space-y-4 text-[var(--text-primary)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-2xl bg-[var(--accent-violet)]/10 text-[var(--accent-violet)]">
                    <Key className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">Cloudflare Workers AI 凭证</h3>
                    <p className="text-[11px] text-[var(--text-muted)]">接入 FLUX.1 Schnell 极速出图引擎</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  aria-label="关闭配置弹窗"
                  className="p-1.5 rounded-full text-[var(--text-muted)] hover:bg-[var(--surface-recessed)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">Account ID</label>
                  <input
                    type="text"
                    value={cfAccountId}
                    onChange={(e) => setCfAccountId(e.target.value)}
                    placeholder="例如: 812d4f91a75d..."
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-[var(--surface-recessed)] border border-[var(--border-default)] font-mono text-[var(--text-primary)] focus:border-[var(--accent-violet)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">API Token</label>
                  <div className="relative">
                    <input
                      type={showToken ? "text" : "password"}
                      value={cfApiToken}
                      onChange={(e) => setCfApiToken(e.target.value)}
                      placeholder="输入 Cloudflare Workers AI Token (例如: cfut_...)"
                      className="w-full px-3.5 py-2 pr-9 text-xs rounded-xl bg-[var(--surface-recessed)] border border-[var(--border-default)] font-mono text-[var(--text-primary)] focus:border-[var(--accent-violet)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowToken(!showToken)}
                      className="absolute right-2.5 top-2.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {showToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] space-y-1 leading-relaxed">
                  <div className="flex items-center gap-1.5 font-medium text-[var(--accent-violet)]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>安全写入服务器运行时并同步至本地缓存</span>
                  </div>
                  <p>
                    填入您的 Cloudflare Workers AI Account ID 与 API Token，保存后即可在生图工坊与小说工作流中即时调用。
                  </p>
                </div>

                {saveSuccessMsg && (
                  <div className="p-2.5 rounded-xl bg-[var(--accent-jade)]/12 border border-[var(--accent-jade)]/30 text-[var(--accent-jade)] text-xs flex items-center gap-2">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>{saveSuccessMsg}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="px-3.5 py-2 rounded-full text-xs text-[var(--text-secondary)] hover:bg-[var(--surface-recessed)] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="button"
                  disabled={isSavingCreds}
                  onClick={() => void handleSaveCredentials()}
                  className="btn-studio-primary px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {isSavingCreds ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>正在激活…</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>保存并激活凭证</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
