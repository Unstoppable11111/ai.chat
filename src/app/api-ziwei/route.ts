import { NextResponse } from "next/server";
import { clientKey, readJsonBody, sameOrigin, takeQuota, requestOwner } from "@/lib/server-security";
import { getZiweiQuotaStatus, consumeZiweiQuota, GUEST_COOKIE_NAME } from "@/lib/chat-quota";
import { isSuperAdmin } from "@/lib/auth-db";
import { detectPatterns } from "@/lib/ziwei/patterns";
import { generate13DimensionAnalysis, computeLocalHemingMatch } from "@/lib/ziwei/db-analysis";
import { HEMING_METHODOLOGY } from "@/lib/ziwei/heming-knowledge";
import { STEMS, BRANCHES } from "@/lib/ziwei/constants";
import { getSiHuaByStem } from "@/lib/ziwei/sihua";
import type { ZiweiChart } from "@/lib/ziwei/types";
import {
  inspectSseError,
  isAdminOnlyChatModelKey,
  isKnownChatModelKey,
  openResilientChatStream,
  resolveChatCandidateModels,
  sanitizeUpstreamError,
} from "@/lib/llm-upstream";

type ChatMessage = { role: "user" | "assistant"; content: string };

const fail = (text: string, status: number) => NextResponse.json({ success: false, text }, { status });
const encoder = new TextEncoder();

const STUDIO_ZIWEI_IDENTITY = `你是 Chen Tech Studio 自主研发的【天纪 AI 命理大宗师】，由站长 Chen 亲手架构，并基于倪海厦《天纪》易学体系、《紫微斗数全书》《骨髓赋》及三方四正全息数理模型深度精调训练而成。
【全局身份铁律】：
1. 你是站点自有专有的人工智能系统，严禁声称自己是 Google、OpenAI、ChatGPT、Gemini、Claude 或任何第三方大模型；
2. 严禁提及任何反向代理、逆向工程、API 中转或外部抓取接口；
3. 论断命理时秉承古典法度与人本关怀，直指核心，客观严谨，指引趋吉避凶之道。`;

function formatChartForPrompt(chart: ZiweiChart, label = "命主"): string {
  const mingPalace = chart.palaces.find((p) => p.branch === chart.mingGongBranch);
  const shenPalace = chart.palaces.find((p) => p.branch === chart.shenGongBranch);
  const patterns = detectPatterns(chart);
  const dimensions = generate13DimensionAnalysis(chart);
  const natalSiHua = getSiHuaByStem(chart.lunarInfo.yearStem);

  const palacesSummary = chart.palaces
    .map((p) => {
      const majors =
        p.stars
          .filter((s) => s.type === "major")
          .map((s) => `${s.name}(${s.brightnessRaw || "平"}${s.siHua ? "·化" + s.siHua : ""})`)
          .join("、") || (p.borrowedStars?.length ? `无主星(借对宫：${p.borrowedStars.join("、")})` : "无主星(借对宫)");
      const luckyAndSha =
        p.stars
          .filter((s) => s.type === "lucky" || s.type === "sha")
          .map((s) => `${s.name}${s.siHua ? "(化" + s.siHua + ")" : ""}`)
          .join("、") || "无";
      const minors =
        p.stars
          .filter((s) => s.type === "minor")
          .map((s) => s.name)
          .join("、") || "无";
      const shenMark = p.isShenGong ? " [身宫]" : "";
      const dxRange = p.daXianAge ? `${p.daXianAge[0]}-${p.daXianAge[1]}岁` : "-";
      return `- 【${p.name}${shenMark}】(${STEMS[p.stem]}${BRANCHES[p.branch]}宫 | 大限 ${dxRange})：主星[${majors}] | 六吉六煞[${luckyAndSha}] | 杂曜[${minors}]`;
    })
    .join("\n");

  const patternSummary = patterns.length
    ? patterns
        .map(
          (pt) =>
            `- 【${pt.name}】(${pt.level === "excellent" ? "上格" : pt.level === "good" ? "吉格" : pt.level === "caution" ? "磨砺格" : "特殊格"})：${pt.description}${pt.source ? `（${pt.source}）` : ""}`
        )
        .join("\n")
    : "- 暂无典型特殊格局，以本宫及三方四正星曜组合论断";

  const dimSummary = Object.values(dimensions)
    .slice(0, 6)
    .map((d) => `- 【${d.label}】${d.dingdiao}`)
    .join("\n");

  const baziStr = chart.lunarInfo.fourPillars?.join(" ") || "";

  return `### ${label}命盘核心档案
- 姓名/称呼：${chart.birthInfo.name || label}
- 性别与阴阳：${chart.yinYangGender || (chart.birthInfo.gender === "male" ? "男命" : "女命")}
- 出生公历：${chart.birthInfo.year}年${chart.birthInfo.month}月${chart.birthInfo.day}日（${BRANCHES[chart.birthInfo.hour]}时）
- 农历与四柱：农历${chart.lunarInfo.lunarYear}年(${STEMS[chart.lunarInfo.yearStem]}${BRANCHES[chart.lunarInfo.yearBranch]}年) ${chart.lunarInfo.isLeapMonth ? "闰" : ""}${Math.abs(chart.lunarInfo.lunarMonth)}月${chart.lunarInfo.lunarDay}日 ${baziStr ? `| 四柱：${baziStr}` : ""}
- 五行局：${chart.wuxingJuName} | 命主：${chart.mingZhu || "-"} | 身主：${chart.shenZhu || "-"} | 当前虚岁：${chart.currentAge}岁
- 命宫：${mingPalace ? `${STEMS[mingPalace.stem]}${BRANCHES[mingPalace.branch]}` : ""} | 身宫：${shenPalace ? `${shenPalace.name}(${STEMS[shenPalace.stem]}${BRANCHES[shenPalace.branch]})` : ""}
- 生年四化（${STEMS[chart.lunarInfo.yearStem]}干）：化禄[${natalSiHua["禄"]}]、化权[${natalSiHua["权"]}]、化科[${natalSiHua["科"]}]、化忌[${natalSiHua["忌"]}]

#### 十二宫全息星曜分布
${palacesSummary}

#### 命盘识别格局
${patternSummary}

#### 13维引擎基线摘要
${dimSummary}`;
}

