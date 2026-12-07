"use client";

import dynamic from "next/dynamic";
import { InlineStageLoading } from "@/components/shared/state-views";

const GestureSystemDynamic = dynamic(
  () =>
    import("@/components/gesture/gesture-system").then(
      (m) => m.GestureSystem
    ),
  {
    ssr: false,
    loading: () => (
      <InlineStageLoading
        label="正在按需装载 Three.js 3D 粒子引擎…"
        heightClass="h-[580px]"
      />
    ),
  }
);

export function GestureLoader() {
  return <GestureSystemDynamic />;
}
