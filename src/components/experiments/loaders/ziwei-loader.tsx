"use client";

import dynamic from "next/dynamic";
import { InlineStageLoading } from "@/components/shared/state-views";

const ZiweiStudioDynamic = dynamic(
  () => import("@/components/experiments/ziwei-studio").then((m) => m.ZiweiStudio),
  {
    ssr: false,
    loading: () => (
      <InlineStageLoading
        label="正在校验天纪星盘与真太阳时引擎…"
        heightClass="h-[520px]"
      />
    ),
  }
);

export function ZiweiLoader() {
  return <ZiweiStudioDynamic />;
}
