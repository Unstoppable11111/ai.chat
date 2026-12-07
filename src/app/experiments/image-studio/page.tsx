import type { Metadata } from "next";
import { ExperimentPageFrame } from "@/components/shared/experiment-page-frame";
import { ImageStudioLoader } from "@/components/experiments/loaders/image-studio-loader";

export const metadata: Metadata = {
  title: "AI 创意视觉工坊 · 双通道 FLUX 极速生图负载均衡",
  description:
    "结合本站专线、Cloudflare Workers AI 与 Pollinations.ai 的多通道高可用 AI 生图工坊。支持多风格预览、画幅比例控制、故障自动容灾降级与画廊管理。",
  alternates: { canonical: "/experiments/image-studio" },
};

export default function ImageStudioPage() {
  return (
    <ExperimentPageFrame
      theme="studio"
      breadcrumbs={[
        { label: "首页", href: "/" },
        { label: "创意实验室", href: "/experiments" },
        { label: "AI 创意视觉工坊" },
      ]}
      kicker="Premium AI Creative Studio · FLUX & 多引擎智能调度"
      title="AI 创意视觉工坊"
      subtitle="为视觉概念、产品海报与风格探索打造的生成式创意工作台。内置本站专线、Cloudflare Workers AI 与 Pollinations 智能负载均衡与自动容灾切换。"
      metrics={[
        { label: "推理引擎矩阵", value: "本站专线 · CF Workers AI · FLUX" },
        { label: "每日体验配额", value: "每人每日 3 张（0 点重置）" },
        { label: "容灾能力", value: "双通道轮询与毫秒级自动故障切换" },
      ]}
    >
      <ImageStudioLoader />
    </ExperimentPageFrame>
  );
}
