"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion-config";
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
  const completedCount = steps.filter((s) => s.status === "completed").length;
  const totalCount = steps.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const reduceMotion = useReducedMotion();

  return (
    <div className="rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-[var(--shadow-soft)]">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          {isRunning && (
            <span className="inline-flex h-2 w-2 rounded-full bg-[var(--status-live)] animate-pulse" aria-hidden="true" />
          )}
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">生产阶段与审核节点</h2>
            <p className="text-xs text-[var(--text-secondary)]">五大标准生产环节自动化接力</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-[6px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
            {completedCount}/{totalCount} · {progressPct}%
          </span>
          {steps.some((s) => s.status === "error") && (
            <button
              type="button"
              onClick={onRetry}
              className="flex items-center gap-1 rounded-[6px] bg-[var(--quant-up)]/12 border border-[var(--quant-up)]/30 px-2.5 py-1 text-xs font-medium text-[var(--quant-up)] hover:bg-[var(--quant-up)]/20 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>重试</span>
            </button>
          )}
        </div>
      </div>

      {/* 总体阶段进度条 */}
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-recessed)] border border-[var(--border-subtle)]">
        <motion.div
          className="h-full origin-left bg-[var(--accent-tech)]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progressPct / 100 }}
          transition={{ duration: reduceMotion ? 0 : MOTION_DURATION.base, ease: MOTION_EASE.standard }}
        />
      </div>

      <div className="relative mt-4 space-y-4">
        <div className="absolute left-[17px] top-3 bottom-3 w-0.5 bg-[var(--border-subtle)] -z-0 overflow-hidden rounded-full">
          <motion.div
            className="w-full bg-[var(--accent-tech)] origin-top"
            initial={{ height: "0%" }}
            animate={{
              height: `${Math.min(
                100,
                Math.round(
                  (completedCount / Math.max(1, totalCount - 1)) * 100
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
                  <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[var(--quant-down)]/15 border border-[var(--quant-down)]/35 text-[var(--quant-down)]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  </div>
                ) : step.status === "running" ? (
                  <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[var(--accent-tech)]/15 border border-[var(--accent-tech)]/40 text-[var(--accent-tech)]">
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  </div>
                ) : step.status === "error" ? (
                  <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[var(--quant-up)]/15 border border-[var(--quant-up)]/40 text-[var(--quant-up)]">
                    <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  </div>
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-secondary)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`text-xs font-semibold truncate ${
                      step.status === "running"
                        ? "text-[var(--accent-tech)]"
                        : step.status === "completed"
                        ? "text-[var(--text-primary)]"
                        : step.status === "error"
                        ? "text-[var(--quant-up)]"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {step.name}
                  </p>
                  <span
                    className={`text-[11px] font-mono px-1.5 py-0.5 rounded-[5px] border shrink-0 ${
                      step.status === "completed"
                        ? "bg-[var(--quant-down)]/12 text-[var(--quant-down)] border-[var(--quant-down)]/30"
                        : step.status === "running"
                        ? "bg-[var(--accent-tech)]/12 text-[var(--accent-tech)] border-[var(--accent-tech)]/30"
                        : step.status === "error"
                        ? "bg-[var(--quant-up)]/12 text-[var(--quant-up)] border-[var(--quant-up)]/30"
                        : "bg-[var(--surface-recessed)] text-[var(--text-muted)] border-[var(--border-subtle)]"
                    }`}
                  >
                    {step.status === "completed"
                      ? "已审核"
                      : step.status === "running"
                      ? "生成中"
                      : step.status === "error"
                      ? "异常"
                      : isCurrent
                      ? "待执行"
                      : "队列中"}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-1">{step.description}</p>

                {step.detail && step.status === "running" && (
                  <div className="mt-1.5 rounded-[6px] border border-[var(--accent-tech)]/30 bg-[var(--surface-recessed)] px-2.5 py-1 text-xs text-[var(--accent-tech)]">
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
