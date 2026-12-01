"use client";

import React from "react";
import { motion } from "motion/react";
import {
  CheckCircle2,
  Circle,
  Loader2,
  AlertCircle,
  BookOpen,
  FileText,
  Clapperboard,
  Scissors,
  FileSpreadsheet,
  RotateCcw,
} from "lucide-react";

export type StepStatus = "idle" | "running" | "completed" | "error";

export interface StepItem {
  id: string;
  name: string;
  description: string;
  status: StepStatus;
  detail?: string;
}

interface PipelineStepperProps {
  steps: StepItem[];
  currentStepIndex: number;
  onRetry?: () => void;
  isRunning: boolean;
}

const STEP_ICONS: Record<string, React.ElementType> = {
  step_1_bible: BookOpen,
  step_2_chapters: FileText,
  step_3_video_prompts: Clapperboard,
  step_4_polish: Scissors,
  step_5_pitch: FileSpreadsheet,
};

export function PipelineStepper({
  steps,
  currentStepIndex,
  onRetry,
  isRunning,
}: PipelineStepperProps) {
  return (
    <div className="rounded-[10px] border border-white/10 bg-[#111114] p-4 sm:p-5">
      <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          {isRunning && (
            <span className="inline-flex h-2 w-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
          )}
          <div>
            <h2 className="text-sm font-semibold text-[#F4F4F5]">工业化流水线节点</h2>
            <p className="text-xs text-[#A1A1AA]">五大标准生产环节自动化接力</p>
          </div>
        </div>
        {steps.some((s) => s.status === "error") && (
          <button
            type="button"
            onClick={onRetry}
            className="flex items-center gap-1 rounded-[6px] bg-[#F43F5E]/12 border border-[#F43F5E]/30 px-2.5 py-1 text-xs font-medium text-[#F43F5E] hover:bg-[#F43F5E]/20 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>重试</span>
          </button>
        )}
      </div>

      <div className="relative mt-4 space-y-4">
        <div className="absolute left-[17px] top-3 bottom-3 w-0.5 bg-white/10 -z-0 overflow-hidden rounded-full">
          <motion.div
            className="w-full bg-[#38BDF8] origin-top"
            initial={{ height: "0%" }}
            animate={{
              height: `${Math.min(
                100,
                Math.round(
                  (steps.filter((s) => s.status === "completed").length / Math.max(1, steps.length - 1)) * 100
                )
              )}%`,
            }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        {steps.map((step, idx) => {
          const Icon = STEP_ICONS[step.id] || Circle;
          const isCurrent = idx === currentStepIndex && step.status === "running";

          return (
            <div key={step.id} className="relative z-10 flex items-start gap-3">
              <div className="shrink-0 pt-0.5">
                {step.status === "completed" ? (
                  <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#10B981]/15 border border-[#10B981]/35 text-[#10B981]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  </div>
                ) : step.status === "running" ? (
                  <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-[#38BDF8]">
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  </div>
                ) : step.status === "error" ? (
                  <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#F43F5E]/15 border border-[#F43F5E]/40 text-[#F43F5E]">
                    <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  </div>
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-white/10 bg-[#0D0D10] text-[#A1A1AA]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`text-xs font-semibold truncate ${
                      step.status === "running"
                        ? "text-[#38BDF8]"
                        : step.status === "completed"
                        ? "text-[#F4F4F5]"
                        : step.status === "error"
                        ? "text-[#F43F5E]"
                        : "text-[#A1A1AA]"
                    }`}
                  >
                    {step.name}
                  </p>
                  <span
                    className={`text-[11px] font-mono px-1.5 py-0.5 rounded-[4px] border shrink-0 ${
                      step.status === "completed"
                        ? "bg-[#10B981]/12 text-[#10B981] border-[#10B981]/30"
                        : step.status === "running"
                        ? "bg-[#38BDF8]/12 text-[#38BDF8] border-[#38BDF8]/30"
                        : step.status === "error"
                        ? "bg-[#F43F5E]/12 text-[#F43F5E] border-[#F43F5E]/30"
                        : "bg-[#0D0D10] text-[#A1A1AA] border-white/[0.06]"
                    }`}
                  >
                    {step.status === "completed"
                      ? "DONE"
                      : step.status === "running"
                      ? "RUN"
                      : step.status === "error"
                      ? "FAIL"
                      : isCurrent
                      ? "NEXT"
                      : "WAIT"}
                  </span>
                </div>
                <p className="text-xs text-[#A1A1AA] mt-0.5 line-clamp-1">{step.description}</p>

                {step.detail && step.status === "running" && (
                  <div className="mt-1.5 rounded-[6px] border border-[#38BDF8]/30 bg-[#0D0D10] px-2.5 py-1 text-xs text-[#38BDF8]">
                    <p className="truncate font-mono">{step.detail}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
