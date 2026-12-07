import mysql from "mysql2/promise";

let pool: mysql.Pool | null = null;

export function getDbPool(): mysql.Pool | null {
  if (!process.env.DB_HOST || !process.env.DB_USER) {
    return null;
  }

  if (!pool) {
    try {
      pool = mysql.createPool({
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_DATABASE || "ai_studio",
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 20,
        charset: "utf8mb4",
        connectTimeout: 2000,
        enableKeepAlive: true,
        keepAliveInitialDelay: 10000,
        idleTimeout: 30000,
      });
    } catch {
      pool = null;
    }
  }

  return pool;
}

const QUERY_TIMEOUT_MS = 2500;

export async function executeQuery<T = unknown>(
  sql: string,
  values: (string | number | boolean | null | undefined | Date | Buffer)[] = [],
  timeoutMs = QUERY_TIMEOUT_MS
): Promise<T[] | null> {
  const currentPool = getDbPool();
  if (!currentPool) {
    return null;
  }

  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    const queryPromise = currentPool
      .execute(sql, values.map(value => value ?? null))
      .then(([results]) => results as T[]);

    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error(`MySQL query timeout after ${timeoutMs}ms`));
      }, timeoutMs);
    });

    return await Promise.race([queryPromise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function executeWrite(sql: string, values: (string | number | boolean | null | Date)[] = []): Promise<mysql.ResultSetHeader> {
  const currentPool = getDbPool();
  if (!currentPool) throw new Error("Database is not configured");
  const [result] = await currentPool.execute<mysql.ResultSetHeader>(sql, values);
  return result;
}

export async function executeRawDdl(sql: string): Promise<void> {
  const currentPool = getDbPool();
  if (!currentPool) return;
  await currentPool.query(sql);
}

export async function executeRawQuery<T = unknown>(sql: string): Promise<T[] | null> {
  const currentPool = getDbPool();
  if (!currentPool) return null;
  const [results] = await currentPool.query(sql);
  return results as T[];
}
