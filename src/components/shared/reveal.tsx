"use client";

import { type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion-config";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  once?: boolean;
  direction?: "up" | "down" | "left" | "right" | "none";
  distance?: number;
  x?: number;
  y?: number;
  scale?: number;
  blur?: boolean;
};

/**
 * Pure GPU-composited reveal animation (opacity + translate3d + scale).
 * Deliberately omits CSS filter: blur(...) on scroll to guarantee 120fps compositing.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  duration = MOTION_DURATION.base,
  once = true,
  direction = "up",
  distance = 10,
  x,
  y,
  scale = 0.992,
  blur: _blur = false,
}: RevealProps) {
  void _blur;
  const reduceMotion = useReducedMotion();

  const xOffset =
    x !== undefined
      ? x
      : direction === "left"
        ? distance
        : direction === "right"
          ? -distance
          : 0;

  const yOffset =
    y !== undefined
      ? y
      : direction === "up"
        ? distance
        : direction === "down"
          ? -distance
          : 0;

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{
        opacity: 0,
        x: xOffset,
        y: yOffset,
        scale,
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
      }}
      viewport={{ once, amount: 0.01, margin: "0px 0px -16px 0px" }}
      transition={{
        duration,
        delay,
        ease: MOTION_EASE.standard,
      }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}