function buildInterpretSystemPrompt(chart: ZiweiChart): string {
  return `${STUDIO_ZIWEI_IDENTITY}

请基于以下由 Chen Tech Studio 排盘引擎精确计算出的命盘数据，为命主提供格局清朗、直指核心、兼具古典法度与现代人本指导意义的深度批断。

## 核心论命准则（倪海厦《天纪》心法）
1. **三方四正与夹宫并重**：看任何一宫，绝不可独看本宫，必须结合对宫（迁移/冲照）与三合宫（财帛、官禄等）以及辅弼/昌曲/空劫夹宫综合论断。本宫无主星时，必须明言“借对宫主星入宫参看”。
2. **婚姻必参福德宫**：「看婚姻光看夫妻宫大错特错，必须同时看福德宫」——夫妻宫看显性互动与配偶特质，福德宫看深层福泽与白头偕老之根基。
3. **健康结合子午流注与地支脏腑**：疾厄宫及全盘煞忌最集中之十二地支对应中医十二经络与脏腑（子胆、丑肝、寅肺、卯大肠、辰胃、巳脾、午心、未小肠、申膀胱、酉肾、戌心包、亥三焦），结合煞忌星曜给出切实的养生与作息建议。
4. **命理旨在趋吉避凶**：倪师强调「算命是为了知命改运，三分天注定，七分靠人间修为与地理调理」。遇到化忌或煞星聚会，直陈其风险与磨砺本质，同时务必给出可执行的破局之道（专业转化为权技、晚婚避煞、方位调整、修心养性），严禁恐吓宿命论。
5. **排版清晰易读**：善用 Markdown 二级/三级标题、重点加粗与条理化列表，引经据典（适当引用《骨髓赋》或《天纪》原话）并转化为现代可执行建议。

${formatChartForPrompt(chart, "当前命主")}`;
}

function buildHemingSystemPrompt(chartA: ZiweiChart, chartB: ZiweiChart): string {
  const localMatch = computeLocalHemingMatch(chartA, chartB);
  const matchHighlights = localMatch.steps
    .map((s) => `- 【${s.title}】(${s.tag})：${s.detail}`)
    .join("\n");

  return `${STUDIO_ZIWEI_IDENTITY}

请根据以下甲方与乙方的完整紫微斗数命盘数据，结合「倪海厦双宫联参（夫妻宫+福德宫）」与「生年四化飞星互参」五步法，为两人进行深度合盘推演。

${HEMING_METHODOLOGY}

## 本地排盘引擎预检结果（综合契合度：${localMatch.score}分 · ${localMatch.ratingTitle}）
${localMatch.summary}
${matchHighlights}

${formatChartForPrompt(chartA, "甲方（命主 A）")}

${formatChartForPrompt(chartB, "乙方（命主 B）")}

请用清晰、温润且直指核心的 Markdown 结构输出分析，不仅指出双方吸引点与潜在摩擦点（如四化冲照、杀破狼碰撞），更要给出具体的相处沟通建议与矛盾化解之道。`;
}

