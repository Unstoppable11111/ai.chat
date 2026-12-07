import type { Metadata } from "next";
import { ExperimentPageFrame } from "@/components/shared/experiment-page-frame";
import { ZiweiAstrolabeVisual } from "@/components/ziwei/ziwei-astrolabe-visual";
import { ZiweiLoader } from "@/components/experiments/loaders/ziwei-loader";

export const metadata: Metadata = {
  title: "天纪紫微斗数 · AI 命盘精批与双人合盘全息系统",
  description:
    "融合倪海厦《天纪》易学体系与《紫微斗数全书》《骨髓赋》的紫微斗数排盘与 AI 命理批断平台。支持全国省市真太阳时校正、1986–1991 夏令时校准、本命/大限/流年四化飞星、双人合盘五步法、13 维全息断语及三大古籍原典检索。",
  alternates: { canonical: "/experiments/ziwei" },
};

export default function ZiweiPage() {
  return (
    <ExperimentPageFrame
      theme="oriental"
      breadcrumbs={[
        { label: "首页", href: "/" },
        { label: "创意实验室", href: "/experiments" },
        { label: "天纪 · 紫微斗数" },
      ]}
      kicker="Oriental Astronomical Studio · 《天纪》三合心法与金标准盘引擎"
      title="天纪 · 紫微斗数全息命盘与 AI 宗师批断"
      subtitle="将现代东方天文星盘几何与古典数理法度结合：内置全国经度真太阳时与均时差推算、1986–1991 夏令时提醒、本命/大限/流年四化叠层、双人五步合盘及三大古籍全文检索。"
      metrics={[
        { label: "历法与真太阳时", value: "正月初一换年 · NOAA 均时差" },
        { label: "三方四正推演", value: "本命 / 大限 / 流年四化" },
        { label: "AI 宗师批断", value: "游客 3 次体验 · 登录畅享" },
      ]}
      heroRightSlot={<ZiweiAstrolabeVisual />}
    >
      <ZiweiLoader />
    </ExperimentPageFrame>
  );
}
