"use client";

/**
 * Pure obsidian canvas background (#09090B) per MASTER.md.
 * Zero aurora blobs, zero film grain noise, zero compositor repaints.
 */
export function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-20 bg-[var(--surface-canvas)] transition-colors duration-200"
    />
  );
}
