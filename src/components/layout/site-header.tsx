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

const PRIMARY_NAV_HREFS = ["/", "/market", "/workflow", "/chat", "/build-log", "/projects"];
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
  const { toggleTheme } = useStudioTheme();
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
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 glass-chrome transition-transform duration-200",
        !isVisible && !mobileMenuOpen ? "-translate-y-full" : "translate-y-0"
      )}
    >
      <div className="container-shell">
        <div className="flex h-14 min-w-0 items-center justify-between gap-2 sm:gap-3">
          {/* Brand */}
          <HoverPrefetchLink href="/" className="flex min-w-0 shrink items-center gap-2.5 group">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-primary)] group-hover:border-[var(--border-hover)] transition-colors">
              <Terminal className="h-4 w-4 text-[var(--accent-tech)]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="whitespace-nowrap text-xs font-semibold tracking-[0.14em] text-[var(--text-primary)] sm:text-sm">
                  {siteConfig.title}
                </p>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-1.5 py-0.5 font-mono text-[11px] leading-none text-[var(--text-secondary)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-live)]" aria-hidden="true" />
                  STUDIO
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
                      "relative inline-flex shrink-0 whitespace-nowrap items-center justify-center rounded-[8px] px-3 py-1.5 text-[13px] font-medium transition-colors border",
                      active
                        ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] border-[var(--border-default)]"
                        : "text-[var(--text-secondary)] border-transparent hover:bg-[var(--surface-card)] hover:text-[var(--text-primary)]"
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
                  "inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[13px] font-medium transition-colors cursor-pointer border",
                  experimentsOpen || isExperimentActive
                    ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] border-[var(--border-default)]"
                    : "text-[var(--text-secondary)] border-transparent hover:bg-[var(--surface-card)] hover:text-[var(--text-primary)]"
                )}
                aria-expanded={experimentsOpen}
                aria-label="前沿实验室导航"
              >
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[var(--accent-tech)]" aria-hidden="true" />
                <span>实验室</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 text-[var(--text-secondary)] transition-transform duration-150",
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
                    className="absolute left-1/2 -translate-x-1/2 mt-2 w-80 rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-2 shadow-[var(--shadow-panel)] z-50"
                  >
                    <div className="px-2.5 py-1.5 border-b border-[var(--border-subtle)] mb-1.5 flex items-center justify-between">
                      <span className="text-xs font-mono text-[var(--text-secondary)] uppercase tracking-wider">
                        前沿实验室 (9款交互实验)
                      </span>
                      <HoverPrefetchLink
                        href="/experiments"
                        onClick={() => setExperimentsOpen(false)}
                        className="text-xs font-medium text-[var(--accent-tech)] hover:underline flex items-center gap-0.5"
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
                            className="flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] border border-transparent hover:bg-[var(--surface-recessed)] hover:border-[var(--border-subtle)] transition-colors group"
                          >
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                                  {exp.title}
                                </span>
                                <span className="text-[11px] font-mono text-[var(--text-secondary)] bg-[var(--surface-recessed)] border border-[var(--border-subtle)] px-1.5 py-0.5 rounded-[4px] shrink-0">
                                  {exp.badge}
                                </span>
                              </div>
                              <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">{exp.desc}</p>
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
                  className="flex h-9 shrink-0 items-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] px-2 sm:px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)] cursor-pointer"
                  aria-label={`用户菜单: ${user.username}`}
                  aria-expanded={userMenuOpen}
                  title={user.username}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-[5px] bg-[var(--cta-primary-bg)] text-[11px] font-bold text-[var(--cta-primary-fg)] uppercase">
                    {user.username.slice(0, 1)}
                  </span>
                  <span className="hidden sm:inline max-w-[96px] truncate font-mono text-xs text-[var(--text-primary)]">
                    {user.username}
                  </span>
                  <ChevronDown
                    className={cn(
                      "hidden sm:inline h-3.5 w-3.5 text-[var(--text-secondary)] transition-transform duration-150",
                      userMenuOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-2 shadow-[var(--shadow-panel)] z-50 text-xs">
                    <div className="px-3 py-2.5 rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-subtle)] mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[var(--cta-primary-bg)] text-xs font-bold text-[var(--cta-primary-fg)] uppercase">
                          {user.username.slice(0, 1)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-[var(--text-primary)] truncate font-mono text-sm leading-tight">
                            {user.username}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--status-live)]" aria-hidden="true" />
                            <span className="text-xs text-[var(--text-secondary)]">专属工作台资产已同步</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="py-1 space-y-0.5">
                      <HoverPrefetchLink
                        href="/workflow"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-[8px] text-[var(--text-primary)] hover:bg-[var(--surface-recessed)] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <BookOpen className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                          <span>小说与分镜工作流</span>
                        </span>
                        <span className="text-[11px] font-mono text-[var(--text-muted)]">书架</span>
                      </HoverPrefetchLink>
                      <HoverPrefetchLink
                        href="/market"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-[8px] text-[var(--text-primary)] hover:bg-[var(--surface-recessed)] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <TrendingUp className="h-3.5 w-3.5 text-[var(--quant-up)]" aria-hidden="true" />
                          <span>量化投研与风控看板</span>
                        </span>
                        <span className="text-[11px] font-mono text-[var(--quant-up)]">实盘</span>
                      </HoverPrefetchLink>
                      <HoverPrefetchLink
                        href="/chat"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-[8px] text-[var(--text-primary)] hover:bg-[var(--surface-recessed)] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Bot className="h-3.5 w-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                          <span>贾维斯 AI 记忆对话</span>
                        </span>
                        <span className="text-[11px] font-mono text-[var(--text-muted)]">记忆</span>
                      </HoverPrefetchLink>
                      <HoverPrefetchLink
                        href="/experiments/ziwei"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-[8px] text-[var(--text-primary)] hover:bg-[var(--surface-recessed)] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Compass className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                          <span>天纪 · 紫微斗数</span>
                        </span>
                        <span className="text-[11px] font-mono text-[var(--text-muted)]">命盘</span>
                      </HoverPrefetchLink>
                      <HoverPrefetchLink
                        href="/experiments/image-studio"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-[8px] text-[var(--text-primary)] hover:bg-[var(--surface-recessed)] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-violet)]" aria-hidden="true" />
                          <span>AI 生图工坊</span>
                        </span>
                        <span className="text-[11px] font-mono text-[var(--text-muted)]">FLUX</span>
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
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-[8px] text-[var(--quant-up)] hover:bg-[var(--quant-up)]/10 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2 font-medium">
                          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>退出登录</span>
                        </span>
                        <span className="text-[11px] font-mono text-[var(--quant-up)]">注销</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : isLoading ? (
              <div className="h-9 w-9 sm:w-24 rounded-[8px] bg-[var(--surface-card)] animate-pulse border border-[var(--border-subtle)] shrink-0" />
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[8px] bg-[var(--cta-primary-bg)] px-2.5 sm:px-3 text-xs font-semibold text-[var(--cta-primary-fg)] hover:opacity-90 cursor-pointer"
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
              className="flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] px-2.5 sm:px-3 text-xs text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              onClick={() => window.dispatchEvent(new CustomEvent("open-command-menu"))}
              aria-label="打开搜索菜单"
              title="搜索与快捷指令 (Ctrl+K)"
            >
              <Command className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline font-medium">检索</span>
              <kbd className="hidden rounded-[5px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-1.5 py-0.5 font-mono text-[11px] leading-none text-[var(--text-secondary)] sm:inline">
                Ctrl K
              </kbd>
            </button>

            {/* Theme Toggle (Dark <-> Light) */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="切换明暗主题"
              title="切换明暗主题"
            >
              <Sun className="h-4 w-4 hidden dark:block" aria-hidden="true" />
              <Moon className="h-4 w-4 block dark:hidden" aria-hidden="true" />
            </button>

            {/* Mobile Drawer (shadcn Sheet) */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:border-[var(--border-hover)] xl:hidden cursor-pointer"
                  aria-label="展开导航"
                >
                  <Menu className="h-4 w-4" aria-hidden="true" />
                </button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[88vw] max-w-sm border-l border-[var(--border-default)] bg-[var(--surface-card)] p-0 text-[var(--text-primary)] flex flex-col"
              >
                <SheetHeader className="border-b border-[var(--border-subtle)] px-4 py-3.5 text-left">
                  <SheetTitle className="flex items-center gap-2 text-sm font-semibold tracking-[0.12em] text-[var(--text-primary)]">
                    <Terminal className="h-4 w-4 text-[var(--accent-tech)]" aria-hidden="true" />
                    <span>{siteConfig.title}</span>
                  </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto p-4 space-y-5">
                  <div>
                    <p className="px-1 pb-2 text-xs font-mono text-[var(--text-muted)] uppercase tracking-wider">
                      全站导航
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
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
                                "flex items-center min-h-[40px] rounded-[8px] px-3 py-2 text-xs font-medium transition-colors border",
                                active
                                  ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] border-[var(--border-default)] font-semibold"
                                  : "bg-[var(--surface-recessed)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                              )}
                            >
                              {item.label}
                            </HoverPrefetchLink>
                          );
                        })}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between px-1 pb-2">
                      <div className="flex items-center gap-1.5">
                        <FlaskConical className="h-3.5 w-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
                        <p className="text-xs font-mono text-[var(--text-muted)] uppercase tracking-wider">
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
                            className="flex items-center justify-between min-h-[40px] rounded-[8px] px-3 py-2 text-xs font-medium bg-[var(--surface-recessed)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-hover)]"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Icon className="h-3.5 w-3.5 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
                              <span className="truncate">{exp.title}</span>
                            </div>
                            <span className="text-[11px] font-mono text-[var(--text-muted)] shrink-0 ml-2">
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
                    <div className="flex items-center justify-between px-3 py-2 bg-[var(--surface-card)] rounded-[8px] border border-[var(--border-default)]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] text-xs font-bold shrink-0">
                          {user.username.slice(0, 1)}
                        </span>
                        <span className="font-mono text-xs text-[var(--text-primary)] truncate">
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
                    <div className="h-10 w-full rounded-[8px] bg-[var(--surface-card)] animate-pulse" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        openAuthModal("login");
                      }}
                      className="w-full min-h-[42px] flex items-center justify-center gap-1.5 py-2.5 rounded-[8px] bg-[var(--cta-primary-bg)] hover:opacity-90 text-[var(--cta-primary-fg)] font-semibold text-xs cursor-pointer"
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
