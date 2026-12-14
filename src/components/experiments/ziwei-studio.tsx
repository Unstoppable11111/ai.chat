"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion-config";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useAuth } from "@/components/auth/auth-provider";
import {
  generateChart,
  setBrightnessSchool,
  type SchoolBrightnessKind,
} from "@/lib/ziwei/algorithm";
import type { LeapMonth } from "@/lib/ziwei/school-config";
import type { BirthFormState, Palace, ZiweiChart } from "@/lib/ziwei/types";
import { SHICHEN, BRANCHES, STEMS } from "@/lib/ziwei/constants";
import { PROVINCES } from "@/lib/ziwei/cities";
import { calculateTrueSolarTime } from "@/lib/ziwei/true-solar-time";
import { isChinaDST, chinaDSTRange } from "@/lib/ziwei/dst-cn";
import { shiftClock } from "@/lib/ziwei/clock-adjust";
import { FAMOUS_PERSONS, type FamousPerson } from "@/lib/ziwei/famous";
import { useHistory, type HistoryEntry } from "@/lib/ziwei/history";
import {
  buildChartLabel,
  buildSessionTitle,
  buildZiweiRequestMessages,
  MAX_CHAT_SESSIONS,
  MAX_SESSION_MESSAGES,
  mergeSavedCharts,
  type ZiweiChatMsg,
  type ZiweiChatSession,
  type ZiweiUserHistoryPayload,
} from "@/lib/ziwei/chat-history";
import {
  formToBirthInfo,
  formToSearchParams,
  searchParamsToForm,
} from "@/lib/ziwei/share";
import { detectPatterns } from "@/lib/ziwei/patterns";
import {
  generate13DimensionAnalysis,
  computeLocalHemingMatch,
  ALL_TOPICS,
  TOPIC_LABEL,
  type TopicKey,
} from "@/lib/ziwei/db-analysis";
import { ZiweiChartBoard } from "@/components/ziwei/ziwei-chart-board";
import { ModelSelector } from "@/components/chat/model-selector";
import { ThinkingSelector } from "@/components/chat/thinking-selector";
import type { ThinkingLevelId } from "@/components/chat/chat-types";
import { InlineStageLoading } from "@/components/shared/state-views";
import {
  Sparkles,
  Compass,
  HeartHandshake,
  BookOpen,
  ScrollText,
  GraduationCap,
  MapPin,
  Clock,
  Share2,
  History,
  Settings2,
  UserCheck,
  Send,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Award,
  Trash2,
  RotateCcw,
  CalendarDays,
  User,
  BookmarkPlus,
  Check,
  MessageSquarePlus,
  Cloud,
} from "lucide-react";

const ZiweiKnowledgeView = dynamic(
  () => import("@/components/ziwei/ziwei-knowledge-library").then((m) => m.ZiweiKnowledgeView),
  { ssr: false, loading: () => <InlineStageLoading label="正在加载十四主星百科…" heightClass="h-[360px]" /> }
);
const ZiweiClassicsLibraryView = dynamic(
  () => import("@/components/ziwei/ziwei-knowledge-library").then((m) => m.ZiweiClassicsLibraryView),
  { ssr: false, loading: () => <InlineStageLoading label="正在加载三大古籍原典…" heightClass="h-[360px]" /> }
);
const ZiweiSanjiSchoolView = dynamic(
  () => import("@/components/ziwei/ziwei-knowledge-library").then((m) => m.ZiweiSanjiSchoolView),
  { ssr: false, loading: () => <InlineStageLoading label="正在加载天纪三纪学堂…" heightClass="h-[360px]" /> }
);

type MainTab = "chart" | "heming" | "knowledge" | "library" | "sanji";
type AnalysisSubTab = "ai" | "dimensions" | "patterns";
type ChatMsg = { role: "user" | "assistant"; content: string };

interface QuotaState {
  authenticated: boolean;
  unlimited: boolean;
  total: number;
  remaining: number;
}

const DEFAULT_FORM_A: BirthFormState = {
  name: "陈先生",
  year: "1994",
  month: "6",
  day: "18",
  clockHour: "10",
  clockMinute: "30",
  unknownTime: false,
  province: "上海市",
  city: "上海",
  longitude: 121.5,
  gender: "male",
};

const DEFAULT_FORM_B: BirthFormState = {
  name: "林女士",
  year: "1996",
  month: "9",
  day: "22",
  clockHour: "14",
  clockMinute: "15",
  unknownTime: false,
  province: "浙江省",
  city: "杭州",
  longitude: 120.2,
  gender: "female",
};

const QUICK_AI_TOPICS = [
  {
    label: "命格全景总批",
    prompt:
      "请按倪海厦《天纪》体系，结合我的命宫、身宫、三方四正（财帛、官禄、迁移）及生年四化，为我做一份深度的命格全景总批，并指出我一生的核心优势与最需防范的功课。",
  },
  {
    label: "感情与正缘婚期",
    prompt:
      "请严格按照倪师「看婚姻必同时参看夫妻宫与福德宫」的法则，详细分析我的配偶性格特征、感情相处模式、早婚/晚婚建议，以及需要注意的婚恋隐患。",
  },
  {
    label: "事业赛道与官禄",
    prompt:
      "请结合我的官禄宫、命宫与财帛宫三方四正，分析我最适合从事的行业赛道、适合体制内/大厂做高管还是独立创业合伙，以及未来十年的事业关键发力点。",
  },
  {
    label: "财帛格局与田宅财库",
    prompt:
      "请结合我的财帛宫、福德宫（对宫）与田宅宫（藏财之库），深度解读我的正偏财运势、赚钱模式、守财能力以及不动产置业建议。",
  },
  {
    label: "子午流注与疾厄养生",
    prompt:
      "请按倪海厦老师《天纪》结合中医子午流注（十二地支对应十二经络脏腑）的方法，分析我疾厄宫及全盘煞忌最集中的地支脏腑，给出具体的日常作息与养生调理建议。",
  },
  {
    label: "2026流年运势精批",
    prompt:
      "请结合我当前所行的大限与 2026 丙午流年（太岁在午宫，丙干天同化禄、天机化权、文昌化科、廉贞化忌），详细推演我今年的事业、财运、感情与健康吉凶及趋吉避凶建议。",
  },
];

function sanitizeZiweiClientError(raw: string): string {
  return /curl:\s*\(\d+\)|BoringSSL|SSL_connect|SSL_ERROR_SYSCALL|gemini\.google\.com|libcurl|BardErrorInfo|CAPTCHA|No available channel/i.test(raw)
    ? "AI 命理服务连接波动，请稍后重试或切换其他模型。"
    : raw;
}

function parseSSEChunk(
  buffer: string,
  onDelta: (text: string) => void,
  onQuota?: (q: { remaining: number; unlimited: boolean; total: number }) => void,
  onError?: (msg: string) => void
): string {
  const parts = buffer.split("\n\n");
  const rest = parts.pop() || "";

  for (const block of parts) {
    const lines = block.split("\n");
    let eventName = "message";
    for (const line of lines) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        const raw = line.slice(5).trim();
        if (!raw || raw === "[DONE]") continue;
        try {
          const parsed = JSON.parse(raw);
          if (eventName === "quota" && onQuota) {
            onQuota(parsed);
          } else if (eventName === "error" || parsed.error) {
            const rawErr =
              (typeof parsed.message === "string" && parsed.message.trim()) ||
              (typeof parsed.error?.message === "string" && parsed.error.message.trim()) ||
              (typeof parsed.error === "string" && parsed.error.trim()) ||
              "批断流传输中断，请稍后重试";
            const msg = sanitizeZiweiClientError(rawErr);
            if (onError) onError(msg);
            else onDelta(`\n\n${msg}`);
          } else if (parsed.choices?.[0]?.delta?.content) {
            onDelta(parsed.choices[0].delta.content);
          }
        } catch {
          // ignore partial JSON
        }
      }
    }
  }
  return rest;
}

const fieldSelectCls =
  "w-full rounded-xl border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none";

