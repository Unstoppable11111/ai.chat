"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Cpu } from "lucide-react";
import { THINKING_LEVELS, type ThinkingLevelId } from "./chat-types";
import { cn } from "@/lib/utils";

interface ThinkingSelectorProps {
  selectedLevel: ThinkingLevelId;
  onSelect: (level: ThinkingLevelId) => void;
  disabled?: boolean;
}

export function ThinkingSelector({
  selectedLevel,
  onSelect,
  disabled = false,
}: ThinkingSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current = THINKING_LEVELS.find((l) => l.id === selectedLevel) || THINKING_LEVELS[0];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-1.5 text-xs font-mono font-medium px-3 py-1.5 rounded-[8px] border transition-colors cursor-pointer select-none",
          isOpen
            ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] border-[var(--border-hover)]"
            : current.id === "off"
            ? "bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-hover)]"
            : "bg-[var(--surface-elevated)] text-[var(--text-primary)] border-[var(--accent-tech)]/40 font-semibold"
        )}
        title="设置模型的思考推导深度 (Thinking Level)"
      >
        <Cpu className={cn("h-3.5 w-3.5 shrink-0", current.id !== "off" ? "text-[var(--accent-tech)]" : "text-[var(--text-muted)]")} />
        <span className="tracking-tight">{current.name}</span>
        <ChevronDown
          className={cn(
            "h-3 w-3 text-[var(--text-muted)] transition-transform duration-150 shrink-0",
            isOpen && "rotate-180 text-[var(--text-primary)]"
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute bottom-full mb-2 left-0 z-50 w-64 rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-1.5 shadow-[var(--shadow-panel)]">
          <div className="px-2.5 py-1.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
              THINKING LEVEL // 思考档位
            </span>
            <span className="text-[10px] font-mono text-[var(--accent-tech)] font-semibold">原生支持</span>
          </div>

          <div className="mt-1 space-y-1">
            {THINKING_LEVELS.map((level) => {
              const isSelected = level.id === current.id;

              return (
                <button
                  key={level.id}
                  type="button"
                  onClick={() => {
                    onSelect(level.id);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full text-left p-2 rounded-[8px] transition-colors flex items-center justify-between cursor-pointer",
                    isSelected
                      ? "bg-[var(--surface-card)] text-[var(--text-primary)] font-medium border border-[var(--border-subtle)]"
                      : "hover:bg-[var(--surface-recessed)] text-[var(--text-secondary)]"
                  )}
                >
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">{level.name}</div>
                    <div className="text-[10px] text-[var(--text-muted)]">{level.desc}</div>
                  </div>
                  {isSelected && <Check className="h-3.5 w-3.5 text-[var(--accent-tech)] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
