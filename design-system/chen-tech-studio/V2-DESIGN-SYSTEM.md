# CHEN TECH STUDIO V2.0 — Design System & Art Direction

## 1. Git 演进审计总结 (`main` vs `cf1121f`)

- **保留的既有优势**：
  - 真实 `next/font/google` 字体栈（`Geist`、`Geist_Mono`、`Newsreader`）与中文回退栈、`tabular-nums`。
  - Light-First 编辑式画廊基底与双主题 `.light`/`.dark` 无闪烁注入（`THEME_INIT_SCRIPT`）。
  - 结构化 `SiteHeader` / `SiteFooter` / `HoverPrefetchLink` / `CommandMenu` / `AuthProvider` / `ChatWidget` 全站契约。
- **需要彻底重塑的问题**：
  - 首屏与第二屏重复请求 `/api-market/public-summary` 且采用相同静态假折线 SVG，呈现通用 Fintech/SaaS 仪表盘感。
  - 大量硬编码 `bg-[#111114]` 暗黑块导致子页面（尤其紫微、鹈鹕、8 个实验室页顶栏）出现“黑底黑字”或“白底白字”严重对比度损坏。
  - 实验室门户采用均质 3×3 图标卡片并触发 17 路并发预取风暴；`/experiments` 顶层阻塞加载及 MySQL 连接缺少保活/超时/熔断导致长时间停留于 `正在进入工坊，资源加载中…`。

---

## 2. V2.0 核心视觉 Token

| 维度 | Light Mode (主基调) | Dark Mode (温润炭墨) | 语义说明 |
|---|---|---|---|
| Canvas / 暖白底 | `#F8F7F4` (`--surface-canvas`) | `#101216` | 温暖建筑画廊底色，禁用纯黑 `#000` |
| Ivory / 东方暖宣 | `#FAF8F3` (`--surface-ivory`) | `#14171E` | 紫微天盘与编辑卡片高定纸面 |
| Recessed / 象牙石 | `#EFECE6` (`--surface-recessed`) | `#161920` | 柔和分组底板与次级面板 |
| Stone / 浅石灰 | `#E7E2D8` (`--surface-stone`) | `#1D212A` | 细微分割与悬浮胶囊背景 |
| Ink / 深墨主字 | `#14161C` (`--text-primary`) | `#F2F1EC` | 极高对比度阅读主字 |
| Ink Brown / 墨褐 | `#231E1A` (`--surface-ink-brown`) | `#1A1715` | 东方精密星盘与文人排版强调面 |
| Navy / 深海军蓝 | `#0C1322` (`--surface-navy`) | `#090F1C` | 空间孪生与数字舞台基底 |
| Champagne Gold / 香槟金 | `#B08D57` (`--accent-gold`) | `#D4B47A` | 东方星轨、仪表刻度与工作室落款点缀 |
| Matte Bronze / 哑光铜 | `#8E6E46` (`--accent-bronze`) | `#B79362` | 次级精密刻度与边框质感 |
| Tech Blue / 青蓝 | `#0B6BCB` (`--accent-tech`) | `#38BDF8` | 技术交互主强调色 |
| Cinnabar / 朱砂 | `#B83B2E` (`--accent-cinnabar`) | `#E05A4D` | 紫微四化忌/关键警示与东方印章 |
| Jade / 翡翠 | `#1F7A5C` (`--accent-jade`) | `#34D399` | 运行态与正向增益状态 |

---

## 3. 9 大实验室差异化艺术指导矩阵

| 实验 | 路由 | 艺术指导定位 | 专属主色与材质 |
|---|---|---|---|
| 01 天纪紫微斗数 | `/experiments/ziwei` | Premium Oriental Digital Studio | 暖宣纸 `#FAF8F3` + 墨褐 `#231E1A` + 香槟金 `#B08D57` + SVG 精密星盘 |
| 02 AI 创意视觉工坊 | `/experiments/image-studio` | Premium AI Creative Studio | 画廊级浅灰白操作台 + 视觉预览色卡 + 大画幅作品主体 |
| 03 上帝之眼 | `/experiments/gods-eye` | 全球空间数字孪生控制台 | 深海军蓝 `#0C1322` + 精简分层 HUD + 延迟加载 Cesium |
| 04 霓虹流体实验室 | `/experiments/fluid` | Creative Physics Laboratory | 全幅动态物理画布 + 雅致多层次调色板 + 可折叠精密浮动控制器 |
| 05 赛博黑客终端 | `/experiments/cyber-hack` | 精致 CRT 命令控制台 | 磷光绿/青光/琥珀 CRT 扫描线 + 左右分栏节点拓扑面板 |
| 06 AI 智能体小镇 | `/experiments/ai-town` | Interactive Generative Agent World | 全画幅像素社区世界 + 昼夜光影 + 非遮挡侧滑对话/广播 |
| 07 地理大侦探 | `/experiments/geo-detective` | Premium Geo Exploration Game | 实景街景主角 + 真实矢量世界大陆地图 + 经纬测距连线 |
| 08 手势交互空间 | `/gesture` | Immersive Gesture Interaction Studio | 全屏 3D 星云粒子 + 按需摄像头授权 + 触控降级面板 + 音频频谱 |
| 09 鹈鹕竞技场 | `/experiments/pelican` | AI Model Benchmark Arena | 编辑式画廊对比 + 严格沙箱隔离 `sandbox="allow-scripts"` + 双盲评审流 |

---

## 4. 首屏性能架构准则

1. **框架先现、重模块后载**：每个页面及 9 个实验均提供轻量化 SSR 标题/导航/主视觉框架；重型组件（Three.js / Cesium / 紫微古籍库 / 物理引擎）一律使用 `next/dynamic(..., { ssr: false })` 与按 Tab 拆包。
2. **数据层熔断与连接保活**：`src/lib/db.ts` 启用 KeepAlive 与 2500ms 查询超时；`posts-repository.ts` 启用 30s DB 故障熔断 + 详情 TTL 缓存 + 摘要查询取代全库 `LONGTEXT`。
3. **零并发预取风暴**：站内全部卡片/目录链接统一使用 `HoverPrefetchLink`，杜绝 `/experiments` 17 路并发 prefetch。
4. **生命周期自觉休眠**：所有持续动画（Canvas / WebGL / SVG 轨道 / iframe 画廊）接入 `IntersectionObserver` 与 `visibilitychange`，离开视口或后台自动休眠，并完整响应 `prefers-reduced-motion`。
