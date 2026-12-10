import type { Metadata } from "next";
import { PageIntro } from "@/components/shared/page-intro";
import { PageShell } from "@/components/shared/page-shell";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { stackCategories } from "@/data/site";
import { Cpu, Layers, Code2, Wrench, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "技术栈与工具整理",
  description: "整理支撑全栈开发、AI 推理工作流、量化风控与空间交互实验的核心技术栈。",
  alternates: { canonical: "/stack" },
};

const categoryIcons = [Code2, Layers, Cpu, Wrench, Sparkles];

export default function StackPage() {
  const totalTools = stackCategories.reduce((acc, cat) => acc + cat.tools.length, 0);

  return (
    <PageShell>
      <PageIntro>
        <SectionHeading
          level={1}
          eyebrow="Engineering Stack"
          title="技术栈与工具整理"
          description="支撑全栈系统开发、三维图形渲染、大模型工作流自动化与内容持久化沉淀的核心技术架构清单。"
          action={
            <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums shrink-0">
              共整理 {totalTools} 组核心工具
            </p>
          }
        />

        <div className="space-y-6">
          {stackCategories.map((category, index) => {
            const Icon = categoryIcons[index % categoryIcons.length];
            return (
              <Reveal key={category.title} delay={index * 0.05} once>
                <section className="glass-panel rounded-[22px] p-6 sm:p-7 relative overflow-hidden">
                  <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
                    <div className="flex items-center gap-3.5">
                      <div className="p-2.5 rounded-full bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                        <Icon className="w-5 h-5" aria-hidden="true" />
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

                    <div className="self-start md:self-auto font-mono text-[11px] px-3 py-1 rounded-full bg-[var(--surface-recessed)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                      {category.tools.length} 项配置
                    </div>
                  </div>

                  <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {category.tools.map((tool, toolIndex) => (
                      <Reveal key={tool.name} delay={toolIndex * 0.02} once>
                        <div className="group flex h-full flex-col justify-between rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-4 hover:border-[var(--border-hover)] transition-colors">
                          <div>
                            <p className="text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors mb-2">
                              {tool.name}
                            </p>
                            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                              {tool.detail}
                            </p>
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
