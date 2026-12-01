"use client";

import React, { useState, useSyncExternalStore } from "react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { AnimatePresence, motion } from "motion/react";
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  Film,
  Layers,
  Wand2,
  FileSpreadsheet,
  Zap,
  Play,
  CheckCircle2,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Reveal } from "@/components/shared/reveal";

const emptySubscribe = () => () => {};

const PIPELINE_STEPS = [
  {
    step: "01",
    name: "设定集与人物卡",
    en: "Story Bible & Cards",
    desc: "全景世界观、三幕式伏笔链与高辨识度人物小传",
    icon: BookOpen,
    accent: "text-[#171717] border-[#171717]/20 bg-[#F5F5F5]/75",
  },
  {
    step: "02",
    name: "长篇连续正文递推",
    en: "Context Cascading Engine",
    desc: "15字短句白描、去AI机械味与剧情冲突递进",
    icon: Wand2,
    accent: "text-[#404040] border-[#404040]/20 bg-[#FAFAFA]",
  },
  {
    step: "03",
    name: "主角立绘与电影封面",
    en: "Cinematic Visuals",
    desc: "融合主人公与核心场景的商业级海报与立绘资产",
    icon: Layers,
    accent: "text-[#262626] border-[#F5F5F5] bg-[#FFFFFF]",
  },
  {
    step: "04",
    name: "专业影视分镜脚本",
    en: "AI Video Storyboard",
    desc: "景别运镜、灯光色彩与可灵/Runway高精度Prompt",
    icon: Film,
    accent: "text-[#FFFFFF] border-[#0A0A0A] bg-[#0A0A0A]",
  },
  {
    step: "05",
    name: "爆款提案与商业包装",
    en: "Pitch Note & Strategy",
    desc: "对标爆款、核心受众痛点与付费卡点结构分析",
    icon: FileSpreadsheet,
    accent: "text-[#D71018] border-[#D71018]/20 bg-[#D71018]/[0.07]",
  },
];

