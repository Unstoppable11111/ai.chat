"use client";

import type { MarketTrafficLightState } from "@/lib/quant-arena/swing-rules";

export interface PublicMarketPulse {
  state: string;
  style?: string;
  turnover_label: string;
  suggested_position: string;
  up_count: number | null;
  down_count: number | null;
  limit_up_count: number | null;
  broken_ratio: number | null;
  traffic_light?: MarketTrafficLightState;
  mainlines?: string[];
  updated_at?: string;
}

interface CacheEntry<T> {
  expiresAt: number;
  data?: T;
  inFlight?: Promise<T | null>;
}

const publicCache = new Map<string, CacheEntry<unknown>>();

/**
 * 轻量客户端只读缓存（TTL + in-flight 去重），仅用于公开只读摘要接口。
 * 严禁将登录态、私有持仓、个人命盘或对话内容写入此缓存。
 */
export async function fetchPublicJsonWithCache<T>(
  url: string,
  ttlMs = 30_000,
  timeoutMs = 5000
): Promise<T | null> {
  const now = Date.now();
  const existing = publicCache.get(url) as CacheEntry<T> | undefined;

  if (existing?.data !== undefined && existing.expiresAt > now) {
    return existing.data;
  }

  if (existing?.inFlight) {
    return existing.inFlight;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const promise = fetch(url, { signal: controller.signal })
    .then(async (res) => {
      if (!res.ok) return null;
      return (await res.json()) as T;
    })
    .then((data) => {
      if (data) {
        publicCache.set(url, { data, expiresAt: Date.now() + ttlMs });
      } else {
        publicCache.delete(url);
      }
      return data;
    })
    .catch(() => {
      publicCache.delete(url);
      return null;
    })
    .finally(() => {
      window.clearTimeout(timer);
    });

  publicCache.set(url, {
    expiresAt: now + ttlMs,
    data: existing?.data,
    inFlight: promise,
  });

  return promise;
}

export async function fetchPublicMarketSummary(): Promise<PublicMarketPulse | null> {
  const payload = await fetchPublicJsonWithCache<{
    success?: boolean;
    market_pulse?: PublicMarketPulse;
  }>("/api-market/public-summary", 30_000, 5000);
  return payload?.success && payload.market_pulse ? payload.market_pulse : null;
}
