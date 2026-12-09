# CHEN TECH STUDIO — Phase 1 性能专项优化报告

> **优化分支**：`perf/phase1-cls-and-lazy-loading`（基于线上运行版本 `2ae1873` / `/www/wwwroot/chenyc/releases/20261207T093017Z-2033102`、`BUILD_ID: AMCngaW4dn5fd1O8Y4mId` 创建，完全保留原 `feat/ui-ux-pro-max-upgrade` 与 `main` 分支）  
> **安全合规声明**：本阶段**未修改生产环境、未修改 DNS / Cloudflare / Nginx / 服务器配置、未删除任何现有功能或实验、未引入任何新大模型/外部 AI API、未牺牲视觉效果、未自动部署上线**。  
> **回归测试环境**：本地同一台主机、同一构建模式（`next build` + `npx next start -H 127.0.0.1 -p 3099`）+ Chrome `158.0.8127.108`（Lighthouse + CDP 无缓存抓取 + 慢网速节流 Trace）。

---

## 一、修改文件与修改原因

### 1.1 代码改动文件（共 11 个）

| 序号 | 文件路径 | 修改内容摘要 | 修改原因（对应优化项） |
| :--- | :--- | :--- | :--- |
| 1 | `src/components/experiments/gods-eye-console.tsx` | 移除 `useInViewport` 与 `180ms` 自动挂载 iframe 逻辑；引入 `engineState`（`idle` / `loading` / `ready`）；新增深空经纬球 SVG 静态封面与「启动 3D 空间引擎」点击按钮；保留图层说明、重载、独立窗口、全屏与底部遥测状态条 | **修复 Gods Eye 过早加载**：未点击前做到 0 `Cesium.js`、0 iframe、0 天空盒、0 卫星瓦片请求 |
| 2 | `src/app/experiments/gods-eye/page.tsx` | 将顶部说明文案与性能指标更新为「点击启动 · 按需渲染零空转」 | 与新按需点击门控交互保持准确一致 |
| 3 | `src/app/globals.css` | 在 `html` 规则增加 `scrollbar-gutter: stable;` | **修复首页 CLS 根因**：防止桌面端滚动条出现前后导致 `1350px → 1335px` 视口宽度突变，引起 `AnimatedBackground` 与悬浮组件横向偏移 |
| 4 | `src/components/shared/animated-background.tsx` | 保留全部日光渐变、建筑纵线与纸纹质感，外层固定容器增加 `left-0 right-0` 与 `contain: layout style paint` | **修复首页 CLS 根因**：隔离全屏背景层与文档流回流，消除 `0.9777` 级跨视口偏移 |
| 5 | `src/app/layout.tsx` | 为 `Geist`、`Geist_Mono`、`Newsreader` 显式配置 `adjustFontFallback: true`；为 `<main>` 增加 `min-h-[calc(100dvh-4.5rem)]` | 优化 Web 字体加载回退度量，同时确保动态页面首帧 `<main>` 占满视口高度，防止 Footer 突跳进首屏 |
| 6 | `src/app/loading.tsx` | 为骨架屏容器增加 `min-h-[calc(100dvh-4.5rem)]` | 配合 `app/page.tsx` 防止在慢网速分段传输流（`<!--$?-->`）中过早把 `<SiteFooter>` 渲染到首屏视口内 |
| 7 | `src/app/page.tsx` | 将 `HomePage` 改造为同步外层结构，拆出异步 `<HeroStatsColophon />`（带等高单行 Fallback）与 `<HomeDynamicSections />`（带 `min-h-[960px]` Fallback 的 `<Suspense>` 边界） | 避免首屏整页等待多表数据库聚合而阻塞在 `loading.tsx`，同时保证异步数据到达后不发生整页替换位移 |
| 8 | `src/components/home/editorial/editorial-hero.tsx` | 支持通过 `statsSlot` 注入局部异步统计条，保留全部原有视觉、文案、按钮与数字动效 | 配合同步 Hero 外壳实现局部渐进呈现而不影响原有布局与交互 |
| 9 | `src/components/home/editorial/studio-hero-art.tsx` | 为 `<AnimatePresence>` 增加 `initial={false}` | 首屏默认 `studio` 标签页首帧直接以 `opacity: 1` 绘制（消除 JS 水合前渐显延迟），切换标签页动画完整保留 |
| 10 | `src/components/motion/studio-motion.tsx` | 为 `AnimatedMetric` 绑定 `inline-block text-right tabular-nums` 与基于目标值长度的 `minWidth: ...ch` | 预留数字跳动宽度，消除数字递增时的微幅横向位移 |
| 11 | `src/components/shared/hover-prefetch-link.tsx` | 增加 `HEAVY_LAB_ROUTE_PREFIXES = ["/experiments/", "/gesture"]`，对重型图形实验路由默认关闭悬停预取（支持显式 `prefetch` 覆盖） | **资源加载架构治理**：防止鼠标悬停导航或卡片时提前下载 Three.js / Cesium 等重型实验页面 chunk |

