"use client";

import dynamic from "next/dynamic";
import { InlineStageLoading } from "@/components/shared/state-views";

const AITownDynamic = dynamic(
  () =>
    import("@/components/experiments/ai-town-canvas").then(
      (m) => m.AITownCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <InlineStageLoading
        label="正在构建 AI 智能体小镇…"
        heightClass="h-[580px]"
      />
    ),
  }
);

export function AITownLoader() {
  return <AITownDynamic />;
}
