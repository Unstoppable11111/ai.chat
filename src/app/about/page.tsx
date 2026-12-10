import type { Metadata } from "next";
import { Mail, MessagesSquare, Sparkles, Workflow, Cpu, Layers, ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/shared/page-intro";
import { PageShell } from "@/components/shared/page-shell";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { siteConfig } from "@/data/site";
import Link from "next/link";

export const metadata: Metadata = {
  title: "关于我",
  description: "一个围绕网站开发、项目记录、视觉实验与技术学习展开的个人介绍页面。",
  alternates: { canonical: "/about" },
};

const sections = [
  {
    id: "01",
    tag: "Identity",
    title: "我是谁",
    text: "我在做的不是传统意义上的个人主页，而是一套持续演进的数字科技与创意工程工作室：覆盖 A 股波段量化风控、AI 影视分镜流水线与 9 项交互式前沿实验。",
  },
  {
    id: "02",
    tag: "Mission",
    title: "我在构建什么",
    text: "一方面打磨能真实投入日常使用的产品工作台（量化看盘、AI 创作、RAG 知识副驾），另一方面把架构经验沉淀为结构化白皮书与可复用工程组件。",
  },
  {
    id: "03",
    tag: "Value",
    title: "我在意什么",
    text: "我更在意能长期复用的系统结构，而不是一次性的概念堆砌。清晰的信息层级、克制的视觉质感与稳定的工程边界，比花哨特效更重要。",
  },
  {
    id: "04",
    tag: "Method",
    title: "我怎么工作",
    text: "以真实运行和边界验证为基准：先跑通最小可行闭环，再用测试与文档固化下来，把有效经验抽离成下一轮迭代的基础设施。",
  },
  {
    id: "05",
    tag: "Focus",
    title: "现在的重点",
    text: "当前聚焦三个核心方向：量化风控纪律看板、多阶段 AI 内容生产工作流，以及按需加载的高性能 WebGL / 东方星盘交互实验。",
  },
  {
    id: "06",
    tag: "Collaboration",
    title: "我开放什么合作",
    text: "欢迎交流全栈工程架构、AI 应用工作流落地、创意交互界面设计与独立数字产品合作。",
  },
];

const highlights = [
  {
    icon: Sparkles,
    title: "视觉实验",
    text: "把提示词、构图、光线和品牌气质打磨成可复用的视觉与着色器模块。",
  },
  {
    icon: Workflow,
    title: "工作流设计",
    text: "不只做页面，也把背后的生产流程、内容结构和全链路自动化一起理顺。",
  },
  {
    icon: MessagesSquare,
    title: "合作方式",
    text: "偏直接、清晰、快迭代式协作，不拖泥带水，以可见工程产出为第一度量。",
  },
];

export default function AboutPage() {
  return (
    <PageShell>
      <PageIntro>
        <SectionHeading
          level={1}
          eyebrow="About Studio"
          title="关于 Chen Tech Studio"
          description="这不是一页传统简历，更像是一份关于我如何思考、如何构建、如何长期打磨产品与数字作品的工作室档案。"
        />

        <div className="grid items-stretch gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <Reveal once>
            <section className="glass-panel relative flex h-full flex-col justify-between overflow-hidden rounded-[24px] p-6 sm:p-8 lg:p-10">
              <div className="relative z-10">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-muted)] mb-4">
                  Architecture &amp; Philosophy
                </p>

                <p className="text-lg sm:text-xl font-semibold leading-relaxed text-[var(--text-primary)] [text-wrap:balance]">
                  我希望这个网站传递的不是“我会什么”，而是“我现在正在把什么做出来”。
                </p>
                <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">
                  如果你正在了解我的项目、学习记录和全栈开发过程，这里就是最真实的代码与设计切面。
                </p>

                <div className="mt-6 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-4 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                  <span className="font-semibold text-[var(--text-primary)]">技术规范提示：</span>
                  本网站展示个人技术项目，并提供 AI 对话与需要登录的个人投研工作台。账户数据和外部模型处理范围见
                  <Link href="/privacy" className="underline text-[var(--accent-tech)] ml-1 hover:opacity-80 font-medium">
                    隐私与数据说明
                  </Link>。
                </div>
              </div>

              <div className="relative z-10 mt-8 grid gap-4 sm:grid-cols-3">
                {highlights.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <Reveal key={item.title} delay={index * 0.05} once>
                      <div className="flex h-full flex-col justify-between rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] p-4">
                        <div>
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] mb-3">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {item.text}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </section>
          </Reveal>

          <Reveal delay={0.08} once>
            <aside className="obsidian-stage relative flex h-full flex-col justify-between overflow-hidden rounded-[24px] p-6 sm:p-8 lg:p-10">
              <div className="relative z-10">
                <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#8E94A2]">
                  Get in Touch
                </span>

                <h2 className="mt-3 text-2xl sm:text-3xl font-semibold text-white tracking-tight [text-wrap:balance]">
                  一起做点有质感的东西
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#C3C7D0]">
                  如果你想聊个人项目、全栈开发、品牌官网、着色器视觉系统，或者只是想探讨一个刚刚萌芽的技术方案，欢迎随时通过邮件联系。
                </p>

                <a
                  href={`mailto:${siteConfig.email}`}
                  className="mt-6 group inline-flex items-center gap-2.5 rounded-full bg-white text-[#111318] hover:bg-white/90 px-5 py-2.5 text-xs sm:text-sm font-semibold transition-opacity"
                >
                  <Mail className="h-4 w-4 text-[var(--accent-tech)]" aria-hidden="true" />
                  <span className="font-mono">{siteConfig.email}</span>
                  <ArrowUpRight className="h-4 w-4 opacity-70" aria-hidden="true" />
                </a>
              </div>

              <div className="relative z-10 mt-8 space-y-2.5 pt-6 border-t border-white/10 text-xs text-[#C3C7D0]">
                <div className="flex items-center gap-2.5 p-3 rounded-[12px] bg-white/[0.04] border border-white/10">
                  <Cpu className="w-4 h-4 text-[#38BDF8] shrink-0" aria-hidden="true" />
                  <span>偏好合作：短周期、快迭代、以运行代码与可用界面检验成效。</span>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-[12px] bg-white/[0.04] border border-white/10">
                  <Layers className="w-4 h-4 text-[#A78BFA] shrink-0" aria-hidden="true" />
                  <span>适配方向：个人工程工作台、视觉实验室、自动化生产流。</span>
                </div>
              </div>
            </aside>
          </Reveal>
        </div>

        <div className="mt-10">
          <p className="mb-4 font-mono text-xs text-[var(--text-muted)] uppercase tracking-[0.2em]">
            Core Dimensions · 思考维度
          </p>

          <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
            {sections.map((section, index) => (
              <Reveal key={section.title} delay={index * 0.04} once>
                <section className="glass-panel group relative flex h-full flex-col justify-between rounded-[20px] p-6">
                  <div>
                    <div className="flex items-center justify-between mb-3 text-xs font-mono text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--accent-tech)]">
                        {section.id}
                      </span>
                      <span className="text-[11px] uppercase tracking-wider">
                        {section.tag}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors">
                      {section.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {section.text}
                    </p>
                  </div>
                </section>
              </Reveal>
            ))}
          </div>
        </div>
      </PageIntro>
    </PageShell>
  );
}
