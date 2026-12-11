"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const radius = 17;
const circumference = 2 * Math.PI * radius;

export function BackToTop() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);
  const reduceMotion = useReducedMotion();
  const progressRef = useRef<SVGCircleElement | null>(null);
  const progressValueRef = useRef(0);
  const hasChatDock = pathname !== "/chat" && !pathname.startsWith("/dev/");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

      progressValueRef.current = scrollPercent;
      progressRef.current?.setAttribute("stroke-dashoffset", String(circumference - scrollPercent * circumference));
      setIsVisible(scrollY > 350);
    };
    const handleScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
          transition={{ duration: 0.16 }}
          onClick={scrollToTop}
          className={`fixed z-[45] flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-primary)] shadow-[var(--shadow-soft)] hover:border-[var(--border-hover)] cursor-pointer ${
            hasChatDock
              ? "bottom-[4.5rem] right-4 sm:bottom-[5rem] sm:right-5"
              : "bottom-5 right-4 sm:bottom-6 sm:right-6"
          }`}
          aria-label="回到顶部"
        >
          <svg
            viewBox="0 0 40 40"
            className="absolute inset-0 h-full w-full -rotate-90 pointer-events-none"
            aria-hidden="true"
          >
            <circle
              cx="20"
              cy="20"
              r={radius}
              className="stroke-[var(--border-subtle)] fill-none"
              strokeWidth="2.2"
            />
            <circle
              ref={(el) => {
                progressRef.current = el;
                el?.setAttribute("stroke-dashoffset", String(circumference - progressValueRef.current * circumference));
              }}
              cx="20"
              cy="20"
              r={radius}
              className="fill-none stroke-[var(--accent-tech)] transition-[stroke-dashoffset] duration-150 ease-out"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray={circumference}
            />
          </svg>

          <ArrowUp className="h-4 w-4 text-[var(--text-primary)]" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
