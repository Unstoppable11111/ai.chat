"use client";

import dynamic from "next/dynamic";
import { InlineStageLoading } from "@/components/shared/state-views";

const GeoDetectiveDynamic = dynamic(
  () =>
    import("@/components/experiments/geo-detective-game").then(
      (m) => m.GeoDetectiveGame
    ),
  {
    ssr: false,
    loading: () => (
      <InlineStageLoading
        label="正在加载地理侦探矢量海图…"
        heightClass="h-[580px]"
      />
    ),
  }
);

export function GeoDetectiveLoader() {
  return <GeoDetectiveDynamic />;
}
