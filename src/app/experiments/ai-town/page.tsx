import type { Metadata } from "next";
import { ExperimentPageFrame } from "@/components/shared/experiment-page-frame";
import { AITownLoader } from "@/components/experiments/loaders/ai-town-loader";

export const metadata: Metadata = {
  title: "AI 智能体虚拟小镇 · Generative Agents Town",
  description:
    "受斯坦福 AI Town 启发的自主智能体沙盒。NPC 居民自主漫游、工作、偶遇八卦与社交，玩家可以上帝视角观察或亲自走进小镇交谈互动。",
  alternates: { canonical: "/experiments/ai-town" },
};

export default function AITownPage() {
  return (
    <ExperimentPageFrame
      theme="town"
      breadcrumbs={[
        { label: "首页", href: "/" },
        { label: "创意技术实验室", href: "/experiments" },
        { label: "AI 智能体虚拟小镇" },
      ]}
      kicker="多智能体沙盒 · GENERATIVE AGENTS"
      title="AI 智能体自主社交小镇"
      subtitle="支持缩放与平移的 960×600 逻辑世界沙盒。5 位性格各异的数字居民在建筑群间漫步、偶遇对话；你可随时选中任意居民展开私聊，或开启全镇大喇叭观察群体反应。"
      metrics={[
        { label: "仿真引擎", value: "Ref 零重建高频模拟循环" },
        { label: "世界交互", value: "缩放 / 平移 / 昼夜切换" },
        { label: "群体事件", value: "居民私聊 & 全镇广播扩散" },
      ]}
    >
      <AITownLoader />
    </ExperimentPageFrame>
  );
}
