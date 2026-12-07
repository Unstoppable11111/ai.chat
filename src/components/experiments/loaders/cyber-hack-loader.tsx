"use client";

import dynamic from "next/dynamic";
import { InlineStageLoading } from "@/components/shared/state-views";

const CyberHackDynamic = dynamic(
  () =>
    import("@/components/experiments/cyber-hack-terminal").then(
      (m) => m.CyberHackTerminal
    ),
  {
    ssr: false,
    loading: () => (
      <InlineStageLoading
        label="正在载入本地沙盒终端…"
        heightClass="h-[580px]"
      />
    ),
  }
);

export function CyberHackLoader() {
  return <CyberHackDynamic />;
}
