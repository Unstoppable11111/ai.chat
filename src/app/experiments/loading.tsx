import { Skeleton } from "@/components/ui/skeleton";

export default function ExperimentsLoading() {
  return (
    <div className="container-shell py-8 md:py-12" aria-busy="true" aria-label="实验室框架加载">
      <div className="mb-8 space-y-3 border-b border-[var(--border-subtle)] pb-6">
        <Skeleton className="h-3.5 w-36 rounded-full" />
        <Skeleton className="h-9 w-72 max-w-full rounded-[10px]" />
        <Skeleton className="h-4 w-[30rem] max-w-full rounded-[6px]" />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Skeleton className="h-[300px] rounded-[24px] lg:col-span-7" />
        <Skeleton className="h-[300px] rounded-[24px] lg:col-span-5" />
      </div>
    </div>
  );
}
