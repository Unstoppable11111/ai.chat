import { Skeleton } from "@/components/ui/skeleton";

export default function MarketLoading() {
  return (
    <div className="max-w-[1440px] mx-auto pt-6 pb-20 px-4 sm:px-6 lg:px-8 space-y-5" aria-busy="true" aria-label="量化终端加载中">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-5 rounded-[12px] bg-[var(--surface-card)] border border-[var(--border-default)]">
        <div className="space-y-2">
          <Skeleton className="h-6 w-80 max-w-full rounded-[6px]" />
          <Skeleton className="h-4 w-64 max-w-full rounded-[4px]" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-8 w-28 rounded-[6px]" />
          <Skeleton className="h-8 w-24 rounded-[6px]" />
          <Skeleton className="h-8 w-24 rounded-[6px]" />
        </div>
      </div>

      <Skeleton className="h-24 w-full rounded-[12px]" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 rounded-[12px]" />
        ))}
      </div>

      <Skeleton className="h-80 w-full rounded-[12px]" />
    </div>
  );
}
