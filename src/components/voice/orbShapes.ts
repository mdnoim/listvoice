export type OrbShape = "orb" | "house";

/** Top and bottom of one vertical bar, in a 500 × 500 box centred on 0,0. */
export interface Bar {
  top: number;
  bottom: number;
}

export const BAR_COUNT = 25;
export const BAR_WIDTH = 13;
const PITCH = 20;
const MIDDLE = (BAR_COUNT - 1) / 2;

export const barX = (index: number) => (index - MIDDLE) * PITCH;

function orbBar(index: number): Bar {
  const radius = 246;
  const half = Math.max(BAR_WIDTH / 2, Math.sqrt(radius ** 2 - barX(index) ** 2));
  return { top: -half, bottom: half };
}

function houseBar(index: number): Bar {
  const fromMiddle = Math.abs(index - MIDDLE);
  const roof = -225 + fromMiddle * 16;
  // Eaves stick out past the walls, so the outer bars are short.
  if (fromMiddle >= 11) return { top: roof, bottom: roof + 34 };
  // The gap below the three middle bars reads as a door.
  if (fromMiddle <= 1) return { top: roof, bottom: 62 };
  const chimney = index - MIDDLE === 6 || index - MIDDLE === 7;
  return { top: chimney ? -205 : roof, bottom: 205 };
}

const indexes = Array.from({ length: BAR_COUNT }, (_, index) => index);

export const SHAPES: Record<OrbShape, Bar[]> = {
  orb: indexes.map(orbBar),
  house: indexes.map(houseBar),
};
