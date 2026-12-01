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

  // 点击外部自动关闭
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
      {/* 触发按钮：胶囊圆角，微透光泽，现代科技感 */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-1.5 text-xs font-mono font-medium px-3 py-1.5 rounded-full border transition-all cursor-pointer select-none shadow-2xs focus-visible:outline-2 focus-visible:outline-[#38BDF8]",
          isOpen
            ? "bg-[#18181C] text-[#F4F4F5] border-white/20 shadow-xs"
            : "bg-[#111114] text-[#A1A1AA] border-white/10 hover:bg-[#0D0D10] hover:border-white/15 hover:text-[#F4F4F5]"
        )}
      >
        <CurrentIcon className={cn("h-3.5 w-3.5 shrink-0", isOpen ? "text-[#F4F4F5]" : "text-[#F4F4F5]")} />
        <span className="font-semibold tracking-tight">{current.name}</span>
        <ChevronDown
          className={cn(
            "h-3 w-3 text-[#A1A1AA] transition-transform duration-200 shrink-0",
            isOpen && "rotate-180 text-[#F4F4F5]"
          )}
        />
      </button>

      {/* 浮动菜单：毛玻璃卡片，向上弹出，避免遮挡输入区 */}
      {isOpen && (
        <div
          className={cn(
            "absolute bottom-full mb-2 z-50 w-72 sm:w-80 rounded-2xl border border-white/10 bg-[#111114] backdrop-blur-xl p-1.5 shadow-xl transition-all animate-in fade-in zoom-in-95 duration-150",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          <div className="px-2.5 py-1.5 border-b border-white/10 flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#A1A1AA]">
              STUDIO CORES // 智能核心
            </span>
            <span className="text-[10px] font-mono text-[#F4F4F5] font-semibold">
              {isAdmin ? "超管权限激活" : "标准账户"}
            </span>
          </div>

          {alertMsg && (
            <div className="mx-1 mt-1 p-2 rounded-xl bg-[#F43F5E]/[0.06] border border-[#F43F5E]/20 text-[#F43F5E] text-[11px] leading-relaxed animate-in fade-in">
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
                    "w-full text-left p-2.5 rounded-xl transition-all flex items-start gap-2.5 cursor-pointer group",
                    isSelected
                      ? "bg-[#18181C] text-[#F4F4F5] border border-white/15"
                      : isLocked
                      ? "opacity-75 hover:bg-[#0D0D10] text-[#A1A1AA] cursor-not-allowed"
                      : "hover:bg-[#0D0D10] text-[#D4D4D8]"
                  )}
                >
                  <div
                    className={cn(
                      "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg shadow-2xs",
                      isSelected
                        ? "bg-[#18181C] text-[#F4F4F5] shadow-xs"
                        : isLocked
                        ? "bg-[#111114] border border-white/10 text-[#D4D4D8]"
                        : "bg-[#0D0D10] text-[#A1A1AA] group-hover:text-[#F4F4F5]"
                    )}
                  >
                    {isLocked ? <Lock className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold tracking-tight">{model.name}</span>
                      {tag && (
                        <span
                          className={cn(
                            "text-[9px] font-mono px-1.5 py-0.2 rounded-md",
                            isLocked
                              ? "bg-[#111114] text-[#D4D4D8] border border-white/10"
                              : "bg-[#18181C] text-[#F4F4F5]"
                          )}
                        >
                          {tag}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#A1A1AA] mt-0.5 leading-snug line-clamp-1">
                      {isLocked ? "仅超管 chen 账户可体验，普通账户仅供查看" : model.desc}
                    </p>
                  </div>

                  {isSelected && <Check className="h-4 w-4 text-[#F4F4F5] shrink-0 mt-1" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}