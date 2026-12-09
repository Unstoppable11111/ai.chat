import type { Metadata } from "next";
import { ExperimentPageFrame } from "@/components/shared/experiment-page-frame";
import { GodsEyeLoader } from "@/components/experiments/loaders/gods-eye-loader";

export const metadata: Metadata = {
  title: "上帝之眼 · 全球空间数字孪生控制台",
  description:
    "基于 CesiumJS 与多源 4K 高清卫星遥感（Bing 航拍、Esri 影像、高德实景与国家天地图）构建的三维数字孪生地球控制台，支持全球地名飞抵定位与经纬度高度态势感知。",
  alternates: { canonical: "/experiments/gods-eye" },
};

export default function GodsEyePage() {
  return (
    <ExperimentPageFrame
      theme="spatial"
      breadcrumbs={[
        { label: "首页", href: "/" },
        { label: "创意实验室", href: "/experiments" },
        { label: "上帝之眼 3D" },
      ]}
      kicker="Global Spatial Digital Twin · CesiumJS 3D Engine"
      title="上帝之眼 · 全球空间数字孪生控制台"
      subtitle="围绕三维数字地球打造的高精遥感观测台。点击启动后按需加载 Cesium 引擎以保证首屏秒开，支持微软 Bing 4K 航拍、Esri 遥感、高德与国家天地图影像无缝切换。"
      metrics={[
        { label: "卫星影像源", value: "Bing · Esri · 高德 · 天地图" },
        { label: "交互定位", value: "全球地名检索 · 一键飞抵" },
        { label: "性能调度", value: "点击启动 · 按需渲染零空转" },
      ]}
    >
      <GodsEyeLoader />
    </ExperimentPageFrame>
  );
}
