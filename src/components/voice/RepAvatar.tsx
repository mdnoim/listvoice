import type { RepId } from "@/lib/representatives";

const BLUE = "var(--color-blue)";
const LIME = "var(--color-lime)";
const INK = "var(--color-ink)";
const WHITE = "var(--color-white)";

/** Flat cut-paper portraits. The mouth moves while a sample plays. */
export const PORTRAITS: Record<
  RepId,
  { bg: string; skin: string; top: string; back?: React.ReactNode; front: React.ReactNode }
> = {
  maya: {
    bg: BLUE,
    skin: WHITE,
    top: LIME,
    back: <path d="M46 100a54 54 0 0 1 108 0v50a10 10 0 0 1-10 10H56a10 10 0 0 1-10-10z" fill={INK} />,
    front: <path d="M57 98V88c0-26 18-42 43-42s43 16 43 42v10c-30-1-49-9-57-26-3 15-12 24-29 26z" fill={INK} />,
  },
  diego: {
    bg: INK,
    skin: LIME,
    top: WHITE,
    front: (
      <>
        <path d="M58 92V74c0-24 18-38 46-38 26 0 44 10 42 24-1 7-4 10-4 14v18h-6V78H76c-8 0-12 6-12 14z" fill={BLUE} />
        <path d="M76 122c4-10 14-12 24-7 10-5 20-3 24 7-8 3-17 2-24-2-7 4-16 5-24 2z" fill={BLUE} />
      </>
    ),
  },
  grace: {
    bg: BLUE,
    skin: LIME,
    top: INK,
    back: <circle cx="100" cy="35" r="21" fill={WHITE} />,
    front: (
      <>
        <path d="M59 98c-3-34 14-52 41-52s44 18 41 52c-7-16-20-26-41-26S66 82 59 98z" fill={WHITE} />
        <g fill="none" stroke={INK} strokeWidth="5">
          <circle cx="83" cy="104" r="14" />
          <circle cx="117" cy="104" r="14" />
          <path d="M97 102h6" />
        </g>
      </>
    ),
  },
  sam: {
    bg: INK,
    skin: WHITE,
    top: BLUE,
    back: (
      <g fill={LIME}>
        <circle cx="62" cy="76" r="20" />
        <circle cx="138" cy="76" r="20" />
      </g>
    ),
    front: (
      <g fill={LIME}>
        <circle cx="72" cy="62" r="20" />
        <circle cx="100" cy="52" r="24" />
        <circle cx="128" cy="62" r="20" />
      </g>
    ),
  },
  leo: {
    bg: BLUE,
    skin: LIME,
    top: WHITE,
    front: (
      <>
        <path d="M57 86c0-32 17-48 43-48s43 16 43 48z" fill={INK} />
        <path d="M100 74h62a6 6 0 0 1 0 12h-62z" fill={INK} />
      </>
    ),
  },
};

export function RepAvatar({
  id,
  talking = false,
  className = "",
}: {
  id: RepId;
  talking?: boolean;
  className?: string;
}) {
  const p = PORTRAITS[id];
  return (
    <svg
      viewBox="0 0 200 200"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden
      className={`${talking ? "talking" : ""} ${className}`}
      style={{ background: p.bg }}
    >
      {p.back}
      <path d="M22 212c0-34 26-50 78-50s78 16 78 50z" fill={p.top} />
      <path d="M80 140h40v24a20 14 0 0 1-40 0z" fill={p.skin} />
      <path d="M80 140h40v14a42 42 0 0 1-40 0z" fill={INK} opacity="0.28" />
      <rect x="58" y="50" width="84" height="104" rx="42" fill={p.skin} />
      <circle cx="83" cy="104" r="5.5" fill={INK} />
      <circle cx="117" cy="104" r="5.5" fill={INK} />
      {p.front}
      <path className="mouth" d="M82 124h36a18 17 0 0 1-36 0z" fill={INK} />
    </svg>
  );
}
