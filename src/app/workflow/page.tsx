"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "motion/react";
import { useWorkflowProjects } from "@/components/workflow/use-workflow-projects";
import { canResumeWorkflow, publicWorkflowConfig } from "@/components/workflow/project-state.mjs";
import {
  Sliders,
  Play,
  Square,
  BookOpen,
  Clapperboard,
  FileSpreadsheet,
  FileText,
  Download,
  AlertCircle,
  Plus,
  Compass,
  Image as ImageIcon,
  RefreshCw,
} from "lucide-react";
import { WorkflowIntro } from "@/components/workflow/workflow-intro";
import { NovelShelf } from "@/components/workflow/novel-shelf";
import { ConfigModal } from "@/components/workflow/config-modal";
import {
  PipelineStepper,
  type StepItem,
  type StepStatus,
} from "@/components/workflow/pipeline-stepper";
import { NovelViewer } from "@/components/workflow/novel-viewer";
import { VideoPromptBoard } from "@/components/workflow/video-prompt-board";
import { PitchCard } from "@/components/workflow/pitch-card";
import { VisualAssetsBoard } from "@/components/workflow/visual-assets-board";
import { WorkflowModal, type ModalState } from "@/components/workflow/workflow-modal";
import type {
  BibleData,
  ChapterData,
  PitchNoteData,
  VideoPromptItem,
  VisualAssetItem,
  WorkflowConfig,
  WorkflowProject,
  WorkflowSSEEvent,
} from "@/types/workflow";

const INITIAL_STEPS: StepItem[] = [
  {
    id: "step_1_bible",
    name: "Step 1: 世界观与人物细纲 (Bible)",
    description: "全局世界观、主要人物卡、核心伏笔清单与分章细纲",
    status: "idle",
  },
  {
    id: "step_2_chapters",
    name: "Step 2: 逐章正文创作与流式打字 (Context Cascading)",
    description: "上下文滚动接力，去机械味短句正文实时逐章流式撰写",
    status: "idle",
  },
  {
    id: "step_3_video_prompts",
    name: "Step 3: 电影级 AI 视频分镜 (Video Prompts)",
    description: "提炼 3~4 个高潮镜头，适配 Kling / Runway 4K/24fps",
    status: "idle",
  },
  {
    id: "step_4_polish",
    name: "Step 4: 去 AI 味语言精修与调优 (De-AI Polish)",
    description: "15字以内短句拆分，删除套话，强化动作与物理细节",
    status: "idle",
  },
  {
    id: "step_5_pitch",
    name: "Step 5: 商业包装与终极电影海报 (Pitch & Cover)",
    description: "面向编辑与制片人的商业亮点，汇聚全案生成电影海报",
    status: "idle",
  },
];

const DEFAULT_CONFIG: WorkflowConfig = {
  prompt: "",
  genre: "都市异能",
  style: "快节奏爽感、电影质感",
  chapterCount: 3,
  targetWordCount: 1200,
  deAiLevel: "light",
  customSystemPrompt: "",
  model: "",   // 保持为空，默认走站点内置 AI 对话通道 (与全站 AI 助手一致)
  baseUrl: "", // 保持为空，默认走站点内置 AI 对话通道
  apiKey: "",  // 保持为空，默认走站点内置 AI 对话通道
};

