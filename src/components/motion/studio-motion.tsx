"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import Image, { type ImageProps } from "next/image";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";

const STUDIO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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

/**
 * 模块进入视口时轻微上升渐显（仅执行一次，GPU transform/opacity）
 */
export function MotionSection({
  children,
  className,
  delay = 0,
  distance = 14,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06, margin: "0px 0px -24px 0px" }}
      transition={{ duration: 0.36, delay, ease: STUDIO_EASE }}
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
  stagger = 0.055,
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
      viewport={{ once: true, amount: 0.05, margin: "0px 0px -20px 0px" }}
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
          transition: { duration: 0.32, ease: STUDIO_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 悬停轻微上浮卡片包装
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

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      whileHover={{ y: -lift }}
      transition={{ duration: 0.22, ease: STUDIO_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 渐进显影图片（不阻塞首屏，加载完成后细腻淡入）
 */
export function ProgressiveImage({
  className,
  alt,
  onLoad,
  ...props
}: ImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <Image
      {...props}
      alt={alt}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
      className={cn(
        "transition-opacity duration-500 ease-out",
        loaded || props.priority ? "opacity-100" : "opacity-0",
        className
      )}
    />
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
