"use client";

import { CHECKLIST, isFilled } from "@/lib/listing/fields";
import type { ListingDraft } from "@/lib/listing/draft";

const WIDTH = 14;
const PITCH = 22;
const MIDDLE = (CHECKLIST.length - 1) / 2;

/** The orb's house with one bar for each checklist item. */
function bar(index: number) {
  const fromMiddle = Math.abs(index - MIDDLE);
  const top = fromMiddle * 13;
  if (fromMiddle === MIDDLE) return { top, height: 26 };
  if (fromMiddle === 0) return { top, height: 104 };
  return { top: index === MIDDLE + 4 ? 14 : top, height: 180 - (index === MIDDLE + 4 ? 14 : top) };
}

export function ProgressHouse({ draft, className }: { draft: ListingDraft; className?: string }) {
  return (
    <svg viewBox={`0 0 ${(CHECKLIST.length - 1) * PITCH + WIDTH} 180`} className={className} aria-hidden>
      {CHECKLIST.map((id, index) => {
        const { top, height } = bar(index);
        const filled = isFilled(id, draft.fields, draft.photos.length);
        return (
          <g key={id}>
            <rect
              x={index * PITCH}
              y={top}
              width={WIDTH}
              height={height}
              rx={WIDTH / 2}
              className="fill-white/25"
            />
            <rect
              x={index * PITCH}
              y={top}
              width={WIDTH}
              height={height}
              rx={WIDTH / 2}
              className="origin-bottom fill-lime transition-transform duration-500 ease-[cubic-bezier(0.2,1.3,0.4,1)] [transform-box:fill-box]"
              style={{ transform: `scaleY(${filled ? 1 : 0})` }}
            />
          </g>
        );
      })}
    </svg>
  );
}
