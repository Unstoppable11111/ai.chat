import Link from "next/link";
import { cn } from "@/lib/utils";

type ButtonLinkProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[8px] px-4 py-2.5 text-sm font-medium transition-colors",
        variant === "primary" &&
          "bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] hover:opacity-90 font-semibold",
        variant === "secondary" &&
          "border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)]",
        variant === "ghost" && "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
        className,
      )}
    >
      {children}
    </Link>
  );
}
