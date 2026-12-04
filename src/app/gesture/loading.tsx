import { Skeleton } from "@/components/ui/skeleton";

export default function GestureLoading() {
  return (
    <div className="container-shell py-10 md:py-14" aria-busy="true" aria-label="手势空间加载中">
      <div className="mb-6 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--accent-tech)] border-t-transparent" />
        <span>正在加载 3D 手势空间…</span>
      </div>
      <Skeleton className="h-[460px] w-full rounded-[16px]" />
    </div>
  );
}
