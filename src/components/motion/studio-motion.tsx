"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import Image, { type ImageProps } from "next/image";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  MOTION_VIEWPORT,
  type MotionProfile,
} from "@/lib/motion-config";

function subscribePointerAndViewport(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("resize", callback, { passive: true });
  const mql =
    typeof window.matchMedia === "function" ? window.matchMedia("(pointer: coarse)") : null;
  mql?.addEventListener?.("change", callback);
  return () => {
    window.removeEventListener("resize", callback);
    mql?.removeEventListener?.("change", callback);
  };
}

/**
 * 检测是否为粗指针/移动端触摸设备，用于在移动端自动收敛复杂视差与悬停位移。
 */
export function useIsCoarsePointer(): boolean {
  return useSyncExternalStore(
    subscribePointerAndViewport,
    () =>
      typeof window !== "undefined" &&
      ((typeof window.matchMedia === "function" &&
        window.matchMedia("(pointer: coarse)").matches) ||
        window.innerWidth < 768),
    () => false
  );
}

/**
 * 监听目标元素是否在当前视口内（供持续运行的 Canvas / WebGL / SVG 动画自动休眠）
 */
export function useInViewport(ref: RefObject<HTMLElement | null>, rootMargin = "120px"): boolean {
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return inView;
}

/**
 * 监听页面标签页是否可见（隐藏标签页时暂停高耗动画帧）
 */
export function usePageVisible(): boolean {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const sync = () => setVisible(document.visibilityState === "visible");
    const timer = window.setTimeout(sync, 0);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return visible;
}

const PROFILE_DISTANCE: Record<MotionProfile, number> = {
  home: 14,
  editorial: 12,
  lab: 14,
  workbench: 6,
  pipeline: 10,
  oriental: 12,
};

/**
 * 模块进入视口时轻微上升渐显（仅执行一次，GPU transform/opacity）
 */
export function MotionSection({
  children,
  className,
  delay = 0,
  distance,
  profile = "editorial",
  once = MOTION_VIEWPORT.once,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
  profile?: MotionProfile;
  once?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const isCoarse = useIsCoarsePointer();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const resolvedDistance = distance ?? PROFILE_DISTANCE[profile];
  const finalDistance = isCoarse ? Math.min(8, resolvedDistance) : resolvedDistance;
  const duration = profile === "workbench" ? MOTION_DURATION.fast : MOTION_DURATION.base;

  return (
    <motion.div
      initial={{ opacity: 0, y: finalDistance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: MOTION_VIEWPORT.amount, margin: MOTION_VIEWPORT.margin }}
      transition={{ duration, delay, ease: MOTION_EASE.standard }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * 卡片组错落入场容器
 */
export function StaggerGroup({
  children,
  className,
  stagger = MOTION_STAGGER.base,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: MOTION_VIEWPORT.once, amount: 0.04, margin: MOTION_VIEWPORT.margin }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 12 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: MOTION_DURATION.base, ease: MOTION_EASE.standard },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 统一交互卡片包装：桌面端悬停微浮 + 轻按压回弹；移动端保持轻触反馈
 */
export function HoverLiftCard({
  children,
  className,
  lift = 3,
}: {
  children: ReactNode;
  className?: string;
  lift?: number;
}) {
  const reduceMotion = useReducedMotion();
  const isCoarse = useIsCoarsePointer();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      whileHover={isCoarse ? undefined : { y: -lift }}
      whileTap={{ scale: 0.992 }}
      transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.standard }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 克制的图片渐进揭示容器（不阻塞 priority 首屏 LCP，加载完成后平滑收敛缩放）
 */
export function MediaReveal({
  className,
  alt,
  onLoad,
  priority,
  ...props
}: ImageProps) {
  const [loaded, setLoaded] = useState(Boolean(priority));
  const reduceMotion = useReducedMotion();

  return (
    <Image
      {...props}
      priority={priority}
      alt={alt}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
      className={cn(
        reduceMotion
          ? "opacity-100"
          : "transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        loaded || priority ? "opacity-100 scale-100" : "opacity-0 scale-[1.015]",
        className
      )}
    />
  );
}

/**
 * 渐进显影图片（向后兼容别名）
 */
export function ProgressiveImage(props: ImageProps) {
  return <MediaReveal {...props} />;
}

/**
 * 桌面端克制指针视差容器（移动端、失焦与 reduced-motion 下自动休眠归零）
 */
export function ParallaxFrame({
  children,
  className,
  strength = 8,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const isCoarse = useIsCoarsePointer();
  const inView = useInViewport(frameRef);
  const pageVisible = usePageVisible();
  const enabled = !reduceMotion && !isCoarse && inView && pageVisible;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || !layerRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * strength * 2;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * strength * 1.4;
    layerRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handlePointerLeave = () => {
    if (layerRef.current) {
      layerRef.current.style.transform = "translate3d(0, 0, 0)";
    }
  };

  return (
    <div
      ref={frameRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className}
    >
      <div ref={layerRef} className="transition-transform duration-300 ease-out will-change-transform">
        {children}
      </div>
    </div>
  );
}

/**
 * 滚入视口数字滚动（支持 prefers-reduced-motion）
 */
export function AnimatedMetric({
  value,
  className,
  suffix = "",
}: {
  value: number;
  className?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const isInView = useInView(ref, { once: true, margin: "0px" });
  const motionVal = useMotionValue(reduceMotion ? value : 0);
  const springVal = useSpring(motionVal, { damping: 32, stiffness: 120 });

  useEffect(() => {
    if (reduceMotion) {
      if (ref.current) ref.current.textContent = `${value}${suffix}`;
      return;
    }
    if (isInView) {
      motionVal.set(value);
    }
  }, [isInView, motionVal, reduceMotion, suffix, value]);

  useEffect(() => {
    if (reduceMotion) return;
    return springVal.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = `${Math.round(latest)}${suffix}`;
      }
    });
  }, [reduceMotion, springVal, suffix]);

  const reservedCh = Math.max(1, String(value).length + suffix.length);

  return (
    <span
      ref={ref}
      className={cn("inline-block text-right tabular-nums", className)}
      style={{ minWidth: `${reservedCh}ch` }}
    >
      {value}
      {suffix}
    </span>
  );
}