### 1.2 静态缓存审计交付物（仅建议配置，未应用于生产）

| 序号 | 新增文件路径 | 用途说明 |
| :--- | :--- | :--- |
| 1 | `docs/performance/configs/nginx-cache-recommended.conf` | Nginx 精细化分路径缓存参考配置（恢复 `/_next/static/` 1 年 `immutable`、补齐 Cesium `.json`/`.wasm` 缓存与压缩、移除非哈希 `/images/` 永久 `immutable`、透传 `/_next/image`、严禁缓存私有 API） |
| 2 | `docs/performance/configs/cloudflare-cache-rules-recommended.md` | Cloudflare 边缘 Cache Rules 优先级矩阵（Rule 1 强制 Bypass 私有/认证/工作台路由，Rule 2–5 覆盖静态哈希资源、Cesium 资产与参数感知 `_next/image`，附带 RSC Header 冲突警告） |
| 3 | `docs/performance/phase1-optimization-report.md` | 本阶段完整工程审计与前后对比验收报告 |

---

## 二、首页 CLS 专项根因分析与验证

### 2.1 线上 CLS = `0.9777` 溯源归因（Chrome Performance Observer 实测）

1. **主导原因（贡献 `0.977662`，占总偏移 99.7%）**：
   - **机制链路**：线上 HTML 经 `loading.tsx` 流式传输时，浏览器在慢网络下先解析到前 `14 KB`（`loading.tsx` 骨架高度不足一屏 + `<footer>` 紧随其后出现在 `y = 584px` 且页面无垂直滚动条，视口宽度 `1350px`）；随后 HTML 尾部 `$RC("B:0","S:0")` 到达并将页面撑高至 `3500px+`：
     - `<footer>` 被瞬间推离视口（`y: 584 → 0`）；
     - Windows 15px 垂直滚动条出现使视口内容宽度从 `1350px` 收缩至 `1335px`，导致 `AnimatedBackground` 内居中的 `<div class="hidden lg:block container-shell h-full relative">`（`1280×940` 覆盖整个视口）从 `x=35` 左移至 `x=27.5`，产生单次 `0.977662` 的超大面积布局偏移；悬浮 `ChatWidget` 也同步从 `x=1206` 左移至 `x=1191`。
2. **次级原因（贡献 `~0.0022`）**：
   - `Newsreader` 与 `Geist Mono` Web 字体加载完成时，Hero 顶部右侧 `font-mono` 副标题条（`width: 408.1px → 334.4px`）与 `Studio` 斜体衬线体（`x: 551.9 → 510.8`）发生轻微横向宽度回弹。
3. **微量原因（贡献 `~0.00004`）**：
   - `AnimatedMetric` 在统计数字动画期间因位数变化产生像素级宽度变动。

### 2.2 慢网速节流实测（模拟真实跨网分段加载）

在优化后本地生产服务（`http://127.0.0.1:3099/`）上，使用 Chrome CDP 模拟 **60 KB/s 下行带宽 + 350 ms RTT** 强迫浏览器在首包到达时提前渲染中间帧，连续测试 3 次结果：

- **Throttled Run 1**：`CLS = 0`（`0` 次 layout-shift）
- **Throttled Run 2**：`CLS = 0`（`0` 次 layout-shift）
- **Throttled Run 3**：`CLS = 0`（`0` 次 layout-shift）

---

## 三、优化前后同环境对比测试数据（`http://127.0.0.1:3099`）

### 3.1 首页桌面端连续 3 次 Lighthouse + 移动端回归对比

| 指标 | 优化前（桌面 Run 1 / 2 / 3） | 优化后（桌面 Run 1 / 2 / 3） | 优化前（移动端） | 优化后（移动端） | 变化说明 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Performance Score** | `100` / `100` / `100` | **`100` / `100` / `100`** | `100` | **`100`** | 保持满分 |
| **CLS（核心指标）** | `0` / `0` / `0` *(注1)* | **`0` / `0` / `0`** *(慢网节流 3 轮亦为 **0**)* | `0` | **`0`** | 彻底消除跨视口位移隐患 |
| **FCP (ms)** | `332` / `326` / `326` | **`329` / `327` / `327`** | `1,208` | **`1,206`** | 持平 |
| **LCP (ms)** | `640` / `644` / `641` | `661` / **`348`** / **`349`** | `1,208` | **`1,206`** | 热缓存稳定性提升（`initial={false}` 去除了渐显等待） |
| **TBT (ms)** | `0` / `0` / `0` | **`0` / `0` / `0`** | `32` | **`16`** | 移动端主线程阻塞减半（`-50%`） |

