import Link from "next/link";
import type { ComponentProps } from "react";

type Tone = "lime" | "ink" | "white" | "outline";

const TONES: Record<Tone, string> = {
  lime: "border-ink bg-lime text-ink hover:bg-white",
  ink: "border-ink bg-ink text-white hover:bg-blue",
  white: "border-ink bg-white text-ink hover:bg-lime",
  // Inherits the section's text colour, so it works on any background.
  outline: "border-current bg-transparent hover:bg-white hover:text-ink hover:border-ink",
};

const BASE =
  "inline-flex min-h-14 items-center justify-center gap-3 rounded-full border-[3px] px-7 py-3 text-lg font-bold leading-tight tracking-[-0.01em] transition-[background-color,color,transform] duration-150 active:translate-y-0.5 cursor-pointer text-center";

export function PillLink({
  tone,
  className = "",
  ...props
}: ComponentProps<typeof Link> & { tone: Tone }) {
  return <Link className={`${BASE} ${TONES[tone]} ${className}`} {...props} />;
}

export function PillButton({
  tone,
  className = "",
  ...props
}: ComponentProps<"button"> & { tone: Tone }) {
  return <button type="button" className={`${BASE} ${TONES[tone]} ${className}`} {...props} />;
}
