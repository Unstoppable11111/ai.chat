"use client";

/**
 * Architectural Gallery Backdrop (Zero-CPU Static Composition):
 * Ultra-light daylight wash + desktop editorial framing guides.
 * Zero SVG feTurbulence filters, zero keyframe animations, zero requestAnimationFrame loops.
 */
export function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 left-0 right-0 -z-20 overflow-hidden bg-[var(--surface-canvas)] transition-colors duration-300"
      style={{ contain: "layout style paint" }}
    >
      {/* Subtle static daylight & warm ivory top key wash */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_42%_at_18%_0%,rgba(14,165,233,0.048),transparent_70%),radial-gradient(ellipse_60%_42%_at_86%_6%,rgba(176,141,87,0.048),transparent_68%)] dark:bg-[radial-gradient(ellipse_75%_42%_at_18%_0%,rgba(56,189,248,0.065),transparent_70%),radial-gradient(ellipse_60%_42%_at_86%_6%,rgba(212,180,122,0.042),transparent_68%)]" />

      {/* Subtle architectural vertical framing guides (desktop only) */}
      <div className="hidden lg:block container-shell h-full relative">
        <div className="absolute inset-y-0 left-0 w-px bg-[var(--border-subtle)] opacity-55" />
        <div className="absolute inset-y-0 right-0 w-px bg-[var(--border-subtle)] opacity-55" />
      </div>
    </div>
  );
}
