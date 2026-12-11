"use client";

import React, { useRef, useEffect } from "react";
import { useReducedMotion } from "motion/react";
import { useIsCoarsePointer } from "@/components/motion/studio-motion";
import { cn } from "@/lib/utils";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  spotlightColor?: string;
  /** Kept in type signature for backwards compatibility; 3D tilt is disabled to preserve 60fps clarity. */
  enableTilt?: boolean;
  tiltEnabled?: boolean;
}

/**
 * Ultra-lightweight 60fps pointer spotlight card.
 * - Auto-disabled on coarse/touch pointers and prefers-reduced-motion
 * - Caches getBoundingClientRect() on pointer enter (never calls it during mousemove)
 * - Zero permanent will-change-transform, zero backdrop-blur, zero mask-composite repaints
 */
export function SpotlightCard({
  children,
  className,
  spotlightColor = "rgba(176, 141, 87, 0.075)",
  enableTilt: _enableTilt,
  tiltEnabled: _tiltEnabled,
  ...props
}: SpotlightCardProps) {
  void _enableTilt;
  void _tiltEnabled;

  const reduceMotion = useReducedMotion();
  const isCoarse = useIsCoarsePointer();
  const interactive = !reduceMotion && !isCoarse;

  const cardRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMouseEnter = () => {
    if (!interactive || !cardRef.current) return;
    rectRef.current = cardRef.current.getBoundingClientRect();
    if (spotRef.current) {
      spotRef.current.style.opacity = "1";
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const rect = rectRef.current;
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = requestAnimationFrame(() => {
      if (spotRef.current) {
        spotRef.current.style.background = `radial-gradient(420px circle at ${x.toFixed(0)}px ${y.toFixed(0)}px, ${spotlightColor}, transparent 48%)`;
      }
    });
  };

  const handleMouseLeave = () => {
    rectRef.current = null;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (spotRef.current) {
      spotRef.current.style.opacity = "0";
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      {interactive && (
        <div
          ref={spotRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-200 z-0"
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
