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
  Sun,
  Moon,
} from "lucide-react";
import { navigation, siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth/auth-provider";
import { useStudioTheme } from "@/components/shared/theme-provider";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const DESKTOP_NAV_ITEMS = [
  { href: "/market", label: "量化投研" },
  { href: "/workflow", label: "AI 工作流" },
  { href: "/projects", label: "项目案例" },
  { href: "/build-log", label: "技术期刊" },
  { href: "/chat", label: "AI 助手" },
  { href: "/about", label: "关于" },
] as const;

const MOBILE_NAV_HREFS = [
  "/",
  "/market",
  "/workflow",
  "/chat",
  "/build-log",
  "/projects",
  "/news",
  "/prompts",
  "/stack",
  "/about",
];

const EXPERIMENT_ITEMS = [
  {
    href: "/experiments/ziwei",
    title: "天纪 · 紫微斗数",
    badge: "星盘研判",
    desc: "倪海厦《天纪》排盘、双人合盘与古籍库",
    icon: Compass,
  },
  {
    href: "/experiments/image-studio",
    title: "AI 生图工坊",
    badge: "FLUX 双轨",
    desc: "Cloudflare & Pollinations 智能双通道",
    icon: Sparkles,
  },
  {
    href: "/experiments/gods-eye",
    title: "上帝之眼",
    badge: "3D 遥感",
    desc: "Cesium 3D 多源 4K 卫星遥感与态势大屏",
    icon: Globe2,
  },
  {
    href: "/experiments/fluid",
    title: "霓虹流体",
    badge: "动力学",
    desc: "触控丝绸光束与流体涡流画布",
    icon: Droplets,
  },
  {
    href: "/experiments/cyber-hack",
    title: "赛博渗透终端",
    badge: "命令行",
    desc: "拟真节点漏洞爆破与数字雨",
    icon: Terminal,
  },
  {
    href: "/experiments/ai-town",
    title: "AI 智能小镇",
    badge: "像素沙盒",
    desc: "NPC 居民自主漫游与全镇广播",
    icon: Users,
  },
  {
    href: "/experiments/geo-detective",
    title: "地理大侦探",
    badge: "街景探案",
    desc: "实景环境勘查与世界地图竞猜",
    icon: Compass,
  },
  {
    href: "/gesture",
    title: "手势互动空间",
    badge: "视觉跟踪",
    desc: "摄像头手掌张开与拳头力场粒子",
    icon: Hand,
  },
  {
    href: "/experiments/pelican",
    title: "鹈鹕竞技场",
    badge: "模型盲测",
    desc: "5 大模型 SVG 动画双盲对抗评测",
    icon: Trophy,
  },
] as const;

function StudioMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2.25"
        y="2.25"
        width="19.5"
        height="19.5"
        rx="5.5"
        stroke="currentColor"
        strokeWidth="1.4"
        opacity="0.24"
      />
      <path
        d="M15.8 8.35A5.4 5.4 0 1 0 15.8 15.65"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="15.8" cy="12" r="1.45" fill="var(--accent-tech)" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const { user, isLoading, openAuthModal, logout } = useAuth();
  const { toggleTheme } = useStudioTheme();
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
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
      setIsScrolled(currentScrollY > 16);
      if (currentScrollY > 96) {
        if (currentScrollY - lastScrollY > 10) {
          setIsVisible(false);
        } else if (lastScrollY - currentScrollY > 10) {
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
    handleScroll();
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
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        isScrolled
          ? "glass-chrome shadow-[0_1px_0_rgba(17,19,24,0.04)]"
          : "bg-[var(--surface-canvas)]/75 backdrop-blur-md border-b border-transparent",
        !isVisible && !mobileMenuOpen ? "-translate-y-full" : "translate-y-0"
      )}
    >
      <div className="container-shell">
        <div className="flex h-16 min-w-0 items-center justify-between gap-3">
          {/* Editorial Brand Signature */}
          <HoverPrefetchLink href="/" className="flex min-w-0 shrink items-center gap-2.5 group">
            <StudioMark className="h-7 w-7 shrink-0 text-[var(--text-primary)] transition-transform duration-300 group-hover:scale-105" />
            <div className="min-w-0">
              <p className="truncate text-[12px] font-semibold tracking-[0.18em] text-[var(--text-primary)] sm:text-[13px]">
                {siteConfig.title}
              </p>
              <p className="hidden sm:block text-[10px] tracking-[0.08em] text-[var(--text-muted)]">
                数字科技与创意工程工作室
              </p>
            </div>
          </HoverPrefetchLink>

          {/* Desktop Editorial Navigation */}
          <nav className="hidden shrink-0 items-center gap-1 lg:flex" aria-label="主导航">
            {DESKTOP_NAV_ITEMS.slice(0, 2).map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <HoverPrefetchLink
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative inline-flex shrink-0 whitespace-nowrap items-center px-3 py-2 text-[13px] transition-colors",
                    active
                      ? "font-semibold text-[var(--text-primary)]"
                      : "font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="studio-nav-underline"
                      aria-hidden="true"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-x-3 bottom-0.5 h-[1.5px] rounded-full bg-[var(--text-primary)]"
                    />
                  )}
                </HoverPrefetchLink>
              );
            })}

            {/* Creative Lab Dropdown */}
            <div className="relative" ref={experimentsMenuRef}>
              <button
                type="button"
                onClick={() => setExperimentsOpen(!experimentsOpen)}
                className={cn(
                  "relative inline-flex shrink-0 whitespace-nowrap items-center gap-1 px-3 py-2 text-[13px] transition-colors cursor-pointer",
                  experimentsOpen || isExperimentActive
                    ? "font-semibold text-[var(--text-primary)]"
                    : "font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
                aria-expanded={experimentsOpen}
                aria-label="前沿实验室导航"
              >
                <span>实验室</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-150",
                    experimentsOpen && "rotate-180"
                  )}
                  aria-hidden="true"
                />
                {isExperimentActive && (
                  <motion.span
                    layoutId="studio-nav-underline"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-x-3 bottom-0.5 h-[1.5px] rounded-full bg-[var(--text-primary)]"
                  />
                )}
              </button>

              <AnimatePresence>
                {experimentsOpen && (
                  <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: 4 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-1/2 -translate-x-1/2 mt-2.5 w-[520px] rounded-[22px] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-3 shadow-[var(--shadow-lift)] z-50"
                  >
                    <div className="px-2.5 py-2 border-b border-[var(--border-subtle)] mb-2 flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-gold)]" aria-hidden="true" />
                        <span>创意技术实验室（09 项交互工坊）</span>
                      </span>
                      <HoverPrefetchLink
                        href="/experiments"
                        onClick={() => setExperimentsOpen(false)}
                        className="text-xs font-medium text-[var(--accent-tech)] hover:underline flex items-center gap-0.5"
                      >
                        <span>进入实验大厅</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </HoverPrefetchLink>
                    </div>

                    <div className="grid grid-cols-2 gap-1 max-h-[420px] overflow-y-auto no-scrollbar">
                      {EXPERIMENT_ITEMS.map((exp, idx) => {
                        const Icon = exp.icon;
                        return (
                          <HoverPrefetchLink
                            key={exp.href}
                            href={exp.href}
                            onClick={() => setExperimentsOpen(false)}
                            className="flex items-start gap-2.5 p-2 rounded-[12px] hover:bg-[var(--surface-recessed)] transition-colors group"
                          >
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] group-hover:border-[var(--border-default)] transition-colors">
                              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                                  {exp.title}
                                </span>
                                <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                                  0{idx + 1}
                                </span>
                              </div>
                              <p className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">
                                {exp.badge} · {exp.desc}
                              </p>
                            </div>
                          </HoverPrefetchLink>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {DESKTOP_NAV_ITEMS.slice(2).map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <HoverPrefetchLink
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative inline-flex shrink-0 whitespace-nowrap items-center px-3 py-2 text-[13px] transition-colors",
                    active
                      ? "font-semibold text-[var(--text-primary)]"
                      : "font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="studio-nav-underline"
                      aria-hidden="true"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-x-3 bottom-0.5 h-[1.5px] rounded-full bg-[var(--text-primary)]"
                    />
                  )}
                </HoverPrefetchLink>
              );
            })}
          </nav>

          {/* Right Utility Cluster */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Ctrl+K Search Trigger */}
            <button
              type="button"
              className="flex h-8 w-8 sm:h-9 sm:w-auto shrink-0 items-center justify-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] sm:px-3 text-xs text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              onClick={() => window.dispatchEvent(new CustomEvent("open-command-menu"))}
              aria-label="打开搜索菜单"
              title="搜索与快捷指令 (Ctrl+K)"
            >
              <Command className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline font-medium">检索</span>
              <kbd className="hidden rounded-full bg-[var(--surface-recessed)] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[var(--text-muted)] md:inline">
                ⌘K
              </kbd>
            </button>

            {/* Theme Toggle (Light <-> Dark) */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="切换明暗主题"
              title="切换明暗主题"
            >
              <Sun className="h-3.5 w-3.5 hidden dark:block" aria-hidden="true" />
              <Moon className="h-3.5 w-3.5 block dark:hidden" aria-hidden="true" />
            </button>

            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex h-8 sm:h-9 shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-2 sm:px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] cursor-pointer"
                  aria-label={`用户菜单: ${user.username}`}
                  aria-expanded={userMenuOpen}
                  title={user.username}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--cta-primary-bg)] text-[10px] font-semibold text-[var(--cta-primary-fg)] uppercase">
                    {user.username.slice(0, 1)}
                  </span>
                  <span className="hidden sm:inline max-w-[92px] truncate text-xs text-[var(--text-primary)]">
                    {user.username}
                  </span>
                  <ChevronDown
                    className={cn(
                      "hidden sm:inline h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-150",
                      userMenuOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2.5 w-64 rounded-[18px] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-2 shadow-[var(--shadow-panel)] z-50 text-xs">
                    <div className="px-3 py-2.5 rounded-[12px] bg-[var(--surface-recessed)] mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--cta-primary-bg)] text-xs font-semibold text-[var(--cta-primary-fg)] uppercase">
                          {user.username.slice(0, 1)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-[var(--text-primary)] truncate text-sm leading-tight">
                            {user.username}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--status-live)]" aria-hidden="true" />
                            <span className="text-[11px] text-[var(--text-secondary)]">工作台资产已同步</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="py-1 space-y-0.5">
                      <HoverPrefetchLink
                        href="/workflow"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-[10px] text-[var(--text-primary)] hover:bg-[var(--surface-recessed)] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <BookOpen className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                          <span>小说与分镜工作流</span>
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)]">书架</span>
                      </HoverPrefetchLink>
                      <HoverPrefetchLink
                        href="/market"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-[10px] text-[var(--text-primary)] hover:bg-[var(--surface-recessed)] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <TrendingUp className="h-3.5 w-3.5 text-[var(--quant-up)]" aria-hidden="true" />
                          <span>量化投研与风控看板</span>
                        </span>
                        <span className="text-[11px] text-[var(--quant-up)]">实盘</span>
                      </HoverPrefetchLink>
                      <HoverPrefetchLink
                        href="/chat"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-[10px] text-[var(--text-primary)] hover:bg-[var(--surface-recessed)] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Bot className="h-3.5 w-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                          <span>贾维斯 AI 记忆对话</span>
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)]">记忆</span>
                      </HoverPrefetchLink>
                      <HoverPrefetchLink
                        href="/experiments/ziwei"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-[10px] text-[var(--text-primary)] hover:bg-[var(--surface-recessed)] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Compass className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                          <span>天纪 · 紫微斗数</span>
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)]">命盘</span>
                      </HoverPrefetchLink>
                      <HoverPrefetchLink
                        href="/experiments/image-studio"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-[10px] text-[var(--text-primary)] hover:bg-[var(--surface-recessed)] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-violet)]" aria-hidden="true" />
                          <span>AI 生图工坊</span>
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)]">FLUX</span>
                      </HoverPrefetchLink>
                    </div>

                    <div className="mt-1.5 pt-1.5 border-t border-[var(--border-subtle)]">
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
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-[10px] text-[var(--quant-up)] hover:bg-[var(--quant-up)]/8 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2 font-medium">
                          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>退出登录</span>
                        </span>
                        <span className="text-[11px] text-[var(--quant-up)]">注销</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                disabled={isLoading}
                className="flex h-8 sm:h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--cta-primary-bg)] px-2.5 sm:px-3.5 text-xs font-medium text-[var(--cta-primary-fg)] hover:opacity-90 cursor-pointer disabled:opacity-80"
                title="登录 / 注册"
                aria-label="登录或注册"
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">登录工作台</span>
              </button>
            )}

            {/* Mobile Drawer */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:border-[var(--border-hover)] lg:hidden cursor-pointer"
                  aria-label="展开导航"
                >
                  <Menu className="h-4 w-4" aria-hidden="true" />
                </button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[88vw] max-w-sm border-l border-[var(--border-default)] bg-[var(--surface-card)] p-0 text-[var(--text-primary)] flex flex-col"
              >
                <SheetHeader className="border-b border-[var(--border-subtle)] px-5 py-4 text-left">
                  <SheetTitle className="flex items-center gap-2.5 text-sm font-semibold tracking-[0.14em] text-[var(--text-primary)]">
                    <StudioMark className="h-5 w-5 text-[var(--text-primary)]" />
                    <span>{siteConfig.title}</span>
                  </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto p-5 space-y-6">
                  <div>
                    <p className="px-1 pb-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
                      全站栏目
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {navigation
                        .filter((item) => MOBILE_NAV_HREFS.includes(item.href))
                        .map((item) => {
                          const active =
                            item.href === "/"
                              ? pathname === "/"
                              : pathname === item.href || pathname.startsWith(`${item.href}/`);
                          return (
                            <HoverPrefetchLink
                              key={item.href}
                              href={item.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className={cn(
                                "flex items-center min-h-[42px] rounded-[12px] px-3.5 py-2 text-xs font-medium transition-colors border",
                                active
                                  ? "bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] border-transparent font-semibold"
                                  : "bg-[var(--surface-recessed)] border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                              )}
                            >
                              {item.label}
                            </HoverPrefetchLink>
                          );
                        })}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between px-1 pb-2.5">
                      <div className="flex items-center gap-1.5">
                        <FlaskConical className="h-3.5 w-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
                          前沿实验室 (9)
                        </p>
                      </div>
                      <HoverPrefetchLink
                        href="/experiments"
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-xs text-[var(--accent-tech)] font-medium hover:underline flex items-center gap-0.5"
                      >
                        <span>全部</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </HoverPrefetchLink>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {EXPERIMENT_ITEMS.map((exp) => {
                        const Icon = exp.icon;
                        return (
                          <HoverPrefetchLink
                            key={exp.href}
                            href={exp.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center justify-between min-h-[42px] rounded-[12px] px-3 py-2 text-xs font-medium bg-[var(--surface-recessed)] text-[var(--text-primary)] hover:bg-[var(--surface-stone)]"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Icon className="h-3.5 w-3.5 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
                              <span className="truncate">{exp.title}</span>
                            </div>
                            <span className="text-[11px] text-[var(--text-muted)] shrink-0 ml-2">
                              {exp.badge}
                            </span>
                          </HoverPrefetchLink>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="border-t border-[var(--border-subtle)] p-4 bg-[var(--surface-recessed)]">
                  {user ? (
                    <div className="flex items-center justify-between px-3 py-2.5 bg-[var(--surface-card)] rounded-[12px] border border-[var(--border-subtle)]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] text-xs font-semibold shrink-0">
                          {user.username.slice(0, 1)}
                        </span>
                        <span className="text-xs font-medium text-[var(--text-primary)] truncate">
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
                        className="text-xs text-[var(--quant-up)] flex items-center gap-1 px-2 py-1 hover:underline cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>退出</span>
                      </button>
                    </div>
                  ) : isLoading ? (
                    <div className="h-10 w-full rounded-[12px] bg-[var(--surface-card)] animate-pulse" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        openAuthModal("login");
                      }}
                      className="w-full min-h-[42px] flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[var(--cta-primary-bg)] hover:opacity-90 text-[var(--cta-primary-fg)] font-semibold text-xs cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>登录 / 注册账号</span>
                    </button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
