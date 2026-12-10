"use client";

import { useReducedMotion } from "motion/react";
import { usePageVisible } from "@/components/motion/studio-motion";

/**
 * Architectural Gallery Backdrop:
 * Subtle daylight atmospheric wash + faint editorial column guides + restrained GPU ambient drift.
 * Zero CSS filter: blur() repaints; auto-pauses when tab loses focus or on mobile/reduced-motion.
 */
export function AnimatedBackground() {
  const pageVisible = usePageVisible();
  const reduceMotion = useReducedMotion();
  const paused = !pageVisible || Boolean(reduceMotion);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 left-0 right-0 -z-20 overflow-hidden bg-[var(--surface-canvas)] transition-colors duration-300"
      style={{ contain: "layout style paint" }}
    >
      {/* Top daylight & warm ivory ambient washes */}
      <div
        data-paused={paused ? "true" : "false"}
        className="ambient-orb-drift absolute -inset-6 bg-[radial-gradient(ellipse_75%_45%_at_18%_0%,rgba(14,165,233,0.055),transparent_70%),radial-gradient(ellipse_60%_45%_at_86%_8%,rgba(180,83,9,0.042),transparent_68%),radial-gradient(ellipse_80%_40%_at_50%_100%,rgba(11,107,203,0.035),transparent_72%)] dark:bg-[radial-gradient(ellipse_75%_45%_at_18%_0%,rgba(56,189,248,0.075),transparent_70%),radial-gradient(ellipse_60%_45%_at_86%_8%,rgba(212,180,122,0.048),transparent_68%)]"
      />

      {/* Subtle architectural vertical guides (desktop only) */}
      <div className="hidden lg:block container-shell h-full relative">
        <div className="absolute inset-y-0 left-0 w-px bg-[var(--border-subtle)] opacity-55" />
        <div className="absolute inset-y-0 right-0 w-px bg-[var(--border-subtle)] opacity-55" />
      </div>

      {/* Featherlight static paper-grain texture */}
      <div
        className="absolute inset-0 opacity-[0.02] dark:opacity-[0.032]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
