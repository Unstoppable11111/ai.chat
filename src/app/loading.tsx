import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="container-shell min-h-[calc(100dvh-4.5rem)] py-8 md:py-12" aria-busy="true" aria-label="内容准备中">
      <div className="mb-8 space-y-3 border-b border-[var(--border-subtle)] pb-6">
        <Skeleton className="h-4 w-32 rounded-full" />
        <Skeleton className="h-9 w-64 max-w-full rounded-[10px]" />
        <Skeleton className="h-4 w-96 max-w-full rounded-[6px]" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-52 rounded-[20px]" />
        ))}
      </div>
    </div>
  );
}
