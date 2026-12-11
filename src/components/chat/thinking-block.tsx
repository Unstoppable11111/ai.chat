'use client';

import { useState } from 'react';
import { Brain, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ThinkingBlockProps {
  reasoningContent?: string;
  isThinking?: boolean;
  className?: string;
}

export function ThinkingBlock({
  reasoningContent,
  isThinking = false,
  className,
}: ThinkingBlockProps) {
  const [userCollapsed, setUserCollapsed] = useState(false);
  const isExpanded = isThinking ? true : !userCollapsed;

  if (!reasoningContent && !isThinking) {
    return null;
  }

  return (
    <div
      className={cn(
        'mb-3 overflow-hidden rounded-[14px] border border-[var(--border-subtle)] border-l-2 border-l-[var(--accent-gold)] bg-[var(--surface-ivory)] text-xs transition-colors',
        className
      )}
    >
      <button
        type="button"
        onClick={() => setUserCollapsed((prev) => !prev)}
        className="flex w-full cursor-pointer select-none items-center justify-between px-3.5 py-2.5 text-left text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-recessed)]/70"
      >
        <div className="flex items-center gap-2">
          {isThinking ? (
            <div className="flex items-center gap-1.5 text-[var(--accent-tech)] font-medium">
              <Brain className="h-4 w-4 animate-pulse shrink-0" />
              <span>正在深度思考中...</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[var(--text-secondary)] font-medium">
              <Brain className="h-4 w-4 text-[var(--accent-tech)] shrink-0" />
              <span>已完成深度思考</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
          <span>{isExpanded ? '收起' : '展开'}</span>
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 transition-transform duration-150',
              !isExpanded && '-rotate-90'
            )}
          />
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-[var(--border-subtle)] px-3.5 py-2.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
          {reasoningContent ? (
            <div className="max-h-[360px] overflow-y-auto whitespace-pre-wrap font-mono text-[12.5px] select-text">
              {reasoningContent}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[var(--text-muted)] py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-tech)] animate-pulse" />
              <span>思考组织中...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