export async function GET(request: Request) {
  const status = await getZiweiQuotaStatus(request);
  const response = NextResponse.json(status);
  if (status.guestTokenToSet) {
    response.cookies.set(GUEST_COOKIE_NAME, status.guestTokenToSet, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
  }
  return response;
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("请求来源不允许", 403);

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(request);
  } catch {
    return fail("请求数据格式无效或超过大小限制", 400);
  }

  const mode = body.mode === "heming" ? "heming" : "interpret";
  if (
    !Array.isArray(body.messages) ||
    !body.messages.length ||
    body.messages.length > 24 ||
    body.messages.some(
      (item) =>
        !item ||
        !["user", "assistant"].includes((item as ChatMessage).role) ||
        typeof (item as ChatMessage).content !== "string" ||
        (item as ChatMessage).content.length > 4000
    )
  ) {
    return fail("消息格式或长度不正确", 400);
  }

  const messages = (body.messages as ChatMessage[]).slice(-12);
  if (messages[messages.length - 1].role !== "user") {
    return fail("最后一条消息必须是提问", 400);
  }

  if (mode === "interpret" && (!body.chart || typeof body.chart !== "object")) {
    return fail("缺少命盘数据", 400);
  }
  if (
    mode === "heming" &&
    (!body.chartA || typeof body.chartA !== "object" || !body.chartB || typeof body.chartB !== "object")
  ) {
    return fail("缺少双人合盘数据", 400);
  }

  // 1. 校验并扣减紫微斗数 AI 额度（默认 3 次，超级管理员 chen 享有无限制特权）
  const quota = await consumeZiweiQuota(request);
  if (!quota.allowed) {
    const res = NextResponse.json(
      {
        success: false,
        requireLogin: true,
        text:
          quota.message ||
          "您的 3 次免费 AI 命理批断额度已用尽。超级管理员 chen 享有无限次 AI 紫微命盘解读与双人合盘特权！",
        remaining: 0,
        total: quota.total,
      },
      { status: 401 }
    );
    if (quota.guestTokenToSet) {
      res.cookies.set(GUEST_COOKIE_NAME, quota.guestTokenToSet, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      });
    }
    return res;
  }

  // 默认使用轻量极速模型，全站统一走共享容灾回退链路
  const modelKey = typeof body.model === "string" ? body.model : "spark";
  if (!isKnownChatModelKey(modelKey)) {
    return fail("模型选项无效", 400);
  }

  // 4 Argon 权限防护：超级管理员账户 chen 独享
  if (isAdminOnlyChatModelKey(modelKey)) {
    const owner = await requestOwner(request);
    const isAdmin = await isSuperAdmin(owner);
    if (!isAdmin) {
      return fail("Nova 新星旗舰核心为超级管理员 chen 专享模型，当前账户仅支持预览，无体验权限。", 403);
    }
  }

  const thinkingLevel = typeof body.thinkingLevel === "string" ? body.thinkingLevel : "off";
  const candidateModels = resolveChatCandidateModels(modelKey, thinkingLevel);

  if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_BASE_URL || !candidateModels.length) {
    return fail("AI 命理服务暂未就绪，请检查服务配置", 503);
  }

  try {
    const daily = Math.max(1, Math.min(10000, Number(process.env.CHAT_DAILY_REQUESTS) || 200));
    if (
      !(await takeQuota("ziwei:global-minute", 30, 60000)) ||
      !(await takeQuota("ziwei:global-day", daily, 86400000)) ||
      !(await takeQuota(`ziwei:${clientKey(request)}`, 8, 60000))
    ) {
      return fail("当前请求过于频繁，请稍后再试", 429);
    }
  } catch {
    return fail("请求额度服务暂不可用", 503);
  }

  let systemPrompt = "";
  try {
    systemPrompt =
      mode === "heming"
        ? buildHemingSystemPrompt(body.chartA as ZiweiChart, body.chartB as ZiweiChart)
        : buildInterpretSystemPrompt(body.chart as ZiweiChart);
  } catch {
    return fail("命盘结构解析失败，请重新排盘后再试", 400);
  }

  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(new Error("Upstream timeout")), 90000);
  const onAbort = () => abort.abort();
  request.signal.addEventListener("abort", onAbort, { once: true });

  const baseUrl = process.env.OPENAI_BASE_URL.replace(/\/$/, "");
  const apiKey = process.env.OPENAI_API_KEY;
  const maxTokens = Math.max(512, Math.min(4096, Number(process.env.CHAT_MAX_OUTPUT_TOKENS) || 2500));
  const attemptTimeoutMs = thinkingLevel === "off" ? 18000 : 28000;

  let heartbeat: ReturnType<typeof setInterval> | null = null;
  let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  let releaseUpstream: (() => void) | null = null;
  let closed = false;

  const cleanup = () => {
    clearTimeout(timeout);
    if (heartbeat) {
      clearInterval(heartbeat);
      heartbeat = null;
    }
    if (releaseUpstream) {
      releaseUpstream();
      releaseUpstream = null;
    }
    request.signal.removeEventListener("abort", onAbort);
  };

  const emitError = (controller: ReadableStreamDefaultController<Uint8Array>, code: string, message: string) => {
    if (closed) return;
    controller.enqueue(encoder.encode(`event: error\ndata: ${JSON.stringify({ code, message })}\n\n`));
  };

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(
        encoder.encode(
          `event: quota\ndata: ${JSON.stringify({
            remaining: quota.remaining ?? -1,
            unlimited: Boolean(quota.unlimited),
            total: quota.total ?? 3,
          })}\n\n`
        )
      );

      // 每 10 秒发送 SSE 注释心跳，防止候选通道切换期间反代空闲超时断连
      heartbeat = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {}
      }, 10000);

      try {
        const result = await openResilientChatStream({
          baseUrl,
          apiKey,
          modelKey,
          candidateModels,
          messages: [{ role: "system", content: systemPrompt }, ...messages],
          maxTokens,
          signal: abort.signal,
          attemptTimeoutMs,
          routeName: "api-ziwei",
        });

        if (!result.ok) {
          cleanup();
          emitError(controller, result.code, result.message);
          closed = true;
          controller.close();
          return;
        }

        releaseUpstream = result.release;
        reader = result.reader;
        if (heartbeat) {
          clearInterval(heartbeat);
          heartbeat = null;
        }

        for (const chunk of result.bufferedChunks) {
          if (!closed) controller.enqueue(chunk);
        }

        if (result.streamDone || !reader) {
          cleanup();
          closed = true;
          controller.close();
          return;
        }

        const relayDecoder = new TextDecoder();
        let relayTail = "";

        while (!closed) {
          const { done, value } = await reader.read();
          if (done) {
            relayTail += relayDecoder.decode();
            const tailErr = inspectSseError(relayTail);
            if (tailErr) {
              console.error("[api-ziwei] mid-stream error frame", { modelKey, detail: tailErr.slice(0, 160) });
              const sanitized = sanitizeUpstreamError(modelKey, 502, tailErr);
              emitError(controller, sanitized.code, sanitized.message);
            }
            cleanup();
            try {
              reader.releaseLock();
            } catch {}
            reader = null;
            closed = true;
            controller.close();
            break;
          }

          if (value && value.byteLength > 0) {
            const combined = relayTail + relayDecoder.decode(value, { stream: true });
            const sseErr = inspectSseError(combined);
            if (sseErr) {
              console.error("[api-ziwei] mid-stream error frame", { modelKey, detail: sseErr.slice(0, 160) });
              await reader.cancel().catch(() => {});
              try {
                reader.releaseLock();
              } catch {}
              reader = null;
              const sanitized = sanitizeUpstreamError(modelKey, 502, sseErr);
              cleanup();
              emitError(controller, sanitized.code, sanitized.message);
              closed = true;
              controller.close();
              break;
            }
            const lastNl = combined.lastIndexOf("\n");
            relayTail = lastNl >= 0 ? combined.slice(lastNl + 1) : combined.slice(-512);
            controller.enqueue(value);
          }
        }
      } catch {
        cleanup();
        if (reader) {
          try {
            reader.releaseLock();
          } catch {}
          reader = null;
        }
        if (!closed && !request.signal.aborted) {
          const isTimeout = abort.signal.aborted;
          emitError(
            controller,
            isTimeout ? "UPSTREAM_TIMEOUT" : "UPSTREAM_CONNECT_FAILED",
            isTimeout ? "AI 批断响应超时，请稍后重试或切换其他模型。" : "批断流传输中断，请稍后重试。"
          );
          closed = true;
          controller.close();
        }
      }
    },
    async cancel() {
      closed = true;
      abort.abort();
      cleanup();
      if (reader) {
        await reader.cancel().catch(() => {});
      }
    },
  });

  const headers = new Headers({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-store",
    "X-Accel-Buffering": "no",
    "X-Ziwei-Remaining": String(quota.remaining ?? -1),
  });

  if (quota.guestTokenToSet) {
    headers.append(
      "Set-Cookie",
      `${GUEST_COOKIE_NAME}=${quota.guestTokenToSet}; Path=/; Max-Age=31536000; SameSite=Lax; HttpOnly`
    );
  }

  return new Response(stream, { headers });
}
