"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Sparkles, Zap, BrainCircuit, Lock } from "lucide-react";
import { CHAT_MODELS } from "./chat-types";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth/auth-provider";

interface ModelSelectorProps {
  selectedModel: string;
  onSelect: (modelId: string) => void;
  disabled?: boolean;
  align?: "left" | "right";
}

const MODEL_ICONS: Record<string, typeof Sparkles> = {
  spark: Zap,
  lumen: Sparkles,
  nova: BrainCircuit,
};

const MODEL_TAGS: Record<string, string> = {
  spark: "默认极速",
  lumen: "日常推荐",
  nova: "站长专享",
};

export function ModelSelector({
  selectedModel,
  onSelect,
  disabled = false,
  align = "left",
}: ModelSelectorProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [alertMsg, setAlertMsg] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const isAdmin = Boolean(
    user && (user.username?.toLowerCase() === "chen" || user.username?.toLowerCase().startsWith("chen"))
  );

  const current = CHAT_MODELS.find((m) => m.id === selectedModel) || CHAT_MODELS[0];
  const CurrentIcon = MODEL_ICONS[current.id] || Sparkles;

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

  const handleModelClick = (modelId: string, adminOnly?: boolean) => {
    if (adminOnly && !isAdmin) {
      setAlertMsg("Nova 新星为超级管理员 chen 专享推理核心，当前账户仅支持预览，无法体验。");
      setTimeout(() => setAlertMsg(""), 3500);
      return;
    }
    onSelect(modelId);
    setIsOpen(false);
    setAlertMsg("");
  };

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
            : "bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
        )}
      >
        <CurrentIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent-tech)]" />
        <span className="font-semibold tracking-tight">{current.name}</span>
        <ChevronDown
          className={cn(
            "h-3 w-3 text-[var(--text-muted)] transition-transform duration-150 shrink-0",
            isOpen && "rotate-180 text-[var(--text-primary)]"
          )}
        />
      </button>

      {isOpen && (
        <div
          className={cn(
            "absolute bottom-full mb-2 z-50 w-72 sm:w-80 rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-1.5 shadow-[var(--shadow-panel)]",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          <div className="px-2.5 py-1.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
              STUDIO CORES // 智能核心
            </span>
            <span className="text-[10px] font-mono text-[var(--accent-tech)] font-semibold">
              {isAdmin ? "超管权限激活" : "标准账户"}
            </span>
          </div>

          {alertMsg && (
            <div className="mx-1 mt-1 p-2 rounded-[8px] bg-[var(--quant-up)]/10 border border-[var(--quant-up)]/25 text-[var(--quant-up)] text-[11px] leading-relaxed">
              {alertMsg}
            </div>
          )}

          <div className="mt-1 space-y-1">
            {CHAT_MODELS.map((model) => {
              const isSelected = model.id === current.id;
              const Icon = MODEL_ICONS[model.id] || Sparkles;
              const tag = MODEL_TAGS[model.id];
              const isLocked = Boolean(model.adminOnly && !isAdmin);

              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => handleModelClick(model.id, model.adminOnly)}
                  className={cn(
                    "w-full text-left p-2.5 rounded-[8px] transition-colors flex items-start gap-2.5 cursor-pointer group",
                    isSelected
                      ? "bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-default)]"
                      : isLocked
                      ? "opacity-70 hover:bg-[var(--surface-recessed)] text-[var(--text-muted)] cursor-not-allowed"
                      : "hover:bg-[var(--surface-recessed)] text-[var(--text-secondary)]"
                  )}
                >
                  <div
                    className={cn(
                      "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px]",
                      isSelected
                        ? "bg-[var(--surface-elevated)] text-[var(--accent-tech)]"
                        : "bg-[var(--surface-recessed)] text-[var(--text-muted)] group-hover:text-[var(--text-primary)]"
                    )}
                  >
                    {isLocked ? <Lock className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold tracking-tight text-[var(--text-primary)]">{model.name}</span>
                      {tag && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-[4px] bg-[var(--surface-recessed)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                          {tag}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug line-clamp-1">
                      {isLocked ? "仅超管 chen 账户可体验，普通账户仅供查看" : model.desc}
                    </p>
                  </div>

                  {isSelected && <Check className="h-4 w-4 text-[var(--accent-tech)] shrink-0 mt-1" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
