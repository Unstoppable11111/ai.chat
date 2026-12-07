"use client";

import dynamic from "next/dynamic";
import { InlineStageLoading } from "@/components/shared/state-views";

const GodsEyeConsoleDynamic = dynamic(
  () => import("@/components/experiments/gods-eye-console").then((m) => m.GodsEyeConsole),
  {
    ssr: false,
    loading: () => (
      <InlineStageLoading
        dark
        label="正在准备 3D 空间数字孪生控制台…"
        heightClass="h-[640px]"
      />
    ),
  }
);

export function GodsEyeLoader() {
  return <GodsEyeConsoleDynamic />;
}
