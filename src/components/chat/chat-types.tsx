import type { Components } from 'react-markdown';

export type Message = {
  role: 'user' | 'assistant';
  content: string;
  reasoning_content?: string;
  isThinking?: boolean;
  sources?: { id: string; title: string; heading: string; url: string; excerpt: string; version?: string }[];
  error?: boolean;
};

export interface ChatModelConfig {
  id: string;
  name: string;
  desc: string;
  adminOnly?: boolean;
}

export const CHAT_MODELS: ChatModelConfig[] = [
  { id: 'spark', name: 'Spark 星火', desc: '轻量极速响应 · 全员默认' },
  { id: 'lumen', name: 'Lumen 流光', desc: '日常帮助平衡核心 · 全员可用' },
  { id: 'nova', name: 'Nova 新星', desc: '旗舰推理核心 · 深度长思维链', adminOnly: true },
];

export type ChatModelId = string;

export const THINKING_LEVELS = [
  { id: 'off', name: '思考: 关', desc: '不展开思考链，极速响应' },
  { id: 'low', name: '思考: 浅层', desc: '快速轻度推导' },
  { id: 'medium', name: '思考: 适中', desc: '平衡思考深度' },
  { id: 'high', name: '思考: 深度', desc: '长思维链全量推导' },
] as const;

export type ThinkingLevelId = typeof THINKING_LEVELS[number]['id'];

export const markdownComponents: Components = {
  p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="list-disc pl-5 mb-2 space-y-1">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 mb-2 space-y-1">{children}</ol>,
  li: ({ children }) => <li>{children}</li>,
  h1: ({ children }) => <h1 className="text-xl font-semibold mb-2 mt-4 text-[var(--text-primary)]">{children}</h1>,
  h2: ({ children }) => <h2 className="text-lg font-semibold mb-2 mt-3 text-[var(--text-primary)]">{children}</h2>,
  h3: ({ children }) => <h3 className="text-base font-semibold mb-2 mt-2 text-[var(--text-primary)]">{children}</h3>,
  a: ({ href, children }) => (
    <a href={href} className="text-[var(--accent-tech)] hover:underline" target="_blank" rel="noreferrer">
      {children}
    </a>
  ),
  code: ({ className, children, ...props }) => {
    const isInline = !className && typeof children === 'string' && !children.includes('\n');
    return isInline ? (
      <code className="bg-[var(--surface-recessed)] border border-[var(--border-subtle)] rounded px-1.5 py-0.5 text-[0.9em] font-mono text-[var(--text-primary)]" {...props}>
        {children}
      </code>
    ) : (
      <pre className="bg-[#111113] text-[#ededef] border border-[var(--border-default)] p-4 rounded-[10px] overflow-x-auto text-[0.88em] my-3 font-mono">
        <code className={className} {...props}>{children}</code>
      </pre>
    );
  },
  strong: ({ children }) => <strong className="font-semibold text-[var(--text-primary)]">{children}</strong>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-[var(--accent-tech)] pl-4 py-1 my-2 text-[var(--text-secondary)] italic">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto my-3">
      <table className="w-full text-sm border-collapse border border-[var(--border-default)] rounded-[8px]">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-[var(--border-subtle)] px-4 py-2 bg-[var(--surface-recessed)] text-left font-medium text-[var(--text-primary)]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-[var(--border-subtle)] px-4 py-2 text-[var(--text-secondary)]">
      {children}
    </td>
  ),
  img: ({ src, alt, ...props }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt || 'Image'}
      className="inline-block max-w-full h-auto rounded-md object-contain align-middle max-h-[300px] my-1 mr-1"
      loading="lazy"
      {...props}
    />
  ),
};
