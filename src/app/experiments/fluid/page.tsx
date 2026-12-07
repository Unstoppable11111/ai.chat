import type { Metadata } from "next";
import { ExperimentPageFrame } from "@/components/shared/experiment-page-frame";
import { FluidLoader } from "@/components/experiments/loaders/fluid-loader";

export const metadata: Metadata = {
  title: "霓虹流体与粒子动力学实验室 · Creative Fluid Lab",
  description:
    "基于 Navier-Stokes 简化流体力学与粒子动力学方程的高性能 WebGL/Canvas 模拟实验室。支持触屏丝绸拖尾、涡流激发与多重霓虹配色。",
  alternates: { canonical: "/experiments/fluid" },
};

export default function FluidExperimentPage() {
  return (
    <ExperimentPageFrame
      theme="physics"
      breadcrumbs={[
        { label: "首页", href: "/" },
        { label: "创意技术实验室", href: "/experiments" },
        { label: "物理流体动力学" },
      ]}
      kicker="物理互动实验 · FLUID DYNAMICS"
      title="动态流体与物理粒子艺术画布"
      subtitle="基于涡度力场与阻尼扩散模型构建的实时 2D 流体画布。划动指尖或鼠标激发丝滑光带，调节粘度、涡流与光谱时画布状态将无缝保持，离屏时自动进入低功耗休眠。"
      metrics={[
        { label: "渲染与调度", value: "Retina DPR + 离屏休眠" },
        { label: "物理调节", value: "粘度 / 涡度 / 密度热更新" },
        { label: "粒子上限", value: "自适应 450–1,200 粒子" },
      ]}
    >
      <FluidLoader />
    </ExperimentPageFrame>
  );
}
