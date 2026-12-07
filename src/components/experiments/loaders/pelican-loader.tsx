"use client";

import dynamic from "next/dynamic";
import { InlineStageLoading } from "@/components/shared/state-views";

const PelicanArenaDynamic = dynamic(
  () =>
    import("@/components/experiments/pelican-arena").then(
      (m) => m.PelicanArena
    ),
  {
    ssr: false,
    loading: () => (
      <InlineStageLoading
        label="正在装载跨模型 SVG 盲测舞台…"
        heightClass="h-[560px]"
      />
    ),
  }
);

export function PelicanLoader() {
  return <PelicanArenaDynamic />;
}
