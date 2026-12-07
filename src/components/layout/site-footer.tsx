"use client";

import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { ArrowUpRight, Mail } from "lucide-react";

const FOOTER_COLUMNS = [
  {
    title: "核心产品",
    links: [
      { label: "量化投研看板", href: "/market" },
      { label: "AI 小说与分镜流", href: "/workflow" },
      { label: "JARVIS 对话助手", href: "/chat" },
      { label: "创意技术实验室", href: "/experiments" },
    ],
  },
  {
    title: "作品与期刊",
    links: [
      { label: "精选工程项目", href: "/projects" },
      { label: "技术白皮书", href: "/build-log" },
      { label: "科技视野资讯", href: "/news" },
      { label: "提示词研究笔记", href: "/prompts" },
    ],
  },
  {
    title: "工作室",
    links: [
      { label: "关于 Chen Tech Studio", href: "/about" },
      { label: "常用技术栈整理", href: "/stack" },
      { label: "手势交互空间", href: "/gesture" },
      { label: "隐私与数据说明", href: "/privacy" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="relative border-t border-[var(--border-subtle)] bg-[var(--surface-canvas)]">
      <div className="container-shell pt-12 pb-24 md:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Studio Colophon */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-gold)]" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-primary)]">
                CHEN TECH STUDIO
              </p>
            </div>
            <p className="max-w-md text-sm leading-7 text-[var(--text-secondary)]">
              独立数字科技与创意工程工作室。专注于量化投研风控系统、AI 影视创作工作流、空间交互实验与长期沉淀的技术研究。
            </p>
            <div className="pt-1">
              <a
                href="mailto:chenyc0507@gmail.com"
                className="group inline-flex items-center gap-2 border-b border-[var(--border-default)] pb-1 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)] transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--text-primary)]" aria-hidden="true" />
                <span>chenyc0507@gmail.com</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Editorial Navigation Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 gap-8 sm:grid-cols-3">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="space-y-3">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  {col.title}
                </p>
                <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
                  {col.links.map((item) => (
                    <li key={item.href}>
                      <HoverPrefetchLink
                        href={item.href}
                        className="inline-block hover:text-[var(--text-primary)] transition-colors"
                      >
                        {item.label}
                      </HoverPrefetchLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Legal & Filing Row */}
        <div className="mt-12 flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} CHEN TECH STUDIO · chenyc.chat</p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              粤ICP备2026053642号
            </a>
            <span className="opacity-40" aria-hidden="true">·</span>
            <a
              href="https://beian.mps.gov.cn/#/query/webSearch?code=44030002012696"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              粤公网安备 44030002012696号
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
