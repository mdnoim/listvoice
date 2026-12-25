"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { BAR_COUNT, BAR_WIDTH, SHAPES, barX, type Bar, type OrbShape } from "./orbShapes";

interface VoiceOrbProps {
  /** "orb" while talking; "house" once the listing has what it needs. */
  shape: OrbShape;
  /** Audio level from 0 to 1, read every frame. */
  getLevel: () => number;
  /** When false the orb settles and stops using animation frames. */
  active: boolean;
  className?: string;
}

const place = (bar: Bar) => ({
  y: bar.top.toFixed(1),
  height: Math.max(BAR_WIDTH, bar.bottom - bar.top).toFixed(1),
});

/** A circle of sound bars that moves with the voice and can fold into a house. */
export function VoiceOrb({ shape, getLevel, active, className }: VoiceOrbProps) {
  const reduced = useReducedMotion();
  const group = useRef<SVGGElement>(null);
  const bars = useRef<Bar[]>(SHAPES[shape].map((bar) => ({ ...bar })));
  const level = useRef(0);

  useEffect(() => {
    const node = group.current;
    if (!node) return;
    const rects = node.children;

    const draw = () => {
      for (let i = 0; i < BAR_COUNT; i++) {
        const { y, height } = place(bars.current[i]);
        rects[i].setAttribute("y", y);
        rects[i].setAttribute("height", height);
      }
    };

    if (reduced) {
      bars.current = SHAPES[shape].map((bar) => ({ ...bar }));
      node.removeAttribute("transform");
      draw();
      return;
    }

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const step = Math.min((now - last) / 1000, 0.05);
      last = now;
      const time = now / 1000;
      const target = active && shape === "orb" ? getLevel() : 0;
      level.current += (target - level.current) * Math.min(1, step * 14);

      let moving = level.current > 0.004;
      for (let i = 0; i < BAR_COUNT; i++) {
        const rest = SHAPES[shape][i];
        const middle = (rest.top + rest.bottom) / 2;
        const half = (rest.bottom - rest.top) / 2;
        const wave =
          0.5 +
          0.28 * Math.sin(time * 9 + i * 0.9) +
          0.22 * Math.sin(time * 14.3 - i * 1.7);
        const size = half * (1 - level.current * 0.72 * wave);
        const bar = bars.current[i];
        // Middle bars lead, so the house opens from the ridge outwards.
        const speed = shape === "house" ? 9 - Math.abs(i - 12) * 0.35 : 16;
        const ease = Math.min(1, step * speed);
        const dTop = middle - size - bar.top;
        const dBottom = middle + size - bar.bottom;
        bar.top += dTop * ease;
        bar.bottom += dBottom * ease;
        if (Math.abs(dTop) > 0.3 || Math.abs(dBottom) > 0.3) moving = true;
      }
      draw();
      node.setAttribute("transform", `scale(${(0.93 + level.current * 0.07).toFixed(4)})`);
      if (active || moving) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [shape, active, getLevel, reduced]);

  return (
    <svg viewBox="-250 -250 500 500" className={className} aria-hidden>
      <g ref={group} fill="currentColor" transform="scale(0.93)">
        {SHAPES.orb.map((bar, index) => (
          <rect
            key={index}
            x={barX(index) - BAR_WIDTH / 2}
            width={BAR_WIDTH}
            rx={BAR_WIDTH / 2}
            {...place(bar)}
          />
        ))}
      </g>
    </svg>
  );
}
