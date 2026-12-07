import type { Metadata } from "next";
import { ExperimentPageFrame } from "@/components/shared/experiment-page-frame";
import { GestureLoader } from "@/components/gesture/gesture-loader";

export const metadata: Metadata = {
  title: "3D 粒子流与手势多模态交互系统 · Chen Tech Studio",
  description:
    "高吞吐 WebGL 3D 粒子场与移动端全触控/桌面摄像头手势交互系统。包含星系星云、量子心动、双螺旋DNA、超新星等形态变幻与音频律动。",
  alternates: { canonical: "/gesture" },
};

export default function GesturePage() {
  return (
    <ExperimentPageFrame
      theme="gesture"
      breadcrumbs={[
        { label: "首页", href: "/" },
        { label: "创意技术实验室", href: "/experiments" },
        { label: "3D 手势粒子空间" },
      ]}
      kicker="空间交互视觉 · WEBGL & MULTIMODAL"
      title="3D 粒子场与手势多模态空间"
      subtitle="采用按需动态加载与单次 WebGL 上下文架构，在星云、量子心动、土星光环、双螺旋 DNA 等 6 种数学形态间弹性迁跃。支持触控/鼠标引力场与可选前置摄像头手势识别。"
      metrics={[
        { label: "粒级分级", value: "3,500 – 10,000 自适应" },
        { label: "音画驱动", value: "Web Audio 实时频谱分析" },
        { label: "权限策略", value: "仅点击开启相机 · 触控兜底" },
      ]}
    >
      <GestureLoader />
    </ExperimentPageFrame>
  );
}
