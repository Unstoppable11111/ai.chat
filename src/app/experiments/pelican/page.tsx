import type { Metadata } from "next";
import { ExperimentPageFrame } from "@/components/shared/experiment-page-frame";
import { PelicanLoader } from "@/components/experiments/loaders/pelican-loader";

export const metadata: Metadata = {
  title: "鹈鹕骑车 · AI 跨模型趣味盲测竞技场",
  description:
    "同一个高难度 SVG 动画 Prompt『鹈鹕骑车』下，国内外 5 大顶尖大模型（DeepSeek、Kimi、GPT、星河、Grok）的代码与动效大乱斗。",
  alternates: { canonical: "/experiments/pelican" },
};

export default function PelicanPage() {
  return (
    <ExperimentPageFrame
      theme="arena"
      breadcrumbs={[
        { label: "首页", href: "/" },
        { label: "创意技术实验室", href: "/experiments" },
        { label: "鹈鹕骑车竞技场" },
      ]}
      kicker="AI 创意基准测评 · THE PELICAN BENCHMARK"
      title="鹈鹕骑车 · AI 跨模型盲测竞技场"
      subtitle="同一组高难度 SVG 矢量动画提示词，让 5 款前沿模型同场演绎生物结构与曲柄机械连杆。支持五模懒加载画廊、1v1 匿名盲测翻牌与完整工程规格对照。"
      metrics={[
        { label: "参赛模型", value: "5 款前沿大模型作品" },
        { label: "隔离沙箱", value: "严格 allow-scripts 沙盒" },
        { label: "盲测记录", value: "本地胜率与勋章累计" },
      ]}
    >
      <PelicanLoader />
    </ExperimentPageFrame>
  );
}
