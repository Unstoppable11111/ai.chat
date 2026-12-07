"use client";

import dynamic from "next/dynamic";
import { InlineStageLoading } from "@/components/shared/state-views";

const ImageStudioDynamic = dynamic(
  () => import("@/components/experiments/image-studio").then((m) => m.ImageStudio),
  {
    ssr: false,
    loading: () => (
      <InlineStageLoading
        label="正在初始化 AI 创意视觉工坊…"
        heightClass="h-[520px]"
      />
    ),
  }
);

export function ImageStudioLoader() {
  return <ImageStudioDynamic />;
}
