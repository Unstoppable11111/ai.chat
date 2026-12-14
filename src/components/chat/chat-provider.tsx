"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { Message, ThinkingLevelId } from "./chat-types";
import { useAuth } from "@/components/auth/auth-provider";

const CHAT_INIT_TIMEOUT_MS = 4000;

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = CHAT_INIT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export type Thread = { id: string; title: string; messages: Message[] };
export type History = { current: string; threads: Thread[] };
const initial: History = { current: "welcome", threads: [{ id: "welcome", title: "新对话", messages: [] }] };

export type ChatQuota = {
  authenticated: boolean;
  unlimited: boolean;
  remaining: number;
  total: number;
  resetTime: string;
  loading: boolean;
};

export type StreamStatus = {
  phase: "idle" | "connecting" | "waiting" | "stalled" | "streaming";
  elapsedMs: number;
  model: string;
};

export type ChatIssue = {
  code: string;
  message: string;
  model: string;
  elapsedMs?: number;
};

export type ChatState = {
  history: History;
  messages: Message[];
  loading: boolean;
  ready: boolean;
  storageError: string;
  model: string;
  thinkingLevel: ThinkingLevelId;
  quota: ChatQuota;
  streamStatus: StreamStatus;
  issue: ChatIssue | null;
  dismissIssue: () => void;
  switchModelAndRetry: (nextModel: string) => Promise<void>;
  refreshQuota: () => Promise<void>;
  activateChat: () => void;
  setModel: (model: string) => void;
  setThinkingLevel: (level: ThinkingLevelId) => void;
  send: (text: string, retry?: boolean, modelOverride?: string) => Promise<void>;
  stop: () => void;
  newThread: () => void;
  selectThread: (id: string) => void;
  deleteThread: (id: string) => void;
  clear: () => void;
};

const ChatContext = createContext<ChatState | null>(null);

const RAW_CLIENT_UPSTREAM_LEAK_RE =
  /curl:\s*\(\d+\)|BoringSSL|SSL_connect|SSL_ERROR_SYSCALL|gemini\.google\.com|libcurl|BardErrorInfo|CAPTCHA|No available channel/i;

