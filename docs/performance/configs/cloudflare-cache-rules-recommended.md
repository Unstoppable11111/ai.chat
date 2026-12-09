# Cloudflare Cache Rules 与缓存安全审计建议（仅供参考，未应用生产）

> **重要声明**：以下规则仅作为 Phase 1 静态缓存审计交付物提供，Phase 1 未修改生产 Cloudflare / DNS / Nginx 配置。实际实施前须经人工逐条审批并在 Cloudflare Dashboard 中配置验证。

---

## 一、全站路径缓存分类矩阵

| 路径 / 资源类型 | 是否哈希版本化 | 源站现状（实测） | 推荐 Cache-Control | Cloudflare 边缘缓存策略 |
| :--- | :--- | :--- | :--- | :--- |
| **`/_next/static/`**（JS/CSS/`.woff2`） | **是**（构建内容哈希） | `max-age=2592000, immutable` (`HIT`) | `public, max-age=31536000, immutable` | **Cache Everything / Edge TTL 1 年**（安全） |
| **`/_next/image`**（`?url=&w=&q=`） | **否**（参数组合动态协商） | `max-age=14400, must-revalidate` (`DYNAMIC`) | 保留 Next.js 原生头 + `Vary: Accept` | **缓存但必须定制 Cache Key**（区分 `url`, `w`, `q` 与图片格式 `Accept`） |
| **`/images/`**（博客封面、实验预览） | **否**（无内容哈希） | `max-age=2592000, immutable` (`HIT`) | `public, max-age=86400, stale-while-revalidate=604800` | Edge TTL 1 天（移除 `immutable`，防止覆写旧图后不刷新） |
| **`/apps/gods-eye/cesium/`**（`.js`, `.css`, `.json`, `.wasm`, `.jpg`） | **否**（按版本目录，当前无版本号） | `.js`/`.jpg` `HIT`；**`.json` 为 `max-age=0` (`DYNAMIC`)** | `public, max-age=604800, stale-while-revalidate=2592000` | **统一覆盖缓存 `.json` 与 `.wasm`**（Edge TTL 7 天） |
| **非哈希 `.woff2` / `.wasm`** | **否** | `max-age=2592000, immutable` | `public, max-age=2592000, stale-while-revalidate=604800` | Edge TTL 30 天，不建议永久 `immutable` |
| **公共匿名页面**（`/`, `/experiments`, `/experiments/*`, `/gesture`, `/build-log*`, `/projects*`） | 动态 ISR（`revalidate = 60`） | `s-maxage=60...` (`cf-cache-status: DYNAMIC`) | `s-maxage=60, stale-while-revalidate=300` | 可选规则：**仅在无登录 Cookie 且无 `rsc` Header 时**短时边缘缓存 60s（若含登录 Cookie 必须 Bypass） |
| **私有/认证/动态交互路由**（`/api-*`, `/api/*`, `/workflow`, `/market`, `/chat`, `/gemini-admin/*`） | **私有 / 动态** | `private, no-cache, no-store...` (`DYNAMIC`) | `private, no-store, no-cache, must-revalidate` | **强制 Bypass Cache（最高优先级禁止缓存）** |

---

## 二、Cloudflare Cache Rules 推荐执行顺序（由高到低）

### Rule 1：私有、认证与动态 API 强制绕过缓存（最高优先级）
- **匹配条件**：
  - `URI Path` 以 `/api-`、`/api/`、`/workflow`、`/market`、`/chat`、`/gemini-admin` 开头；**或**
  - `Cookie` 包含认证会话标识（如 `studio_session` / `auth` / `token`）；**或**
  - `Request Method` 不属于 `GET` / `HEAD`。
- **动作**：`Bypass cache`（完全不缓存，严防个人工作台/持仓数据/会话凭据串号泄露）。

### Rule 2：`/_next/static/*` 一年长期边缘缓存
- **匹配条件**：`URI Path` starts with `/_next/static/`
- **动作**：`Eligible for cache`，`Edge TTL`: Ignore cache-control / Use `1 year (31536000s)`，`Browser TTL`: Respect origin (`1 year`)。

### Rule 3：`/apps/gods-eye/cesium/*`（补齐 `.json` 与 `.wasm` 缓存盲区）
- **匹配条件**：`URI Path` starts with `/apps/gods-eye/cesium/`
- **动作**：`Eligible for cache`，`Edge TTL`: Override `7 days (604800s)`，`Browser TTL`: Respect origin（解决 `approximateTerrainHeights.json` 目前因 `max-age=0` 返回 `DYNAMIC` 反复穿透回源的问题）。

### Rule 4：`/_next/image*` 带参数与格式感知缓存
- **匹配条件**：`URI Path` equals `/_next/image`
- **动作**：
  - `Eligible for cache`，`Edge TTL`: `7 days`，`Browser TTL`: Respect origin（4 小时）；
  - **Cache Key 要求（关键）**：必须包含完整 Query String（`url`、`w`、`q`），并注意如果 Cloudflare 套餐无法基于 `Accept: image/avif,image/webp` 做 Vary Key 区分，则应避免把 `AVIF` 响应缓存后返回给不支持 `AVIF` 的旧浏览器（或仅在 `next.config.ts` 中限制单格式输出 WebP / 升级支持 Vary 的规则后再开启 `_next/image` 边缘缓存）。

### Rule 5：`/images/*` 与 `/generated/*` 媒体缓存
- **匹配条件**：`URI Path` starts with `/images/` OR `/generated/`
- **动作**：`Eligible for cache`，`Edge TTL`: `1 day`（`/images/`） / `7 days`（`/generated/`），Respect origin `Cache-Control`。

---

## 三、额外风险提示

1. **Next.js App Router RSC Header 冲突风险**：Next.js 路由预取与客户端导航会携带 `RSC: 1`、`Next-Router-State-Tree`、`Next-Router-Prefetch` 等请求头，返回内容为 RSC Payload 而非 HTML。若未来开启公共 HTML 页面边缘缓存，**必须确认 CDN 将 `Vary: RSC, Next-Router-State-Tree, Next-Router-Prefetch` 纳入 Cache Key，或对携带 `RSC` 请求头的请求跳过边缘 HTML 缓存**，否则会出现页面刷新返回原始 RSC 文本的严重故障。
2. **源站压缩方式与 Cloudflare Brotli**：源站 Nginx 在关闭或保留 `gzip` 时，建议验证 Cloudflare "Brotli" 开关及大文件 `Cesium.js`（`1.70 MB gzip`）若迁入静态 CDN / 对象存储并启用 `br`，可进一步缩减传输体积至约 `1.2~1.3 MB`。
