"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Share of the scroll range each arc takes to draw; the rest is the stagger between arcs. */
const ARC_SPAN = 0.45;

/**
 * Draws the map's arcs on as the section scrolls up the screen. Each arc's mask
 * (`[data-arc-mask]`, a solid stroke with pathLength 1 over the dashed arc) has its
 * stroke-dashoffset eased from 1 to 0 in turn; its end marker (`[data-arc-end]`) appears once
 * the arc arrives. Server HTML and reduced motion show every arc fully drawn.
 */
export default function ScrollDrawArcs({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const masks = [...root.querySelectorAll<SVGPathElement>("[data-arc-mask]")];
    const ends = [...root.querySelectorAll<SVGElement>("[data-arc-end]")];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const { top, height } = root.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 as the map's top enters the bottom of the screen; every arc is in place by the time
      // the whole map is on screen.
      const progress = reduce.matches ? 1 : Math.min(1, Math.max(0, (vh - top) / (vh * 0.4 + height * 0.3)));
      const stagger = masks.length > 1 ? (1 - ARC_SPAN) / (masks.length - 1) : 0;
      masks.forEach((mask, i) => {
        const p = Math.min(1, Math.max(0, (progress - i * stagger) / ARC_SPAN));
        mask.style.strokeDashoffset = String(1 - p);
        ends[i]?.style.setProperty("opacity", p > 0.97 ? "1" : "0");
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduce.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduce.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
