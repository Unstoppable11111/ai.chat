import { Skeleton } from "@/components/ui/skeleton";

export default function WorkflowLoading() {
  return (
    <div className="container-shell py-10 md:py-14" aria-busy="true" aria-label="工作流加载中">
      <div className="mb-6 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--accent-tech)] border-t-transparent" />
        <span>正在进入创作工作台…</span>
      </div>
      <div className="space-y-4">
        <Skeleton className="h-9 w-72 max-w-full rounded-[8px]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-40 rounded-[12px]" />
          ))}
        </div>
      </div>
    </div>
  );
}
