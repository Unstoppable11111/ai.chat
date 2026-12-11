import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

function transpileTs(filePath, mocks) {
  const source = readFileSync(filePath, "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const targetModule = { exports: {} };
  new Function("require", "module", "exports", code)(
    (id) => {
      if (id in mocks) return mocks[id];
      throw new Error(`Unexpected dependency: ${id}`);
    },
    targetModule,
    targetModule.exports
  );
  return targetModule.exports;
}

function loadUpstreamLib() {
  return transpileTs("src/lib/llm-upstream.ts", {});
}

function loadChatBackendRoute(upstreamLib) {
  const mocks = {
    "next/server": { NextResponse: { json: (body, init) => Response.json(body, init) } },
    "@/lib/rag-engine": { searchKnowledgeBase: async () => [] },
    "@/lib/server-security": {
      sameOrigin: () => true,
      requestOwner: async () => "user-1",
      readJsonBody: (req) => req.json(),
      clientKey: () => "ip-test",
      takeQuota: async () => true,
    },
    "@/lib/chat-quota": {
      GUEST_COOKIE_NAME: "chat_guest_token",
      getChatQuotaStatus: async () => ({ authenticated: true, unlimited: false, remaining: 5, total: 10 }),
      consumeChatQuota: async () => ({ allowed: true, remaining: 4, total: 10 }),
    },
    "@/lib/auth-db": {
      isSuperAdmin: async () => false,
    },
    "@/lib/llm-upstream": upstreamLib,
  };
  return transpileTs("src/app/api-chat-backend/route.ts", mocks);
}

function sseResponse(parts) {
  const encoder = new TextEncoder();
  return new Response(
    new ReadableStream({
      start(controller) {
        for (const p of parts) controller.enqueue(encoder.encode(p));
        controller.close();
      },
    }),
    { headers: { "content-type": "text/event-stream" } }
  );
}

function sseDelta(content, finishReason = null) {
  return `data: ${JSON.stringify({ choices: [{ delta: { content }, finish_reason: finishReason }] })}\n\n`;
}

function sseErrorFrame(message) {
  return `data: ${JSON.stringify({ error: { message, type: "api_error", code: 502 } })}\n\n`;
}

test("resolveChatCandidateModels builds prioritized spark/lumen/nova fallbacks and honors env overrides", () => {
  const lib = loadUpstreamLib();

  assert.deepEqual(lib.resolveChatCandidateModels("spark", "off", {}), [
    "gemini-3.5-flash-lite@think=off",
    "4hydrogen@think=off",
    "gemini-flash",
    "gemini-flash-lite",
    "gemini-3.5-flash-lite",
  ]);

  assert.deepEqual(
    lib.resolveChatCandidateModels("spark", "off", {
      CHAT_SPEED_UPSTREAM: "gemini-flash",
      CHAT_FALLBACK_MODELS: "4carbon, gemini-pro",
    }),
    [
      "gemini-flash",
      "4hydrogen@think=off",
      "gemini-flash-lite",
      "4carbon",
      "gemini-pro",
    ]
  );
});

test("sanitizeUpstreamError strips curl, BoringSSL, gemini.google.com and BardErrorInfo details", () => {
  const lib = loadUpstreamLib();
  const tlsSample =
    "Failed to perform, curl: (35) BoringSSL SSL_connect: SSL_ERROR_SYSCALL in connection to gemini.google.com:443 . See https://curl.se/libcurl/";
  const tlsResult = lib.sanitizeUpstreamError("spark", 502, tlsSample);
  assert.equal(tlsResult.code, "UPSTREAM_TLS_RESET");
  assert.match(tlsResult.message, /Spark 星火/);
  assert.equal(lib.looksLikeRawUpstreamLeak(tlsResult.message), false);

  const bardSample =
    "HTTP 503: Gemini rejected the request inside a 200 body (BardErrorInfo codes [9, 1060]); usual causes: CAPTCHA";
  const bardResult = lib.sanitizeUpstreamError("spark", 503, bardSample);
  assert.equal(bardResult.code, "UPSTREAM_BUSY");
  assert.equal(lib.looksLikeRawUpstreamLeak(bardResult.message), false);
});

test("openResilientChatStream retries transient TLS/curl error on primary model once and recovers", async (t) => {
  const lib = loadUpstreamLib();
  let calls = 0;
  const seenModels = [];

  t.mock.method(globalThis, "fetch", async (_url, init) => {
    const body = JSON.parse(init.body);
    seenModels.push(body.model);
    calls++;
    if (calls === 1) {
      return sseResponse([
        sseErrorFrame("Failed to perform, curl: (35) BoringSSL SSL_connect: SSL_ERROR_SYSCALL in connection to gemini.google.com:443"),
        "data: [DONE]\n\n",
      ]);
    }
    return sseResponse([sseDelta("重试成功"), sseDelta("", "stop"), "data: [DONE]\n\n"]);
  });

  const controller = new AbortController();
  const result = await lib.openResilientChatStream({
    baseUrl: "https://upstream.example/v1",
    apiKey: "test-key",
    modelKey: "spark",
    candidateModels: ["gemini-3.5-flash-lite@think=off", "4hydrogen@think=off"],
    messages: [{ role: "user", content: "hi" }],
    maxTokens: 128,
    signal: controller.signal,
    attemptTimeoutMs: 500,
    retryDelayMs: 5,
    routeName: "test-retry",
  });

  assert.equal(result.ok, true);
  assert.equal(calls, 2);
  assert.deepEqual(seenModels, ["gemini-3.5-flash-lite@think=off", "gemini-3.5-flash-lite@think=off"]);
  result.release();
  await result.reader?.cancel().catch(() => {});
});

test("openResilientChatStream switches to fallback model when primary fails with BardErrorInfo", async (t) => {
  const lib = loadUpstreamLib();
  const seenModels = [];

  t.mock.method(globalThis, "fetch", async (_url, init) => {
    const body = JSON.parse(init.body);
    seenModels.push(body.model);
    if (body.model === "gemini-3.5-flash-lite@think=off") {
      return sseResponse([
        `data: ${JSON.stringify({ choices: [{ delta: { role: "assistant", content: null } }] })}\n\n`,
        sseErrorFrame("HTTP 503: Gemini rejected the request (BardErrorInfo codes [9, 1060])"),
        "data: [DONE]\n\n",
      ]);
    }
    return sseResponse([sseDelta("备用节点已响应"), sseDelta("", "stop"), "data: [DONE]\n\n"]);
  });

  const controller = new AbortController();
  const result = await lib.openResilientChatStream({
    baseUrl: "https://upstream.example/v1",
    apiKey: "test-key",
    modelKey: "spark",
    candidateModels: ["gemini-3.5-flash-lite@think=off", "4hydrogen@think=off", "gemini-flash"],
    messages: [{ role: "user", content: "hi" }],
    maxTokens: 128,
    signal: controller.signal,
    attemptTimeoutMs: 500,
    retryDelayMs: 5,
    routeName: "test-fallback",
  });

  assert.equal(result.ok, true);
  assert.equal(result.resolvedModel, "4hydrogen@think=off");
  assert.deepEqual(seenModels, [
    "gemini-3.5-flash-lite@think=off",
    "gemini-3.5-flash-lite@think=off",
    "4hydrogen@think=off",
  ]);
  result.release();
  await result.reader?.cancel().catch(() => {});
});

test("openResilientChatStream aborts hung primary candidate on attemptTimeoutMs and falls through", async (t) => {
  const lib = loadUpstreamLib();
  const seenModels = [];

  t.mock.method(globalThis, "fetch", async (_url, init) => {
    const body = JSON.parse(init.body);
    seenModels.push(body.model);
    if (body.model === "gemini-3.5-flash-lite@think=off") {
      return await new Promise((_, reject) => {
        init.signal.addEventListener("abort", () => reject(init.signal.reason || new Error("Aborted")), { once: true });
      });
    }
    return sseResponse([sseDelta("超时切换成功"), sseDelta("", "stop"), "data: [DONE]\n\n"]);
  });

  const controller = new AbortController();
  const result = await lib.openResilientChatStream({
    baseUrl: "https://upstream.example/v1",
    apiKey: "test-key",
    modelKey: "spark",
    candidateModels: ["gemini-3.5-flash-lite@think=off", "gemini-flash"],
    messages: [{ role: "user", content: "hi" }],
    maxTokens: 128,
    signal: controller.signal,
    attemptTimeoutMs: 60,
    retryDelayMs: 5,
    routeName: "test-timeout",
  });

  assert.equal(result.ok, true);
  assert.equal(result.resolvedModel, "gemini-flash");
  assert.equal(seenModels[0], "gemini-3.5-flash-lite@think=off");
  assert.ok(seenModels.includes("gemini-flash"));
  result.release();
  await result.reader?.cancel().catch(() => {});
});

test("api-chat-backend sanitizes exhausted errors, fails over cleanly, and intercepts mid-stream proxy errors", async (t) => {
  const lib = loadUpstreamLib();
  const route = loadChatBackendRoute(lib);
  const origEnv = {
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_BASE_URL: process.env.OPENAI_BASE_URL,
  };
  process.env.OPENAI_API_KEY = "test-secret";
  process.env.OPENAI_BASE_URL = "https://upstream.example/v1";
  t.after(() => {
    process.env.OPENAI_API_KEY = origEnv.OPENAI_API_KEY;
    process.env.OPENAI_BASE_URL = origEnv.OPENAI_BASE_URL;
  });

  const postChat = () =>
    route.POST(
      new Request("https://studio.example/api-chat-backend", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ model: "spark", thinkingLevel: "off", messages: [{ role: "user", content: "你好" }] }),
      })
    );

  // 1) All candidates fail with BoringSSL curl(35): never leak raw string
  let origConsoleError = console.error;
  console.error = () => {};
  try {
    t.mock.method(globalThis, "fetch", async () =>
      sseResponse([
        sseErrorFrame("Failed to perform, curl: (35) BoringSSL SSL_connect: SSL_ERROR_SYSCALL in connection to gemini.google.com:443 . See https://curl.se/libcurl/"),
        "data: [DONE]\n\n",
      ])
    );
    const bodyAllFail = await (await postChat()).text();
    assert.match(bodyAllFail, /event: error/);
    assert.match(bodyAllFail, /Spark 星火/);
    assert.equal(lib.looksLikeRawUpstreamLeak(bodyAllFail), false);

    // 2) Candidate 1 fails, fallback candidate succeeds
    t.mock.method(globalThis, "fetch", async (_url, init) => {
      const parsed = JSON.parse(init.body);
      if (parsed.model.startsWith("gemini-3.5-flash-lite")) {
        return new Response("curl: (35) BoringSSL SSL_ERROR_SYSCALL", { status: 502 });
      }
      return sseResponse([sseDelta("回退节点正常回答"), sseDelta("", "stop"), "data: [DONE]\n\n"]);
    });
    const bodyFailover = await (await postChat()).text();
    assert.match(bodyFailover, /回退节点正常回答/);
    assert.doesNotMatch(bodyFailover, /event: error/);

    // 3) Mid-stream error frame must be intercepted and sanitized
    t.mock.method(globalThis, "fetch", async () =>
      sseResponse([
        sseDelta("前一半正常输出"),
        sseErrorFrame("curl: (35) BoringSSL SSL_connect: SSL_ERROR_SYSCALL in connection to gemini.google.com:443"),
      ])
    );
    const bodyMidFail = await (await postChat()).text();
    assert.match(bodyMidFail, /前一半正常输出/);
    assert.match(bodyMidFail, /event: error/);
    assert.equal(lib.looksLikeRawUpstreamLeak(bodyMidFail), false);
  } finally {
    console.error = origConsoleError;
  }
});