export default function WorkflowPage() {
  // 多小说书架列表
  const { projects, projectsRef, hasMore, loading: shelfLoading, saveError, loadMore, fetchProject, patchProject, createProject, removeProject, retrySaves } = useWorkflowProjects();
  const [projectLoading, setProjectLoading] = useState(false);
  const currentProjectIdRef = useRef<string | null>(null);
  const selectionRef = useRef(0);
  const configDraftRef = useRef<{ id: string; config: WorkflowConfig } | null>(null);
  const configTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);

  // 当前小说的专属参数与输入
  const [prompt, setPrompt] = useState("");
  const [config, setConfig] = useState<WorkflowConfig>(DEFAULT_CONFIG);

  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [steps, setSteps] = useState<StepItem[]>(INITIAL_STEPS);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // 当前小说的流水线产物
  const [bible, setBible] = useState<BibleData | null>(null);
  const [chapters, setChapters] = useState<ChapterData[]>([]);
  const [pitch, setPitch] = useState<PitchNoteData | null>(null);
  const [coverUrl, setCoverUrl] = useState<string>("");
  const [visualAssets, setVisualAssets] = useState<VisualAssetItem[]>([]);

  // 打字机流式文本
  const [streamingText, setStreamingText] = useState("");
  const [streamingChapter, setStreamingChapter] = useState(1);
  const [activeTab, setActiveTab] = useState<"novel" | "video" | "assets" | "pitch" | "bible">("novel");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [modalState, setModalState] = useState<ModalState>({ type: "idle" });
  const canResume = canResumeWorkflow({ bible: bible || undefined, chapters, pitch: pitch || undefined, cover_url: coverUrl, config });

  const abortControllerRef = useRef<AbortController | null>(null);

  // 统一加载单本小说的专属参数与数据
  const loadProjectIntoState = useCallback((proj: WorkflowProject) => {
    currentProjectIdRef.current = proj.id;
    setCurrentProjectId(proj.id);
    setPrompt(proj.prompt || proj.config?.prompt || "");
    const cleanedConfig = { ...DEFAULT_CONFIG, ...proj.config };
    if (cleanedConfig.baseUrl && !/^https?:\/\//i.test(cleanedConfig.baseUrl)) {
      cleanedConfig.baseUrl = "";
    }
    if (!cleanedConfig.apiKey?.trim()) {
      cleanedConfig.model = "";
    }
    setConfig(cleanedConfig);
    setBible(proj.bible || null);
    setChapters(proj.chapters || []);
    setPitch(proj.pitch || null);
    setCoverUrl(proj.cover_url || "");
    setVisualAssets(proj.visual_assets || []);
    setStreamingText("");
    setErrorMessage(null);
    const savedChapters = proj.chapters || [];
    const expectedCount = proj.bible?.outlines?.length || cleanedConfig.chapterCount || 3;
    const chaptersComplete = savedChapters.length >= expectedCount && savedChapters.every((chapter) => Boolean(chapter.raw_content?.trim()));
    const hasFinalCover = Boolean(proj.cover_url && !/^data:image\/svg\+xml/i.test(proj.cover_url) && !/\.svg(?:[?#]|$)/i.test(proj.cover_url));
    const completed = [
      Boolean(proj.bible),
      chaptersComplete,
      chaptersComplete && savedChapters.every((chapter) => Boolean(chapter.video_prompts?.length)),
      chaptersComplete && savedChapters.every((chapter) => Boolean(chapter.polished_content?.trim())),
      Boolean(proj.pitch?.synopsis?.trim()) && hasFinalCover,
    ];
    setSteps(INITIAL_STEPS.map((step, index) => ({ ...step, status: completed[index] ? "completed" : "idle" })));
    const nextStep = completed.findIndex((complete) => !complete);
    setCurrentStepIndex(nextStep === -1 ? INITIAL_STEPS.length - 1 : nextStep);
  }, []);

  const flushConfigDraft = useCallback(() => {
    if (configTimerRef.current) clearTimeout(configTimerRef.current);
    const draft = configDraftRef.current;
    configDraftRef.current = null;
    return draft ? patchProject(draft.id, { config: draft.config, prompt: draft.config.prompt }) : Promise.resolve(true);
  }, [patchProject]);

  // Summary rows never enter the editor until their full record has loaded.
  const handleSelectProject = useCallback(async (projectId: string) => {
    flushConfigDraft();
    const selection = ++selectionRef.current;
    setProjectLoading(true);
    try {
      const project = await fetchProject(projectId);
      if (selection !== selectionRef.current) return;
      loadProjectIntoState(project);
      setActiveTab("novel");
    } catch (error) {
      if (selection === selectionRef.current) setErrorMessage(error instanceof Error ? error.message : "小说加载失败");
    } finally {
      if (selection === selectionRef.current) setProjectLoading(false);
    }
  }, [fetchProject, flushConfigDraft, loadProjectIntoState]);

  useEffect(() => {
    void loadMore(true);
    const selection = selectionRef;
    return () => {
      selection.current++;
      abortControllerRef.current?.abort();
      if (configTimerRef.current) clearTimeout(configTimerRef.current);
    };
  }, [loadMore]);

  // 创作全新小说
  const handleCreateNew = () => {
    flushConfigDraft();
    selectionRef.current++;
    currentProjectIdRef.current = null;
    setProjectLoading(false);
    if (isRunning) handleStop();
    setCurrentProjectId(null);
    setPrompt("");
    setConfig(DEFAULT_CONFIG);
    setBible(null);
    setChapters([]);
    setPitch(null);
    setCoverUrl("");
    setVisualAssets([]);
    setStreamingText("");
    setErrorMessage(null);
    setSteps(INITIAL_STEPS.map((s) => ({ ...s, status: "idle" })));
    setCurrentStepIndex(0);
    setActiveTab("novel");
  };

  const handleUpdateTitle = (newTitle: string) => {
    const id = currentProjectIdRef.current;
    const trimmed = newTitle.trim();
    const project = projectsRef.current.find((item) => item.id === id);
    if (!trimmed || !id || !project) return;
    const updatedBible = project.bible ? { ...project.bible, title: trimmed } : undefined;
    setBible(updatedBible || null);
    void patchProject(id, { title: trimmed, bible: updatedBible });
  };

  const handleUpdateCover = (newCoverUrl: string, sourceProjectId?: string) => {
    const id = sourceProjectId || currentProjectIdRef.current;
    if (!newCoverUrl || !id) return;
    if (id === currentProjectIdRef.current) setCoverUrl(newCoverUrl);
    void patchProject(id, { cover_url: newCoverUrl });
  };

  const handleSaveVisualAsset = (newAsset: VisualAssetItem, sourceProjectId?: string) => {
    const id = sourceProjectId || currentProjectIdRef.current;
    const project = projectsRef.current.find((item) => item.id === id);
    if (!id || !project) return;
    const previous = project.visual_assets?.find((item) => item.id === newAsset.id);
    const asset = previous ? { ...newAsset, previous_versions: [
      ...(previous.previous_versions || []),
      { image_url: previous.image_url, created_at: previous.created_at, metadata: previous.metadata },
    ].slice(-3) } : newAsset;
    const assets = [...(project.visual_assets || []).filter((item) => item.id !== asset.id), asset];
    if (id === currentProjectIdRef.current) setVisualAssets(assets);
    void patchProject(id, { visual_assets: assets });
  };

  // 触发删除小说二次确认弹窗 (杜绝误删，提升安全感)
  const handleRequestDeleteProject = (proj: WorkflowProject, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isRunning) {
      setModalState({
        type: "busy_block",
        message: "当前流水线正在执行工业化生产中，为保障数据完整性，暂时无法删除小说。请等待当前全案完成或先中止任务。",
      });
      return;
    }
    setModalState({ type: "confirm_delete", project: proj });
  };

  const handleConfirmDelete = async (projectId: string) => {
    try {
      await removeProject(projectId);
      if (currentProjectIdRef.current === projectId) handleCreateNew();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "删除失败");
    }
  };

  // 触发运行中拦截弹窗
  const handleBlockedAction = useCallback((message: string) => {
    setModalState({ type: "busy_block", message });
  }, []);

  const handleConfigChange = useCallback((updated: Partial<WorkflowConfig>) => {
    const next = { ...config, ...updated };
    setConfig(next);
    const id = currentProjectIdRef.current;
    if (!id) return;
    configDraftRef.current = { id, config: next };
    if (configTimerRef.current) clearTimeout(configTimerRef.current);
    configTimerRef.current = setTimeout(flushConfigDraft, 700);
  }, [config, flushConfigDraft]);

  const handlePromptBlur = () => {
    const id = currentProjectIdRef.current;
    if (!id) return;
    const nextConfig = { ...config, prompt: prompt.trim() };
    setConfig(nextConfig);
    configDraftRef.current = null;
    if (configTimerRef.current) clearTimeout(configTimerRef.current);
    void patchProject(id, { prompt: prompt.trim(), config: nextConfig });
  };

  // 选择预设创作赛道 (正在运行时严格拦截锁控)
  const handleSelectPreset = useCallback((p: string, g: string, s: string) => {
    if (isRunning) {
      handleBlockedAction("当前已有小说正在流水线工业化生产中，请等待当前全案完成或先中止任务，再尝试其他赛道。");
      return;
    }
    setPrompt(p);
    handleConfigChange({ genre: g, style: s, prompt: p });
  }, [isRunning, handleBlockedAction, handleConfigChange]);

  // 终止执行
  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsRunning(false);
    setSteps((prev) =>
      prev.map((s) => (s.status === "running" ? { ...s, status: "idle" } : s))
    );
  };

  const handleUpdateChapter = (chapterNumber: number, updatedFields: Partial<ChapterData>, sourceProjectId?: string) => {
    const id = sourceProjectId || currentProjectIdRef.current;
    const project = projectsRef.current.find((item) => item.id === id);
    if (!id || !project) return;
    const nextChapters = project.chapters.map((chapter) =>
      chapter.chapter_number === chapterNumber ? { ...chapter, ...updatedFields } : chapter
    );
    if (id === currentProjectIdRef.current) setChapters(nextChapters);
    void patchProject(id, { chapters: nextChapters });
  };

  const handleUpdateChapterTitle = (chapterNumber: number, newTitle: string) => {
    if (newTitle.trim()) handleUpdateChapter(chapterNumber, { title: newTitle.trim() });
  };

  const saveCheckpoint = (
    projId: string,
    currentBible: BibleData | null,
    currentChapters: ChapterData[],
    currentPitch: PitchNoteData | null,
    currentCoverUrl: string
  ) => {
    const patch: Partial<WorkflowProject> = { chapters: [...currentChapters] };
    if (currentBible) { patch.bible = currentBible; patch.title = currentBible.title; }
    if (currentPitch) patch.pitch = currentPitch;
    // Preserve independently replaced covers and visual assets during the pipeline.
    const latest = projectsRef.current.find((item) => item.id === projId);
    if (currentCoverUrl && (!latest?.cover_url || latest.cover_url === coverUrl)) patch.cover_url = currentCoverUrl;
    return patchProject(projId, patch);
  };

  // 启动工业化流水线 (支持全新的独立创作、覆盖重写、以及断点续写)
  const handleStartPipeline = async (options?: { isNew?: boolean; isResume?: boolean }) => {
    if (projectLoading) return;
    if (isRunning) {
      handleBlockedAction("当前已有小说正在流水线工业化生产中，请勿重复启动或提交。");
      return;
    }
    if (!prompt.trim()) {
      setErrorMessage("请先输入小说的核心灵感或基础设定");
      return;
    }

    const isResume = Boolean(options?.isResume && !options?.isNew && currentProjectId && bible);
    const isNew = !isResume;

    // 若为新建小说，分配全新工程 ID 并清空旧状态，彻底杜绝覆盖第一本书
    let activeId = currentProjectId;
    if (isNew || !activeId) {
      activeId = `proj_${Date.now()}`;
      currentProjectIdRef.current = activeId;
      setCurrentProjectId(activeId);
      setBible(null);
      setChapters([]);
      setPitch(null);
      setCoverUrl("");
      setVisualAssets([]);
    }

    setErrorMessage(null);
    setIsRunning(true);
    setStreamingText("");

    if (isResume) {
      const resumeFrom = (chapters?.length || 0) + 1;
      setSteps((prev) =>
        prev.map((s) => {
          if (s.id === "step_1_bible") return { ...s, status: "completed" as StepStatus };
          if (s.id === "step_2_chapters") return { ...s, status: "running" as StepStatus, detail: resumeFrom <= (bible?.outlines.length || config.chapterCount || 3) ? `断点续写：第 ${resumeFrom} 章` : "恢复未完成的生产环节" };
          return { ...s, status: "idle" as StepStatus, detail: undefined };
        })
      );
      setCurrentStepIndex(1);
    } else {
      setSteps(INITIAL_STEPS.map((s) => ({ ...s, status: "idle" })));
      setCurrentStepIndex(0);
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    // 清洗 Base URL，避免无效的残存字符串导致服务端异常
    let safeBaseUrl = config.baseUrl?.trim() || "";
    if (safeBaseUrl && !/^https?:\/\//i.test(safeBaseUrl)) {
      safeBaseUrl = "";
    }

    const isCustom = Boolean(config.apiKey && config.apiKey.trim().length > 0);

    const requestPayload: WorkflowConfig = {
      ...config,
      projectId: activeId,
      baseUrl: safeBaseUrl,
      model: isCustom ? config.model?.trim() || "gpt-4o-mini" : "", // 非自定义 Key 留空，后端自动映射为站长 AI 对话后端模型
      prompt: prompt.trim(),
      resumeBible: isResume && bible ? bible : undefined,
      resumeChapters: isResume && chapters.length > 0 ? chapters : undefined,
      resumeFromChapter: isResume ? (chapters.length + 1) : undefined,
    };

    let displayedStream = "";
    let streamTimer: ReturnType<typeof setTimeout> | null = null;
    const resetStream = () => {
      if (streamTimer) clearTimeout(streamTimer);
      streamTimer = null;
      displayedStream = "";
      setStreamingText("");
    };
    const publishChunk = (text: string) => {
      displayedStream += text;
      if (!streamTimer) streamTimer = setTimeout(() => {
        if (!abortController.signal.aborted && currentProjectIdRef.current === activeId) setStreamingText(displayedStream);
        streamTimer = null;
      }, 80);
    };

    try {
      if (!(await flushConfigDraft())) return;
      if (!projectsRef.current.find((project) => project.id === activeId)?.revision) {
        const created = await createProject({
          id: activeId, title: prompt.trim().slice(0, 24) || "创作中小说",
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
          prompt: prompt.trim(), config: { ...config, prompt: prompt.trim() },
          chapters: [], cover_url: "", visual_assets: [],
        });
        if (!created) return;
      } else if (!(await patchProject(activeId, { prompt: prompt.trim(), config: { ...config, prompt: prompt.trim() } }))) {
        return;
      }
      if (abortController.signal.aborted) return;
      const response = await fetch("/api-workflow/novel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestPayload),
        signal: abortController.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (errorData.code === "DAILY_QUOTA_EXCEEDED") {
          setModalState({
            type: "quota_limit",
            message:
              errorData.error ||
              "您今日的小说创作额度已达上限（每个账户每日限 2 本小说的全案生产与视觉资产制作）。",
          });
        } else if (
          errorData.code === "PROMPT_INJECTION_DETECTED" ||
          errorData.code === "RATE_LIMITED"
        ) {
          setModalState({
            type: "security_alert",
            message: errorData.error || "触发服务端安全防护或高频请求拦截，系统已拒绝执行。",
          });
        } else if (errorData.code === "UNAUTHORIZED") {
          setModalState({
            type: "security_alert",
            message: "未登录或登录会话已过期，请重新登录后再使用小说创作功能。",
          });
        }
        throw new Error(errorData.error || `HTTP 异常: ${response.status}`);
      }

      if (!response.body) throw new Error("服务器未返回流数据");

      let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
      const decoder = new TextDecoder();
      let buffer = "";
      let pipelineComplete = false;

      let currentBible: BibleData | null = isResume ? bible : null;
      let currentChapters: ChapterData[] = isResume ? [...chapters] : [];
      let currentPitch: PitchNoteData | null = isResume ? pitch : null;
      let currentCoverUrl: string = isResume ? coverUrl : "";

      try {
        reader = response.body.getReader();
        while (true) {
        const { done, value } = await reader.read();
        if (done || abortController.signal.aborted || currentProjectIdRef.current !== activeId) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (abortController.signal.aborted || currentProjectIdRef.current !== activeId) break;
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith(":")) continue;
          if (trimmed.startsWith("data: ")) {
            try {
              const event: WorkflowSSEEvent = JSON.parse(trimmed.slice(6));

              // 处理 STEP_START
              if (event.type === "STEP_START") {
                const stepKey = event.step;
                if (stepKey.startsWith("chapter_")) {
                  const chNum = parseInt(stepKey.replace("chapter_", ""), 10);
                  setStreamingChapter(chNum);
                  resetStream();
                  setActiveTab("novel");
                  setSteps((prev) =>
                    prev.map((s) =>
                      s.id === "step_2_chapters"
                        ? { ...s, status: "running", detail: event.label }
                        : s
                    )
                  );
                } else if (stepKey === "cover_generation") {
                  setSteps((prev) =>
                    prev.map((s) =>
                      s.id === "step_5_pitch"
                        ? { ...s, status: "running", detail: event.label }
                        : s
                    )
                  );
                } else if (stepKey.startsWith("video_ch_")) {
                  setActiveTab("video");
                  setSteps((prev) =>
                    prev.map((s) =>
                      s.id === "step_3_video_prompts"
                        ? { ...s, status: "running", detail: event.label }
                        : s
                    )
                  );
                } else if (stepKey.startsWith("polish_ch_")) {
                  setActiveTab("novel");
                  setSteps((prev) =>
                    prev.map((s) =>
                      s.id === "step_4_polish"
                        ? { ...s, status: "running", detail: event.label }
                        : s
                    )
                  );
                } else {
                  setSteps((prev) =>
                    prev.map((s) =>
                      s.id === stepKey
                        ? { ...s, status: "running", detail: event.label }
                        : s
                    )
                  );
                  const idx = INITIAL_STEPS.findIndex((s) => s.id === stepKey);
                  if (idx !== -1) setCurrentStepIndex(idx);
                }
              }

              // 处理 CHUNK
              if (event.type === "CHUNK" && event.text) {
                publishChunk(event.text);
              }

              // 处理 STEP_COMPLETE
              if (event.type === "STEP_COMPLETE") {
                const stepKey = event.step;
                const data = event.data as Record<string, unknown> | undefined;

                if (stepKey === "step_1_bible" && data?.bible) {
                  currentBible = data.bible as BibleData;
                  setBible(currentBible);
                  resetStream();
                  saveCheckpoint(activeId, currentBible, currentChapters, currentPitch, currentCoverUrl);
                  setSteps((prev) =>
                    prev.map((s) =>
                      s.id === "step_1_bible"
                        ? { ...s, status: "completed", detail: undefined }
                        : s
                    )
                  );
                } else if (stepKey === "cover_generation" && data) {
                  if (data.warning) setErrorMessage(`封面暂用预览图：${String(data.warning)}。正文已保留，点击「继续完成工作流」可重试封面。`);
                  if (data.cover_url) {
                    currentCoverUrl = String(data.cover_url);
                    const latest = projectsRef.current.find((project) => project.id === activeId);
                    const coverUnchanged = !latest?.cover_url || latest.cover_url === coverUrl;
                    setCoverUrl(coverUnchanged ? currentCoverUrl : latest.cover_url);
                    if (coverUnchanged && data.metadata && latest) {
                      const updatedConfig = { ...latest.config, coverMetadata: data.metadata as Record<string, unknown> };
                      setConfig(updatedConfig);
                      void patchProject(activeId, { config: updatedConfig });
                    }
                    saveCheckpoint(activeId, currentBible, currentChapters, currentPitch, currentCoverUrl);
                  }
                } else if (stepKey.startsWith("chapter_") && data) {
                  const chNum = Number(data.chapter_number) || 1;
                  const chTitle = String(data.title || `第 ${chNum} 章`);
                  const chContent = String(data.content || "");

                  const existing = currentChapters.findIndex((c) => c.chapter_number === chNum);
                  const newChapter: ChapterData = {
                    chapter_number: chNum,
                    title: chTitle,
                    summary: String(data.summary || ""),
                    raw_content: chContent,
                    polished_content: "",
                    video_prompts: [],
                  };

                  if (existing !== -1) {
                    currentChapters[existing] = { ...currentChapters[existing], ...newChapter };
                  } else {
                    currentChapters.push(newChapter);
                  }

                  setChapters([...currentChapters]);
                  resetStream();
                  // 关键点：单章写完立即存库入 Checkpoint！杜绝中断丢失！
                  saveCheckpoint(activeId, currentBible, currentChapters, currentPitch, currentCoverUrl);
                } else if (stepKey === "step_2_chapters" && data?.chapters) {
                  currentChapters = data.chapters as ChapterData[];
                  if (data.cover_url) {
                    currentCoverUrl = String(data.cover_url);
                    setCoverUrl(currentCoverUrl);
                  }
                  setChapters([...currentChapters]);
                  saveCheckpoint(activeId, currentBible, currentChapters, currentPitch, currentCoverUrl);
                  setSteps((prev) =>
                    prev.map((s) =>
                      s.id === "step_2_chapters"
                        ? { ...s, status: "completed", detail: undefined }
                        : s
                    )
                  );
                } else if (stepKey.startsWith("video_ch_") && data) {
                  const chNum = Number(data.chapter_number);
                  const prompts = (data.video_prompts as VideoPromptItem[]) || [];
                  currentChapters = currentChapters.map((c) =>
                    c.chapter_number === chNum ? { ...c, video_prompts: prompts } : c
                  );
                  setChapters([...currentChapters]);
                  saveCheckpoint(activeId, currentBible, currentChapters, currentPitch, currentCoverUrl);
                } else if (stepKey === "step_3_video_prompts" && data?.chapters) {
                  currentChapters = data.chapters as ChapterData[];
                  setChapters([...currentChapters]);
                  saveCheckpoint(activeId, currentBible, currentChapters, currentPitch, currentCoverUrl);
                  setSteps((prev) =>
                    prev.map((s) =>
                      s.id === "step_3_video_prompts"
                        ? { ...s, status: "completed", detail: undefined }
                        : s
                    )
                  );
                } else if (stepKey.startsWith("polish_ch_") && data) {
                  const chNum = Number(data.chapter_number);
                  const polished = String(data.polished_content || "");
                  currentChapters = currentChapters.map((c) =>
                    c.chapter_number === chNum ? { ...c, polished_content: polished } : c
                  );
                  setChapters([...currentChapters]);
                  saveCheckpoint(activeId, currentBible, currentChapters, currentPitch, currentCoverUrl);
                } else if (stepKey === "step_4_polish" && data?.chapters) {
                  currentChapters = data.chapters as ChapterData[];
                  setChapters([...currentChapters]);
                  saveCheckpoint(activeId, currentBible, currentChapters, currentPitch, currentCoverUrl);
                  setSteps((prev) =>
                    prev.map((s) =>
                      s.id === "step_4_polish"
                        ? { ...s, status: "completed", detail: undefined }
                        : s
                    )
                  );
                } else if (stepKey === "step_5_pitch" && data?.pitch) {
                  currentPitch = data.pitch as PitchNoteData;
                  setPitch(currentPitch);
                  setActiveTab("pitch");
                  saveCheckpoint(activeId, currentBible, currentChapters, currentPitch, currentCoverUrl);
                  setSteps((prev) =>
                    prev.map((s) =>
                      s.id === "step_5_pitch"
                        ? { ...s, status: "completed", detail: undefined }
                        : s
                    )
                  );
                }
              }

              // 处理 ALL_COMPLETE
              if (event.type === "ALL_COMPLETE" && event.result) {
                pipelineComplete = true;
                const finalResult = event.result;
                setBible(finalResult.bible);
                setChapters(finalResult.chapters);
                setPitch(finalResult.pitch);
                const latestCover = projectsRef.current.find((project) => project.id === activeId)?.cover_url;
                if (latestCover || finalResult.cover_url) setCoverUrl(latestCover || finalResult.cover_url || "");

                setSteps((prev) =>
                  prev.map((s) => ({ ...s, status: "completed", detail: undefined }))
                );
                const saved = await saveCheckpoint(activeId, finalResult.bible, finalResult.chapters, finalResult.pitch, finalResult.cover_url || currentCoverUrl);
                const newProject = projectsRef.current.find((project) => project.id === activeId)!;

                // 全书精美成册并归档入库，弹出大作完成庆祝弹窗
                if (saved && !abortController.signal.aborted && currentProjectIdRef.current === activeId) setModalState({ type: "book_published", project: newProject });
              }

              // 处理 ERROR
              if (event.type === "ERROR") {
                abortController.abort();
                setErrorMessage(event.error || "执行出错");
                setIsRunning(false);
                setSteps((prev) =>
                  prev.map((s) =>
                    s.status === "running" ? { ...s, status: "error" } : s
                  )
                );
              }
            } catch (err) {
              console.error("解析 SSE 事件错误:", err);
            }
          }
        }
      }
      if (!pipelineComplete && !abortController.signal.aborted) throw new Error("生成连接提前结束，已完成的内容已保留，可继续创作。");
    } finally {
      if (reader) {
        try {
          await reader.cancel();
          reader.releaseLock();
        } catch {}
      }
    }
    } catch (err: unknown) {
      const isAbort =
        err instanceof Error &&
        (err.name === "AbortError" || err.message === "Client aborted");
      if (!isAbort && currentProjectIdRef.current === activeId) {
        const msg =
          err instanceof Error ? err.message : "请求失败，请检查网络或配置";
        setErrorMessage(msg);
        setSteps((prev) =>
          prev.map((s) =>
            s.status === "running" ? { ...s, status: "error" } : s
          )
        );
      }
    } finally {
      if (streamTimer) clearTimeout(streamTimer);
      if (abortControllerRef.current === abortController) {
        setIsRunning(false);
        abortControllerRef.current = null;
      }
    }
  };

  // 导出全部工程为 JSON
  const handleExportJson = () => {
    if (!bible && !chapters.length) return;
    const projectData = {
      id: currentProjectId,
      title: bible?.title || "Novel_Project",
      cover_url: coverUrl,
      exportTime: new Date().toISOString(),
      prompt,
      config: publicWorkflowConfig(config),
      bible,
      chapters,
      pitch,
      visual_assets: visualAssets,
    };
    const blob = new Blob([JSON.stringify(projectData, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${bible?.title || "novel_project"}_full.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container-shell mx-auto py-6 sm:py-8 space-y-6 workflow-surface">
      {/* 顶部介绍与赛道选择 */}
      <WorkflowIntro onSelectPreset={handleSelectPreset} />

      {/* 多小说书架画廊卡片流 */}
      <NovelShelf
        projects={projects}
        hasMore={hasMore}
        loading={shelfLoading}
        onLoadMore={() => void loadMore()}
        currentProjectId={currentProjectId}
        isRunning={isRunning}
        onSelectProject={handleSelectProject}
        onCreateNew={handleCreateNew}
        onReqDeleteProject={handleRequestDeleteProject}
        onBlockedAction={handleBlockedAction}
      />

      {/* 参数调优抽屉弹窗 */}
      <ConfigModal
        isOpen={isConfigOpen}
        onClose={() => { flushConfigDraft(); setIsConfigOpen(false); }}
        config={config}
        onChange={handleConfigChange}
      />

      {saveError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--quant-warn)]/30 bg-[var(--quant-warn)]/12 p-4 text-sm text-[var(--quant-warn)]">
          <span>{saveError}</span>
          <button type="button" onClick={() => void retrySaves()} className="inline-flex items-center gap-1 font-semibold"><RefreshCw className="h-4 w-4" />重试保存</button>
        </div>
      )}
      {projectLoading && <p role="status" className="text-sm text-[var(--text-secondary)]">正在加载小说正文...</p>}

      {/* 错误提示横幅 */}
      {errorMessage && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--quant-up)]/30 bg-[var(--quant-up)]/12 p-4 text-xs sm:text-sm text-[var(--quant-up)] shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-[var(--quant-up)]" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="rounded-lg px-2 py-1 text-xs font-semibold text-[var(--quant-up)] hover:bg-[var(--quant-up)]/12 cursor-pointer"
          >
            关闭
          </button>
        </div>
      )}

      {/* 核心双栏栅格布局：左边专属参数绑定，右边章节信息与多维视窗 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 左栏：小说专属创作参数面板 (占 4 列) */}
        <div className="lg:col-span-4 space-y-5">
          {/* 输入控制台卡片 */}
          <div className="rounded-3xl border border-[var(--border-default)] bg-[var(--surface-card)] p-5 shadow-xs  space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-default)]">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/10 text-[var(--accent-tech)]">
                  <Compass className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[var(--text-primary)]">
                    {bible?.title ? `《${bible.title}》参数绑定` : "小说专属创作参数"}
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    {config.genre} · {config.chapterCount}章 · {config.style?.slice(0, 8)}...
                  </p>
                </div>
              </div>

              {/* 参数调优入口 */}
              <button
                type="button"
                onClick={() => {
                  if (isRunning) {
                    handleBlockedAction("当前流水线正在运行中，创作参数已被锁定，请等待生成完毕或中止后再调整。");
                    return;
                  }
                  setIsConfigOpen(true);
                }}
                disabled={isRunning}
                className="flex items-center gap-1 rounded-xl border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-cyan-500/40 hover:text-[var(--accent-tech)] transition-all shadow-2xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Sliders className="h-3.5 w-3.5" />
                <span>配置参数</span>
              </button>
            </div>

            {/* 灵感输入框 */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[var(--text-primary)]">核心灵感与设定</label>
                {currentProjectId ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-[var(--accent-tech)] bg-[var(--accent-tech)]/12 px-1.5 py-0.2 rounded font-mono">
                      已绑定当前书目
                    </span>
                    <button
                      type="button"
                      onClick={handleCreateNew}
                      disabled={isRunning}
                      className="text-[10px] text-[var(--accent-tech)] hover:text-[var(--accent-tech)] underline cursor-pointer disabled:opacity-50"
                      title="清空当前书籍，创作一本全新的独立小说"
                    >
                      [新建新书]
                    </button>
                  </div>
                ) : (
                  <span className="text-[10px] text-[var(--quant-down)] bg-[var(--quant-down)]/12 px-1.5 py-0.2 rounded font-medium">
                    全新小说草稿
                  </span>
                )}
              </div>
              <textarea
                rows={5}
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                }}
                onBlur={handlePromptBlur}
                disabled={isRunning}
                placeholder="在此输入故事初始构思、核心悬念或反转设定...（例如：外科医生获得三秒时空回溯能力，在救女过程中卷入跨国活体长生阴谋）"
                className="w-full rounded-2xl border border-[var(--border-default)] bg-[var(--surface-card)] p-3.5 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-cyan-500 focus-visible:outline-2 focus-visible:outline-[#38BDF8] disabled:bg-[var(--surface-recessed)] transition-all resize-none shadow-2xs leading-relaxed"
              />
            </div>

            {/* 动作按钮组 */}
            <div className="flex flex-col gap-2 pt-1">
              {isRunning ? (
                <button
                  type="button"
                  onClick={handleStop}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 py-3 text-xs sm:text-sm font-bold text-white hover:bg-rose-700 transition-all shadow-sm cursor-pointer"
                >
                  <Square className="h-4 w-4 fill-current" />
                  <span>中止流水线</span>
                </button>
              ) : (
                <>
                  {/* 若检测到未完成章节，优先展示【断点续写】按钮 */}
                  {canResume ? (
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartPipeline({ isResume: true })}
                        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-4 py-3 text-xs sm:text-sm font-bold text-white hover:opacity-95 transition-all shadow-md shadow-emerald-500/20 cursor-pointer"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        <span>继续完成工作流</span>
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartPipeline({ isNew: true })}
                          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-cyan-500 hover:text-[var(--accent-tech)] shadow-2xs transition-all cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>创作全新小说</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartPipeline({ isNew: true })}
                          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-amber-500 hover:text-[var(--quant-warn)] shadow-2xs transition-all cursor-pointer"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>重写新版本</span>
                        </button>
                        {(bible || chapters.length > 0) && (
                          <button
                            type="button"
                            onClick={handleExportJson}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] shadow-2xs cursor-pointer shrink-0"
                            title="导出全套工程 JSON"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      {/* 若已有作品，主按钮提供【创作全新小说】，副按钮提供【重写本案】，彻底杜绝误覆盖 */}
                      {bible ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStartPipeline({ isNew: true })}
                            className="flex-1 flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-cyan-600 via-blue-600 to-violet-600 px-4 py-3 text-xs sm:text-sm font-bold text-white hover:opacity-95 transition-all shadow-md shadow-cyan-500/15 cursor-pointer"
                          >
                            <Plus className="h-4 w-4" />
                            <span>创作全新小说</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStartPipeline({ isNew: true })}
                            className="flex items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-3 text-xs font-semibold text-[var(--text-primary)] hover:border-amber-500 hover:text-[var(--quant-warn)] shadow-2xs transition-all cursor-pointer"
                            title="创建独立的新版本并重新生成，保留原小说"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span>重写新版本</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStartPipeline({ isNew: true })}
                          className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-600 via-blue-600 to-violet-600 px-4 py-3 text-xs sm:text-sm font-bold text-white hover:opacity-95 transition-all shadow-md shadow-cyan-500/15 cursor-pointer"
                        >
                          <Play className="h-4 w-4 fill-current" />
                          <span>启动工业化流水线</span>
                        </button>
                      )}

                      {/* 导出 JSON 按钮 */}
                      {(bible || chapters.length > 0) && (
                        <button
                          type="button"
                          onClick={handleExportJson}
                          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-all shadow-2xs cursor-pointer shrink-0"
                          title="导出全套工程 JSON"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* 左侧五步流水线状态轴 */}
          <PipelineStepper
            steps={steps}
            currentStepIndex={currentStepIndex}
            onRetry={() => void handleStartPipeline({ isResume: true })}
            isRunning={isRunning}
          />
        </div>

        {/* 右栏：章节信息与多维视窗看板 (占 8 列) */}
        <div className="lg:col-span-8 min-w-0 flex flex-col space-y-4">
          {/* 右栏顶部 Tab 切换胶囊 */}
          <div className="max-w-full min-w-0 border-b border-[var(--border-default)] pb-2.5 overflow-x-auto hide-scrollbar">
            <div className="flex w-max min-w-max items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("novel")}
                className={`relative flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === "novel"
                    ? "text-white"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-card)]"
                }`}
              >
                {activeTab === "novel" && (
                  <motion.span
                    layoutId="workflow-output-tab-pill"
                    className="absolute inset-0 rounded-xl bg-slate-900 shadow-xs"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  />
                )}
                <FileText className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">章节正文打字机</span>
                {chapters.length > 0 && (
                  <span className="relative z-10 rounded-full bg-slate-700 px-1.5 py-0.2 text-[10px] font-mono text-white">
                    {chapters.length}章
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("video")}
                className={`relative flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === "video"
                    ? "text-white"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-card)]"
                }`}
              >
                {activeTab === "video" && (
                  <motion.span
                    layoutId="workflow-output-tab-pill"
                    className="absolute inset-0 rounded-xl bg-slate-900 shadow-xs"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  />
                )}
                <Clapperboard className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">电影级分镜提示词</span>
                {chapters.some((c) => c.video_prompts?.length) && (
                  <span className="relative z-10 rounded-full bg-blue-500 px-1.5 py-0.2 text-[10px] font-mono text-white">
                    {chapters.reduce((a, c) => a + (c.video_prompts?.length || 0), 0)}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("assets")}
                className={`relative flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === "assets"
                    ? "text-white"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-card)]"
                }`}
              >
                {activeTab === "assets" && (
                  <motion.span
                    layoutId="workflow-output-tab-pill"
                    className="absolute inset-0 rounded-xl bg-slate-900 shadow-xs"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  />
                )}
                <ImageIcon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">视觉资产</span>
                {visualAssets.length > 0 && (
                  <span className="relative z-10 rounded-full bg-purple-500 px-1.5 py-0.2 text-[10px] font-mono text-white">
                    {visualAssets.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("pitch")}
                className={`relative flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === "pitch"
                    ? "text-white"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-card)]"
                }`}
              >
                {activeTab === "pitch" && (
                  <motion.span
                    layoutId="workflow-output-tab-pill"
                    className="absolute inset-0 rounded-xl bg-slate-900 shadow-xs"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  />
                )}
                <FileSpreadsheet className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">商业投稿包装</span>
                {pitch && (
                  <span className="relative z-10 h-2 w-2 rounded-full bg-emerald-500"></span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("bible")}
                className={`relative flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === "bible"
                    ? "text-white"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-card)]"
                }`}
              >
                {activeTab === "bible" && (
                  <motion.span
                    layoutId="workflow-output-tab-pill"
                    className="absolute inset-0 rounded-xl bg-slate-900 shadow-xs"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  />
                )}
                <BookOpen className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">专属设定集 Bible</span>
              </button>
            </div>
          </div>

          {/* Tab 内容区 */}
          <div className="flex-1 min-h-[480px]">
            {activeTab === "novel" && (
              <NovelViewer
                key={currentProjectId || "new"}
                projectId={currentProjectId || undefined}
                bible={bible}
                chapters={chapters}
                config={config}
                streamingText={streamingText}
                streamingChapter={streamingChapter}
                isStreaming={isRunning && steps[1].status === "running"}
                isBusy={isRunning}
                onUpdateChapter={handleUpdateChapter}
                onUpdateTitle={handleUpdateTitle}
                onUpdateChapterTitle={handleUpdateChapterTitle}
              />
            )}

            {activeTab === "video" && <VideoPromptBoard chapters={chapters} />}

            {activeTab === "assets" && (
              <VisualAssetsBoard
                key={currentProjectId || "new"}
                projectId={currentProjectId || undefined}
                bible={bible}
                coverUrl={coverUrl}
                chapters={chapters}
                visualAssets={visualAssets}
                config={config}
                onSaveVisualAsset={handleSaveVisualAsset}
                onUpdateCover={handleUpdateCover}
                onQueueBusy={(msg) =>
                  setModalState({
                    type: "queue_busy",
                    message: msg,
                  })
                }
                onSecurityAlert={(msg) =>
                  setModalState({
                    type: "security_alert",
                    message: msg,
                  })
                }
                onQuotaLimit={(msg) =>
                  setModalState({
                    type: "quota_limit",
                    message: msg,
                  })
                }
              />
            )}

            {activeTab === "pitch" && <PitchCard pitch={pitch} />}

            {activeTab === "bible" && (
              <div className="rounded-3xl border border-[var(--border-default)] bg-[var(--surface-card)] p-5 shadow-xs  space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border-default)]">
                  <div>
                    <h2 className="text-sm font-bold text-[var(--text-primary)]">
                      作品设定集与人物卡 (Bible)
                    </h2>
                    <p className="text-[11px] text-muted-foreground">
                      世界观、角色卡、伏笔清单与分章细纲
                    </p>
                  </div>
                  {bible && (
                    <span className="text-xs font-bold text-[var(--accent-tech)] bg-[var(--accent-tech)]/12 px-2.5 py-1 rounded-xl border border-[var(--accent-tech)]/30">
                      《{bible.title}》
                    </span>
                  )}
                </div>

                {bible ? (
                  <div className="space-y-4 text-xs">
                    {/* 一句话核心梗概 */}
                    <div className="rounded-2xl border border-slate-100 bg-[var(--surface-recessed)] p-3.5 space-y-1">
                      <p className="font-bold text-[var(--text-primary)]">一句话核心钩子</p>
                      <p className="text-[var(--text-secondary)]">{bible.logline}</p>
                    </div>

                    {/* 世界观 */}
                    <div className="rounded-2xl border border-slate-100 bg-[var(--surface-recessed)] p-3.5 space-y-1">
                      <p className="font-bold text-[var(--text-primary)]">底层世界观与规则体系</p>
                      <p className="text-[var(--text-secondary)] leading-relaxed">{bible.worldview}</p>
                    </div>

                    {/* 人物卡 */}
                    <div className="space-y-2">
                      <p className="font-bold text-[var(--text-primary)]">主要人物卡 ({bible.characters.length})</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {bible.characters.map((char, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-slate-100 bg-[var(--surface-card)] p-3 space-y-1"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-[var(--text-primary)]">{char.name}</span>
                              <span className="text-[10px] bg-[var(--surface-elevated)] px-1.5 py-0.5 rounded text-[var(--text-secondary)]">
                                {char.role}
                              </span>
                            </div>
                            <p className="text-[11px] text-[var(--text-secondary)]">
                              <strong>性格：</strong>{char.personality}
                            </p>
                            <p className="text-[11px] text-[var(--text-secondary)]">
                              <strong>动机：</strong>{char.motivation}
                            </p>
                            {char.visual_traits && (
                              <p className="text-[11px] text-[var(--text-secondary)]">
                                <strong>视觉：</strong>{char.visual_traits}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 章节细纲 */}
                    <div className="space-y-2">
                      <p className="font-bold text-[var(--text-primary)]">分章细纲 ({bible.outlines.length})</p>
                      <div className="space-y-2">
                        {bible.outlines.map((ot) => (
                          <div
                            key={ot.chapter_number}
                            className="rounded-xl border border-slate-100 bg-[var(--surface-card)] p-3 space-y-1"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-[var(--text-primary)]">
                                第 {ot.chapter_number} 章：{ot.title}
                              </span>
                            </div>
                            <p className="text-[var(--text-secondary)]">
                              <strong>目标：</strong>{ot.goal}
                            </p>
                            <p className="text-[var(--text-secondary)]">
                              <strong>冲突：</strong>{ot.conflict}
                            </p>
                            <p className="text-[var(--accent-tech)]">
                              <strong>章末悬念：</strong>{ot.hook}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 text-center text-[var(--text-secondary)]">
                    <BookOpen className="h-8 w-8 mb-2 opacity-50" />
                    <p className="text-xs">等待流水线 Step 1 生成作品设定集...</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 业务状态交互弹窗 (删除二次确认 / 并发拦截 / 全案成册庆祝) */}
      <WorkflowModal
        state={modalState}
        onClose={() => setModalState({ type: "idle" })}
        onConfirmDelete={handleConfirmDelete}
        onViewBook={(id) => {
          handleSelectProject(id);
          setActiveTab("novel");
        }}
        onGoAssets={() => setActiveTab("assets")}
      />
    </div>
  );
}
