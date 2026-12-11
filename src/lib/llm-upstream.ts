export type UpstreamMessage = { role: "system" | "user" | "assistant"; content: string };

export const MODEL_DISPLAY_NAMES: Record<string, string> = {
  spark: "Spark 星火",
  lumen: "Lumen 流光",
  nova: "Nova 新星",
  "gemini-3.5-flash-lite": "Spark 星火",
  "4hydrogen": "Lumen 流光",
  "gemini-hydrogen": "Lumen 流光",
  "gemini-4-hydrogen": "Lumen 流光",
  "gemini-3.8-flash": "Lumen 流光",
  "4argon": "Nova 新星",
  "gemini-argon": "Nova 新星",
  "jarvis-speed": "Spark 星火",
  "jarvis-balanced": "Lumen 流光",
  "jarvis-ultra": "Nova 新星",
};

const KNOWN_MODEL_KEYS = new Set<string>(Object.keys(MODEL_DISPLAY_NAMES));
const ADMIN_ONLY_MODEL_KEYS = new Set<string>(["nova", "4argon", "gemini-argon"]);
const THINK_SUFFIX_MODELS = new Set<string>([
  "gemini-3.5-flash-lite",
  "4hydrogen",
  "gemini-4-hydrogen",
  "gemini-hydrogen",
  "4argon",
  "gemini-argon",
  "4carbon",
  "gemini-3.8-flash",
  "gemini-most-complex-work",
]);

const RAW_LEAK_PATTERN =
  /curl:\s*\(\d+\)|BoringSSL|SSL_connect|SSL_ERROR_SYSCALL|gemini\.google\.com|libcurl|BardErrorInfo|CAPTCHA|newapi|No available channel/i;
const TLS_RESET_PATTERN =
  /curl:\s*\(\d+\)|BoringSSL|SSL_connect|SSL_ERROR_SYSCALL|ECONNRESET|ECONNREFUSED|socket hang up|\bTLS\b|fetch failed/i;
const BUSY_OR_RATE_PATTERN =
  /BardErrorInfo|rate limit|session expired|CAPTCHA|No available channel|too many requests|quota|429|503/i;
const TIMEOUT_PATTERN = /ATTEMPT_TIMEOUT|Upstream timeout|timeout|timed out|aborted|ETIMEDOUT|504|524/i;
const TRANSIENT_PATTERN =
  /curl:\s*\(\d+\)|BoringSSL|SSL_connect|SSL_ERROR_SYSCALL|ECONNRESET|ECONNREFUSED|ETIMEDOUT|socket hang up|\bTLS\b|fetch failed|BardErrorInfo|temporarily unavailable|ATTEMPT_TIMEOUT/i;

export function isKnownChatModelKey(modelKey: string): boolean {
  return KNOWN_MODEL_KEYS.has(modelKey);
}

export function isAdminOnlyChatModelKey(modelKey: string): boolean {
  return ADMIN_ONLY_MODEL_KEYS.has(modelKey);
}

export function getModelDisplayName(modelKey: string): string {
  return MODEL_DISPLAY_NAMES[modelKey] || modelKey;
}

function supportsThinkSuffix(id: string): boolean {
  return THINK_SUFFIX_MODELS.has(id);
}