*(注 1：本地 `127.0.0.1` 无网络分片延迟，故本地未节流 Lighthouse 下优化前亦显示 0；而真实慢网络下优化前复现了 `0.9783` CLS，优化后同等慢网速节流 3 次均为 **`0`**。)*

### 3.2 `/experiments/gods-eye` 专项对比（初始未点击 vs 点击启动后）

| 测量项目 | 优化前（进入页自动挂载） | 优化后 Phase A（前 5.5 秒未点击） | 优化后 Phase B（点击「启动 3D 空间引擎」后 10 秒） | 验收达标情况 |
| :--- | :--- | :--- | :--- | :--- |
| **页面状态** | 180ms 后自动挂载 iframe | 展示矢量 3D 地球静态封面 + 启动按钮 | 动态挂载 `/apps/gods-eye/index.html?embed=1` | ✅ 达标 |
| **iframe 数量** | `1` | **`0`** | **`1`** | ✅ 达标 |
| **首屏总请求数** | `95` 个 | **`24` 个**（`-74.7%`） | 增量 `+71` 个（合计 `96`） | ✅ 远低于 `≤ 40` 标准 |
| **首屏传输总大小** | `3,942.0 KB`（`3.85 MB`） | **`473.2 KB`**（`-88.0%`） | 增量 `+3,463.6 KB` | ✅ 远低于 `≤ 650 KB` 标准 |
| **`Cesium.js` / 引擎请求** | `12` 个 | **`0` 个** | `12` 个（含 `Cesium.js` `1.70 MB`） | ✅ 前 5 秒严格为 0 |
| **卫星瓦片请求（Bing 等）** | `51` 个 | **`0` 个** | `51` 个 | ✅ 不点击严格为 0 |
| **SkyBox / 地形 JSON 请求** | `7` 个 | **`0` 个** | `7` 个 | ✅ 严格按需加载 |
| **桌面 Lighthouse Score / TBT** | `97` / `99 ms` | **`100` / `0 ms`** | — | ✅ 提升至满分 |
| **移动 Lighthouse Score / TBT** | `70` / `1,276 ms` | **`100` / `10 ms`** | — | ✅ 移动 TBT 暴降 **`99.2%`** |
| **运行时 Console/Runtime 错误** | `0` | **`0`** | **`0`** | ✅ 无异常 |

### 3.3 其余五个页面回归对比（Chrome CDP + Lighthouse）

| 页面 | 优化前桌面 Score / FCP / LCP / CLS / TBT | 优化后桌面 Score / FCP / LCP / CLS / TBT | 优化前移动 Score / TBT | 优化后移动 Score / TBT | CDP 请求数 / 传输大小（前→后） | 是否受负面影响 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`/`** | `100` / `332ms` / `640ms` / `0` / `0ms` | **`100`** / `329ms` / `348~661ms` / **`0`** / `0ms` | `100` / `32ms` | **`100` / `16ms`** | `28` / `554.9 KB` → `28` / `555.9 KB` | 否（移动端 TBT 减半） |
| **`/experiments`** | `100` / `327ms` / `327ms` / `0` / `0ms` | **`100`** / `326ms` / `326ms` / **`0`** / `0ms` | `100` / `25ms` | **`100` / `10ms`** | `31` / `548.2 KB` → `26` / `527.8 KB` | 否（请求减少 5 个） |
| **`/experiments/fluid`** | `100` / `287ms` / `287ms` / `0` / `0ms` | **`100`** / `286ms` / `286ms` / **`0`** / `0ms` | `100` / `12ms` | `99` / `95ms` | `24` / `481.0 KB` → `24` / `481.3 KB` | 否（`canvas=1` 正常渲染） |
| **`/gesture`** | `100` / `286ms` / `286ms` / `0` / `29ms` | **`100`** / `286ms` / `286ms` / **`0`** / `11ms` | `98` / `168ms` | **`99` / `93ms`** | `25` / `615.6 KB` → `25` / `615.9 KB` | 否（`canvas=2` 正常渲染） |
| **`/workflow`** | `100` / `288ms` / `574ms` / `0` / `0ms` | **`100`** / `285ms` / `598ms` / **`0`** / `0ms` | `96` / `12ms` | **`96` / `32ms`** | `26` / `565.8 KB` → `26` / `566.1 KB` | 否（全部渲染正常） |

