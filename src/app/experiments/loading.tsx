import { Skeleton } from "@/components/ui/skeleton";

export default function ExperimentsLoading() {
  return (
    <div className="container-shell py-10 md:py-14" aria-busy="true" aria-label="工坊加载中">
      <div className="mb-6 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--accent-tech)] border-t-transparent" />
        <span>正在进入工坊，资源加载中…</span>
      </div>
      <div className="space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-5 w-48 rounded-[8px]" />
          <Skeleton className="h-9 w-80 max-w-full rounded-[8px]" />
          <Skeleton className="h-4 w-[28rem] max-w-full rounded-[6px]" />
        </div>
        <Skeleton className="h-[420px] w-full rounded-[16px]" />
      </div>
    </div>
  );
}
