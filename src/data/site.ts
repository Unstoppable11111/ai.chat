import type { NavItem, PromptEntry, StackCategory } from "@/lib/types";

export const siteConfig = {
  name: "Chen Tech Studio",
  title: "CHEN TECH STUDIO",
  description:
    "独立数字科技与创意工程工作室：覆盖 A 股波段量化风控看板、AI 小说影视分镜工作流、RAG 知识检索对话与 9 项交互式前沿实验。",
  url: "https://chenyc.chat",
  email: "chenyc0507@gmail.com",
};

export const navigation: NavItem[] = [
  { href: "/", label: "首页" },
  { href: "/chat", label: "AI 助手" },
  { href: "/workflow", label: "工作流" },
  { href: "/market", label: "量化投研" },
  { href: "/experiments", label: "前沿实验室" },
  { href: "/projects", label: "项目案例" },
  { href: "/build-log", label: "技术白皮书" },
  { href: "/news", label: "科技资讯" },
  { href: "/stack", label: "工具整理" },
  { href: "/prompts", label: "学习笔记" },
  { href: "/about", label: "关于我" },
];

export const currentlyBuilding = [
  "Light-First 双主题编辑画廊与统一路由动效系统",
  "A 股波段情绪红绿灯风控与 5 日轮动观察池工作台",
  "多阶段 AI 小说、角色视觉与影视分镜流式创作管线",
  "基于 MySQL 与 Markdown AST 分块的站内 RAG 知识检索",
];

export const manifesto =
  "个人网站不该只是静态简历或单页模板。它是一套持续运行、可被真实验证的数字工程体系：量化策略在这里被纪律化跟踪，创作工作流在这里自动化沉淀，空间与物理交互实验在这里直观呈现。";

export const promptLibrary: PromptEntry[] = [
  {
    id: "prompt-01",
    title: "电影感产品预告图",
    category: "产品视觉",
    model: "FLUX / 视觉资料",
    tags: ["海报", "光线", "发布"],
    summary: "适合技术产品概念、硬件概念和新品发布页的主视觉预告图。",
    useCase: "新品发布、首页主视觉、海报封面",
    notes: "重点保留 teaser、negative space 和 rim light，不要加入过多材质形容词。",
    exampleImage: "/images/blog-covers/multimodal-dit.webp",
    prompt:
      "A premium tech product teaser, isolated hero object on bright pearl background, cinematic rim light, subtle fog, high contrast, glossy materials, shallow depth of field, elegant startup launch campaign, editorial composition, ultra clean, cyan accent lighting, 4k.",
  },
  {
    id: "prompt-02",
    title: "未来感品牌战役画面",
    category: "品牌战役",
    model: "FLUX / 视觉资料",
    tags: ["品牌", "战役", "时尚"],
    summary: "用于品牌主视觉、人物海报和偏时尚科技感的 KV 画面。",
    useCase: "品牌海报、活动主视觉、人物主 KV",
    notes: "服装和神态越克制，画面越容易接近成熟品牌的气质。",
    exampleImage: "/images/blog-covers/claude-thinking.webp",
    prompt:
      "A futuristic brand campaign visual, confident subject, minimal wardrobe, reflective materials, spatial typography framing, premium startup aesthetic, controlled cyan and violet lights, fashion editorial energy, clean negative space, poster-ready layout, high-end color grading.",
  },
  {
    id: "prompt-03",
    title: "技术网站首页场景图",
    category: "网站视觉",
    model: "页面参考",
    tags: ["网站", "首页", "工作台"],
    summary: "适合技术网站首页、工作台页面和未来感网页背景。",
    useCase: "官网首页、落地页、产品背景图",
    notes: "控制界面卡片数量，画面会更高级，也更适合叠加内容。",
    exampleImage: "/images/studio-previews/home-studio.webp",
    prompt:
      "A next-gen technology website hero scene, airy workspace environment, floating transparent interface cards, glowing central orb, cinematic depth, layered grids, pearl and silver palette, cyan and violet highlights, modern product feel, ultra modern web visual.",
  },
  {
    id: "prompt-04",
    title: "工业概念渲染",
    category: "工业设计",
    model: "设计资料",
    tags: ["工业", "概念", "材质"],
    summary: "适合做产品设计方向的概念渲染和材质研究图。",
    useCase: "工业设计方案、产品概念图、材质研究",
    notes: "如果想更像评审稿，建议补上 prototype 和 presentation style。",
    exampleImage: "/images/blog-covers/flux-synthesis.webp",
    prompt:
      "An industrial design concept render, brushed metal shell, modular construction, soft studio shadows, dramatic side light, elevated light pedestal, hyper detailed materials, future manufacturing prototype, precise, premium, product development presentation style.",
  },
  {
    id: "prompt-05",
    title: "景深与光线研究",
    category: "提示词研究",
    model: "学习记录",
    tags: ["研究", "光线", "迭代"],
    summary: "测试景深、主光源和留白对画面高级感的影响。",
    useCase: "提示词研究、变量测试、风格校准",
    notes: "更适合做控制变量实验，而不是直接用于营销成图。",
    exampleImage: "/images/studio-previews/lab-image-studio.webp",
    prompt:
      "A controlled prompt study image showing how layered lighting, focal depth, and negative space influence mood, same object centered, three-quarter view, pale studio environment, directional cyan key light, subtle bounce fill, clean background, test-sheet composition.",
  },
  {
    id: "prompt-06",
    title: "全栈数据工作台氛围参考",
    category: "产品视觉",
    model: "页面参考",
    tags: ["工作台", "软件产品", "终端"],
    summary: "适合整理偏专业数据终端、量化投研与创作者工作台的界面参考。",
    useCase: "工作台界面、产品展示图、终端氛围",
    notes: "保持克制网格、清晰数据层级与留白，比堆砌霓虹图表更接近真实产品。",
    exampleImage: "/images/studio-previews/market-terminal.webp",
    prompt:
      "A founder-facing startup dashboard moodframe, airy interface on large display, crisp data widgets, high-end workspace setting, refined keyboard and notebook props, soft daylight, premium software brand atmosphere, realistic and editorial.",
  },
  {
    id: "prompt-07",
    title: "技术工具品牌人物视觉",
    category: "角色人物",
    model: "视觉资料",
    tags: ["人物", "肖像", "品牌"],
    summary: "适合技术工具品牌、科技人物肖像和首页人物主视觉。",
    useCase: "人物主视觉、品牌肖像、团队形象图",
    notes: "避免过度 cyberpunk 关键词，画面会更像成熟品牌。",
    exampleImage: "/images/blog-covers/deepseek-r1.webp",
    prompt:
      "A creative technologist portrait for a technology tool campaign, sharp silhouette, subtle expression, modern jacket, clean studio background, cyan and violet split lighting, high-end startup brand mood, editorial portrait, premium and believable.",
  },
  {
    id: "prompt-08",
    title: "包装系统探索",
    category: "品牌战役",
    model: "设计资料",
    tags: ["包装", "样机", "品牌"],
    summary: "适合极简高端品牌的包装样机和发布物料视觉。",
    useCase: "包装视觉、品牌系统、发布物料",
    notes: "比起 luxury，emboss、foil、matte 这类工艺词更能提升质感。",
    exampleImage: "/images/blog-covers/speculative-decoding.webp",
    prompt:
      "A premium packaging system exploration for a modern technology hardware brand, matte packaging, embossed typography, clean light surface, cyan foil details, staged on soft-lit studio table, minimal but luxurious, launch-ready brand image.",
  },
];

