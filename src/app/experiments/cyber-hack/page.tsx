import type { Metadata } from "next";
import { ExperimentPageFrame } from "@/components/shared/experiment-page-frame";
import { CyberHackLoader } from "@/components/experiments/loaders/cyber-hack-loader";

export const metadata: Metadata = {
  title: "赛博朋克黑客渗透模拟器 · Cyber Hack Simulator",
  description:
    "拟真赛博黑客终端与网络攻防沙盒。包含端口扫描、缓冲区溢出利用、加密哈希解密游戏、全息矩阵数字雨与 CRT 显像管声效反馈。",
  alternates: { canonical: "/experiments/cyber-hack" },
};

export default function CyberHackPage() {
  return (
    <ExperimentPageFrame
      theme="terminal"
      breadcrumbs={[
        { label: "首页", href: "/" },
        { label: "创意技术实验室", href: "/experiments" },
        { label: "黑客攻防模拟终端" },
      ]}
      kicker="交互沙盒模拟 · SECURITY SANDBOX"
      title="CRT 黑客渗透演练终端"
      subtitle="克制的军工级交互终端美学，结合 Web Audio 合成提示音与可交互节点拓扑状态面板。所有扫描、探测与渗透演练均在本地浏览器沙盒内模拟完成，不涉及任何真实网络请求。"
      metrics={[
        { label: "运行环境", value: "纯本地前端沙盒模拟" },
        { label: "交互模块", value: "CLI + 节点拓扑 + 追踪雷达" },
        { label: "音效合成", value: "Web Audio API 零素材驱动" },
      ]}
    >
      <CyberHackLoader />
    </ExperimentPageFrame>
  );
}
