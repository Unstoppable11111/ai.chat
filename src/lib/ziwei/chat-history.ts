import type { BirthFormState } from "./types";
import type { HistoryEntry } from "./history";

export type ZiweiChatMsg = {
  role: "user" | "assistant";
  content: string;
};

export interface ZiweiChatSession {
  id: string;
  mode: "interpret" | "heming";
  title: string;
  chartLabel: string;
  formA: BirthFormState;
  shichenBranchA?: number;
  formB?: BirthFormState;
  messages: ZiweiChatMsg[];
  updatedAt: number;
}

export interface ZiweiUserHistoryPayload {
  savedCharts: HistoryEntry[];
  sessions: ZiweiChatSession[];
  activeInterpretId: string | null;
  activeHemingId: string | null;
}

export const MAX_USER_MESSAGE_LENGTH = 4000;
export const MAX_ASSISTANT_MESSAGE_LENGTH = 16000;
export const MAX_REQUEST_MESSAGES = 12;
export const MAX_REQUEST_ASSISTANT_CONTEXT_LENGTH = 3500;
export const MAX_SAVED_CHARTS = 12;
export const MAX_CHAT_SESSIONS = 20;
export const MAX_SESSION_MESSAGES = 60;
export const MAX_STORED_MESSAGE_LENGTH = 50000;

export function isValidChatMessages(messages: unknown, maxCount: number): messages is ZiweiChatMsg[] {
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > maxCount) {
    return false;
  }

  for (const item of messages) {
    if (!item || typeof item !== "object") return false;
    const msg = item as Partial<ZiweiChatMsg>;
    if (msg.role !== "user" && msg.role !== "assistant") return false;
    if (typeof msg.content !== "string") return false;
    const limit = msg.role === "user" ? MAX_USER_MESSAGE_LENGTH : MAX_ASSISTANT_MESSAGE_LENGTH;
    if (msg.content.length > limit) return false;
  }

  const last = messages[messages.length - 1] as ZiweiChatMsg;
  if (last.role !== "user" || !last.content.trim()) {
    return false;
  }

  return true;
}

export function buildZiweiRequestMessages(history: ZiweiChatMsg[], question: string): ZiweiChatMsg[] {
  const trimmedQuestion = question.trim().slice(0, MAX_USER_MESSAGE_LENGTH);
  const cleanHistory = history
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim().length > 0)
    .slice(-(MAX_REQUEST_MESSAGES - 1))
    .map((m): ZiweiChatMsg => {
      if (m.role === "assistant" && m.content.length > MAX_REQUEST_ASSISTANT_CONTEXT_LENGTH) {
        return {
          role: "assistant",
          content: `${m.content.slice(0, MAX_REQUEST_ASSISTANT_CONTEXT_LENGTH)}\n…（前文已精简）`,
        };
      }
      if (m.role === "user" && m.content.length > MAX_USER_MESSAGE_LENGTH) {
        return {
          role: "user",
          content: m.content.slice(0, MAX_USER_MESSAGE_LENGTH),
        };
      }
      return { role: m.role, content: m.content };
    });

  return [...cleanHistory, { role: "user", content: trimmedQuestion }];
}

export function buildChartLabel(form: BirthFormState): string {
  return [
    form.name.trim(),
    `${form.year}年${form.month}月${form.day}日`,
    form.city || form.province || "",
    form.gender === "male" ? "男" : "女",
  ]
    .filter(Boolean)
    .join(" · ");
}

export function buildSessionTitle(question: string, chartLabel: string): string {
  const clean = question.replace(/\s+/g, " ").trim();
  if (!clean) return chartLabel.slice(0, 40) || "紫微命理批断";
  return clean.length > 36 ? `${clean.slice(0, 36)}…` : clean;
}

function isValidBirthFormState(raw: unknown): raw is BirthFormState {
  if (!raw || typeof raw !== "object") return false;
  const f = raw as Record<string, unknown>;
  return (
    typeof f.name === "string" &&
    f.name.length <= 80 &&
    typeof f.year === "string" &&
    f.year.length <= 8 &&
    typeof f.month === "string" &&
    f.month.length <= 4 &&
    typeof f.day === "string" &&
    f.day.length <= 4 &&
    typeof f.clockHour === "string" &&
    f.clockHour.length <= 4 &&
    typeof f.clockMinute === "string" &&
    f.clockMinute.length <= 4 &&
    typeof f.unknownTime === "boolean" &&
    typeof f.province === "string" &&
    f.province.length <= 40 &&
    typeof f.city === "string" &&
    f.city.length <= 40 &&
    typeof f.longitude === "number" &&
    Number.isFinite(f.longitude) &&
    (f.gender === "male" || f.gender === "female")
  );
}