export const stackCategories: StackCategory[] = [
  {
    title: "全栈前端与渲染",
    description: "保证页面与交互实验室具备高响应度、高可维护性与清晰的设计系统约束。",
    tools: [
      { name: "Next.js 16", detail: "App Router、RSC 与静态/动态混合渲染" },
      { name: "React 19 + TypeScript", detail: "严格类型约束下的全栈组件架构" },
      { name: "Tailwind CSS v4", detail: "基于双主题 design token 的发丝级样式体系" },
      { name: "Motion", detail: "分级路由过渡、GPU 位移揭示与无障碍降级" },
    ],
  },
  {
    title: "AI 推理与创作引擎",
    description: "支撑 JARVIS RAG 对话、小说分镜工作流与双通道创意生图的核心智能层。",
    tools: [
      { name: "多模型网关编排", detail: "支持思考深度切换、容灾回退与流式输出" },
      { name: "RAG 分块与引用", detail: "Markdown AST 分块、正文哈希校验与段落溯源" },
      { name: "FLUX.1 双轨生图", detail: "Workers AI 与多通道自动调度视觉工坊" },
      { name: "5 阶段分镜工作流", detail: "设定集 → 级联正文 → 视觉资产 → 视频提示词" },
    ],
  },
  {
    title: "数据持久化与量化引擎",
    description: "负责全站内容库、用户隔离会话、实盘账本及 A 股量化盘前盘中巡检。",
    tools: [
      { name: "MySQL + mysql2", detail: "全量文章、用户会话、持仓风控与云端书架存储" },
      { name: "Python Quant Service", detail: "盘前预案生成、情绪红绿灯与 5 日轮动筛选" },
      { name: "Scrypt 会话鉴权", detail: "基于服务端会话令牌的多租户私有数据隔离" },
      { name: "ECharts / 自研 SVG", detail: "轻量 K 线、净值火花图与情绪广度仪器" },
    ],
  },
  {
    title: "空间交互与创意实验",
    description: "按独立路由与点击触发按需加载，保证主站首屏轻量零拖累。",
    tools: [
      { name: "Three.js", detail: "手势交互 3D 粒子场与量化 3D 雷达" },
      { name: "CesiumJS (按需挂载)", detail: "上帝之眼 3D 全球遥感与态势数字孪生" },
      { name: "iztro + NOAA 均时差", detail: "天纪紫微斗数排盘、真太阳时与双人合盘" },
      { name: "Canvas 2D / Web Audio", detail: "Navier-Stokes 流体物理与像素智能小镇" },
    ],
  },
  {
    title: "工程质量与自动化",
    description: "确保内容索引、单元测试与线上 CI/CD 发布流水线稳定可靠。",
    tools: [
      { name: "Node Test Runner", detail: "覆盖鉴权、RAG 分块、工作流与风控规则测试" },
      { name: "ESLint + Typecheck", detail: "提交门禁与静态代码质量校验" },
      { name: "MDX + MySQL 同步脚本", detail: "内容入库校验与向量分块重建自动化" },
      { name: "GitHub Actions", detail: "自动化构建检查与版本交付流水线" },
    ],
  },
];
