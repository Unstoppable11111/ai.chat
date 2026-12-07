"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

import { cn } from "@/lib/utils";

type CopyButtonProps = {
  value: string;
  label?: string;
  className?: string;
};

export function CopyButton({ value, label = "复制提示词", className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        "inline-flex items-center gap-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)] cursor-pointer transition-colors",
        className
      )}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[var(--status-live)]" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
      )}
      <span>{copied ? "已复制" : label}</span>
    </button>
  );
}