function sanitizeClientUpstreamMessage(raw: string): string {
  return RAW_CLIENT_UPSTREAM_LEAK_RE.test(raw)
    ? "当前对话服务连接波动，请稍后重试或切换其他模型。"
    : raw;
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, openAuthModal } = useAuth();
  const [activated, setActivated] = useState(false);
  const isChatActive = activated || pathname === "/chat";
  const activateChat = useCallback(() => {
    setActivated(true);
  }, []);
  const [history, setHistory] = useState<History>(initial);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  // 普通与未登录用户默认使用最低档的 3.5 Flash-Lite
  const [model, setModel] = useState("spark");
  const [thinkingLevel, setThinkingLevel] = useState<ThinkingLevelId>("off");
  const [storageError, setStorageError] = useState("");
  const [streamStatus, setStreamStatus] = useState<StreamStatus>({
    phase: "idle",
    elapsedMs: 0,
    model: "spark",
  });
  const [issue, setIssue] = useState<ChatIssue | null>(null);
  const stallDismissedRef = useRef(false);
  const isAdmin = Boolean(
    user && (user.username?.toLowerCase() === "chen" || user.username?.toLowerCase().startsWith("chen"))
  );
  const [quota, setQuota] = useState<ChatQuota>({
    authenticated: !!user?.id,
    unlimited: isAdmin,
    remaining: 3,
    total: 3,
    resetTime: "北京时间 00:00:00",
    loading: true,
  });
  const saveQueue = useRef<Promise<unknown>>(Promise.resolve());
  const abort = useRef<AbortController | null>(null);
  const storageKey = useRef("");
  const storageScope = useRef("");

  const refreshQuota = useCallback(async () => {
    try {
      const res = await fetchWithTimeout("/api-chat-backend", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setQuota({
          authenticated: !!data.authenticated,
          unlimited: !!data.unlimited,
          remaining: typeof data.remaining === "number" ? data.remaining : 3,
          total: data.total || 3,
          resetTime: data.resetTime || "北京时间 00:00:00",
          loading: false,
        });
      }
    } catch {
      // 保持当前状态
    }
  }, []);

  // 非 /chat 页面延后 5 秒再激活聊天会话网络预热，避免首屏加载时抢占带宽引起浏览器转圈
  useEffect(() => {
    if (isChatActive) return;
    const timer = window.setTimeout(() => {
      setActivated(true);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [isChatActive]);

  // 监听登录态与激活时机，同步提问配额
  useEffect(() => {
    if (!isChatActive) return;
    let active = true;

    const fetchQuota = async () => {
      try {
        const res = await fetchWithTimeout("/api-chat-backend", { cache: "no-store" });
        if (res.ok && active) {
          const data = await res.json();
          setQuota({
            authenticated: !!data.authenticated,
            unlimited: !!data.unlimited,
            remaining: typeof data.remaining === "number" ? data.remaining : 3,
            total: data.total || 3,
            resetTime: data.resetTime || "北京时间 00:00:00",
            loading: false,
          });
        }
      } catch {
        // 保持当前配额状态
      }
    };

    void fetchQuota();

    const handleAuthChange = () => {
      void fetchQuota();
    };
    window.addEventListener("auth-state-changed", handleAuthChange);
    return () => {
      active = false;
      window.removeEventListener("auth-state-changed", handleAuthChange);
    };
  }, [isChatActive, user?.id]);

  // 当激活聊天或登录用户 ID 变更时，按需初始化加载专属记忆
  useEffect(() => {
    if (!isChatActive) return;
    let active = true;
    abort.current?.abort();

    const loadHistory = async () => {
      const isAuthenticated = !!user?.id;
      storageKey.current = isAuthenticated ? "server" : "studio-chat-v2:anonymous";
      storageScope.current = isAuthenticated ? user.id : "";

      try {
        let raw: string | null = null;
        if (isAuthenticated) {
          const res = await fetchWithTimeout("/api-chat-history", { cache: "no-store" });
          if (res.ok) {
            const data = await res.json();
            raw = data.history ? JSON.stringify(data.history) : null;
          } else {
            throw new Error("History unavailable");
          }
        } else {
          raw = typeof window !== "undefined" ? localStorage.getItem(storageKey.current) : null;
        }

        if (!active) return;

        if (raw && raw.length < 1000000) {
          const parsed = JSON.parse(raw) as History;
          if (
            parsed &&
            Array.isArray(parsed.threads) &&
            parsed.threads.length &&
            parsed.threads.every(
              (t) =>
                typeof t.id === "string" &&
                typeof t.title === "string" &&
                Array.isArray(t.messages) &&
                t.messages.every((m) => ["user", "assistant"].includes(m.role) && typeof m.content === "string")
            )
          ) {
            setHistory({
              current: parsed.threads.some((t) => t.id === parsed.current) ? parsed.current : parsed.threads[0].id,
              threads: parsed.threads.slice(0, 10).map((t) => ({ ...t, messages: t.messages.slice(-30) })),
            });
            setReady(true);
            return;
          }
        }

        // 没有历史时初始化新对话
        const freshId = crypto.randomUUID();
        setHistory({ current: freshId, threads: [{ id: freshId, title: "新对话", messages: [] }] });
      } catch {
        if (!active) return;
        setStorageError("记忆库载入暂不可用，本次对话不会自动保存");
        const freshId = crypto.randomUUID();
        setHistory({ current: freshId, threads: [{ id: freshId, title: "新对话", messages: [] }] });
      } finally {
        if (active) setReady(true);
      }
    };

    void loadHistory();

    return () => {
      active = false;
      abort.current?.abort();
    };
  }, [isChatActive, user?.id]);

  // 对话变动时防抖保存
  useEffect(() => {
    if (!ready || !storageKey.current) return;
    if (loading) return;

    const timer = setTimeout(() => {
      try {
        if (storageKey.current === "server") {
          saveQueue.current = saveQueue.current
            .catch(() => {})
            .then(async () => {
              if (storageKey.current !== "server") return;
              const response = await fetch("/api-chat-history", {
                method: "PUT",
                headers: {
                  "Content-Type": "application/json",
                  "X-Workspace-Scope": storageScope.current,
                },
                body: JSON.stringify(history),
              });
              if (response.status === 401 || response.status === 409) {
                storageKey.current = "";
                setHistory(initial);
                setReady(false);
                setStorageError("账户已变化或登录已过期，请刷新页面后继续");
                return;
              }
              if (!response.ok) throw new Error();
              setStorageError("");
            })
            .catch(() => setStorageError("最新记忆尚未同步，请检查连接"));
        } else {
          localStorage.setItem(storageKey.current, JSON.stringify(history));
        }
      } catch {
        setStorageError("存储不可用，本次对话不会自动保存");
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [history, ready, loading]);

  const messages = history.threads.find((t) => t.id === history.current)?.messages || [];
  const stop = useCallback(() => {
    abort.current?.abort();
    setIssue(null);
    setStreamStatus((s) => ({ ...s, phase: "idle" }));
  }, []);

  const dismissIssue = useCallback(() => {
    stallDismissedRef.current = true;
    setIssue(null);
  }, []);

  const send = async (text: string, retry = false, modelOverride?: string) => {
    if (abort.current || !ready || (!text.trim() && !retry)) return;
    const activeModel = modelOverride || model;
    stallDismissedRef.current = false;
    setIssue(null);
    setStreamStatus({ phase: "connecting", elapsedMs: 0, model: activeModel });

    // 未登录访客每日限额检查（超额直接唤起登录弹窗）
    if (!user?.id && !quota.unlimited && quota.remaining <= 0) {
      openAuthModal("login");
      const threadId = history.current;
      setHistory((current) => ({
        ...current,
        threads: current.threads.map((thread) =>
          thread.id === threadId
            ? {
                ...thread,
                messages: [
                  ...messages,
                  { role: "user" as const, content: text.trim() },
                  {
                    role: "assistant" as const,
                    content: "您今日的 10 次游客免费提问额度已用尽（北京时间次日0点自动重置）。请登录账号后继续使用！",
                    error: true,
                  },
                ],
              }
            : thread
        ),
      }));
      return;
    }

    let previous = messages;
    if (retry) {
      const lastUser = messages.findLastIndex((message) => message.role === "user");
      if (lastUser < 0) return;
      previous = messages.slice(0, lastUser);
      text = messages[lastUser].content;
    }
    text = text.trim();
    if (text.length > 4000) return;
    const threadId = history.current;
    const requestMessages: Message[] = [...previous.filter((m) => !m.error), { role: "user" as const, content: text }].slice(-15);
    const displayMessages: Message[] = [
      ...previous,
      { role: "user" as const, content: text },
      { role: "assistant" as const, content: "" },
    ].slice(-30);

    setHistory((current) => ({
      ...current,
      threads: current.threads.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              title: thread.messages.length ? thread.title : text.slice(0, 28),
              messages: displayMessages,
            }
          : thread
      ),
    }));

    const controller = new AbortController();
    abort.current = controller;
    setLoading(true);

    let answer = "";
    let reasoning = "";
    let sawDone = false;
    let sources: Message["sources"] = [];

    const update = (error = false) =>
      setHistory((current) => ({
        ...current,
        threads: current.threads.map((thread) =>
          thread.id === threadId
            ? {
                ...thread,
                messages: [
                  ...displayMessages.slice(0, -1),
                  { role: "assistant", content: answer, reasoning_content: reasoning, sources, error },
                ],
              }
            : thread
        ),
      }));

    try {
      const response = await fetch("/api-chat-backend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          model: activeModel,
          thinkingLevel,
          messages: requestMessages.map(({ role, content }) => ({
            role,
            content: role === "assistant" && content.length > 12000 ? `${content.slice(0, 12000)}\n…（前文已精简）` : content,
          })),
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        if (data.requireLogin || response.status === 401) {
          openAuthModal("login");
          void refreshQuota();
        }
        const msg = data.text || "请求失败，请重试";
        setIssue({
          code: `HTTP_${response.status}`,
          model: activeModel,
          message: msg,
        });
        throw new Error(msg);
      }
      if (!response.body) throw new Error("回答为空，请重试");

      // 未登录访客扣减 1 次本地剩余次数并尝试从响应头同步
      if (!quota.unlimited) {
        const remainingHeader = response.headers.get("X-Chat-Remaining");
        const parsedRemaining = remainingHeader ? parseInt(remainingHeader, 10) : NaN;
        setQuota((q) => ({
          ...q,
          remaining: Number.isFinite(parsedRemaining) ? Math.max(0, parsedRemaining) : Math.max(0, q.remaining - 1),
        }));
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let event = "";
      let dataLines: string[] = [];

      const dispatch = () => {
        if (!dataLines.length) {
          event = "";
          return;
        }
        const data = dataLines.join("\n");
        dataLines = [];
        if (data === "[DONE]") {
          sawDone = true;
          return;
        }
        const parsed = JSON.parse(data);
        if (event === "sources") {
          sources = Array.isArray(parsed)
            ? parsed.filter((source) => typeof source.url === "string" && /^\/(build-log|news|projects|experiments)\//.test(source.url))
            : [];
        } else if (event === "status") {
          const nextPhase = (parsed.phase as StreamStatus["phase"]) || "waiting";
          const elapsedMs = typeof parsed.elapsedMs === "number" ? parsed.elapsedMs : 0;
          const statusModel = typeof parsed.model === "string" ? parsed.model : activeModel;
          setStreamStatus({ phase: nextPhase, elapsedMs, model: statusModel });
          if (nextPhase === "stalled" && !stallDismissedRef.current) {
            setIssue({
              code: "UPSTREAM_STALLED",
              model: statusModel,
              elapsedMs,
              message: `已持续思考 ${Math.max(30, Math.round(elapsedMs / 1000))} 秒，当前问题较复杂或队列较忙，是否继续等待？`,
            });
          } else if (nextPhase === "streaming") {
            setIssue((prev) => (prev?.code === "UPSTREAM_STALLED" ? null : prev));
          }
          event = "";
          return;
        } else if (event === "error" || parsed.error) {
          const rawErrMsg =
            (typeof parsed.message === "string" && parsed.message.trim()) ||
            (typeof parsed.error?.message === "string" && parsed.error.message.trim()) ||
            (typeof parsed.error === "string" && parsed.error.trim()) ||
            "回答中断，请重试";
          const errMsg = sanitizeClientUpstreamMessage(rawErrMsg);
          setIssue({
            code: typeof parsed.code === "string" ? parsed.code : "UPSTREAM_ERROR",
            model: typeof parsed.model === "string" ? parsed.model : activeModel,
            message: errMsg,
          });
          throw new Error(errMsg);
        } else {
          const deltaContent = parsed.choices?.[0]?.delta?.content || "";
          const deltaReasoning = parsed.choices?.[0]?.delta?.reasoning_content || "";
          if (deltaContent || deltaReasoning) {
            setStreamStatus((s) => (s.phase === "streaming" ? s : { ...s, phase: "streaming" }));
            setIssue((prev) => (prev?.code === "UPSTREAM_STALLED" ? null : prev));
          }
          answer += deltaContent;
          reasoning += deltaReasoning;
        }
        event = "";
        update();
      };

      try {
        while (true) {
          const { value, done } = await reader.read();
          buffer += done ? decoder.decode() + "\n\n" : decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() || "";
          for (const line of lines) {
            if (line === "") dispatch();
            else if (line.startsWith("event:")) event = line.slice(6).trim();
            else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
          }
          if (done) break;
        }
      } finally {
        await reader.cancel().catch(() => {});
        reader.releaseLock();
      }
      if (!sawDone || !answer) {
        const incompleteMsg = "回答未完整结束，请重试";
        setIssue((prev) => prev || { code: "INCOMPLETE_RESPONSE", model: activeModel, message: incompleteMsg });
        throw new Error(incompleteMsg);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        const msg = error instanceof Error ? error.message : "请求失败，请重试";
        setIssue((prev) => prev || { code: "REQUEST_FAILED", model: activeModel, message: msg });
        answer += `${answer ? "\n\n" : ""}${msg}`;
        update(true);
      } else {
        answer ||= "已停止生成";
        update();
      }
    } finally {
      if (abort.current === controller) {
        abort.current = null;
        setLoading(false);
        setStreamStatus((s) => ({ ...s, phase: "idle" }));
      }
    }
  };

  const switchModelAndRetry = async (nextModel: string) => {
    if (abort.current) {
      abort.current.abort();
      abort.current = null;
    }
    setLoading(false);
    setIssue(null);
    setModel(nextModel);
    await new Promise((r) => setTimeout(r, 30));
    await send("", true, nextModel);
  };

  const newThread = () => {
    if (loading) return;
    const id = crypto.randomUUID();
    setHistory((current) => ({
      current: id,
      threads: [{ id, title: "新对话", messages: [] }, ...current.threads].slice(0, 10),
    }));
  };

  const selectThread = (id: string) => {
    if (!loading) setHistory((current) => ({ ...current, current: id }));
  };

  const deleteThread = (id: string) => {
    if (loading) return;
    setHistory((current) => {
      const remaining = current.threads.filter((t) => t.id !== id);
      if (!remaining.length) {
        const freshId = crypto.randomUUID();
        return { current: freshId, threads: [{ id: freshId, title: "新对话", messages: [] }] };
      }
      const nextCurrent = current.current === id ? remaining[0].id : current.current;
      return { current: nextCurrent, threads: remaining };
    });
  };

  const clear = () => {
    if (!loading) {
      const freshId = crypto.randomUUID();
      const freshHistory: History = { current: freshId, threads: [{ id: freshId, title: "新对话", messages: [] }] };
      setHistory(freshHistory);
      try {
        if (storageKey.current && storageKey.current !== "server") {
          localStorage.removeItem(storageKey.current);
        }
      } catch {}
    }
  };

  return (
    <ChatContext.Provider
      value={{
        history,
        messages,
        loading,
        ready,
        storageError,
        model,
        thinkingLevel,
        quota,
        streamStatus,
        issue,
        dismissIssue,
        switchModelAndRetry,
        refreshQuota,
        activateChat,
        setModel,
        setThinkingLevel,
        send,
        stop,
        newThread,
        selectThread,
        deleteThread,
        clear,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const chat = useContext(ChatContext);
  if (!chat) throw new Error("ChatProvider is missing");
  return chat;
}
