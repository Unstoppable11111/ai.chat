"use client";

import dynamic from "next/dynamic";
import { InlineStageLoading } from "@/components/shared/state-views";

const FluidLabDynamic = dynamic(
  () => import("@/components/experiments/fluid-lab").then((m) => m.FluidLab),
  {
    ssr: false,
    loading: () => (
      <InlineStageLoading
        label="正在初始化流体动力学画布…"
        heightClass="h-[580px]"
      />
    ),
  }
);

export function FluidLoader() {
  return <FluidLabDynamic />;
}
