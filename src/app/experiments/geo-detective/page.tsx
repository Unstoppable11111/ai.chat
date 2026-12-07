import type { Metadata } from "next";
import { ExperimentPageFrame } from "@/components/shared/experiment-page-frame";
import { GeoDetectiveLoader } from "@/components/experiments/loaders/geo-detective-loader";

export const metadata: Metadata = {
  title: "地理大侦探·街景寻踪 · Geo Detective",
  description:
    "风靡全球的 GeoGuessr 风格地理探案竞猜。通过植被、路标、太阳方位等线索在世界地图上插旗，计算公里误差并冲击最高得分！",
  alternates: { canonical: "/experiments/geo-detective" },
};

export default function GeoDetectivePage() {
  return (
    <ExperimentPageFrame
      theme="geo"
      breadcrumbs={[
        { label: "首页", href: "/" },
        { label: "创意技术实验室", href: "/experiments" },
        { label: "地理大侦探" },
      ]}
      kicker="空间探案竞猜 · GEOLOCATION PUZZLE"
      title="地理大侦探 · 全球街景寻踪"
      subtitle="通过建筑形制、植被气候、道路标志与日照方位研判线索，在等距圆柱投影世界海图上标定猜测坐标，系统将以 Haversine 大圆距离算法计算公里误差并评分。"
      metrics={[
        { label: "测距模型", value: "Haversine 地球大圆距离" },
        { label: "题库回合", value: "5 轮 · 满分 25,000 分" },
        { label: "投影系统", value: "全大洲矢量海图投影" },
      ]}
    >
      <GeoDetectiveLoader />
    </ExperimentPageFrame>
  );
}