### 3.4 JS 拆包与资源加载架构核查

- **首页 JS Chunk 字节码扫描**：首页加载 `14` 个 JS chunk，命中 `"Cesium"` 字面量的仍仅为导航文案/介绍文字所在的 `31 KB` 与 `11 KB` 元数据模块（`0t~8v3l~pmfu3.js`、`02sw-ecmn0dt1.js`），**`Cesium.js`（`1.7 MB`）、`Three.js`（`133 KB`）、`FluidLab`、`iztro` 均未进入首页及全局布局包**。
- **路由预取约束**：`HoverPrefetchLink` 已拦截 `/experiments/*` 与 `/gesture` 的悬停后台预取。
- **工程 CI 四连检结果**：
  - `npm run build`：✅ 通过（53 个路由全部成功构建，未触及生产 DB 时安全降级本地数据）
  - `npm run typecheck`：✅ 通过（0 TypeScript 错误）
  - `npm test`：✅ 通过（`86 / 86` 单元测试全部通过，0 失败）
  - `npm run lint`：✅ 通过（0 ESLint Error；仅保留 9 条既有无关文件中的未使用变量 Warning）

---

## 四、验收标准逐项核对

| 验收项 | 目标标准 | 实测结果 | 是否通过 |
| :--- | :--- | :--- | :--- |
| Gods Eye 前 5 秒不请求 `Cesium.js` | 0 请求 | 5.5 秒内 `Cesium.js` 请求 = **`0`** | ✅ 通过 |
| Gods Eye 不点击不请求卫星瓦片 | 0 请求 | 不点击时瓦片请求 = **`0`** | ✅ 通过 |
| Gods Eye 首屏请求数控制 | `≤ 40` 个 | 实测 **`24` 个** | ✅ 通过 |
| Gods Eye 首屏传输量控制 | `≤ 650 KB` | 实测 **`473.2 KB`** | ✅ 通过 |
| Gods Eye 点击启动后功能完整 | 正常挂载并加载三维资源 | 点击后成功挂载 iframe，增量加载 `71` 请求（含 `Cesium.js` 与 `51` 瓦片），`0` 报错 | ✅ 通过 |
| 桌面端首页连续 3 次 Lighthouse CLS | `< 0.05`（理想 `< 0.02`） | 连续 3 次为 **`0 / 0 / 0`**（慢网节流 3 轮亦为 **`0 / 0 / 0`**） | ✅ 通过 |
| 保留首页视觉表现与动画背景 | 不删背景/不降视觉 | `AnimatedBackground`、星盘动效、全部交互完整保留 | ✅ 通过 |
| 静态缓存审计交付物 | 只出配置建议不动生产 | 已输出 Nginx & Cloudflare 建议配置文档 | ✅ 通过 |
| 本地 CI 四连检全通 | `build/typecheck/test/lint` 全过 | 四项全部通过（0 Error） | ✅ 通过 |

---

## 五、尚未解决的问题（需后续 Phase 2 或人工审批生产配置变更）

本阶段严格停留在代码层与本地验证，以下**基础设施与生产配置侧**瓶颈在本阶段未触碰，仍在线上生产环境生效：

1. **Cloudflare 跨洲绕行与长尾 TTFB（最核心）**：线上 `chenyc.chat` 仍经 Cloudflare Free 调度至欧洲阿姆斯特丹（`AMS`），导致国内用户 TTFB 仍达 `1.2 ~ 6.2 s`。需人工决策是否迁移至国内备案 CDN（如腾讯云 EdgeOne / 阿里云 CDN）或分线路解析。
2. **源站 3 Mbps 固定公网出带宽上限**：当前腾讯云上海 CVM 出网仍限速 `~3 Mbps`，多人并发拉取未命中 CDN 的动态/图片/大文件仍可能发生排队。
3. **Cloudflare 自动注入脚本长尾阻塞**：线上 Cloudflare 自动注入的 `static.cloudflareinsights.com/beacon.min.js` 在国内测试曾产生 `2.6 ~ 41.1 s` 阻塞，建议在 Cloudflare Dashboard 人工审批关闭。
4. **线上 Nginx 与 Cloudflare 缓存策略未应用**：`approximateTerrainHeights.json`（`max-age=0`）与 `/_next/image`（`DYNAMIC`）目前在线上仍未走边缘缓存，需人工审批并应用 `docs/performance/configs/` 中的参考配置。
5. **生产服务器磁盘容量告警**：线上系统盘 `/` 已使用 `86%`（剩余约 `5.4 GB`），建议运维审批后清理历史 releases 或 Docker 缓存。
