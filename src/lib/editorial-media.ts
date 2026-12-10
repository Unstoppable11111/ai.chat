const AVAILABLE_BLOG_COVERS = new Set([
  "/images/blog-covers/agentic-coding.webp",
  "/images/blog-covers/ai-security.webp",
  "/images/blog-covers/claude-thinking.webp",
  "/images/blog-covers/deepseek-r1.webp",
  "/images/blog-covers/edge-npu.webp",
  "/images/blog-covers/enterprise-rag.webp",
  "/images/blog-covers/flux-synthesis.webp",
  "/images/blog-covers/graph-rag.webp",
  "/images/blog-covers/mcp-protocol.webp",
  "/images/blog-covers/moe-architecture.webp",
  "/images/blog-covers/multimodal-dit.webp",
  "/images/blog-covers/speculative-decoding.webp",
]);

const COVER_ALIAS_MAP: Record<string, string> = {
  "/images/blog-covers/mcp-agent.webp": "/images/blog-covers/mcp-protocol.webp",
  "/images/blog-covers/dit-video.webp": "/images/blog-covers/multimodal-dit.webp",
  "/images/blog-covers/sparse-moe.webp": "/images/blog-covers/moe-architecture.webp",
  "/images/blog-covers/edge-ai.webp": "/images/blog-covers/edge-npu.webp",
};

const TOPIC_COVER_RULES: Array<{ match: RegExp; cover: string }> = [
  { match: /websocket|sse|stream|断线|realtime|通信|行情/i, cover: "/images/blog-covers/mcp-protocol.webp" },
  { match: /audio|webaudio|音频|律动|手势|mediapipe|npu|边缘/i, cover: "/images/blog-covers/edge-npu.webp" },
  { match: /graph-?rag|知识图谱/i, cover: "/images/blog-covers/graph-rag.webp" },
  { match: /rag|检索|向量|knowledge|citation|引用/i, cover: "/images/blog-covers/enterprise-rag.webp" },
  { match: /mcp|agent|智能体|dag|workflow/i, cover: "/images/blog-covers/agentic-coding.webp" },
  { match: /分镜|storyboard|video|dit|影视/i, cover: "/images/blog-covers/multimodal-dit.webp" },
  { match: /flux|lora|生图|视觉|图像/i, cover: "/images/blog-covers/flux-synthesis.webp" },
  { match: /安全|sandbox|injection|security/i, cover: "/images/blog-covers/ai-security.webp" },
  { match: /deepseek|reasoning|推理|r1|quant|量化|波段|a股|bollinger/i, cover: "/images/blog-covers/deepseek-r1.webp" },
  { match: /claude|thinking|混合思考/i, cover: "/images/blog-covers/claude-thinking.webp" },
  { match: /moe|调度|batch/i, cover: "/images/blog-covers/moe-architecture.webp" },
  { match: /cuda|flash|kv|speculative/i, cover: "/images/blog-covers/speculative-decoding.webp" },
];

/**
 * Resolves a journal / build-log cover path to a verified, topic-matched local WebP asset
 * so mismatched legacy MDX covers or placeholder SVGs never render.
 */
export function resolveJournalCover(rawCover?: string, tags: string[] = [], title = ""): string {
  const titleText = title.trim();
  if (titleText) {
    for (const rule of TOPIC_COVER_RULES) {
      if (rule.match.test(titleText)) {
        return rule.cover;
      }
    }
  }
  if (rawCover && AVAILABLE_BLOG_COVERS.has(rawCover)) {
    return rawCover;
  }
  if (rawCover && COVER_ALIAS_MAP[rawCover]) {
    return COVER_ALIAS_MAP[rawCover];
  }
  const tagText = tags.join(" ");
  for (const rule of TOPIC_COVER_RULES) {
    if (rule.match.test(tagText)) {
      return rule.cover;
    }
  }
  return "/images/blog-covers/enterprise-rag.webp";
}

const PROJECT_COVER_MAP: Record<string, string> = {
  "chen-tech-studio": "/images/studio-previews/home-studio.webp",
  "studio-command-center": "/images/studio-previews/market-terminal.webp",
  "visual-prompt-workbench": "/images/studio-previews/lab-image-studio.webp",
  "motion-system-for-landing-pages": "/images/studio-previews/lab-fluid.webp",
  "founder-update-engine": "/images/studio-previews/workflow-studio.webp",
};

/**
 * Resolves a project showcase cover to a verified high-resolution WebP screenshot,
 * replacing legacy placeholder SVGs and outdated PNG captures.
 */
export function resolveProjectCover(slug: string, rawCover?: string): string {
  if (PROJECT_COVER_MAP[slug]) {
    return PROJECT_COVER_MAP[slug];
  }
  if (rawCover && !rawCover.includes("/placeholders/") && !rawCover.endsWith(".png")) {
    return rawCover;
  }
  return "/images/studio-previews/home-studio.webp";
}

const EXPERIMENT_COVER_MAP: Record<string, string> = {
  "gods-eye-view": "/images/studio-previews/lab-gods-eye.webp",
  "kinetic-landing-frames": "/images/studio-previews/home-studio.webp",
  "cinematic-product-teaser": "/images/blog-covers/multimodal-dit.webp",
  "memory-metal-chair": "/images/blog-covers/flux-synthesis.webp",
  "neural-fashion-portrait": "/images/blog-covers/claude-thinking.webp",
  "packaging-system-bloom": "/images/blog-covers/speculative-decoding.webp",
  "prompt-engineering-to-context-design": "/images/blog-covers/agentic-coding.webp",
  "prompt-study-depth-light": "/images/studio-previews/lab-image-studio.webp",
};

/**
 * Resolves an experiment card cover to a verified studio capture or high-resolution WebP asset.
 */
export function resolveExperimentCover(slug: string, rawCover?: string, category = ""): string {
  if (EXPERIMENT_COVER_MAP[slug]) {
    return EXPERIMENT_COVER_MAP[slug];
  }
  if (rawCover && !rawCover.includes("/placeholders/") && !rawCover.endsWith(".png")) {
    return rawCover;
  }
  if (/空间|遥感|3d/i.test(category)) return "/images/studio-previews/lab-gods-eye.webp";
  if (/网站|动态|物理/i.test(category)) return "/images/studio-previews/lab-fluid.webp";
  if (/提示词|上下文|架构/i.test(category)) return "/images/blog-covers/agentic-coding.webp";
  return "/images/blog-covers/flux-synthesis.webp";
}