export function resolveChatCandidateModels(
  modelKey: string,
  thinkingLevel: string,
  env: Record<string, string | undefined> = process.env
): string[] {
  const speedUpstream = (env.CHAT_SPEED_UPSTREAM || env.UPSTREAM_SPEED_MODEL || "gemini-3.5-flash-lite").trim();
  const lumenUpstream = (env.CHAT_LUMEN_UPSTREAM || "4hydrogen").trim();
  const novaUpstream = (env.CHAT_NOVA_UPSTREAM || "4argon").trim();
  const balancedUpstream = (env.CHAT_BALANCED_UPSTREAM || "gemini-3.5-flash-lite").trim();
  const extraFallbacks = (env.CHAT_FALLBACK_MODELS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const hasThinkLevel = ["low", "medium", "high", "off"].includes(thinkingLevel);
  const withThink = (id: string) => {
    if (!id) return "";
    if (id.includes("@think=")) return id;
    return hasThinkLevel && supportsThinkSuffix(id) ? `${id}@think=${thinkingLevel}` : id;
  };

  let rawCandidates: string[];
  if (modelKey === "spark" || modelKey === "gemini-3.5-flash-lite" || modelKey === "jarvis-speed") {
    rawCandidates = [
      withThink(speedUpstream),
      withThink("4hydrogen"),
      "gemini-flash",
      "gemini-flash-lite",
      speedUpstream,
      ...extraFallbacks,
    ];
  } else if (
    modelKey === "lumen" ||
    modelKey === "4hydrogen" ||
    modelKey === "gemini-hydrogen" ||
    modelKey === "gemini-4-hydrogen"
  ) {
    rawCandidates = [
      withThink(lumenUpstream),
      "gemini-flash",
      withThink(speedUpstream),
      "gemini-flash-lite",
      "gemini-3.1-pro",
      ...extraFallbacks,
    ];
  } else if (modelKey === "nova" || modelKey === "4argon" || modelKey === "gemini-argon") {
    rawCandidates = [
      withThink(novaUpstream),
      withThink("4carbon"),
      "gemini-3.1-pro",
      withThink("4hydrogen"),
      "gemini-flash",
      ...extraFallbacks,
    ];
  } else {
    rawCandidates = [
      withThink(balancedUpstream),
      withThink("4hydrogen"),
      "gemini-flash",
      withThink("gemini-3.5-flash-lite"),
      ...extraFallbacks,
    ];
  }

  return rawCandidates.filter((m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx);
}

/**
 * 扫描 SSE 文本块中的错误帧；允许对半包截断 JSON 容错等待下一块字节。
 */
export function inspectSseError(text: string): string | null {
  let activeEvent = "";
  for (const line of text.split(/\r?\n/)) {
    if (line === "") {
      activeEvent = "";
      continue;
    }
    if (line.startsWith("event:")) {
      activeEvent = line.slice(6).trim();
      continue;
    }
    if (!line.startsWith("data:")) continue;
    const payload = line.slice(5).trim();
    if (!payload || payload === "[DONE]") continue;
    try {
      const obj = JSON.parse(payload) as {
        error?: { message?: string } | string;
        message?: string;
      };
      if (obj?.error) {
        return (
          (typeof obj.error === "object" ? obj.error.message : obj.error) ||
          obj.message ||
          "上游模型返回错误"
        );
      }
      if (activeEvent === "error" && typeof obj?.message === "string" && obj.message.trim()) {
        return obj.message;
      }
    } catch {
      // 分包截断时忽略，等待后续字节拼齐
    }
  }
  return null;
}

/**
 * 仅当 delta 真正包含 content 或 reasoning_content 时判定首包成功；
 * 避免仅返回 role: "assistant" 空帧导致漏检紧随其后的 BardErrorInfo / curl(35) 错误帧。
 */
export function hasMeaningfulSseContent(text: string): boolean {
  for (const line of text.split(/\r?\n/)) {
    if (!line.startsWith("data:")) continue;
    const payload = line.slice(5).trim();
    if (!payload || payload === "[DONE]") continue;
    try {
      const obj = JSON.parse(payload) as {
        choices?: Array<{ delta?: { content?: string | null; reasoning_content?: string | null } }>;
      };
      const delta = obj?.choices?.[0]?.delta;
      if (delta && ((typeof delta.content === "string" && delta.content.length > 0) || (typeof delta.reasoning_content === "string" && delta.reasoning_content.length > 0))) {
        return true;
      }
    } catch {
      // ignore partial frame
    }
  }
  return false;
}

export function isTransientUpstreamError(status: number, detail: string): boolean {
  if ([429, 502, 503, 504, 520, 522, 524].includes(status)) return true;
  return TRANSIENT_PATTERN.test(detail);
}

export function looksLikeRawUpstreamLeak(text: string): boolean {
  return RAW_LEAK_PATTERN.test(text);
}

export function sanitizeUpstreamError(
  modelKey: string,
  status: number,
  rawDetail: string
): { code: string; message: string } {
  const label = getModelDisplayName(modelKey);
  if (TLS_RESET_PATTERN.test(rawDetail)) {
    return {
      code: "UPSTREAM_TLS_RESET",
      message: `模型 ${label} 上游连接握手波动，系统已自动重试并切换多条备用通道但暂未恢复，请稍后重试或切换其他模型。`,
    };
  }
  if (status === 429 || status === 503 || BUSY_OR_RATE_PATTERN.test(rawDetail)) {
    return {
      code: "UPSTREAM_BUSY",
      message: `模型 ${label} 当前算力通道繁忙或触发临时限流，已尝试备用通道暂未就绪，请稍后重试或切换其他模型。`,
    };
  }
  if (status === 504 || status === 524 || TIMEOUT_PATTERN.test(rawDetail)) {
    return {
      code: "UPSTREAM_TIMEOUT",
      message: `模型 ${label} 首包响应超时，系统已自动尝试备用通道但暂未完成，请重试或切换其他模型。`,
    };
  }
  return {
    code: "UPSTREAM_ERROR",
    message: `模型 ${label} 服务暂时波动，请稍后重试或切换其他模型。`,
  };
}

export interface AttemptRecord {
  model: string;
  status: number;
  elapsedMs: number;
  snippet: string;
}

export interface ResilientStreamSuccess {
  ok: true;
  reader: ReadableStreamDefaultReader<Uint8Array> | null;
  bufferedChunks: Uint8Array[];
  resolvedModel: string;
  streamDone: boolean;
  attempts: AttemptRecord[];
  release: () => void;
}

export interface ResilientStreamFailure {
  ok: false;
  status: number;
  code: string;
  message: string;
  attempts: AttemptRecord[];
}

export type ResilientStreamResult = ResilientStreamSuccess | ResilientStreamFailure;

export interface OpenResilientChatStreamOptions {
  baseUrl: string;
  apiKey: string;
  modelKey: string;
  candidateModels: string[];
  messages: UpstreamMessage[];
  maxTokens: number;
  signal: AbortSignal;
  attemptTimeoutMs?: number;
  retryDelayMs?: number;
  routeName?: string;
  temperature?: number;
}

function waitWithSignal(ms: number, signal: AbortSignal): Promise<boolean> {
  if (ms <= 0) return Promise.resolve(!signal.aborted);
  if (signal.aborted) return Promise.resolve(false);
  return new Promise((resolve) => {
    const onAbort = () => {
      clearTimeout(timer);
      resolve(false);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve(true);
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

/**
 * 带单候选首包超时、主通道瞬时 TLS 重试与多模型容灾切换的流式上游建连器。
 * 一旦首包探测成功即清除单候选定时器，由父 signal 控制完整生成阶段。
 */
export async function openResilientChatStream(
  options: OpenResilientChatStreamOptions
): Promise<ResilientStreamResult> {
  const {
    baseUrl,
    apiKey,
    modelKey,
    candidateModels,
    messages,
    maxTokens,
    signal,
    attemptTimeoutMs = 18000,
    retryDelayMs = 450,
    routeName = "llm-upstream",
    temperature,
  } = options;

  const cleanBaseUrl = baseUrl.replace(/\/+$/, "");
  const encoder = new TextEncoder();
  const attempts: AttemptRecord[] = [];
  let lastErrStatus = 502;
  let lastErrDetail = "";

  const tryCandidate = async (
    candidateModel: string
  ): Promise<
    | { ok: true; value: ResilientStreamSuccess }
    | { ok: false; status: number; detail: string; elapsedMs: number }
  > => {
    const startedAt = Date.now();
    const attemptController = new AbortController();
    const onParentAbort = () => attemptController.abort(signal.reason);

    if (signal.aborted) {
      attemptController.abort(signal.reason);
      return {
        ok: false,
        status: 499,
        detail: "Request aborted",
        elapsedMs: 0,
      };
    }

    signal.addEventListener("abort", onParentAbort, { once: true });
    let attemptTimer: ReturnType<typeof setTimeout> | null = setTimeout(() => {
      attemptController.abort(new Error("ATTEMPT_TIMEOUT"));
    }, attemptTimeoutMs);

    const clearAttemptTimer = () => {
      if (attemptTimer) {
        clearTimeout(attemptTimer);
        attemptTimer = null;
      }
    };

    const releaseAll = () => {
      clearAttemptTimer();
      signal.removeEventListener("abort", onParentAbort);
    };

    let upstream: Response;
    try {
      const payload: Record<string, unknown> = {
        model: candidateModel,
        stream: true,
        max_tokens: maxTokens,
        messages,
      };
      if (typeof temperature === "number") {
        payload.temperature = temperature;
      }

      upstream = await fetch(`${cleanBaseUrl}/chat/completions`, {
        method: "POST",
        signal: attemptController.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      releaseAll();
      const timedOut =
        attemptController.signal.aborted &&
        attemptController.signal.reason instanceof Error &&
        attemptController.signal.reason.message === "ATTEMPT_TIMEOUT";
      const detail = timedOut
        ? "ATTEMPT_TIMEOUT"
        : err instanceof Error
          ? err.message
          : "上游连接失败";
      return {
        ok: false,
        status: timedOut ? 504 : 502,
        detail,
        elapsedMs: Date.now() - startedAt,
      };
    }

    if (!upstream.ok || !upstream.body) {
      const errText = await upstream.text().catch(() => "");
      await upstream.body?.cancel().catch(() => {});
      releaseAll();
      return {
        ok: false,
        status: upstream.status || 502,
        detail: errText.slice(0, 200) || `HTTP ${upstream.status}`,
        elapsedMs: Date.now() - startedAt,
      };
    }

    const contentType = upstream.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      try {
        const json = (await upstream.json()) as {
          error?: { message?: string } | string;
          message?: string;
          choices?: Array<{ message?: { content?: string; reasoning_content?: string }; finish_reason?: string }>;
        };
        if (json?.error) {
          const msg =
            (typeof json.error === "object" ? json.error.message : json.error) ||
            json.message ||
            "上游模型返回错误";
          releaseAll();
          return {
            ok: false,
            status: 502,
            detail: String(msg).slice(0, 200),
            elapsedMs: Date.now() - startedAt,
          };
        }
        const msg = json?.choices?.[0]?.message;
        const content = msg?.content || "";
        const reasoning = msg?.reasoning_content || "";
        if (!content && !reasoning) {
          releaseAll();
          return {
            ok: false,
            status: 502,
            detail: "上游返回空 JSON 响应",
            elapsedMs: Date.now() - startedAt,
          };
        }
        clearAttemptTimer();
        const syntheticSse =
          `data: ${JSON.stringify({
            choices: [
              {
                index: 0,
                delta: {
                  role: "assistant",
                  ...(content ? { content } : {}),
                  ...(reasoning ? { reasoning_content: reasoning } : {}),
                },
                finish_reason: json?.choices?.[0]?.finish_reason || "stop",
              },
            ],
          })}\n\ndata: [DONE]\n\n`;
        return {
          ok: true,
          value: {
            ok: true,
            reader: null,
            bufferedChunks: [encoder.encode(syntheticSse)],
            resolvedModel: candidateModel,
            streamDone: true,
            attempts,
            release: releaseAll,
          },
        };
      } catch {
        releaseAll();
        return {
          ok: false,
          status: 502,
          detail: "上游 JSON 响应解析失败",
          elapsedMs: Date.now() - startedAt,
        };
      }
    }

    const candidateReader = upstream.body.getReader();
    const sseDecoder = new TextDecoder();
    const preBuffer: Uint8Array[] = [];
    let peekText = "";
    let sawValidDelta = false;
    let streamEndedDuringProbe = false;

    try {
      while (!signal.aborted) {
        const { done, value } = await candidateReader.read();
        if (value && value.byteLength > 0) {
          preBuffer.push(value);
          peekText += sseDecoder.decode(value, { stream: true });
          const sseErr = inspectSseError(peekText);
          if (sseErr) {
            await candidateReader.cancel().catch(() => {});
            try {
              candidateReader.releaseLock();
            } catch {}
            releaseAll();
            return {
              ok: false,
              status: 502,
              detail: sseErr.slice(0, 200),
              elapsedMs: Date.now() - startedAt,
            };
          }
          if (hasMeaningfulSseContent(peekText)) {
            sawValidDelta = true;
            streamEndedDuringProbe = done;
            break;
          }
        }
        if (done) {
          peekText += sseDecoder.decode();
          const sseErr = inspectSseError(peekText);
          if (sseErr) {
            try {
              candidateReader.releaseLock();
            } catch {}
            releaseAll();
            return {
              ok: false,
              status: 502,
              detail: sseErr.slice(0, 200),
              elapsedMs: Date.now() - startedAt,
            };
          }
          if (!hasMeaningfulSseContent(peekText)) {
            try {
              candidateReader.releaseLock();
            } catch {}
            releaseAll();
            return {
              ok: false,
              status: 502,
              detail: "上游返回空流响应",
              elapsedMs: Date.now() - startedAt,
            };
          }
          sawValidDelta = true;
          streamEndedDuringProbe = true;
          break;
        }
      }
    } catch (err) {
      await candidateReader.cancel().catch(() => {});
      try {
        candidateReader.releaseLock();
      } catch {}
      releaseAll();
      const timedOut =
        attemptController.signal.aborted &&
        attemptController.signal.reason instanceof Error &&
        attemptController.signal.reason.message === "ATTEMPT_TIMEOUT";
      return {
        ok: false,
        status: timedOut ? 504 : 502,
        detail: timedOut
          ? "ATTEMPT_TIMEOUT"
          : err instanceof Error
            ? err.message
            : "上游流读取失败",
        elapsedMs: Date.now() - startedAt,
      };
    }

    if (!sawValidDelta) {
      await candidateReader.cancel().catch(() => {});
      try {
        candidateReader.releaseLock();
      } catch {}
      releaseAll();
      return {
        ok: false,
        status: 502,
        detail: "请求已中止",
        elapsedMs: Date.now() - startedAt,
      };
    }

    // 首包有效增量确认后，立即撤除单候选首包定时器；完整生成由父 signal 接管
    clearAttemptTimer();
    return {
      ok: true,
      value: {
        ok: true,
        reader: streamEndedDuringProbe ? null : candidateReader,
        bufferedChunks: preBuffer,
        resolvedModel: candidateModel,
        streamDone: streamEndedDuringProbe,
        attempts,
        release: releaseAll,
      },
    };
  };

  for (let idx = 0; idx < candidateModels.length; idx++) {
    if (signal.aborted) break;
    const candidateModel = candidateModels[idx];
    const firstTry = await tryCandidate(candidateModel);
    if (firstTry.ok) {
      return firstTry.value;
    }

    lastErrStatus = firstTry.status;
    lastErrDetail = firstTry.detail;
    attempts.push({
      model: candidateModel,
      status: firstTry.status,
      elapsedMs: firstTry.elapsedMs,
      snippet: firstTry.detail.slice(0, 140),
    });

    const canFastRetryPrimary =
      idx === 0 &&
      !signal.aborted &&
      isTransientUpstreamError(firstTry.status, firstTry.detail) &&
      firstTry.elapsedMs < Math.min(10000, attemptTimeoutMs * 0.7);

    if (canFastRetryPrimary) {
      const okToRetry = await waitWithSignal(retryDelayMs, signal);
      if (okToRetry && !signal.aborted) {
        const retryTry = await tryCandidate(candidateModel);
        if (retryTry.ok) {
          return retryTry.value;
        }
        lastErrStatus = retryTry.status;
        lastErrDetail = retryTry.detail;
        attempts.push({
          model: `${candidateModel}#retry`,
          status: retryTry.status,
          elapsedMs: retryTry.elapsedMs,
          snippet: retryTry.detail.slice(0, 140),
        });
      }
    }
  }

  const sanitized = sanitizeUpstreamError(modelKey, lastErrStatus, lastErrDetail);
  console.error(`[${routeName}] all upstream candidates failed`, {
    modelKey,
    code: sanitized.code,
    lastErrStatus,
    attempts,
  });

  return {
    ok: false,
    status: lastErrStatus,
    code: sanitized.code,
    message: sanitized.message,
    attempts,
  };
}
