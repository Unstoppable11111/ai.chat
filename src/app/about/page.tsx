import type { Metadata } from "next";
import { Mail, MessagesSquare, Sparkles, Workflow, Terminal, Cpu, Layers, ArrowUpRight, Activity } from "lucide-react";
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
    tag: "IDENTITY",
    title: "我是谁",
    text: "我在做的不是传统意义上的个人主页，而是一个持续更新的个人技术展示网站。这里会记录我如何用设计和代码，把一个想法推进成页面、项目与学习资料。",
  },
  {
    id: "02",
    tag: "MISSION",
    title: "我在构建什么",
    text: "我正在整理一个个人项目与学习记录系统：一边记录视觉实验和页面开发过程，一边把有效方法沉淀成可复用的资料。这个站点本身，也是持续练习的一部分。",
  },
  {
    id: "03",
    tag: "VALUE",
    title: "我在意什么",
    text: "我更在意能长期复用的结构，而不是一次性的漂亮结果。好的内容、好的界面、好的产品，对我来说都不是孤立作品，而是能不断叠加的系统资产。",
  },
  {
    id: "04",
    tag: "METHOD",
    title: "我怎么工作",
    text: "我的工作节奏偏轻量迭代：先快速验证，再记录过程，再把有效方法抽出来，做成下一轮还能继续用的模块。",
  },
  {
    id: "05",
    tag: "FOCUS",
    title: "现在的重点",
    text: "目前重点在三个方向：网站开发与视觉语言、个人项目与工作台，以及内容系统和学习资料的结构化管理。",
  },
  {
    id: "06",
    tag: "COLLABORATION",
    title: "我开放什么合作",
    text: "如果你在做个人网站、品牌官网、视觉系统，或者独立项目实验，这里会很对路。尤其适合需要把想法整理成可见页面和项目记录的阶段。",
  },
];

const highlights = [
  {
    icon: Sparkles,
    badge: "CREATIVE CODING",
    title: "视觉实验",
    text: "把提示词、构图、光线和品牌气质打磨成可复用的视觉与着色器模块。",
    accent: "text-[var(--accent-tech)] bg-[var(--accent-tech)]/10 border-[var(--accent-tech)]/25",
  },
  {
    icon: Workflow,
    badge: "AUTOMATION",
    title: "工作流设计",
    text: "不只做页面，也把背后的生产流程、内容结构和全链路自动化一起理顺。",
    accent: "text-[var(--accent-violet)] bg-[var(--accent-violet)]/10 border-[var(--accent-violet)]/25",
  },
  {
    icon: MessagesSquare,
    badge: "AGILE SYNC",
    title: "合作方式",
    text: "偏直接、清晰、快迭代式协作，不拖泥带水，以可见工程产出为第一度量。",
    accent: "text-[var(--status-live)] bg-[var(--status-live)]/10 border-[var(--status-live)]/25",
  },
];

