"use client";

import { useSyncExternalStore } from "react";
import { ArrowRight, ArrowUpRight, Mail, ShieldCheck, UserCheck } from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { MotionSection } from "@/components/motion/studio-motion";
import { useAuth } from "@/components/auth/auth-provider";

const emptySubscribe = () => () => {};

export function StudioAboutContact() {
  const { user, openAuthModal } = useAuth();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  return (
    <section id="about" className="container-shell pt-6 pb-16 sm:pb-20">
      <MotionSection>
        <div className="obsidian-stage rounded-[28px] sm:rounded-[34px] p-7 sm:p-12 lg:p-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            {/* Left 7 Cols */}
            <div className="lg:col-span-7 space-y-6">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d4b47a]">
                04 — Studio &amp; Contact
              </p>

              <h2 className="text-2xl sm:text-4xl font-semibold leading-[1.24] tracking-[-0.025em] text-white [text-wrap:balance]">
                把复杂系统写成值得长久阅读的作品。
                <span className="mt-2 block font-editorial italic font-normal text-xl sm:text-2xl text-[#b6b9c2]">
                  Crafted for clarity, discipline, and continuous iteration.
                </span>
              </h2>

              <p className="max-w-2xl text-sm sm:text-[15px] leading-7 text-[#c8ccd6]">
                CHEN TECH STUDIO 并非静态简历或单一模板，而是一套持续演进的个人工程与数字创作体系——从量化交易风控、AI 影视制作流水线到交互式视觉实验，所有系统均真实运行并沉淀为可溯源的公开知识资产。
              </p>
            </div>

            {/* Right 5 Cols */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-[20px] border border-white/12 bg-white/[0.04] p-5 sm:p-6">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#9aa0ae]">
                  交流与合作联系
                </p>
                <a
                  href="mailto:chenyc0507@gmail.com"
                  className="group mt-3 flex items-center justify-between gap-2 text-base sm:text-lg font-medium text-white hover:text-[#d4b47a] transition-colors"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Mail className="h-4 w-4 shrink-0 text-[#9aa0ae] group-hover:text-[#d4b47a]" aria-hidden="true" />
                    <span className="truncate">chenyc0507@gmail.com</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </a>
              </div>

              <div className="divide-y divide-white/10 border-y border-white/10 text-sm">
                <HoverPrefetchLink
                  href="/about"
                  className="group flex items-center justify-between py-3 text-[#e4e6ec] hover:text-white transition-colors"
                >
                  <span>关于工作室与工程哲学</span>
                  <ArrowRight className="h-4 w-4 text-[#9aa0ae] transition-transform group-hover:translate-x-1 group-hover:text-white" aria-hidden="true" />
                </HoverPrefetchLink>
                <HoverPrefetchLink
                  href="/stack"
                  className="group flex items-center justify-between py-3 text-[#e4e6ec] hover:text-white transition-colors"
                >
                  <span>全栈技术栈与工具清单</span>
                  <ArrowRight className="h-4 w-4 text-[#9aa0ae] transition-transform group-hover:translate-x-1 group-hover:text-white" aria-hidden="true" />
                </HoverPrefetchLink>
                <HoverPrefetchLink
                  href="/prompts"
                  className="group flex items-center justify-between py-3 text-[#e4e6ec] hover:text-white transition-colors"
                >
                  <span>提示词工程与学习笔记</span>
                  <ArrowRight className="h-4 w-4 text-[#9aa0ae] transition-transform group-hover:translate-x-1 group-hover:text-white" aria-hidden="true" />
                </HoverPrefetchLink>
              </div>
            </div>
          </div>

          {/* Integrated Workspace Session Bar */}
          <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between text-xs sm:text-sm">
            {mounted && user ? (
              <>
                <div className="flex items-center gap-2.5 text-[#c8ccd6] min-w-0">
                  <UserCheck className="h-4 w-4 shrink-0 text-[#34d399]" aria-hidden="true" />
                  <span className="truncate">
                    已连接工作台账户{" "}
                    <strong className="font-mono text-white">{user.username}</strong>
                    {" "}· 实盘风控账本、5 日轮动池与云端小说书架已就绪
                  </span>
                </div>
                <HoverPrefetchLink
                  href="/market"
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full bg-[#f5f3ed] px-4 py-1.5 text-xs font-semibold text-[#14161c] hover:bg-white"
                >
                  <span>进入今日看板</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </HoverPrefetchLink>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2.5 text-[#a4a8b3]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#d4b47a]" aria-hidden="true" />
                  <span>
                    登录私有工作台即可启用个人持仓风控账本、独立 5 日轮动池、云端小说书架与长期记忆
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full bg-[#f5f3ed] px-4 py-1.5 text-xs font-semibold text-[#14161c] hover:bg-white cursor-pointer self-start sm:self-auto"
                >
                  <span>登录私有工作台</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </MotionSection>
    </section>
  );
}
