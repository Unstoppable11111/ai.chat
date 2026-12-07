import { Skeleton } from "@/components/ui/skeleton";

export default function GestureLoading() {
  return (
    <div className="container-shell py-8 md:py-12" aria-busy="true" aria-label="空间交互视窗准备中">
      <div className="mb-6 space-y-3 border-b border-[var(--border-subtle)] pb-6">
        <Skeleton className="h-3.5 w-40 rounded-full" />
        <Skeleton className="h-9 w-64 max-w-full rounded-[10px]" />
      </div>
      <Skeleton className="h-[540px] w-full rounded-[24px]" />
    </div>
  );
}
