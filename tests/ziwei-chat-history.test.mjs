import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

function loadChatHistoryHelpers() {
  const source = readFileSync("src/lib/ziwei/chat-history.ts", "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const targetModule = { exports: {} };
  new Function("require", "module", "exports", code)(
    (id) => {
      throw new Error(`Unexpected dependency: ${id}`);
    },
    targetModule,
    targetModule.exports
  );
  return targetModule.exports;
}

const sampleFormA = {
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

test("isValidChatMessages allows long assistant replies up to 16000 chars while capping user inputs at 4000", () => {
  const { isValidChatMessages } = loadChatHistoryHelpers();

  assert.equal(
    isValidChatMessages(
      [
        { role: "user", content: "命格全景总批" },
        { role: "assistant", content: "甲".repeat(8500) },
        { role: "user", content: "请继续分析事业与财运" },
      ],
      24
    ),
    true
  );

  assert.equal(
    isValidChatMessages(
      [
        { role: "user", content: "乙".repeat(4001) },
      ],
      24
    ),
    false
  );

  assert.equal(
    isValidChatMessages(
      [
        { role: "user", content: "问题" },
        { role: "assistant", content: "丙".repeat(16001) },
        { role: "user", content: "追问" },
      ],
      24
    ),
    false
  );

  assert.equal(
    isValidChatMessages(
      [
        { role: "user", content: "问题" },
        { role: "assistant", content: "回答" },
      ],
      24
    ),
    false
  );

  assert.equal(
    isValidChatMessages(
      [
        { role: "user", content: "   " },
      ],
      24
    ),
    false
  );
});

test("buildZiweiRequestMessages trims history to 11 turns, truncates long assistant context, and strips empty items", () => {
  const { buildZiweiRequestMessages } = loadChatHistoryHelpers();

  const history = [];
  for (let i = 0; i < 15; i++) {
    history.push({ role: "user", content: `问题-${i}` });
    history.push({
      role: "assistant",
      content: i === 14 ? "长".repeat(5000) : `回答-${i}`,
    });
  }
  history.push({ role: "assistant", content: "   " });

  const reqMsgs = buildZiweiRequestMessages(history, "  最新追问  ");
  assert.equal(reqMsgs.length, 12);
  assert.deepEqual(reqMsgs[reqMsgs.length - 1], { role: "user", content: "最新追问" });

  const prevAssistant = reqMsgs[reqMsgs.length - 2];
  assert.equal(prevAssistant.role, "assistant");
  assert.ok(prevAssistant.content.startsWith("长".repeat(3500)));
  assert.ok(prevAssistant.content.includes("前文已精简"));
  assert.ok(prevAssistant.content.length < 3600);
});

test("sanitizeZiweiHistoryPayload validates structure and filters dangling active session ids", () => {
  const { sanitizeZiweiHistoryPayload } = loadChatHistoryHelpers();

  const valid = sanitizeZiweiHistoryPayload({
    savedCharts: [
      {
        id: "chart-1",
        label: "陈先生 · 1994年6月18日 · 上海 · 男",
        form: sampleFormA,
        savedAt: 1700000000000,
      },
    ],
    sessions: [
      {
        id: "sess-1",
        mode: "interpret",
        title: "命格全景总批",
        chartLabel: "陈先生 · 1994年6月18日 · 上海 · 男",
        formA: sampleFormA,
        shichenBranchA: 5,
        messages: [
          { role: "user", content: "命格全景总批" },
          { role: "assistant", content: "批断内容" },
        ],
        updatedAt: 1700000001000,
      },
    ],
    activeInterpretId: "sess-1",
    activeHemingId: "missing-id",
  });

  assert.ok(valid);
  assert.equal(valid.savedCharts.length, 1);
  assert.equal(valid.sessions.length, 1);
  assert.equal(valid.activeInterpretId, "sess-1");
  assert.equal(valid.activeHemingId, null);

  assert.equal(sanitizeZiweiHistoryPayload({ savedCharts: "bad", sessions: [] }), null);
  assert.equal(
    sanitizeZiweiHistoryPayload({
      savedCharts: [],
      sessions: [
        {
          id: "sess-bad",
          mode: "invalid",
          title: "bad",
          chartLabel: "bad",
          formA: sampleFormA,
          messages: [{ role: "user", content: "hi" }],
          updatedAt: 1,
        },
      ],
    }),
    null
  );
});

test("mergeSavedCharts deduplicates by birth time and keeps newest up to 12", () => {
  const { mergeSavedCharts } = loadChatHistoryHelpers();

  const cloud = [
    { id: "c1", label: "旧记录", form: sampleFormA, savedAt: 100 },
  ];
  const local = [
    { id: "l1", label: "新记录", form: sampleFormA, savedAt: 500 },
    ...Array.from({ length: 14 }, (_, idx) => ({
      id: `extra-${idx}`,
      label: `命主-${idx}`,
      form: { ...sampleFormA, day: String(idx + 1) },
      savedAt: 300 + idx,
    })),
  ];

  const merged = mergeSavedCharts(cloud, local);
  assert.equal(merged.length, 12);
  assert.equal(merged[0].id, "l1");
  assert.equal(merged[1].id, "extra-13");
  const dupMatches = merged.filter((m) => m.form.day === "18");
  assert.equal(dupMatches.length, 1);
  assert.equal(dupMatches[0].id, "l1");
});