export default function AboutPage() {
  return (
    <PageShell>
      <PageIntro>
        <div className="relative mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[8px] bg-[var(--surface-card)] border border-[var(--border-default)] text-[var(--accent-tech)] text-xs font-mono font-medium">
              <span className="inline-flex rounded-full h-1.5 w-1.5 bg-[var(--status-live)]" />
              <span>LIVE PROFILE // ENGINEERING MATRIX</span>
            </div>

            <div className="hidden sm:flex items-center gap-3 text-xs font-mono text-[var(--text-muted)] border border-[var(--border-subtle)] rounded-[8px] px-3.5 py-1 bg-[var(--surface-card)]">
              <span className="flex items-center gap-1.5 text-[var(--text-primary)] font-medium">
                <Activity className="h-3.5 w-3.5 text-[var(--accent-tech)]" />
                <span>STATUS: ACTIVE BUILDING</span>
              </span>
              <span className="text-[var(--border-default)]">|</span>
              <span>CHEN TECH STUDIO</span>
            </div>
          </div>

          <SectionHeading
            level={1}
            eyebrow="个人画像与工程哲学"
            title="关于我"
            description="这不是一页传统简历，更像是一份关于我如何思考、如何构建、如何实验的工程画像与系统控制台。"
          />
        </div>

        <div className="grid items-stretch gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <Reveal once>
            <section className="glass-panel relative flex h-full flex-col justify-between overflow-hidden rounded-[16px] p-6 sm:p-8">
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)] mb-4 uppercase tracking-widest">
                  <Terminal className="w-3.5 h-3.5 text-[var(--accent-tech)]" />
                  <span>ARCHITECTURE & PHILOSOPHY</span>
                </div>

                <p className="text-base sm:text-lg font-medium leading-relaxed text-[var(--text-primary)]">
                  我希望这个网站传递的不是“我会什么”，而是“我现在正在把什么做出来”。
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  如果你正在了解我的项目、学习记录和全栈开发过程，这里基本就是最真实的代码与设计切面。
                </p>

                <div className="mt-5 rounded-[12px] border border-[var(--accent-tech)]/25 bg-[var(--accent-tech)]/5 p-4 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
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
                      <div className="group flex h-full flex-col justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] hover:border-[var(--border-hover)] p-4 transition-colors">
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className={`p-2 rounded-[8px] border ${item.accent}`}>
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="text-[10px] font-mono text-[var(--text-muted)] font-semibold">
                              {item.badge}
                            </span>
                          </div>
                          <h3 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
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
            <aside className="glass-panel relative flex h-full flex-col justify-between overflow-hidden rounded-[16px] p-6 sm:p-8">
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--accent-tech)] font-semibold">
                    GET IN TOUCH
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] bg-[var(--status-live)]/10 border border-[var(--status-live)]/25 text-[var(--status-live)] text-[10px] font-mono font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-live)]" />
                    OPEN TO CONNECT
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] tracking-tight">
                  一起做点有质感的东西
                </h2>
                <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                  如果你想聊个人项目、全栈开发、品牌官网、着色器视觉系统，或者只是想探讨一个刚刚萌芽的技术方案，欢迎随时通过邮件联系。
                </p>

                <a
                  href={`mailto:${siteConfig.email}`}
                  className="mt-6 group inline-flex items-center gap-2.5 rounded-[8px] bg-[var(--cta-primary-bg)] hover:opacity-90 text-[var(--cta-primary-fg)] px-4 py-2.5 text-xs sm:text-sm font-semibold transition-opacity"
                >
                  <Mail className="h-4 w-4 text-[var(--accent-tech)]" />
                  <span className="font-mono">{siteConfig.email}</span>
                  <ArrowUpRight className="h-4 w-4 opacity-70" />
                </a>
              </div>

              <div className="relative z-10 mt-8 space-y-2.5 pt-6 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                <div className="flex items-center gap-2.5 p-3 rounded-[10px] bg-[var(--surface-recessed)] border border-[var(--border-subtle)]">
                  <Cpu className="w-4 h-4 text-[var(--accent-tech)] shrink-0" />
                  <span>偏好合作：短周期、快迭代、以运行代码与可用界面检验成效。</span>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-[10px] bg-[var(--surface-recessed)] border border-[var(--border-subtle)]">
                  <Layers className="w-4 h-4 text-[var(--accent-violet)] shrink-0" />
                  <span>适配方向：个人工程工作台、视觉实验室、自动化生产流。</span>
                </div>
              </div>
            </aside>
          </Reveal>
        </div>

        <div className="mt-8">
          <div className="flex items-center gap-2 mb-4 text-xs font-mono text-[var(--text-muted)] uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-tech)]" />
            <span>CORE DIMENSIONS // 核心思考维度</span>
          </div>

          <div className="grid items-stretch gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
            {sections.map((section, index) => (
              <Reveal key={section.title} delay={index * 0.04} once>
                <section className="glass-panel group relative flex h-full flex-col justify-between rounded-[12px] p-5 sm:p-6">
                  <div>
                    <div className="flex items-center justify-between mb-3 text-xs font-mono text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--accent-tech)]">
                        {section.id}
                      </span>
                      <span className="text-[10px] tracking-wider uppercase px-2 py-0.5 rounded-[5px] bg-[var(--surface-recessed)] border border-[var(--border-subtle)]">
                        {section.tag}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors">
                      {section.title}
                    </h3>
                    <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                      {section.text}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                    <span>INDEXED</span>
                    <span className="w-2 h-2 rounded-full border border-[var(--border-default)] group-hover:border-[var(--accent-tech)] group-hover:bg-[var(--accent-tech)]/20 transition-colors" />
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
