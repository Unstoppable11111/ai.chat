"use client";

import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { Terminal, ArrowUpRight, Mail } from "lucide-react";
import { navigation } from "@/data/site";

export function SiteFooter() {
  return (
    <footer className="relative border-t border-[var(--border-subtle)] bg-[var(--surface-canvas)]">
      <div className="container-shell py-10 md:py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-mono text-[var(--text-secondary)] mb-3">
              <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[var(--status-live)]" aria-hidden="true" />
              <Terminal className="h-3.5 w-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
              <span>CHENYC.CHAT // AI TECH STUDIO</span>
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)]">
              CHEN TECH STUDIO
            </p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
              全栈工程实验室 · A股波段量化投研看板 · AI 小说与分镜流式工作台 · RAG 技术白皮书。
            </p>
            <a
              href="mailto:chenyc0507@gmail.com"
              className="group mt-4 inline-flex items-center gap-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-2 text-xs font-mono text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)]"
            >
              <Mail className="h-3.5 w-3.5 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]" aria-hidden="true" />
              <span>chenyc0507@gmail.com</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-secondary)] group-hover:text-[var(--accent-tech)]" aria-hidden="true" />
            </a>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <nav aria-label="页脚导航" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--text-secondary)]">
              {navigation.map((item) => (
                <HoverPrefetchLink
                  key={item.href}
                  href={item.href}
                  className="py-0.5 hover:text-[var(--text-primary)] transition-colors"
                >
                  {item.label}
                </HoverPrefetchLink>
              ))}
            </nav>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)] md:justify-end">
              <a
                href="https://beian.miit.gov.cn/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--text-primary)] transition-colors"
              >
                粤ICP备2026053642号
              </a>
              <span className="hidden md:inline opacity-40" aria-hidden="true">|</span>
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
      </div>
    </footer>
  );
}
