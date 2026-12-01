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
        "inline-flex items-center justify-center rounded-[6px] px-4 py-2.5 text-sm font-medium transition-colors",
        variant === "primary" &&
          "bg-[#F4F4F5] text-[#09090B] hover:bg-white font-semibold",
        variant === "secondary" &&
          "border border-white/10 bg-[#18181C] text-[#F4F4F5] hover:border-white/20",
        variant === "ghost" && "text-[#A1A1AA] hover:text-[#F4F4F5]",
        className,
      )}
    >
      {children}
    </Link>
  );
}
