"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, Clapperboard, Layers, Cpu, Zap, ArrowRight, RotateCw } from "lucide-react";
import { WORKFLOW_INSPIRATIONS, type WorkflowInspiration } from "@/data/workflow-inspirations";

interface WorkflowIntroProps {
  onSelectPreset?: (prompt: string, genre: string, style: string) => void;
}

const INITIAL_INSPIRATIONS = WORKFLOW_INSPIRATIONS.slice(0, 4);

function getRandomInspirations(count = 4): WorkflowInspiration[] {
  const array = [...WORKFLOW_INSPIRATIONS];
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array.slice(0, count);
}

export const WorkflowIntro = React.memo(function WorkflowIntro({ onSelectPreset }: WorkflowIntroProps) {
  const [inspirations, setInspirations] = useState<WorkflowInspiration[]>(INITIAL_INSPIRATIONS);
  const [isRotating, setIsRotating] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setInspirations(getRandomInspirations(4));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleRefresh = () => {
    setIsRotating(true);
    setInspirations(getRandomInspirations(4));
    setTimeout(() => setIsRotating(false), 400);
  };

  return (
    <div className="rounded-[10px] border border-white/10 border-t-[3px] border-t-[#38BDF8] bg-[#111114] p-5 md:p-6">
      <div className="space-y-5">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-[6px] border border-white/10 bg-[#0D0D10] px-3 py-1 text-xs font-mono text-[#38BDF8]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>工业级内容流水线 · 电影级视觉分镜与角色立绘</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F4F5]">
            自动化小说与 AI 视频分镜流式工作台
          </h1>

          <p className="max-w-3xl text-sm text-[#A1A1AA] leading-relaxed">
            将初始灵感转化为网文全案与电影级分镜：涵盖世界观细纲 Bible、连续正文级联、主角立绘海报、可灵/Runway 分镜 Prompt、去 AI 味短句精修与云端书架绑定。
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="flex items-center gap-2.5 rounded-[8px] border border-white/[0.08] bg-[#0D0D10] p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#18181C] border border-white/10 text-[#38BDF8]">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#F4F4F5]">上下文接力</p>
              <p className="text-xs text-[#A1A1AA] truncate">事实滚动记忆</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-[8px] border border-white/[0.08] bg-[#0D0D10] p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#18181C] border border-white/10 text-[#38BDF8]">
              <Clapperboard className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#F4F4F5]">电影级分镜</p>
              <p className="text-xs text-[#A1A1AA] truncate">中英视频 Prompt</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-[8px] border border-white/[0.08] bg-[#0D0D10] p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#18181C] border border-white/10 text-[#38BDF8]">
              <Zap className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#F4F4F5]">去 AI 味短句</p>
              <p className="text-xs text-[#A1A1AA] truncate">15字短句精修</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-[8px] border border-white/[0.08] bg-[#0D0D10] p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#18181C] border border-white/10 text-[#38BDF8]">
              <Cpu className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#F4F4F5]">云端书架绑定</p>
              <p className="text-xs text-[#A1A1AA] truncate">多小说持久化</p>
            </div>
          </div>
        </div>

        <div className="pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#F4F4F5]">
                100+ 爆款赛道灵感库（点击载入设定）
              </span>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#18181C] border border-white/10 text-[#F4F4F5] hover:border-white/25 text-xs font-medium cursor-pointer"
              title="换一批爆款灵感"
            >
              <RotateCw
                className={`w-3.5 h-3.5 transition-transform duration-300 ${isRotating ? "rotate-180 text-[#38BDF8]" : ""}`}
                aria-hidden="true"
              />
              <span>换一批灵感</span>
            </button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {inspirations.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset?.(preset.prompt, preset.genre, preset.style)}
                className="group relative flex flex-col justify-between rounded-[8px] border border-white/[0.08] bg-[#0D0D10] p-3.5 text-left hover:border-white/20 hover:bg-[#18181C] cursor-pointer"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-[4px] bg-[#18181C] border border-white/10 px-2 py-0.5 text-[11px] font-medium text-[#38BDF8]">
                      {preset.genre}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA] group-hover:text-[#38BDF8]" aria-hidden="true" />
                  </div>
                  <h2 className="text-xs font-semibold text-[#F4F4F5]">{preset.title}</h2>
                  <p className="line-clamp-2 text-xs text-[#A1A1AA] leading-relaxed">{preset.prompt}</p>
                </div>
                <div className="mt-2.5 pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#A1A1AA]">
                  <span className="truncate max-w-[150px]">{preset.protagonist}</span>
                  <span className="text-[#38BDF8] font-medium">载入 →</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});
