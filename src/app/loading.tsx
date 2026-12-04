import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="container-shell py-10 md:py-14" aria-busy="true" aria-label="页面加载中">
      <div className="mb-8 space-y-3">
        <Skeleton className="h-6 w-36 rounded-[8px]" />
        <Skeleton className="h-9 w-72 max-w-full rounded-[8px]" />
        <Skeleton className="h-4 w-96 max-w-full rounded-[6px]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div
            key={item}
            className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-20 rounded-[6px]" />
              <Skeleton className="h-6 w-6 rounded-full" />
            </div>
            <Skeleton className="h-6 w-4/5 rounded-[6px]" />
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-full rounded-[4px]" />
              <Skeleton className="h-3.5 w-5/6 rounded-[4px]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
