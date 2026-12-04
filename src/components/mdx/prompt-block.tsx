import { Children, isValidElement, type ReactNode } from "react";
import { CopyButton } from "@/components/ui/copy-button";

type PromptBlockProps = {
  title?: string;
  prompt?: string;
  children?: ReactNode;
};

function extractText(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") {
        return String(child);
      }

      if (isValidElement<{ children?: ReactNode }>(child)) {
        return extractText(child.props.children);
      }

      return "";
    })
    .join("")
    .trim();
}

export function PromptBlock({
  title = "提示词学习资料",
  prompt,
  children,
}: PromptBlockProps) {
  const content = (typeof prompt === "string" ? prompt : extractText(children)).trim();

  return (
    <div className="my-6 rounded-[12px] border border-[var(--accent-tech)]/25 bg-[var(--accent-tech)]/5 p-5">
      <div className="mb-3 flex items-center justify-between gap-4">
        <p className="text-xs font-mono uppercase tracking-[0.18em] text-[var(--accent-tech)]">
          {title}
        </p>
        <CopyButton value={content} />
      </div>
      <pre className="overflow-x-auto whitespace-pre-wrap rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-recessed)] p-4 text-sm font-mono leading-relaxed text-[var(--text-primary)]">
        {content}
      </pre>
    </div>
  );
}