export function WorkflowPreview() {
  const [activeStep, setActiveStep] = useState(0);
  const { user } = useAuth();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  return (
    <section className="container-shell py-12 md:py-20 relative overflow-hidden">
      {/* 极简冷灰与雾绿氛围装饰 */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[500px] h-[500px] bg-[radial-gradient(closest-side,rgba(245,245,245,0.45),transparent)] pointer-events-none" />

      {/* 头部标题与行动引导 */}
      <Reveal className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 relative z-10">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAFAFA] border border-[#404040]/20 text-[#404040] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#404040]" />
              <span>工业级内容生产线 · 自动化小说 & AI 视频分镜工作流</span>
            </div>
            {mounted && user && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F5]/70 border border-[#171717]/20 text-[#171717] text-[11px] font-mono font-medium">
                <UserCheck className="w-3 h-3 text-[#171717]" />
                <span>创作者已就绪: {user.username}</span>
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#0A0A0A]">
            从一句话灵感，到商业爆款全套数字资产
          </h2>
          <p className="text-sm text-[#737373] max-w-2xl leading-relaxed">
            告别传统网文作坊与断章瓶颈。内置去 AI 味文笔精修、自动连续上下文级联、多小说书架与人物立绘，开启电影级工业化创作纪元。
          </p>
        </div>

        <HoverPrefetchLink
          href="/workflow"
          className="shimmer-beam inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#404040] hover:bg-[#0A0A0A] text-[#FFFFFF] text-xs sm:text-sm font-bold shadow-[0_8px_20px_rgba(0,0,0,0.18)] hover:scale-[1.02] transition-all shrink-0 cursor-pointer"
        >
          <Play className="w-4 h-4 fill-[#FFFFFF] text-[#FFFFFF]" />
          <span>{mounted && user ? "进入专属创作者工作台" : "立即体验工业化工作流"}</span>
          <ArrowRight className="w-4 h-4 text-[#FFFFFF]" />
        </HoverPrefetchLink>
      </Reveal>

      {/* 五大标准生产环节卡片流 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-10 relative z-10">
        {PIPELINE_STEPS.map((item, idx) => {
          const Icon = item.icon;
          const isSelected = activeStep === idx;
          return (
            <Reveal key={item.step} delay={idx * 0.06}>
              <div
                onClick={() => setActiveStep(idx)}
                className={`group h-full p-5 rounded-3xl border transition-all duration-300 cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                  isSelected
                    ? "bg-[#FFFFFF] border-[#0A0A0A] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.18)] -translate-y-1.5"
                    : "bg-[#FFFFFF]/92 border-[#EAEAEA] hover:bg-[#FFFFFF] hover:border-[#171717]/35 hover:-translate-y-1"
                }`}
              >
                {/* 顶部环节标号与图标 */}
                <div className="flex items-center justify-between mb-4">
                  <span className={`font-mono text-xs font-black transition-colors ${isSelected ? "text-[#0A0A0A]" : "text-[#737373] group-hover:text-[#171717]"}`}>
                    {item.step}
                  </span>
                  <div className={`p-2 rounded-xl border ${item.accent} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                {/* 标题与描述 */}
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-[#0A0A0A] transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-[11px] font-mono text-[#404040]">{item.en}</p>
                  <p className="text-xs text-[#262626] leading-relaxed mt-2">{item.desc}</p>
                </div>

                {/* 底部活跃弹簧指示条 */}
                <div className="mt-4 h-1 w-full rounded-full bg-[#FAFAFA] overflow-hidden relative">
                  {isSelected && (
                    <motion.div
                      layoutId="workflow-preview-step-bar"
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0A0A0A] via-[#171717] to-[#22C55E]"
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    />
                  )}
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>

      {/* 实时工作流动态视窗预览 (Interactive Showcase) */}
      <Reveal delay={0.12} className="rounded-3xl border border-[#404040] bg-gradient-to-br from-[#0A0A0A] via-[#0C2126] to-[#1D303A] p-6 sm:p-8 text-[#FFFFFF] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.34)] relative overflow-hidden z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* 左侧：示例小说卡片与视觉资产 */}
          <div className="lg:col-span-4 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF]/12 border border-[#FFFFFF]/30 text-xs text-[#FFFFFF] font-mono">
              <Zap className="w-3.5 h-3.5 text-[#FFFFFF]" />
              <span>当前孵化范例 · 高能都市叙事</span>
            </div>

            <h4 className="text-xl sm:text-2xl font-black text-[#FFFFFF] tracking-tight">
              《微观时间倒流三秒》
            </h4>

            <p className="text-xs text-[#F5F5F5]/85 leading-relaxed">
              急诊外科医生觉醒时间倒流能力，在医院深处无意撞破跨国药企活体克隆惊天阴谋。
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[#F5F5F5] text-[11px] font-medium border border-white/15">
                都市异能
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[#F5F5F5] text-[11px] font-medium border border-white/15">
                电影质感
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[#F5F5F5] text-[11px] font-medium border border-white/15">
                微观时间回溯
              </span>
            </div>

            {/* 核心亮点 checklist */}
            <div className="space-y-2 pt-3 text-xs text-[#F5F5F5]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#FFFFFF] shrink-0" />
                <span>自动生成契合主角人设与主场景的电影级封面</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#FFFFFF] shrink-0" />
                <span>支持单章定向微调与角色立绘资产按需生成</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#FFFFFF] shrink-0" />
                <span>个人专属书架多小说并行绑定与云端持久化</span>
              </div>
            </div>
          </div>

          {/* 右侧：高精度终端预览视窗 */}
          <div className="lg:col-span-8 rounded-2xl bg-[#07161A]/90 border border-[#404040]/80 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#D71018]/75" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#FFFFFF]/75" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#22C55E]/75" />
                <span className="ml-2 text-xs font-mono text-[#F5F5F5]/75">
                  pipeline-stream://chapter-1/de-ai-polished
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#22C55E]/10 text-[#F5F5F5] border border-[#22C55E]/30">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
                SSE 极速推流中
              </span>
            </div>

            {/* 正文片段 */}
            <div className="font-mono text-xs sm:text-sm text-[#F5F5F5] leading-relaxed space-y-2">
              <p className="text-[#FFFFFF] font-bold">
                【第一章 暴雨急救室的倒流指针】
              </p>
              <p className="text-[#D4D4D4]">
                窗外暴雨如注，救护车刺耳的警笛划破长夜。心电监护仪尖锐的直线警报响起，病人的血压已跌破临界点。
              </p>
              <p className="text-[#D4D4D4]/85">
                林渊深吸一口气，指尖银白色纳米手术刀微微下压。就在止血钳滑脱的刹那，他眼中掠过一抹冷冽微光——
              </p>
              <p className="text-[#FFFFFF] font-semibold pl-3 border-l-2 border-[#FFFFFF]">
                &ldquo;时间倒流，三秒。&rdquo;
              </p>
              <p className="text-[#D4D4D4]/85">
                世界瞬间凝滞，飞溅的血珠诡异倒退回血管，监护仪波形重新跳动。而在手术室紧闭的透视窗外，一个身穿黑色防化服的阴冷身影，正将一管标有&ldquo;第VII号长生原液&rdquo;的药剂迅速收入金属箱……
              </p>
            </div>

            {/* 分镜代码块展示 */}
            <AnimatePresence mode="wait">
              <motion.div
                key={PIPELINE_STEPS[activeStep].step}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="p-3.5 rounded-xl bg-[#0A0A0A] border border-[#404040] text-[11px] font-mono text-[#F5F5F5] flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="text-[#F5F5F5]/70">
                    # [{PIPELINE_STEPS[activeStep].step} {PIPELINE_STEPS[activeStep].name}]：
                  </span>
                  <span className="text-[#FFFFFF]">
                    {" "}
                    {PIPELINE_STEPS[activeStep].en} · {PIPELINE_STEPS[activeStep].desc}
                  </span>
                </div>
                <HoverPrefetchLink
                  href="/workflow"
                  className="text-xs text-[#FFFFFF] hover:text-[#FFFFFF] font-bold flex items-center gap-1 shrink-0"
                >
                  <span>探索全部章节</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </HoverPrefetchLink>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
