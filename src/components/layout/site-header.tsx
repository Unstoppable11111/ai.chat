"use client";

import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import {
  Command,
  Hand,
  Menu,
  Sparkles,
  X,
  User,
  LogOut,
  ChevronDown,
  TrendingUp,
  Bot,
  Trophy,
  BookOpen,
  Globe2,
  FlaskConical,
  Droplets,
  Terminal,
  Users,
  Compass,
  ArrowRight,
} from "lucide-react";
import { navigation, siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth/auth-provider";

const PRIMARY_NAV_HREFS = ["/", "/market", "/workflow", "/chat", "/build-log", "/projects"];
const MOBILE_NAV_HREFS = ["/", "/market", "/workflow", "/chat", "/build-log", "/projects", "/news", "/about"];

const EXPERIMENT_ITEMS = [
  {
    href: "/experiments/ziwei",
    title: "天纪 · 紫微斗数",
    badge: "AI 命盘/合盘",
    desc: "倪海厦《天纪》排盘、双人合盘与古籍库",
    icon: Compass,
  },
  {
    href: "/experiments/image-studio",
    title: "AI 生图工坊",
    badge: "FLUX 极速",
    desc: "Cloudflare & Pollinations 智能双通道",
    icon: Sparkles,
  },
  {
    href: "/experiments/gods-eye",
    title: "上帝之眼",
    badge: "3D 遥感",
    desc: "Cesium 4K 全球遥感与态势感知",
    icon: Globe2,
  },
  {
    href: "/experiments/fluid",
    title: "霓虹流体",
    badge: "物理动力学",
    desc: "触控丝绸光束与流体涡流画布",
    icon: Droplets,
  },
  {
    href: "/experiments/cyber-hack",
    title: "赛博黑客终端",
    badge: "攻防渗透",
    desc: "拟真命令行节点漏洞爆破与数字雨",
    icon: Terminal,
  },
  {
    href: "/experiments/ai-town",
    title: "AI 智能小镇",
    badge: "像素沙盒",
    desc: "NPC 居民自主漫游八卦与全镇广播",
    icon: Users,
  },
  {
    href: "/experiments/geo-detective",
    title: "地理大侦探",
    badge: "街景探案",
    desc: "实景环境勘查与世界地图插旗竞猜",
    icon: Compass,
  },
  {
    href: "/gesture",
    title: "手势互动",
    badge: "视觉跟踪",
    desc: "摄像头手掌张开与拳头力场粒子",
    icon: Hand,
  },
  {
    href: "/experiments/pelican",
    title: "鹈鹕盲测",
    badge: "ARENA",
    desc: "大语言模型性能双盲对抗竞技",
    icon: Trophy,
  },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const { user, isLoading, openAuthModal, logout } = useAuth();
  const [isVisible, setIsVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [experimentsOpen, setExperimentsOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const experimentsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (experimentsMenuRef.current && !experimentsMenuRef.current.contains(e.target as Node)) {
        setExperimentsOpen(false);
      }
    }
    if (userMenuOpen || experimentsOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [userMenuOpen, experimentsOpen]);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const currentScrollY = window.scrollY;
      if (currentScrollY > 72) {
        if (currentScrollY - lastScrollY > 8) {
          setIsVisible(false);
        } else if (lastScrollY - currentScrollY > 8) {
          setIsVisible(true);
        }
      } else {
        setIsVisible(true);
      }
      lastScrollY = currentScrollY;
    };
    const handleScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setMobileMenuOpen(false);
      setUserMenuOpen(false);
      setExperimentsOpen(false);
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [pathname]);

  const isExperimentActive = pathname.startsWith("/experiments") || pathname.startsWith("/gesture");

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-[#09090B]/88 backdrop-blur-md transition-transform duration-200",
          !isVisible && !mobileMenuOpen ? "-translate-y-full" : "translate-y-0"
        )}
      >
        <div className="container-shell">
          <div className="flex h-14 min-w-0 items-center justify-between gap-2 sm:gap-3">
            {/* Brand */}
            <HoverPrefetchLink href="/" className="flex min-w-0 shrink items-center gap-2.5 group">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-white/10 bg-[#111114] text-[#F4F4F5] group-hover:border-white/20">
                <Terminal className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="whitespace-nowrap text-xs font-semibold tracking-[0.14em] text-[#F4F4F5] sm:text-sm">
                    {siteConfig.title}
                  </p>
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-[4px] border border-white/10 bg-[#111114] px-1.5 py-0.5 font-mono text-[11px] leading-none text-[#A1A1AA]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
                    v6.0
                  </span>
                </div>
              </div>
            </HoverPrefetchLink>

            {/* Desktop Primary Navigation (6 Core Items + Lab Dropdown) */}
            <nav className="hidden shrink-0 items-center gap-1 xl:flex" aria-label="主导航">
              {navigation
                .filter((item) => PRIMARY_NAV_HREFS.includes(item.href))
                .map((item) => {
                  const active =
                    item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);

                  return (
                    <HoverPrefetchLink
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "relative inline-flex shrink-0 whitespace-nowrap items-center justify-center rounded-[6px] px-3 py-1.5 text-[13px] font-medium transition-colors",
                        active
                          ? "bg-[#18181C] text-[#F4F4F5] border border-white/[0.14]"
                          : "text-[#A1A1AA] border border-transparent hover:bg-[#111114] hover:text-[#F4F4F5]"
                      )}
                    >
                      <span>{item.label}</span>
                    </HoverPrefetchLink>
                  );
                })}

              {/* 极客工坊下拉菜单 */}
              <div className="relative" ref={experimentsMenuRef}>
                <button
                  type="button"
                  onClick={() => setExperimentsOpen(!experimentsOpen)}
                  className={cn(
                    "inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-[13px] font-medium transition-colors cursor-pointer border",
                    experimentsOpen || isExperimentActive
                      ? "bg-[#18181C] text-[#F4F4F5] border-white/[0.14]"
                      : "text-[#A1A1AA] border-transparent hover:bg-[#111114] hover:text-[#F4F4F5]"
                  )}
                  aria-expanded={experimentsOpen}
                  aria-label="极客工坊实验导航"
                >
                  <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
                  <span>极客工坊</span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-[#A1A1AA] transition-transform duration-150",
                      experimentsOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {experimentsOpen && (
                    <motion.div
                      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0, y: 4 }}
                      transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute left-1/2 -translate-x-1/2 mt-2 w-80 rounded-[12px] border border-white/[0.14] bg-[#18181C] p-2 shadow-[0_12px_32px_rgba(0,0,0,0.55)] z-50"
                    >
                      <div className="px-2.5 py-1.5 border-b border-white/[0.06] mb-1.5 flex items-center justify-between">
                        <span className="text-xs font-mono text-[#A1A1AA] uppercase tracking-wider">
                          极客工坊 (9款交互实验)
                        </span>
                        <HoverPrefetchLink
                          href="/experiments"
                          onClick={() => setExperimentsOpen(false)}
                          className="text-xs font-medium text-[#38BDF8] hover:underline flex items-center gap-0.5"
                        >
                          <span>全部</span>
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </HoverPrefetchLink>
                      </div>

                      <div className="space-y-1 max-h-[380px] overflow-y-auto no-scrollbar">
                        {EXPERIMENT_ITEMS.map((exp) => {
                          const Icon = exp.icon;
                          return (
                            <HoverPrefetchLink
                              key={exp.href}
                              href={exp.href}
                              onClick={() => setExperimentsOpen(false)}
                              className="flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] border border-transparent hover:bg-[#111114] hover:border-white/10 transition-colors group"
                            >
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-[#0D0D10] border border-white/10 text-[#A1A1AA] group-hover:text-[#F4F4F5]">
                                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-[#F4F4F5] truncate">
                                    {exp.title}
                                  </span>
                                  <span className="text-[11px] font-mono text-[#A1A1AA] bg-[#0D0D10] border border-white/[0.06] px-1.5 py-0.5 rounded-[4px] shrink-0">
                                    {exp.badge}
                                  </span>
                                </div>
                                <p className="text-xs text-[#A1A1AA] truncate mt-0.5">{exp.desc}</p>
                              </div>
                            </HoverPrefetchLink>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </nav>

            {/* Right Utility Cluster */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex h-9 shrink-0 items-center gap-1.5 rounded-[6px] border border-white/10 bg-[#111114] px-2 sm:px-3 text-xs font-medium text-[#F4F4F5] hover:border-white/20 hover:bg-[#18181C] cursor-pointer"
                    aria-label={`用户菜单: ${user.username}`}
                    aria-expanded={userMenuOpen}
                    title={user.username}
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-[4px] bg-[#F4F4F5] text-[11px] font-bold text-[#09090B] uppercase">
                      {user.username.slice(0, 1)}
                    </span>
                    <span className="hidden sm:inline max-w-[96px] truncate font-mono text-xs text-[#F4F4F5]">
                      {user.username}
                    </span>
                    <ChevronDown
                      className={cn(
                        "hidden sm:inline h-3.5 w-3.5 text-[#A1A1AA] transition-transform duration-150",
                        userMenuOpen && "rotate-180"
                      )}
                      aria-hidden="true"
                    />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-[12px] border border-white/[0.14] bg-[#18181C] p-2 shadow-[0_12px_32px_rgba(0,0,0,0.55)] z-50 text-xs">
                      <div className="px-3 py-2.5 rounded-[8px] bg-[#111114] border border-white/[0.06] mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#F4F4F5] text-xs font-bold text-[#09090B] uppercase">
                            {user.username.slice(0, 1)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-[#F4F4F5] truncate font-mono text-sm leading-tight">
                              {user.username}
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
                              <span className="text-xs text-[#A1A1AA]">专属工作台资产已同步</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="py-1 space-y-0.5">
                        <HoverPrefetchLink
                          href="/workflow"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center justify-between px-2.5 py-2 rounded-[6px] text-[#F4F4F5] hover:bg-[#111114] transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <BookOpen className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
                            <span>小说与分镜工作流</span>
                          </span>
                          <span className="text-[11px] font-mono text-[#A1A1AA]">书架</span>
                        </HoverPrefetchLink>
                        <HoverPrefetchLink
                          href="/market"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center justify-between px-2.5 py-2 rounded-[6px] text-[#F4F4F5] hover:bg-[#111114] transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <TrendingUp className="h-3.5 w-3.5 text-[#F43F5E]" aria-hidden="true" />
                            <span>量化投研与风控看板</span>
                          </span>
                          <span className="text-[11px] font-mono text-[#F43F5E]">实盘</span>
                        </HoverPrefetchLink>
                        <HoverPrefetchLink
                          href="/chat"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center justify-between px-2.5 py-2 rounded-[6px] text-[#F4F4F5] hover:bg-[#111114] transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <Bot className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                            <span>贾维斯 AI 记忆对话</span>
                          </span>
                          <span className="text-[11px] font-mono text-[#A1A1AA]">记忆</span>
                        </HoverPrefetchLink>
                        <HoverPrefetchLink
                          href="/experiments/ziwei"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center justify-between px-2.5 py-2 rounded-[6px] text-[#F4F4F5] hover:bg-[#111114] transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <Compass className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
                            <span>天纪 · 紫微斗数</span>
                          </span>
                          <span className="text-[11px] font-mono text-[#A1A1AA]">命盘</span>
                        </HoverPrefetchLink>
                        <HoverPrefetchLink
                          href="/experiments/image-studio"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center justify-between px-2.5 py-2 rounded-[6px] text-[#F4F4F5] hover:bg-[#111114] transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <Sparkles className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
                            <span>AI 生图工坊</span>
                          </span>
                          <span className="text-[11px] font-mono text-[#A1A1AA]">FLUX</span>
                        </HoverPrefetchLink>
                      </div>

                      <div className="mt-1.5 pt-1.5 border-t border-white/[0.06]">
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            setUserMenuOpen(false);
                            await logout();
                            if (pathname.startsWith("/market")) {
                              window.location.assign("/market");
                            } else {
                              window.location.reload();
                            }
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-2 rounded-[6px] text-[#F43F5E] hover:bg-[#F43F5E]/10 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>退出登录</span>
                          </span>
                          <span className="text-[11px] font-mono text-[#F43F5E]">注销</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : isLoading ? (
                <div className="h-9 w-9 sm:w-24 rounded-[6px] bg-[#111114] animate-pulse border border-white/10 shrink-0" />
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[6px] bg-[#F4F4F5] px-2.5 sm:px-3 text-xs font-semibold text-[#09090B] hover:bg-white cursor-pointer"
                  title="登录 / 注册"
                  aria-label="登录或注册"
                >
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">登录 / 注册</span>
                </button>
              )}

              {/* Ctrl+K Search Trigger */}
              <button
                type="button"
                className="flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[6px] border border-white/10 bg-[#0D0D10] px-2.5 sm:px-3 text-xs text-[#A1A1AA] hover:border-white/20 hover:text-[#F4F4F5] cursor-pointer"
                onClick={() => window.dispatchEvent(new CustomEvent("open-command-menu"))}
                aria-label="打开搜索菜单"
                title="搜索与快捷指令 (Ctrl+K)"
              >
                <Command className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline font-medium">检索</span>
                <kbd className="hidden rounded-[4px] border border-white/10 bg-[#18181C] px-1.5 py-0.5 font-mono text-[11px] leading-none text-[#A1A1AA] sm:inline">
                  Ctrl K
                </kbd>
              </button>

              {/* Mobile Drawer Toggle */}
              <button
                type="button"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-white/10 bg-[#111114] text-[#F4F4F5] hover:border-white/20 xl:hidden cursor-pointer"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? "关闭导航" : "展开导航"}
                aria-expanded={mobileMenuOpen}
                aria-controls="site-navigation"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div
              id="site-navigation"
              className="mb-3 max-h-[78dvh] overflow-y-auto rounded-[12px] border border-white/[0.12] bg-[#111114] p-3 shadow-[0_12px_32px_rgba(0,0,0,0.55)] xl:hidden"
            >
              <div className="mb-3">
                <p className="px-2 py-1 text-xs font-mono text-[#A1A1AA] uppercase tracking-wider">
                  全站主导航
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {navigation
                    .filter((item) => MOBILE_NAV_HREFS.includes(item.href))
                    .map((item) => {
                      const active = pathname === item.href;
                      return (
                        <HoverPrefetchLink
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cn(
                            "flex items-center min-h-[40px] rounded-[6px] px-3 py-2 text-xs font-medium transition-colors border",
                            active
                              ? "bg-[#18181C] text-[#F4F4F5] border-white/20 font-semibold"
                              : "bg-[#0D0D10] border-white/[0.06] text-[#A1A1AA] hover:text-[#F4F4F5]"
                          )}
                        >
                          {item.label}
                        </HoverPrefetchLink>
                      );
                    })}
                </div>
              </div>

              <div className="mb-3 pt-2.5 border-t border-white/[0.06]">
                <div className="flex items-center justify-between px-2 py-1 mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <FlaskConical className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                    <p className="text-xs font-mono text-[#A1A1AA] uppercase tracking-wider">
                      极客工坊 (9款实验)
                    </p>
                  </div>
                  <HoverPrefetchLink
                    href="/experiments"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-xs text-[#38BDF8] font-medium hover:underline flex items-center gap-0.5"
                  >
                    <span>全部</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </HoverPrefetchLink>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {EXPERIMENT_ITEMS.map((exp) => {
                    const Icon = exp.icon;
                    return (
                      <HoverPrefetchLink
                        key={exp.href}
                        href={exp.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between min-h-[40px] rounded-[6px] px-2.5 py-2 text-xs font-medium bg-[#0D0D10] text-[#F4F4F5] border border-white/[0.06] hover:border-white/15"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Icon className="h-3.5 w-3.5 text-[#A1A1AA] shrink-0" aria-hidden="true" />
                          <span className="truncate">{exp.title}</span>
                        </div>
                        <span className="text-[11px] font-mono text-[#A1A1AA] shrink-0 ml-2">
                          {exp.badge}
                        </span>
                      </HoverPrefetchLink>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2.5 border-t border-white/[0.06]">
                {user ? (
                  <div className="flex items-center justify-between px-3 py-2 bg-[#0D0D10] rounded-[6px] border border-white/10">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F4F4F5] text-[#09090B] text-xs font-bold shrink-0">
                        {user.username.slice(0, 1)}
                      </span>
                      <span className="font-mono text-xs text-[#F4F4F5] truncate">
                        {user.username}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        setMobileMenuOpen(false);
                        await logout();
                        if (pathname.startsWith("/market")) {
                          window.location.assign("/market");
                        } else {
                          window.location.reload();
                        }
                      }}
                      className="text-xs text-[#F43F5E] flex items-center gap-1 px-2 py-1 hover:underline cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>退出</span>
                    </button>
                  </div>
                ) : isLoading ? (
                  <div className="h-10 w-full rounded-[6px] bg-[#0D0D10] animate-pulse" />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal("login");
                    }}
                    className="w-full min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 rounded-[6px] bg-[#F4F4F5] hover:bg-white text-[#09090B] font-semibold text-xs cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>登录 / 注册账号</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs xl:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}
