import type { Metadata } from "next";
import { PageIntro } from "@/components/shared/page-intro";
import { PageShell } from "@/components/shared/page-shell";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { stackCategories } from "@/data/site";
import { Cpu, Layers, Terminal, Wrench, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "工具整理",
  description: "整理支撑个人项目、网站开发、内容记录与自动化的常用工具。",
  alternates: { canonical: "/stack" },
};

const categoryIcons = [Terminal, Layers, Cpu, Wrench, Sparkles];

export default function StackPage() {
  const totalTools = stackCategories.reduce((acc, cat) => acc + cat.tools.length, 0);

  return (
    <PageShell>
      <PageIntro>
        <div className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[8px] bg-[var(--surface-card)] border border-[var(--border-default)] text-[var(--accent-tech)] text-xs font-mono font-medium">
              <span className="inline-flex rounded-full h-1.5 w-1.5 bg-[var(--status-live)]" />
              <span>ENGINEERING STACK // PRODUCTION INFRASTRUCTURE</span>
            </div>

            <div className="hidden sm:flex items-center gap-4 text-xs font-mono text-[var(--text-muted)] border border-[var(--border-subtle)] rounded-[8px] px-3.5 py-1 bg-[var(--surface-card)]">
              <span className="flex items-center gap-1.5 text-[var(--text-primary)] font-medium">
                <Cpu className="h-3.5 w-3.5 text-[var(--accent-tech)]" />
                <span>ACTIVE MODULES: {totalTools} 组核心工具</span>
              </span>
              <span className="text-[var(--border-default)]">|</span>
              <span className="text-[var(--status-live)] font-semibold">ENV: PRODUCTION VERIFIED</span>
            </div>
          </div>

          <SectionHeading
            level={1}
            eyebrow="生产力工程矩阵 · CORE TOOLING"
            title="工具整理"
            description="支撑全栈系统开发、三维图形渲染、大模型工作流自动化与内容持久化沉淀的核心技术架构清单。"
          />
        </div>

        <div className="space-y-6">
          {stackCategories.map((category, index) => {
            const Icon = categoryIcons[index % categoryIcons.length];
            return (
              <Reveal key={category.title} delay={index * 0.05} once>
                <section className="glass-panel rounded-[16px] p-6 sm:p-7 relative overflow-hidden">
                  <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-[10px] bg-[var(--accent-tech)]/10 border border-[var(--accent-tech)]/25 text-[var(--accent-tech)]">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-[var(--accent-tech)] font-semibold">
                            0{index + 1} ·
                          </span>
                          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                            {category.title}
                          </h2>
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
                          {category.description}
                        </p>
                      </div>
                    </div>

                    <div className="self-start md:self-auto font-mono text-[11px] px-2.5 py-1 rounded-[6px] bg-[var(--surface-recessed)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                      {category.tools.length} 项工具配置
                    </div>
                  </div>

                  <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {category.tools.map((tool, toolIndex) => (
                      <Reveal key={tool.name} delay={toolIndex * 0.02} once>
                        <div className="group flex h-full flex-col justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-4 hover:border-[var(--border-hover)] transition-colors">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <p className="text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors">
                                {tool.name}
                              </p>
                              <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-live)] opacity-70 group-hover:opacity-100 transition-opacity" />
                            </div>
                            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                              {tool.detail}
                            </p>
                          </div>

                          <div className="mt-4 pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)]">
                            <span>VERIFIED</span>
                            <span className="text-[var(--accent-tech)] opacity-0 group-hover:opacity-100 transition-opacity">
                              ACTIVE STACK
                            </span>
                          </div>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </section>
              </Reveal>
            );
          })}
        </div>
      </PageIntro>
    </PageShell>
  );
}