function formatSessionTime(ts: number): string {
  try {
    return new Date(ts).toLocaleString("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function ZiweiStudio() {
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const userId = user?.id ?? null;
  const { history, save: saveHistory, remove: removeHistory, clear: clearHistory, replaceAll: replaceHistory } = useHistory();

  const reduceMotion = useReducedMotion();
  const [mainTab, setMainTab] = useState<MainTab>("chart");
  const [formA, setFormA] = useState<BirthFormState>(DEFAULT_FORM_A);
  const [shichenBranchA, setShichenBranchA] = useState<number>(5);
  const [dstAdjustedA, setDstAdjustedA] = useState<boolean>(false);

  const [brightnessSchool, setBrightnessSchoolState] = useState<SchoolBrightnessKind>("default");
  const [leapPolicy, setLeapPolicy] = useState<LeapMonth>("split");
  const [showSchoolDrawer, setShowSchoolDrawer] = useState<boolean>(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState<boolean>(false);
  const [chartSavedToast, setChartSavedToast] = useState<boolean>(false);
  const [shareCopied, setShareCopied] = useState<boolean>(false);

  const [selectedBranch, setSelectedBranch] = useState<number>(0);
  const [analysisTab, setAnalysisTab] = useState<AnalysisSubTab>("ai");
  const [activeDimTopic, setActiveDimTopic] = useState<TopicKey>("overview");

  const [aiMessages, setAiMessages] = useState<ChatMsg[]>([]);
  const [aiInput, setAiInput] = useState<string>("");
  const [aiStreaming, setAiStreaming] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiErrorRequiresAuth, setAiErrorRequiresAuth] = useState<boolean>(false);
  const [aiModel, setAiModel] = useState<string>("spark");
  const [aiThinkingLevel, setAiThinkingLevel] = useState<ThinkingLevelId>("off");
  const abortRef = useRef<AbortController | null>(null);

  const [formB, setFormB] = useState<BirthFormState>(DEFAULT_FORM_B);
  const [hemingMessages, setHemingMessages] = useState<ChatMsg[]>([]);
  const [hemingInput, setHemingInput] = useState<string>("");
  const [hemingStreaming, setHemingStreaming] = useState<boolean>(false);
  const [hemingError, setHemingError] = useState<string | null>(null);
  const [hemingErrorRequiresAuth, setHemingErrorRequiresAuth] = useState<boolean>(false);
  const hemingAbortRef = useRef<AbortController | null>(null);

  const [chatSessions, setChatSessions] = useState<ZiweiChatSession[]>([]);
  const [activeInterpretId, setActiveInterpretId] = useState<string | null>(null);
  const [activeHemingId, setActiveHemingId] = useState<string | null>(null);
  const [showInterpretHistory, setShowInterpretHistory] = useState<boolean>(false);
  const [showHemingHistory, setShowHemingHistory] = useState<boolean>(false);
  const [historySyncStatus, setHistorySyncStatus] = useState<"idle" | "loading" | "saving" | "saved" | "error">("idle");

  const chatSessionsRef = useRef<ZiweiChatSession[]>([]);
  const activeInterpretIdRef = useRef<string | null>(null);
  const activeHemingIdRef = useRef<string | null>(null);
  const savedChartsRef = useRef<HistoryEntry[]>(history);
  const cloudLoadedUserIdRef = useRef<string | null>(null);
  const urlShareAppliedRef = useRef<boolean>(false);

  const [quota, setQuota] = useState<QuotaState>({
    authenticated: false,
    unlimited: false,
    total: 3,
    remaining: 3,
  });

  // 从 URL 分享参数异步回填表单，避免 SSR 水合不一致
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (typeof window === "undefined" || !window.location.search) return;
      const sp = new URLSearchParams(window.location.search);
      const fromUrl = searchParamsToForm(sp);
      if (fromUrl) {
        urlShareAppliedRef.current = true;
        setFormA({ ...DEFAULT_FORM_A, ...fromUrl });
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const persistCloudHistory = useCallback(
    async (
      override: Partial<ZiweiUserHistoryPayload> = {},
      targetUserId?: string
    ) => {
      const scopeUserId = targetUserId ?? userId;
      if (!scopeUserId) return;

      const payload: ZiweiUserHistoryPayload = {
        savedCharts: override.savedCharts ?? savedChartsRef.current,
        sessions: override.sessions ?? chatSessionsRef.current,
        activeInterpretId:
          override.activeInterpretId !== undefined
            ? override.activeInterpretId
            : activeInterpretIdRef.current,
        activeHemingId:
          override.activeHemingId !== undefined
            ? override.activeHemingId
            : activeHemingIdRef.current,
      };

      setHistorySyncStatus("saving");
      try {
        const res = await fetch("/api-ziwei-history", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-workspace-scope": scopeUserId,
          },
          body: JSON.stringify(payload),
        });
        setHistorySyncStatus(res.ok ? "saved" : "error");
      } catch {
        setHistorySyncStatus("error");
      }
    },
    [userId]
  );

  // 登录账户云端紫微历史拉取与账号切换隔离
  useEffect(() => {
    if (!userId) {
      if (cloudLoadedUserIdRef.current !== null) {
        let active = true;
        Promise.resolve().then(() => {
          if (!active) return;
          cloudLoadedUserIdRef.current = null;
          chatSessionsRef.current = [];
          activeInterpretIdRef.current = null;
          activeHemingIdRef.current = null;
          setChatSessions([]);
          setActiveInterpretId(null);
          setActiveHemingId(null);
          setAiMessages([]);
          setHemingMessages([]);
          setHistorySyncStatus("idle");
        });
        return () => {
          active = false;
        };
      }
      return;
    }

    if (cloudLoadedUserIdRef.current === userId) return;
    let active = true;

    const loadCloudHistory = async () => {
      await Promise.resolve();
      if (!active) return;
      setHistorySyncStatus("loading");
      try {
        const res = await fetch("/api-ziwei-history", { cache: "no-store" });
        if (!res.ok || !active) {
          if (active) setHistorySyncStatus("error");
          return;
        }
        const data = (await res.json()) as { history?: ZiweiUserHistoryPayload | null };
        if (!active) return;

        cloudLoadedUserIdRef.current = userId;
        const cloud = data.history;
        const localCharts = savedChartsRef.current;
        const mergedCharts = mergeSavedCharts(cloud?.savedCharts || [], localCharts);
        savedChartsRef.current = mergedCharts;
        replaceHistory(mergedCharts);

        const sessions = cloud?.sessions || [];
        const nextInterpretId = urlShareAppliedRef.current ? null : (cloud?.activeInterpretId || null);
        const nextHemingId = cloud?.activeHemingId || null;

        chatSessionsRef.current = sessions;
        activeInterpretIdRef.current = nextInterpretId;
        activeHemingIdRef.current = nextHemingId;

        setChatSessions(sessions);
        setActiveInterpretId(nextInterpretId);
        setActiveHemingId(nextHemingId);

        const interpretSession = nextInterpretId
          ? sessions.find((s) => s.id === nextInterpretId && s.mode === "interpret")
          : null;
        if (interpretSession && !urlShareAppliedRef.current) {
          setFormA(interpretSession.formA);
          if (typeof interpretSession.shichenBranchA === "number") {
            setShichenBranchA(interpretSession.shichenBranchA);
          }
          setAiMessages(interpretSession.messages);
        } else if (!urlShareAppliedRef.current) {
          setAiMessages([]);
        }

        const hemingSession = nextHemingId
          ? sessions.find((s) => s.id === nextHemingId && s.mode === "heming")
          : null;
        if (hemingSession) {
          if (hemingSession.formB) setFormB(hemingSession.formB);
          setHemingMessages(hemingSession.messages);
        } else {
          setHemingMessages([]);
        }

        if (localCharts.length > 0 && mergedCharts.length > (cloud?.savedCharts?.length || 0)) {
          void persistCloudHistory(
            {
              savedCharts: mergedCharts,
              sessions,
              activeInterpretId: nextInterpretId,
              activeHemingId: nextHemingId,
            },
            userId
          );
        } else {
          setHistorySyncStatus("saved");
        }
      } catch {
        if (active) setHistorySyncStatus("error");
      }
    };

    void loadCloudHistory();
    return () => {
      active = false;
    };
  }, [userId, replaceHistory, persistCloudHistory]);

  // 组件卸载时中止流式请求
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      hemingAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadQuota = async () => {
      try {
        const res = await fetch("/api-ziwei", { cache: "no-store" });
        if (!res.ok || !active) return;
        const data = await res.json();
        if (!active) return;
        setQuota({
          authenticated: Boolean(data.authenticated),
          unlimited: Boolean(data.unlimited),
          total: typeof data.total === "number" ? data.total : 3,
          remaining: typeof data.remaining === "number" ? data.remaining : 3,
        });
      } catch {
        // ignore network error
      }
    };
    void loadQuota();

    const onAuthChanged = () => {
      void loadQuota();
    };
    window.addEventListener("auth-state-changed", onAuthChanged);
    return () => {
      active = false;
      window.removeEventListener("auth-state-changed", onAuthChanged);
    };
  }, [isAuthenticated]);

  const solarTimeDetailA = useMemo(() => {
    const y = parseInt(formA.year) || 1994;
    const m = parseInt(formA.month) || 6;
    const d = parseInt(formA.day) || 18;
    const h = parseInt(formA.clockHour) || 0;
    const min = parseInt(formA.clockMinute) || 0;
    return calculateTrueSolarTime({
      year: y,
      month: m,
      day: d,
      clockHour: h,
      clockMinute: min,
      longitude: formA.province ? formA.longitude : undefined,
    });
  }, [formA]);

  const dstInfoA = useMemo(() => {
    const y = parseInt(formA.year) || 0;
    const m = parseInt(formA.month) || 0;
    const d = parseInt(formA.day) || 0;
    const active = isChinaDST(y, m, d);
    const range = chinaDSTRange(y);
    return { active, range, year: y };
  }, [formA.year, formA.month, formA.day]);

  const chartAResult = useMemo<{ chart: ZiweiChart | null; error: string | null }>(() => {
    try {
      setBrightnessSchool(brightnessSchool);
      const baseInfo = formToBirthInfo(formA);
      if (formA.unknownTime) {
        baseInfo.hour = shichenBranchA;
      }
      const c = generateChart(baseInfo, { leapMonth: leapPolicy });
      return { chart: c, error: null };
    } catch (e) {
      return {
        chart: null,
        error: e instanceof Error ? e.message : "出生日期无效，请检查公历年月日是否正确（如平年无2月29日）",
      };
    }
  }, [formA, shichenBranchA, brightnessSchool, leapPolicy]);

  // 性能优化：仅在进入“双人合盘”Tab 时才计算乙方星盘与合参结果
  const chartBResult = useMemo<{ chart: ZiweiChart | null; error: string | null }>(() => {
    if (mainTab !== "heming") return { chart: null, error: null };
    try {
      setBrightnessSchool(brightnessSchool);
      const baseInfo = formToBirthInfo(formB);
      const c = generateChart(baseInfo, { leapMonth: leapPolicy });
      return { chart: c, error: null };
    } catch (e) {
      return {
        chart: null,
        error: e instanceof Error ? e.message : "乙方出生日期无效，请检查公历年月日",
      };
    }
  }, [mainTab, formB, brightnessSchool, leapPolicy]);

  const chart = chartAResult.chart;
  const chartB = chartBResult.chart;

  const dimensions13 = useMemo(() => (chart ? generate13DimensionAnalysis(chart) : null), [chart]);
  const patternsList = useMemo(() => (chart ? detectPatterns(chart) : []), [chart]);
  const localHeming = useMemo(
    () => (mainTab === "heming" && chart && chartB ? computeLocalHemingMatch(chart, chartB) : null),
    [mainTab, chart, chartB]
  );

  const interpretSessions = useMemo(
    () => chatSessions.filter((s) => s.mode === "interpret"),
    [chatSessions]
  );
  const hemingSessions = useMemo(
    () => chatSessions.filter((s) => s.mode === "heming"),
    [chatSessions]
  );
  const activeInterpretSession = useMemo(
    () => interpretSessions.find((s) => s.id === activeInterpretId) || null,
    [interpretSessions, activeInterpretId]
  );
  const activeHemingSession = useMemo(
    () => hemingSessions.find((s) => s.id === activeHemingId) || null,
    [hemingSessions, activeHemingId]
  );

  const startNewInterpretConversation = useCallback(() => {
    if (aiStreaming) return;
    activeInterpretIdRef.current = null;
    setActiveInterpretId(null);
    setAiMessages([]);
    setAiError(null);
    setAiErrorRequiresAuth(false);
    setShowInterpretHistory(false);
    if (userId) {
      void persistCloudHistory({ activeInterpretId: null }, userId);
    }
  }, [aiStreaming, userId, persistCloudHistory]);

  const startNewHemingConversation = useCallback(() => {
    if (hemingStreaming) return;
    activeHemingIdRef.current = null;
    setActiveHemingId(null);
    setHemingMessages([]);
    setHemingError(null);
    setHemingErrorRequiresAuth(false);
    setShowHemingHistory(false);
    if (userId) {
      void persistCloudHistory({ activeHemingId: null }, userId);
    }
  }, [hemingStreaming, userId, persistCloudHistory]);

  const selectChatSession = useCallback(
    (session: ZiweiChatSession) => {
      if (session.mode === "interpret") {
        if (aiStreaming) return;
        setFormA(session.formA);
        if (typeof session.shichenBranchA === "number") {
          setShichenBranchA(session.shichenBranchA);
        }
        setAiMessages(session.messages);
        setAiError(null);
        setAiErrorRequiresAuth(false);
        activeInterpretIdRef.current = session.id;
        setActiveInterpretId(session.id);
        setShowInterpretHistory(false);
        if (userId) {
          void persistCloudHistory({ activeInterpretId: session.id }, userId);
        }
      } else {
        if (hemingStreaming) return;
        setFormA(session.formA);
        if (session.formB) setFormB(session.formB);
        setHemingMessages(session.messages);
        setHemingError(null);
        setHemingErrorRequiresAuth(false);
        activeHemingIdRef.current = session.id;
        setActiveHemingId(session.id);
        setShowHemingHistory(false);
        if (userId) {
          void persistCloudHistory({ activeHemingId: session.id }, userId);
        }
      }
    },
    [aiStreaming, hemingStreaming, userId, persistCloudHistory]
  );

  const deleteChatSession = useCallback(
    (session: ZiweiChatSession) => {
      const updated = chatSessionsRef.current.filter((s) => s.id !== session.id);
      chatSessionsRef.current = updated;
      setChatSessions(updated);

      let nextInterpretId = activeInterpretIdRef.current;
      let nextHemingId = activeHemingIdRef.current;
      if (session.id === activeInterpretIdRef.current) {
        nextInterpretId = null;
        activeInterpretIdRef.current = null;
        setActiveInterpretId(null);
        setAiMessages([]);
      }
      if (session.id === activeHemingIdRef.current) {
        nextHemingId = null;
        activeHemingIdRef.current = null;
        setActiveHemingId(null);
        setHemingMessages([]);
      }

      if (userId) {
        void persistCloudHistory(
          {
            sessions: updated,
            activeInterpretId: nextInterpretId,
            activeHemingId: nextHemingId,
          },
          userId
        );
      }
    },
    [userId, persistCloudHistory]
  );

  const sendInterpretQuestion = useCallback(
    async (questionText: string, fromInput = false) => {
      const trimmed = questionText.trim();
      if (!chart || !trimmed || aiStreaming) return;

      if (!isAuthenticated && !quota.unlimited && quota.remaining <= 0) {
        setAiError("您的 3 次游客免费 AI 命理批断额度已用完，请登录账号后解锁无限次解读！");
        setAiErrorRequiresAuth(true);
        openAuthModal("login");
        return;
      }

      setAiError(null);
      setAiErrorRequiresAuth(false);
      setAnalysisTab("ai");

      const previousMessages = aiMessages;
      const requestMessages = buildZiweiRequestMessages(previousMessages, trimmed);
      const nextMessages: ChatMsg[] = [
        ...previousMessages,
        { role: "user", content: trimmed },
      ];
      setAiMessages([...nextMessages, { role: "assistant", content: "" }]);
      if (fromInput) setAiInput("");
      setAiStreaming(true);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      let acc = "";
      let streamErrorMsg: string | null = null;

      try {
        const res = await fetch("/api-ziwei", {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "interpret",
            chart,
            messages: requestMessages,
            model: aiModel,
            thinkingLevel: aiThinkingLevel,
          }),
        });

        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          setAiMessages(previousMessages);
          if (fromInput) setAiInput(questionText);
          if (res.status === 401 || errJson.requireLogin) {
            setQuota((prev) => ({ ...prev, remaining: 0 }));
            setAiErrorRequiresAuth(true);
            setAiError(
              errJson.text ||
                "您的 3 次游客免费 AI 批断额度已用尽，请登录账号后继续无限次使用！"
            );
            openAuthModal("login");
          } else {
            setAiErrorRequiresAuth(false);
            setAiError(errJson.text || "AI 命理服务暂时繁忙，请稍后重试");
          }
          setAiStreaming(false);
          return;
        }

        const remHeader = res.headers.get("X-Ziwei-Remaining");
        if (remHeader !== null) {
          const num = Number(remHeader);
          if (Number.isFinite(num) && num >= 0) {
            setQuota((prev) => ({ ...prev, remaining: num }));
          }
        }

        const reader = res.body?.getReader();
        if (!reader) {
          setAiMessages(previousMessages);
          if (fromInput) setAiInput(questionText);
          setAiStreaming(false);
          return;
        }

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          buffer = parseSSEChunk(
            buffer,
            (delta) => {
              acc += delta;
              setAiMessages([
                ...nextMessages,
                { role: "assistant", content: acc },
              ]);
            },
            (q) => {
              setQuota((prev) => ({
                ...prev,
                remaining: q.remaining,
                unlimited: q.unlimited,
                total: q.total,
              }));
            },
            (errMsg) => {
              streamErrorMsg = errMsg;
              setAiErrorRequiresAuth(false);
              setAiError(errMsg);
              if (!acc) {
                setAiMessages(previousMessages);
                if (fromInput) setAiInput(questionText);
              }
            }
          );
          if (streamErrorMsg) break;
        }

        if (acc.trim()) {
          const finalMessages: ZiweiChatMsg[] = [
            ...nextMessages,
            { role: "assistant" as const, content: acc },
          ].slice(-MAX_SESSION_MESSAGES);
          const currentId = activeInterpretIdRef.current;
          const existing = currentId
            ? chatSessionsRef.current.find((s) => s.id === currentId && s.mode === "interpret")
            : undefined;
          const label = buildChartLabel(formA);
          const sessionId =
            existing?.id || `ziwei-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          const updatedSession: ZiweiChatSession = {
            id: sessionId,
            mode: "interpret",
            title: existing?.title || buildSessionTitle(trimmed, label),
            chartLabel: label,
            formA,
            shichenBranchA,
            messages: finalMessages,
            updatedAt: Date.now(),
          };
          const updatedSessions = [
            updatedSession,
            ...chatSessionsRef.current.filter((s) => s.id !== sessionId),
          ].slice(0, MAX_CHAT_SESSIONS);

          chatSessionsRef.current = updatedSessions;
          activeInterpretIdRef.current = sessionId;
          setChatSessions(updatedSessions);
          setActiveInterpretId(sessionId);

          if (userId) {
            void persistCloudHistory(
              { sessions: updatedSessions, activeInterpretId: sessionId },
              userId
            );
          }
        } else if (!streamErrorMsg) {
          setAiMessages(previousMessages);
          if (fromInput) setAiInput(questionText);
        }
      } catch (e) {
        if ((e as Error)?.name !== "AbortError") {
          setAiErrorRequiresAuth(false);
          setAiError("网络连接中断，请稍后重试");
          if (!acc) {
            setAiMessages(previousMessages);
            if (fromInput) setAiInput(questionText);
          }
        }
      } finally {
        setAiStreaming(false);
      }
    },
    [
      chart,
      aiStreaming,
      isAuthenticated,
      quota,
      aiMessages,
      openAuthModal,
      aiModel,
      aiThinkingLevel,
      formA,
      shichenBranchA,
      userId,
      persistCloudHistory,
    ]
  );

  const sendHemingQuestion = useCallback(
    async (questionText: string, fromInput = false) => {
      const trimmed = questionText.trim();
      if (!chart || !chartB || !trimmed || hemingStreaming) return;

      if (!isAuthenticated && !quota.unlimited && quota.remaining <= 0) {
        setHemingError("您的 3 次游客免费 AI 合盘额度已用完，请登录账号后解锁无限次合盘！");
        setHemingErrorRequiresAuth(true);
        openAuthModal("login");
        return;
      }

      setHemingError(null);
      setHemingErrorRequiresAuth(false);

      const previousMessages = hemingMessages;
      const requestMessages = buildZiweiRequestMessages(previousMessages, trimmed);
      const nextMessages: ChatMsg[] = [
        ...previousMessages,
        { role: "user", content: trimmed },
      ];
      setHemingMessages([...nextMessages, { role: "assistant", content: "" }]);
      if (fromInput) setHemingInput("");
      setHemingStreaming(true);

      hemingAbortRef.current?.abort();
      const controller = new AbortController();
      hemingAbortRef.current = controller;

      let acc = "";
      let streamErrorMsg: string | null = null;

      try {
        const res = await fetch("/api-ziwei", {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "heming",
            chartA: chart,
            chartB: chartB,
            messages: requestMessages,
            model: aiModel,
            thinkingLevel: aiThinkingLevel,
          }),
        });

        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          setHemingMessages(previousMessages);
          if (fromInput) setHemingInput(questionText);
          if (res.status === 401 || errJson.requireLogin) {
            setQuota((prev) => ({ ...prev, remaining: 0 }));
            setHemingErrorRequiresAuth(true);
            setHemingError(
              errJson.text ||
                "您的 3 次游客免费 AI 额度已用尽，请登录账号后解锁无限次双人合盘！"
            );
            openAuthModal("login");
          } else {
            setHemingErrorRequiresAuth(false);
            setHemingError(errJson.text || "AI 合盘服务暂时繁忙，请稍后重试");
          }
          setHemingStreaming(false);
          return;
        }

        const reader = res.body?.getReader();
        if (!reader) {
          setHemingMessages(previousMessages);
          if (fromInput) setHemingInput(questionText);
          setHemingStreaming(false);
          return;
        }

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          buffer = parseSSEChunk(
            buffer,
            (delta) => {
              acc += delta;
              setHemingMessages([
                ...nextMessages,
                { role: "assistant", content: acc },
              ]);
            },
            (q) => {
              setQuota((prev) => ({
                ...prev,
                remaining: q.remaining,
                unlimited: q.unlimited,
                total: q.total,
              }));
            },
            (errMsg) => {
              streamErrorMsg = errMsg;
              setHemingErrorRequiresAuth(false);
              setHemingError(errMsg);
              if (!acc) {
                setHemingMessages(previousMessages);
                if (fromInput) setHemingInput(questionText);
              }
            }
          );
          if (streamErrorMsg) break;
        }

        if (acc.trim()) {
          const finalMessages: ZiweiChatMsg[] = [
            ...nextMessages,
            { role: "assistant" as const, content: acc },
          ].slice(-MAX_SESSION_MESSAGES);
          const currentId = activeHemingIdRef.current;
          const existing = currentId
            ? chatSessionsRef.current.find((s) => s.id === currentId && s.mode === "heming")
            : undefined;
          const pairLabel = `${formA.name || "甲方"} × ${formB.name || "乙方"}`;
          const sessionId =
            existing?.id || `heming-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          const updatedSession: ZiweiChatSession = {
            id: sessionId,
            mode: "heming",
            title: existing?.title || buildSessionTitle(trimmed, pairLabel),
            chartLabel: pairLabel,
            formA,
            formB,
            messages: finalMessages,
            updatedAt: Date.now(),
          };
          const updatedSessions = [
            updatedSession,
            ...chatSessionsRef.current.filter((s) => s.id !== sessionId),
          ].slice(0, MAX_CHAT_SESSIONS);

          chatSessionsRef.current = updatedSessions;
          activeHemingIdRef.current = sessionId;
          setChatSessions(updatedSessions);
          setActiveHemingId(sessionId);

          if (userId) {
            void persistCloudHistory(
              { sessions: updatedSessions, activeHemingId: sessionId },
              userId
            );
          }
        } else if (!streamErrorMsg) {
          setHemingMessages(previousMessages);
          if (fromInput) setHemingInput(questionText);
        }
      } catch (e) {
        if ((e as Error)?.name !== "AbortError") {
          setHemingErrorRequiresAuth(false);
          setHemingError("合盘流传输中断，请重试");
          if (!acc) {
            setHemingMessages(previousMessages);
            if (fromInput) setHemingInput(questionText);
          }
        }
      } finally {
        setHemingStreaming(false);
      }
    },
    [
      chart,
      chartB,
      hemingStreaming,
      isAuthenticated,
      quota,
      hemingMessages,
      openAuthModal,
      aiModel,
      aiThinkingLevel,
      formA,
      formB,
      userId,
      persistCloudHistory,
    ]
  );

  const applyFamousPerson = (fp: FamousPerson) => {
    const newForm: BirthFormState = {
      name: fp.name,
      year: String(fp.year),
      month: String(fp.month),
      day: String(fp.day),
      clockHour: String(fp.hour * 2),
      clockMinute: "0",
      unknownTime: true,
      province: "",
      city: "",
      longitude: 120,
      gender: fp.gender,
    };
    setFormA(newForm);
    setShichenBranchA(fp.hour);
    setDstAdjustedA(false);
    activeInterpretIdRef.current = null;
    setActiveInterpretId(null);
    setAiMessages([]);
    setAiError(null);
    setAiErrorRequiresAuth(false);
  };

  const handleCopyShareUrl = () => {
    if (typeof window === "undefined") return;
    const sp = formToSearchParams(formA);
    const url = `${window.location.origin}${window.location.pathname}?${sp.toString()}`;
    navigator.clipboard.writeText(url).catch(() => {});
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* ─── 顶层五大模块导航栏 + AI 额度状态栏 ─── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-[24px] border border-[color-mix(in_srgb,var(--accent-gold)_30%,var(--border-subtle))] bg-[var(--surface-ink-brown)] p-3.5 sm:p-4 text-[#faf8f3] shadow-[var(--shadow-panel)]">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="天纪紫微模块切换">
          {(
            [
              { id: "chart", label: "紫微排盘工作台", icon: Compass },
              { id: "heming", label: "双人合盘姻缘", icon: HeartHandshake },
              { id: "knowledge", label: "十四主星百科", icon: BookOpen },
              { id: "library", label: "三大古籍原典", icon: ScrollText },
              { id: "sanji", label: "倪海厦三纪学堂", icon: GraduationCap },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mainTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMainTab(tab.id)}
                className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "text-[#1c1610] font-semibold"
                    : "text-[#e5ded2] hover:bg-white/10"
                }`}
              >
                {active && !reduceMotion && (
                  <motion.span
                    layoutId="ziwei-main-tab-pill"
                    transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.standard }}
                    className="absolute inset-0 rounded-full bg-[#d4b47a] shadow-sm"
                  />
                )}
                {active && reduceMotion && (
                  <span className="absolute inset-0 rounded-full bg-[#d4b47a] shadow-sm" />
                )}
                <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAuthenticated || quota.unlimited ? (
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-1.5 text-xs font-medium text-emerald-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>已登录会员 · AI 批断与合盘无限次畅享</span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-full bg-black/25 border border-[#d4b47a]/35 px-3.5 py-1 text-xs">
              <span className="text-[#e7dfd2]">
                游客免费 AI 额度：
                <strong className="ml-1 text-sm text-[#d4b47a] font-mono">
                  {quota.remaining}/{quota.total}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="inline-flex items-center gap-1 rounded-full bg-[#d4b47a] px-3 py-1 text-xs font-semibold text-[#1c1610] hover:bg-[#e1c48e] transition cursor-pointer"
              >
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>登录解锁无限次</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          TAB 1: 紫微排盘主工作台
         ═══════════════════════════════════════════════════════════════════════ */}
      {mainTab === "chart" && (
        <div className="space-y-6">
          {/* 分组式专业生辰参数面板 */}
          <div className="atelier-panel-warm rounded-[26px] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <Compass className="h-5 w-5 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>生辰参数与真太阳时校准</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  按身份信息、阳历生辰时辰、地域经度三组录入，自动推算 NOAA 均时差与 1986–1991 夏令时提醒
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const updated = saveHistory(formA);
                    savedChartsRef.current = updated;
                    setChartSavedToast(true);
                    window.setTimeout(() => setChartSavedToast(false), 2000);
                    if (user?.id) {
                      void persistCloudHistory({ savedCharts: updated }, user.id);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-gold)] cursor-pointer"
                >
                  {chartSavedToast ? (
                    <Check className="h-3.5 w-3.5 text-[var(--accent-jade)]" aria-hidden="true" />
                  ) : (
                    <BookmarkPlus className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                  )}
                  <span>{chartSavedToast ? "已保存排盘" : "保存排盘"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowHistoryDrawer((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    showHistoryDrawer
                      ? "border-[var(--accent-gold)] bg-[var(--surface-ivory)] text-[var(--text-primary)]"
                      : "border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
                  }`}
                >
                  <History className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>历史排盘 ({history.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSchoolDrawer((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-gold)] cursor-pointer"
                >
                  <Settings2 className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>流派与闰月口径</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-ink-brown)] px-4 py-1.5 text-xs font-medium text-[#faf8f3] hover:opacity-90 cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5 text-[#d4b47a]" aria-hidden="true" />
                  <span>{shareCopied ? "已复制排盘链接" : "分享此命盘"}</span>
                </button>
              </div>
            </div>

            {showHistoryDrawer && (
              <div className="rounded-2xl border border-[var(--accent-gold)]/35 bg-[var(--surface-card)] p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                    {isAuthenticated
                      ? "最近保存的排盘记录（最多 12 条 · 已同步当前账号云端）"
                      : "最近保存的排盘记录（最多 12 条，存于本地浏览器 · 登录后自动同步云端）"}
                  </span>
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const updated = clearHistory();
                        savedChartsRef.current = updated;
                        if (user?.id) {
                          void persistCloudHistory({ savedCharts: updated }, user.id);
                        }
                      }}
                      className="text-[var(--accent-cinnabar)] hover:underline font-medium cursor-pointer"
                    >
                      清空全部
                    </button>
                  )}
                </div>
                {history.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">暂无历史排盘记录</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--surface-ivory)] px-3 py-1 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setFormA(item.form);
                            activeInterpretIdRef.current = null;
                            setActiveInterpretId(null);
                            setAiMessages([]);
                            setAiError(null);
                            setAiErrorRequiresAuth(false);
                          }}
                          className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-bronze)] cursor-pointer"
                        >
                          {item.label}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = removeHistory(item.id);
                            savedChartsRef.current = updated;
                            if (user?.id) {
                              void persistCloudHistory({ savedCharts: updated }, user.id);
                            }
                          }}
                          aria-label={`删除 ${item.label}`}
                          className="text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {showSchoolDrawer && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <label className="font-semibold text-[var(--text-primary)] block">
                    星曜庙旺利陷亮度口径
                  </label>
                  <select
                    value={brightnessSchool}
                    onChange={(e) =>
                      setBrightnessSchoolState(e.target.value as SchoolBrightnessKind)
                    }
                    className={fieldSelectCls}
                  >
                    <option value="default">《紫微斗数全书》定本（金标准默认口径）</option>
                    <option value="XD1">现代修订亮度表（第一版 XD1）</option>
                    <option value="XD2">现代修订亮度表（第二版 XD2）</option>
                    <option value="ZZ">中州派（王亭之传本亮度表）</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-[var(--text-primary)] block">
                    农历闰月排盘分界规则
                  </label>
                  <select
                    value={leapPolicy}
                    onChange={(e) => setLeapPolicy(e.target.value as LeapMonth)}
                    className={fieldSelectCls}
                  >
                    <option value="split">月中分界（前15天归本月，后15天归下月 · 默认）</option>
                    <option value="next-month">倪海厦《天纪》口径（闰月整月随下月论）</option>
                    <option value="prev-month">传统整月归本月（闰四月作四月论）</option>
                    <option value="origin-month">保持原闰月标记</option>
                  </select>
                </div>
              </div>
            )}

            {/* 三分组专业排盘表单 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Group 1: 命主称谓与阴阳性别 */}
              <div className="lg:col-span-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <User className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>一 · 命主与阴阳</span>
                </div>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={formA.name}
                    onChange={(e) => setFormA({ ...formA, name: e.target.value })}
                    placeholder="命主姓名/称谓"
                    aria-label="命主姓名"
                    className={fieldSelectCls}
                  />
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--surface-recessed)] p-1">
                    <button
                      type="button"
                      onClick={() => setFormA({ ...formA, gender: "male" })}
                      className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                        formA.gender === "male"
                          ? "bg-[var(--surface-ink-brown)] text-[#faf8f3]"
                          : "text-[var(--text-secondary)]"
                      }`}
                    >
                      男命（乾造）
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormA({ ...formA, gender: "female" })}
                      className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                        formA.gender === "female"
                          ? "bg-[var(--accent-cinnabar)] text-white"
                          : "text-[var(--text-secondary)]"
                      }`}
                    >
                      女命（坤造）
                    </button>
                  </div>
                </div>
              </div>

              {/* Group 2: 公历出生日期与时辰 */}
              <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <CalendarDays className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                    <span>二 · 公历日期与时辰</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormA((prev) => ({ ...prev, unknownTime: !prev.unknownTime }))
                    }
                    className="text-[11px] font-medium text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] hover:underline cursor-pointer"
                  >
                    {formA.unknownTime ? "切换为钟表时分" : "只知时辰？点此切换"}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <select
                    aria-label="出生年份"
                    value={formA.year}
                    onChange={(e) => {
                      setFormA({ ...formA, year: e.target.value });
                      setDstAdjustedA(false);
                    }}
                    className={fieldSelectCls}
                  >
                    {Array.from({ length: 125 }, (_, i) => 1915 + i).map((y) => (
                      <option key={y} value={String(y)}>
                        {y}年
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="出生月份"
                    value={formA.month}
                    onChange={(e) => {
                      setFormA({ ...formA, month: e.target.value });
                      setDstAdjustedA(false);
                    }}
                    className={fieldSelectCls}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={String(m)}>
                        {m}月
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="出生日"
                    value={formA.day}
                    onChange={(e) => {
                      setFormA({ ...formA, day: e.target.value });
                      setDstAdjustedA(false);
                    }}
                    className={fieldSelectCls}
                  >
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={String(d)}>
                        {d}日
                      </option>
                    ))}
                  </select>
                </div>

                {formA.unknownTime ? (
                  <select
                    aria-label="出生时辰"
                    value={shichenBranchA}
                    onChange={(e) => setShichenBranchA(Number(e.target.value))}
                    className={fieldSelectCls}
                  >
                    {SHICHEN.map((sc) => (
                      <option key={sc.branch} value={sc.branch}>
                        {sc.name}（{sc.range}）
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      aria-label="钟表小时"
                      value={formA.clockHour}
                      onChange={(e) => setFormA({ ...formA, clockHour: e.target.value })}
                      className={fieldSelectCls}
                    >
                      {Array.from({ length: 24 }, (_, i) => i).map((h) => (
                        <option key={h} value={String(h)}>
                          {String(h).padStart(2, "0")} 点
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="钟表分钟"
                      value={formA.clockMinute}
                      onChange={(e) => setFormA({ ...formA, clockMinute: e.target.value })}
                      className={fieldSelectCls}
                    >
                      {Array.from({ length: 60 }, (_, i) => i).map((m) => (
                        <option key={m} value={String(m)}>
                          {String(m).padStart(2, "0")} 分
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Group 3: 出生地经度（真太阳时校正） */}
              <div className="lg:col-span-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <MapPin className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>三 · 地域经度与真太阳时</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="出生省份"
                    value={formA.province}
                    onChange={(e) => {
                      const provName = e.target.value;
                      const prov = PROVINCES.find((p) => p.name === provName);
                      const firstCity = prov?.cities[0];
                      setFormA({
                        ...formA,
                        province: provName,
                        city: firstCity?.name || "",
                        longitude: firstCity?.longitude || 120,
                      });
                    }}
                    className={fieldSelectCls}
                  >
                    <option value="">标准 120°E</option>
                    {PROVINCES.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="出生城市"
                    value={formA.city}
                    disabled={!formA.province}
                    onChange={(e) => {
                      const prov = PROVINCES.find((p) => p.name === formA.province);
                      const cityObj = prov?.cities.find((c) => c.name === e.target.value);
                      if (cityObj) {
                        setFormA({
                          ...formA,
                          city: cityObj.name,
                          longitude: cityObj.longitude,
                        });
                      }
                    }}
                    className={`${fieldSelectCls} disabled:opacity-50`}
                  >
                    {!formA.province ? (
                      <option value="">不校正</option>
                    ) : (
                      PROVINCES.find((p) => p.name === formA.province)?.cities.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name} ({c.longitude}°)
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] font-mono truncate">
                  当前基准经度：{formA.province ? `${formA.longitude}°E` : "120.0°E（东八区平太阳时）"}
                </p>
              </div>
            </div>

            {/* 真太阳时换算结果与夏令时提醒 */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] px-4 py-3 text-xs">
              <div className="flex flex-wrap items-center gap-2.5 text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                  <Clock className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>排盘时辰核定：</span>
                </span>
                {formA.unknownTime ? (
                  <span>
                    按指定时辰【<strong className="text-[var(--text-primary)]">{BRANCHES[shichenBranchA]}时</strong>】直接排盘
                  </span>
                ) : (
                  <span>
                    钟表 {formA.clockHour.padStart(2, "0")}:{formA.clockMinute.padStart(2, "0")}{" "}
                    {formA.province
                      ? `→ 经度 ${formA.longitude}°E (${
                          solarTimeDetailA.longitudeCorrectionMinutes >= 0 ? "+" : ""
                        }${solarTimeDetailA.longitudeCorrectionMinutes.toFixed(1)}分) + 均时差 (${
                          solarTimeDetailA.equationOfTimeMinutes >= 0 ? "+" : ""
                        }${solarTimeDetailA.equationOfTimeMinutes.toFixed(1)}分) = 真太阳时 ${String(
                          solarTimeDetailA.hour
                        ).padStart(2, "0")}:${String(solarTimeDetailA.minute).padStart(2, "0")}`
                      : "（未选省市，按东八区 120°E 标准时）"}{" "}
                    → 核定【
                    <strong className="text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                      {BRANCHES[solarTimeDetailA.branch]}时
                    </strong>
                    】
                  </span>
                )}
              </div>

              {dstInfoA.active && !formA.unknownTime && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl bg-amber-500/12 border border-amber-500/35 px-3 py-1.5 text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {dstInfoA.year}年{dstInfoA.range?.start}–{dstInfoA.range?.end}实行过
                    <strong>中国夏令时</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const delta = dstAdjustedA ? 60 : -60;
                      const shifted = shiftClock(
                        { clockHour: formA.clockHour, clockMinute: formA.clockMinute },
                        delta
                      );
                      if (shifted) {
                        setFormA({
                          ...formA,
                          clockHour: shifted.clockHour,
                          clockMinute: shifted.clockMinute,
                        });
                        setDstAdjustedA(!dstAdjustedA);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-ink-brown)] px-2.5 py-0.5 text-[11px] font-semibold text-[#faf8f3] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>{dstAdjustedA ? "撤销减1小时" : "一键减1小时还原标准时"}</span>
                  </button>
                </div>
              )}
            </div>

            {/* 名人命盘案例条 */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
              <span className="text-xs font-semibold text-[var(--text-muted)] shrink-0">
                名人研究案例：
              </span>
              {FAMOUS_PERSONS.map((fp) => (
                <button
                  key={fp.id}
                  type="button"
                  onClick={() => applyFamousPerson(fp)}
                  title={`${fp.description}：${fp.notable}`}
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    formA.name === fp.name
                      ? "border-[var(--accent-gold)] bg-[var(--surface-ink-brown)] text-[#faf8f3]"
                      : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {fp.name}
                  <span className="ml-1 text-[10px] opacity-75">({fp.category})</span>
                </button>
              ))}
            </div>
          </div>

          {chartAResult.error || !chart ? (
            <div className="rounded-3xl border border-[var(--accent-cinnabar)]/35 bg-[var(--accent-cinnabar)]/10 p-6 text-center text-sm font-medium text-[var(--accent-cinnabar)]">
              {chartAResult.error || "排盘计算失败，请检查输入的生辰参数"}
            </div>
          ) : (
            <div className="space-y-6">
              <ZiweiChartBoard
                chart={chart}
                selectedBranch={selectedBranch}
                onSelectBranch={setSelectedBranch}
                onAskPalaceAI={(palace: Palace) => {
                  const prompt = `请按倪海厦《天纪》体系，重点结合我的【${palace.name}】（${STEMS[palace.stem]}${BRANCHES[palace.branch]}宫）及其三方四正会照星曜，为我深度批断该宫位所代表的运势吉凶与破局建议。`;
                  void sendInterpretQuestion(prompt);
                }}
                onAskStarAI={(starName: string, palace: Palace) => {
                  const prompt = `我的【${palace.name}】坐有【${starName}】，请按倪海厦《天纪》与《紫微斗数全书》，结合本盘的三方四正与四化，详细解读这颗星在我命盘中的具体吉凶作用与人生建议。`;
                  void sendInterpretQuestion(prompt);
                }}
              />

              {/* ─── 深度分析中心 ─── */}
              <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-7 shadow-[var(--shadow-soft)] space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: "ai", label: "AI 宗师深度批断（天纪体系）" },
                        { id: "dimensions", label: "13 维全息断语（本地秒出）" },
                        { id: "patterns", label: `古籍格局识别（命中 ${patternsList.length} 格）` },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setAnalysisTab(t.id)}
                        className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition cursor-pointer ${
                          analysisTab === t.id
                            ? "bg-[var(--surface-ink-brown)] text-[#faf8f3] font-semibold"
                            : "bg-[var(--surface-recessed)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {!isAuthenticated && !quota.unlimited && (
                    <div className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
                      <span>
                        剩余体验：
                        <strong className="text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] font-mono">
                          {quota.remaining}
                        </strong>{" "}
                        / {quota.total} 次
                      </span>
                      <button
                        type="button"
                        onClick={() => openAuthModal("login")}
                        className="text-[var(--accent-tech)] font-medium hover:underline cursor-pointer"
                      >
                        登录解锁无限次 →
                      </button>
                    </div>
                  )}
                </div>

                {analysisTab === "ai" && (
                  <div className="space-y-4">
                    <div className="space-y-2.5">
                      <div className="text-xs font-medium text-[var(--text-secondary)]">
                        选择专题一键生成《天纪》深度命书，或在上方星盘点击宫位/星曜直接发问：
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {QUICK_AI_TOPICS.map((topic) => (
                          <button
                            key={topic.label}
                            type="button"
                            disabled={aiStreaming}
                            onClick={() => void sendInterpretQuestion(topic.prompt)}
                            className="flex items-center justify-between rounded-2xl border border-[color-mix(in_srgb,var(--accent-gold)_28%,var(--border-subtle))] bg-[var(--surface-ivory)] hover:border-[var(--accent-gold)] p-3.5 text-left text-xs font-semibold text-[var(--text-primary)] transition cursor-pointer disabled:opacity-50"
                          >
                            <span>{topic.label}</span>
                            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-gold)] shrink-0" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 对话会话控制与账号云端历史栏 */}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-ivory)] px-3.5 py-2.5 text-xs">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="font-semibold text-[var(--text-primary)] truncate max-w-[260px] sm:max-w-[360px]">
                          {activeInterpretSession ? `当前对话：${activeInterpretSession.title}` : "当前：新批断对话"}
                        </span>
                        {isAuthenticated ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-jade)]/12 px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-jade)]">
                            <Cloud className="h-3 w-3" aria-hidden="true" />
                            <span>
                              {historySyncStatus === "loading"
                                ? "加载云端历史…"
                                : historySyncStatus === "saving"
                                ? "同步中…"
                                : historySyncStatus === "error"
                                ? "云端同步波动"
                                : "账号云端已同步"}
                            </span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openAuthModal("login")}
                            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] cursor-pointer"
                          >
                            <Cloud className="h-3 w-3 text-[var(--accent-gold)]" aria-hidden="true" />
                            <span>登录后云端保存对话历史</span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setShowInterpretHistory((v) => !v)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                            showInterpretHistory
                              ? "border-[var(--accent-gold)] bg-[var(--surface-card)] text-[var(--text-primary)]"
                              : "border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          <History className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                          <span>历史对话 ({interpretSessions.length})</span>
                        </button>
                        <button
                          type="button"
                          disabled={aiStreaming}
                          onClick={startNewInterpretConversation}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-ink-brown)] px-3 py-1 text-xs font-medium text-[#faf8f3] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                        >
                          <MessageSquarePlus className="h-3.5 w-3.5 text-[#d4b47a]" aria-hidden="true" />
                          <span>新开对话</span>
                        </button>
                      </div>
                    </div>

                    {showInterpretHistory && (
                      <div className="rounded-2xl border border-[var(--accent-gold)]/35 bg-[var(--surface-card)] p-4 space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                            {isAuthenticated
                              ? "已保存的紫微批断对话（点击继续追问）"
                              : "登录后可将每次批断对话自动保存到您的账号"}
                          </span>
                        </div>
                        {interpretSessions.length === 0 ? (
                          <p className="text-xs text-[var(--text-muted)]">
                            {isAuthenticated
                              ? "暂无历史对话记录，发送任意批断后将自动保存。"
                              : "当前未登录，暂无云端历史对话记录。"}
                          </p>
                        ) : (
                          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                            {interpretSessions.map((s) => {
                              const isActive = s.id === activeInterpretId;
                              return (
                                <div
                                  key={s.id}
                                  className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs transition ${
                                    isActive
                                      ? "border-[var(--accent-gold)] bg-[var(--surface-ivory)]"
                                      : "border-[var(--border-subtle)] bg-[var(--surface-ivory)]/60 hover:border-[var(--accent-gold)]/60"
                                  }`}
                                >
                                  <button
                                    type="button"
                                    disabled={aiStreaming}
                                    onClick={() => selectChatSession(s)}
                                    className="flex-1 text-left min-w-0 cursor-pointer disabled:opacity-50"
                                  >
                                    <div className="font-semibold text-[var(--text-primary)] truncate">
                                      {s.title}
                                    </div>
                                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                                      {s.chartLabel} · {s.messages.length} 条消息 · {formatSessionTime(s.updatedAt)}
                                    </div>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteChatSession(s)}
                                    aria-label={`删除对话 ${s.title}`}
                                    className="p-1 text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)] cursor-pointer shrink-0"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {aiError && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent-gold)]/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-300">
                        <div className="flex items-center gap-2 font-medium">
                          {aiErrorRequiresAuth ? (
                            <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          )}
                          <span>{aiError}</span>
                        </div>
                        {!isAuthenticated && aiErrorRequiresAuth && (
                          <button
                            type="button"
                            onClick={() => openAuthModal("login")}
                            className="rounded-full bg-[var(--surface-ink-brown)] px-3.5 py-1.5 text-xs font-semibold text-[#faf8f3] cursor-pointer"
                          >
                            立即登录 / 注册
                          </button>
                        )}
                      </div>
                    )}

                    {aiMessages.length > 0 && (
                      <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-4 max-h-[560px] overflow-y-auto">
                        {aiMessages.map((msg, i) => (
                          <div
                            key={i}
                            className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                              msg.role === "user"
                                ? "bg-[var(--surface-ink-brown)] text-[#faf8f3] ml-auto max-w-2xl font-medium whitespace-pre-wrap"
                                : "bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] shadow-[var(--shadow-soft)]"
                            }`}
                          >
                            <div className="text-[10px] font-mono uppercase opacity-70 mb-1.5">
                              {msg.role === "user" ? "命主提问" : "天纪 AI 命理宗师"}
                            </div>
                            {msg.role === "user" ? (
                              <div>{msg.content}</div>
                            ) : (
                              <div className="prose-studio w-full text-sm max-w-none break-words">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                  {msg.content ||
                                    (aiStreaming && i === aiMessages.length - 1
                                      ? "正在推演三方四正与四化星象，请稍候…"
                                      : "")}
                                </ReactMarkdown>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <ModelSelector selectedModel={aiModel} onSelect={setAiModel} disabled={aiStreaming} />
                        <ThinkingSelector selectedLevel={aiThinkingLevel} onSelect={setAiThinkingLevel} disabled={aiStreaming} />
                      </div>
                      <div className="flex items-center gap-2">
                        {quota.unlimited ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-jade)]/12 text-[var(--accent-jade)] text-xs font-mono">
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>站长特权 · 无限批断</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => !isAuthenticated && openAuthModal("login")}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs font-medium cursor-pointer"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-gold)]" aria-hidden="true" />
                            <span>免费批断: {quota.remaining}/{quota.total}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void sendInterpretQuestion(aiInput, true);
                      }}
                      className="flex flex-col sm:flex-row gap-2"
                    >
                      <input
                        type="text"
                        value={aiInput}
                        onChange={(e) => setAiInput(e.target.value)}
                        placeholder="结合当前命盘自由追问（例如：我适合去南方发展吗？哪一年最适合置业或成家？）..."
                        className="flex-1 rounded-full border border-[var(--border-default)] bg-[var(--surface-recessed)] px-4 py-2.5 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:bg-[var(--surface-card)] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={aiStreaming || !aiInput.trim()}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--surface-ink-brown)] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#faf8f3] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                      >
                        <Send className="h-4 w-4 text-[#d4b47a]" aria-hidden="true" />
                        <span>{aiStreaming ? "推演中…" : "发送批断"}</span>
                      </button>
                    </form>
                  </div>
                )}

                {analysisTab === "dimensions" && dimensions13 && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_TOPICS.map((tk) => (
                        <button
                          key={tk}
                          type="button"
                          onClick={() => setActiveDimTopic(tk)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                            activeDimTopic === tk
                              ? "bg-[var(--surface-ink-brown)] text-[#faf8f3] font-semibold"
                              : "bg-[var(--surface-recessed)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {TOPIC_LABEL[tk]}
                        </button>
                      ))}
                    </div>

                    {(() => {
                      const d = dimensions13[activeDimTopic];
                      if (!d) return null;
                      return (
                        <div className="rounded-2xl border border-[color-mix(in_srgb,var(--accent-gold)_28%,var(--border-subtle))] bg-[var(--surface-ivory)] p-5 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                            <div>
                              <span className="text-xs font-mono text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] font-semibold">
                                对应宫垣：{d.palaceName}
                              </span>
                              <h4 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] mt-0.5">
                                【{d.label}】{d.dingdiao}
                              </h4>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                void sendInterpretQuestion(
                                  `请针对我的【${d.label}】（${d.palaceName}），在本地断语基础上做更深入的流年与大限运势展开解读。`
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-ink-brown)] px-3.5 py-1.5 text-xs font-medium text-[#faf8f3] hover:opacity-90 cursor-pointer"
                            >
                              <Sparkles className="h-3.5 w-3.5 text-[#d4b47a]" aria-hidden="true" />
                              <span>让 AI 深度展开</span>
                            </button>
                          </div>

                          <div className="space-y-3 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                            <div className="rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-4">
                              <strong className="text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] block mb-1">
                                命理详论（三方四正合参）
                              </strong>
                              <span className="text-[var(--text-primary)]">{d.lundian}</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div className="rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-4">
                                <strong className="text-[var(--text-primary)] block mb-1">星盘数理依据</strong>
                                <span>{d.yiju}</span>
                              </div>
                              <div className="rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-4">
                                <strong className="text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] block mb-1">
                                  典籍与《天纪》出处
                                </strong>
                                <span>{d.chuchu}</span>
                              </div>
                            </div>

                            <div className="rounded-xl bg-[var(--accent-jade)]/10 border border-[var(--accent-jade)]/25 p-4 text-[var(--accent-jade)]">
                              <strong className="block mb-0.5">倪师趋吉避凶建议</strong>
                              <span className="text-[var(--text-primary)]">{d.advice}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {analysisTab === "patterns" && (
                  <div className="space-y-4">
                    {patternsList.length === 0 ? (
                      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-6 text-center text-xs text-[var(--text-secondary)]">
                        本盘暂无典型特殊命格，以命宫及三方四正主星庙旺与四化组合论断。
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {patternsList.map((pt) => (
                          <div
                            key={pt.name}
                            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-4 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                                <Award className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
                                <span>【{pt.name}】</span>
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  pt.level === "excellent"
                                    ? "bg-[var(--accent-gold)]/18 text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]"
                                    : pt.level === "good"
                                    ? "bg-[var(--accent-jade)]/15 text-[var(--accent-jade)]"
                                    : pt.level === "caution"
                                    ? "bg-[var(--accent-cinnabar)]/15 text-[var(--accent-cinnabar)]"
                                    : "bg-[var(--surface-recessed)] text-[var(--text-secondary)]"
                                }`}
                              >
                                {pt.level === "excellent"
                                  ? "上格 · 富贵佳局"
                                  : pt.level === "good"
                                  ? "吉格 · 顺遂有成"
                                  : pt.level === "caution"
                                  ? "磨砺格 · 破而后立"
                                  : "特殊格局"}
                              </span>
                            </div>

                            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                              {pt.description}
                            </p>

                            {pt.conditions && (
                              <div className="space-y-1 pt-1 text-[11px] text-[var(--text-secondary)]">
                                {pt.conditions.required.length > 0 && (
                                  <div>
                                    <strong className="text-[var(--accent-jade)]">✓ 成格条件：</strong>
                                    {pt.conditions.required.join("；")}
                                  </div>
                                )}
                                {pt.conditions.bonus && pt.conditions.bonus.length > 0 && (
                                  <div>
                                    <strong className="text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                                      ★ 格局加分：
                                    </strong>
                                    {pt.conditions.bonus.join("；")}
                                  </div>
                                )}
                                {pt.conditions.breaking && pt.conditions.breaking.length > 0 && (
                                  <div>
                                    <strong className="text-[var(--accent-cinnabar)]">破格留意：</strong>
                                    {pt.conditions.breaking.join("；")}
                                  </div>
                                )}
                              </div>
                            )}

                            {pt.source && (
                              <div className="text-[11px] text-[var(--text-muted)] italic pt-1">
                                出处：{pt.source}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          TAB 2: 双人合盘姻缘工作台
         ═══════════════════════════════════════════════════════════════════════ */}
      {mainTab === "heming" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {(
              [
                {
                  title: "甲方（命主 A）生辰信息",
                  badge: "甲方",
                  form: formA,
                  setForm: setFormA,
                  accent:
                    "border-[color-mix(in_srgb,var(--accent-gold)_30%,var(--border-subtle))] bg-[var(--surface-ivory)]",
                },
                {
                  title: "乙方（伴侣 / 合伙人 B）生辰信息",
                  badge: "乙方",
                  form: formB,
                  setForm: setFormB,
                  accent:
                    "border-[color-mix(in_srgb,var(--accent-cinnabar)_25%,var(--border-subtle))] bg-[var(--surface-ivory)]",
                },
              ] as const
            ).map((side) => (
              <div
                key={side.badge}
                className={`rounded-[24px] border p-5 shadow-[var(--shadow-soft)] space-y-4 ${side.accent}`}
              >
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                  <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                    {side.title}
                  </h3>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => side.setForm({ ...side.form, gender: "male" })}
                      className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                        side.form.gender === "male"
                          ? "bg-[var(--surface-ink-brown)] text-[#faf8f3]"
                          : "bg-[var(--surface-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                      }`}
                    >
                      男命
                    </button>
                    <button
                      type="button"
                      onClick={() => side.setForm({ ...side.form, gender: "female" })}
                      className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                        side.form.gender === "female"
                          ? "bg-[var(--accent-cinnabar)] text-white"
                          : "bg-[var(--surface-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                      }`}
                    >
                      女命
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                  <input
                    type="text"
                    value={side.form.name}
                    onChange={(e) => side.setForm({ ...side.form, name: e.target.value })}
                    placeholder="姓名"
                    className={fieldSelectCls}
                  />
                  <select
                    value={side.form.year}
                    onChange={(e) => side.setForm({ ...side.form, year: e.target.value })}
                    className={fieldSelectCls}
                  >
                    {Array.from({ length: 100 }, (_, i) => 1940 + i).map((y) => (
                      <option key={y} value={String(y)}>
                        {y}年
                      </option>
                    ))}
                  </select>
                  <select
                    value={side.form.month}
                    onChange={(e) => side.setForm({ ...side.form, month: e.target.value })}
                    className={fieldSelectCls}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={String(m)}>
                        {m}月
                      </option>
                    ))}
                  </select>
                  <select
                    value={side.form.day}
                    onChange={(e) => side.setForm({ ...side.form, day: e.target.value })}
                    className={fieldSelectCls}
                  >
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={String(d)}>
                        {d}日
                      </option>
                    ))}
                  </select>
                  <select
                    value={side.form.clockHour}
                    onChange={(e) =>
                      side.setForm({
                        ...side.form,
                        clockHour: e.target.value,
                        unknownTime: false,
                      })
                    }
                    className={fieldSelectCls}
                  >
                    {Array.from({ length: 24 }, (_, i) => i).map((h) => (
                      <option key={h} value={String(h)}>
                        {String(h).padStart(2, "0")}:00 ({BRANCHES[Math.floor(((h + 1) % 24) / 2)]}时)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>

          {localHeming && chart && chartB && (
            <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 shadow-[var(--shadow-soft)] space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <div className="flex items-center gap-3">
                  <span className="rounded-2xl bg-[var(--surface-ink-brown)] px-4 py-2 text-lg font-semibold text-[#d4b47a] font-mono">
                    {localHeming.score} 分
                  </span>
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                      {localHeming.ratingTitle}（{"★".repeat(localHeming.stars)}
                      {"☆".repeat(5 - localHeming.stars)}）
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      基于倪海厦《天纪》「夫妻宫+福德宫双宫联参」与「生年四化飞星互参」五步法
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={hemingStreaming}
                  onClick={() =>
                    void sendHemingQuestion(
                      "请根据我们两人的完整命盘，按倪海厦《天纪》合盘五步法（夫妻宫与命宫互映、夫妻宫与福德宫双宫联参、生年四化飞化互参、大限同步），为我们撰写一份详尽的双人姻缘与事业合盘报告，并给出具体的相处之道与化解建议。"
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--surface-ink-brown)] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#faf8f3] hover:opacity-90 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4 text-[#d4b47a]" aria-hidden="true" />
                  <span>{hemingStreaming ? "AI 宗师正在合盘推演…" : "启动 AI 双人合盘深度批断"}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {localHeming.steps.map((st) => (
                  <div
                    key={st.title}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                        {st.title}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          st.tag === "大吉"
                            ? "bg-[var(--accent-jade)]/15 text-[var(--accent-jade)]"
                            : st.tag === "吉"
                            ? "bg-[var(--accent-gold)]/18 text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]"
                            : "bg-[var(--surface-recessed)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {st.tag}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{st.detail}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="rounded-2xl border border-[color-mix(in_srgb,var(--accent-gold)_30%,var(--border-subtle))] bg-[var(--surface-ivory)] p-4 space-y-2">
                  <div className="text-xs font-semibold text-[var(--accent-bronze)] dark:text-[var(--accent-gold)] flex items-center gap-1.5">
                    <Flame className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {chart.birthInfo.name || "甲方"}（{STEMS[chart.lunarInfo.yearStem]}年）四化飞入{" "}
                      {chartB.birthInfo.name || "乙方"}命盘：
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {localHeming.flyAtoB.map((item) => (
                      <div key={item.siHua} className="flex items-start gap-2">
                        <span className="rounded bg-[var(--surface-ink-brown)] px-1.5 py-0.5 text-[10px] font-bold text-[#d4b47a] shrink-0">
                          化{item.siHua}
                        </span>
                        <span className="text-[var(--text-secondary)]">
                          <strong className="text-[var(--text-primary)]">{item.star}</strong> → 落入乙方【
                          <strong className="text-[var(--text-primary)]">{item.targetPalace}</strong>】：{item.meaning}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[color-mix(in_srgb,var(--accent-cinnabar)_25%,var(--border-subtle))] bg-[var(--surface-ivory)] p-4 space-y-2">
                  <div className="text-xs font-semibold text-[var(--accent-cinnabar)] flex items-center gap-1.5">
                    <Flame className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {chartB.birthInfo.name || "乙方"}（{STEMS[chartB.lunarInfo.yearStem]}年）四化飞入{" "}
                      {chart.birthInfo.name || "甲方"}命盘：
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {localHeming.flyBtoA.map((item) => (
                      <div key={item.siHua} className="flex items-start gap-2">
                        <span className="rounded bg-[var(--accent-cinnabar)] px-1.5 py-0.5 text-[10px] font-bold text-white shrink-0">
                          化{item.siHua}
                        </span>
                        <span className="text-[var(--text-secondary)]">
                          <strong className="text-[var(--text-primary)]">{item.star}</strong> → 落入甲方【
                          <strong className="text-[var(--text-primary)]">{item.targetPalace}</strong>】：{item.meaning}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 合盘对话会话控制与账号云端历史栏 */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-ivory)] px-3.5 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="font-semibold text-[var(--text-primary)] truncate max-w-[260px] sm:max-w-[360px]">
                    {activeHemingSession ? `当前合盘：${activeHemingSession.title}` : "当前：新合盘对话"}
                  </span>
                  {isAuthenticated ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-jade)]/12 px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-jade)]">
                      <Cloud className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {historySyncStatus === "loading"
                          ? "加载云端历史…"
                          : historySyncStatus === "saving"
                          ? "同步中…"
                          : historySyncStatus === "error"
                          ? "云端同步波动"
                          : "账号云端已同步"}
                      </span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openAuthModal("login")}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] cursor-pointer"
                    >
                      <Cloud className="h-3 w-3 text-[var(--accent-gold)]" aria-hidden="true" />
                      <span>登录后云端保存合盘历史</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHemingHistory((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                      showHemingHistory
                        ? "border-[var(--accent-gold)] bg-[var(--surface-card)] text-[var(--text-primary)]"
                        : "border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <History className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                    <span>历史合盘 ({hemingSessions.length})</span>
                  </button>
                  <button
                    type="button"
                    disabled={hemingStreaming}
                    onClick={startNewHemingConversation}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-ink-brown)] px-3 py-1 text-xs font-medium text-[#faf8f3] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5 text-[#d4b47a]" aria-hidden="true" />
                    <span>新开合盘</span>
                  </button>
                </div>
              </div>

              {showHemingHistory && (
                <div className="rounded-2xl border border-[var(--accent-gold)]/35 bg-[var(--surface-ivory)] p-4 space-y-2.5">
                  <div className="text-xs font-semibold text-[var(--accent-bronze)] dark:text-[var(--accent-gold)]">
                    {isAuthenticated
                      ? "已保存的双人合盘对话（点击恢复并继续追问）"
                      : "登录后可将每次合盘对话自动保存到您的账号"}
                  </div>
                  {hemingSessions.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      {isAuthenticated
                        ? "暂无历史合盘对话记录，发起合盘批断后将自动保存。"
                        : "当前未登录，暂无云端历史合盘记录。"}
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {hemingSessions.map((s) => {
                        const isActive = s.id === activeHemingId;
                        return (
                          <div
                            key={s.id}
                            className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs transition ${
                              isActive
                                ? "border-[var(--accent-gold)] bg-[var(--surface-card)]"
                                : "border-[var(--border-subtle)] bg-[var(--surface-card)]/70 hover:border-[var(--accent-gold)]/60"
                            }`}
                          >
                            <button
                              type="button"
                              disabled={hemingStreaming}
                              onClick={() => selectChatSession(s)}
                              className="flex-1 text-left min-w-0 cursor-pointer disabled:opacity-50"
                            >
                              <div className="font-semibold text-[var(--text-primary)] truncate">
                                {s.title}
                              </div>
                              <div className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                                {s.chartLabel} · {s.messages.length} 条消息 · {formatSessionTime(s.updatedAt)}
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteChatSession(s)}
                              aria-label={`删除合盘对话 ${s.title}`}
                              className="p-1 text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)] cursor-pointer shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {hemingError && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent-gold)]/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-300">
                  <div className="flex items-center gap-2 font-medium">
                    {hemingErrorRequiresAuth ? (
                      <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{hemingError}</span>
                  </div>
                  {!isAuthenticated && hemingErrorRequiresAuth && (
                    <button
                      type="button"
                      onClick={() => openAuthModal("login")}
                      className="rounded-full bg-[var(--surface-ink-brown)] px-3.5 py-1.5 text-xs font-semibold text-[#faf8f3] cursor-pointer"
                    >
                      立即登录解锁无限次
                    </button>
                  )}
                </div>
              )}

              {hemingMessages.length > 0 && (
                <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-ivory)] p-4 max-h-[540px] overflow-y-auto">
                  {hemingMessages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                        m.role === "user"
                          ? "bg-[var(--surface-ink-brown)] text-[#faf8f3] ml-auto max-w-2xl whitespace-pre-wrap"
                          : "bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] shadow-[var(--shadow-soft)]"
                      }`}
                    >
                      {m.role === "user" ? (
                        m.content
                      ) : (
                        <div className="prose-studio w-full text-sm max-w-none break-words">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {m.content || (hemingStreaming ? "正在合参双方夫妻宫、福德宫与四化飞星…" : "")}
                          </ReactMarkdown>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <ModelSelector selectedModel={aiModel} onSelect={setAiModel} disabled={hemingStreaming} />
                  <ThinkingSelector selectedLevel={aiThinkingLevel} onSelect={setAiThinkingLevel} disabled={hemingStreaming} />
                </div>
                <div className="flex items-center gap-2">
                  {quota.unlimited ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-jade)]/12 text-[var(--accent-jade)] text-xs font-mono">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>站长特权 · 无限合盘</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => !isAuthenticated && openAuthModal("login")}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs font-medium cursor-pointer"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-gold)]" aria-hidden="true" />
                      <span>免费合盘: {quota.remaining}/{quota.total}</span>
                    </button>
                  )}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendHemingQuestion(hemingInput, true);
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  value={hemingInput}
                  onChange={(e) => setHemingInput(e.target.value)}
                  placeholder="针对双人合盘继续追问（如：我们俩谁管钱更聚财？2026–2027年适合结婚或共同投资吗？）..."
                  className="flex-1 rounded-full border border-[var(--border-default)] bg-[var(--surface-recessed)] px-4 py-2.5 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:bg-[var(--surface-card)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={hemingStreaming || !hemingInput.trim()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--surface-ink-brown)] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#faf8f3] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-4 w-4 text-[#d4b47a]" aria-hidden="true" />
                  <span>发送追问</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {mainTab === "knowledge" && <ZiweiKnowledgeView />}
      {mainTab === "library" && <ZiweiClassicsLibraryView />}
      {mainTab === "sanji" && <ZiweiSanjiSchoolView />}
    </div>
  );
}
