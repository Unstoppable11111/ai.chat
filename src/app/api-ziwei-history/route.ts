import { NextResponse } from "next/server";
import { executeQuery, executeRawDdl, executeWrite } from "@/lib/db";
import { readJsonBody, requestOwner, sameOrigin } from "@/lib/server-security";
import { sanitizeZiweiHistoryPayload } from "@/lib/ziwei/chat-history";

let ensureTablePromise: Promise<void> | null = null;

async function ensureZiweiHistoryTable(): Promise<void> {
  if (!ensureTablePromise) {
    ensureTablePromise = executeRawDdl(
      "CREATE TABLE IF NOT EXISTS user_ziwei_histories (user_id VARCHAR(64) PRIMARY KEY,history JSON NOT NULL,updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES studio_users(id) ON DELETE CASCADE) ENGINE=InnoDB"
    ).catch((err) => {
      ensureTablePromise = null;
      throw err;
    });
  }
  await ensureTablePromise;
}

function parseStoredHistory(raw: unknown) {
  if (!raw) return null;
  let parsed = raw;
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  return sanitizeZiweiHistoryPayload(parsed);
}

export async function GET(request: Request) {
  const userId = await requestOwner(request);
  if (!userId) return NextResponse.json({ error: "请先登录" }, { status: 401 });

  try {
    await ensureZiweiHistoryTable();
    const rows = await executeQuery<{ history: unknown }>(
      "SELECT history FROM user_ziwei_histories WHERE user_id=?",
      [userId]
    );
    const history = parseStoredHistory(rows?.[0]?.history);
    return NextResponse.json(
      { history },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "紫微历史记录暂不可用" }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const userId = await requestOwner(request);
  if (!userId) return NextResponse.json({ error: "请先登录" }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "请求来源不受信任" }, { status: 403 });
  if (request.headers.get("x-workspace-scope") !== userId) {
    return NextResponse.json({ error: "账户已变化，请刷新页面后继续" }, { status: 409 });
  }

  let payload;
  try {
    const body = await readJsonBody(request, 2_000_000);
    payload = sanitizeZiweiHistoryPayload(body);
    if (!payload) {
      return NextResponse.json({ error: "紫微历史记录格式无效" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "紫微历史记录格式无效或超出大小限制" }, { status: 400 });
  }

  try {
    await ensureZiweiHistoryTable();
    await executeWrite(
      "INSERT INTO user_ziwei_histories(user_id,history) VALUES(?,?) ON DUPLICATE KEY UPDATE history=VALUES(history)",
      [userId, JSON.stringify(payload)]
    );
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "紫微历史记录保存失败" }, { status: 503 });
  }
}