function sanitizeHistoryEntry(raw: unknown): HistoryEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const e = raw as Record<string, unknown>;
  if (
    typeof e.id !== "string" ||
    !e.id ||
    e.id.length > 100 ||
    typeof e.label !== "string" ||
    e.label.length > 120 ||
    !isValidBirthFormState(e.form) ||
    typeof e.savedAt !== "number" ||
    !Number.isFinite(e.savedAt)
  ) {
    return null;
  }
  return {
    id: e.id,
    label: e.label,
    form: e.form,
    savedAt: e.savedAt,
  };
}

function sanitizeChatSession(raw: unknown): ZiweiChatSession | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as Record<string, unknown>;
  if (
    typeof s.id !== "string" ||
    !s.id ||
    s.id.length > 100 ||
    (s.mode !== "interpret" && s.mode !== "heming") ||
    typeof s.title !== "string" ||
    s.title.length > 120 ||
    typeof s.chartLabel !== "string" ||
    s.chartLabel.length > 160 ||
    !isValidBirthFormState(s.formA) ||
    !Array.isArray(s.messages) ||
    s.messages.length === 0 ||
    s.messages.length > MAX_SESSION_MESSAGES ||
    typeof s.updatedAt !== "number" ||
    !Number.isFinite(s.updatedAt)
  ) {
    return null;
  }

  if (s.shichenBranchA !== undefined && (typeof s.shichenBranchA !== "number" || s.shichenBranchA < 0 || s.shichenBranchA > 11)) {
    return null;
  }
  if (s.formB !== undefined && !isValidBirthFormState(s.formB)) {
    return null;
  }

  const messages: ZiweiChatMsg[] = [];
  for (const m of s.messages) {
    if (!m || typeof m !== "object") return null;
    const msg = m as Record<string, unknown>;
    if ((msg.role !== "user" && msg.role !== "assistant") || typeof msg.content !== "string" || msg.content.length > MAX_STORED_MESSAGE_LENGTH) {
      return null;
    }
    messages.push({ role: msg.role, content: msg.content });
  }

  return {
    id: s.id,
    mode: s.mode,
    title: s.title,
    chartLabel: s.chartLabel,
    formA: s.formA,
    ...(s.shichenBranchA !== undefined ? { shichenBranchA: s.shichenBranchA } : {}),
    ...(s.formB !== undefined ? { formB: s.formB } : {}),
    messages,
    updatedAt: s.updatedAt,
  };
}

export function sanitizeZiweiHistoryPayload(raw: unknown): ZiweiUserHistoryPayload | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const body = raw as Record<string, unknown>;

  if (!Array.isArray(body.savedCharts) || body.savedCharts.length > MAX_SAVED_CHARTS) return null;
  if (!Array.isArray(body.sessions) || body.sessions.length > MAX_CHAT_SESSIONS) return null;

  const savedCharts: HistoryEntry[] = [];
  for (const item of body.savedCharts) {
    const clean = sanitizeHistoryEntry(item);
    if (!clean) return null;
    savedCharts.push(clean);
  }

  const sessions: ZiweiChatSession[] = [];
  for (const item of body.sessions) {
    const clean = sanitizeChatSession(item);
    if (!clean) return null;
    sessions.push(clean);
  }

  const activeInterpretId =
    body.activeInterpretId === null || body.activeInterpretId === undefined
      ? null
      : typeof body.activeInterpretId === "string" && body.activeInterpretId.length <= 100
      ? body.activeInterpretId
      : undefined;
  const activeHemingId =
    body.activeHemingId === null || body.activeHemingId === undefined
      ? null
      : typeof body.activeHemingId === "string" && body.activeHemingId.length <= 100
      ? body.activeHemingId
      : undefined;

  if (activeInterpretId === undefined || activeHemingId === undefined) return null;

  const sessionIds = new Set(sessions.map((s) => s.id));
  return {
    savedCharts,
    sessions,
    activeInterpretId: activeInterpretId && sessionIds.has(activeInterpretId) ? activeInterpretId : null,
    activeHemingId: activeHemingId && sessionIds.has(activeHemingId) ? activeHemingId : null,
  };
}

export function mergeSavedCharts(cloud: HistoryEntry[], local: HistoryEntry[]): HistoryEntry[] {
  const map = new Map<string, HistoryEntry>();
  for (const entry of [...cloud, ...local]) {
    const key = [
      entry.form.year,
      entry.form.month,
      entry.form.day,
      entry.form.gender,
      entry.form.clockHour,
      entry.form.clockMinute,
    ].join("|");
    const existing = map.get(key);
    if (!existing || entry.savedAt > existing.savedAt) {
      map.set(key, entry);
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.savedAt - a.savedAt)
    .slice(0, MAX_SAVED_CHARTS);
}
