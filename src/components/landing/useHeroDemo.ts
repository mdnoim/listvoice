"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FieldId, ScriptLine } from "@/lib/i18n";
import { useReducedMotion } from "@/lib/useReducedMotion";

const TICK = 80;
const WORD = 270;
const LINE_GAP = 650;
const LEAD_IN = 500;
const HOLD = 900;

interface TimedWord {
  text: string;
  at: number;
  fills?: FieldId;
}

interface TimedLine {
  who: ScriptLine["who"];
  words: TimedWord[];
  start: number;
  end: number;
}

function schedule(script: ScriptLine[]): { lines: TimedLine[]; total: number } {
  let clock = LEAD_IN;
  const lines = script.map((line) => {
    const start = clock;
    const words = line.parts.flatMap((part) =>
      part.text.split(" ").map((text, index, all): TimedWord => {
        const at = clock;
        clock += WORD;
        return { text, at, fills: index === all.length - 1 ? part.fills : undefined };
      }),
    );
    const end = clock;
    clock += LINE_GAP;
    return { who: line.who, words, start, end };
  });
  return { lines, total: clock - LINE_GAP + HOLD };
}

/** Plays the hero's sample conversation once, with pause and replay. */
export function useHeroDemo(script: ScriptLine[]) {
  const reduced = useReducedMotion();
  const { lines, total } = useMemo(() => schedule(script), [script]);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [asked, setAsked] = useState(false);

  // With reduced motion, show the finished listing unless the visitor presses play.
  const skipped = reduced && !asked;
  const time = skipped ? total : Math.min(elapsed, total);
  const done = time >= total;
  const running = playing && !done;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setElapsed((value) => value + TICK), TICK);
    return () => clearInterval(timer);
  }, [running]);

  const toggle = useCallback(() => {
    setAsked(true);
    if (done) {
      setElapsed(0);
      setPlaying(true);
    } else {
      setPlaying((value) => !value);
    }
  }, [done]);

  const lineIndex = Math.max(
    0,
    lines.findLastIndex((line) => time >= line.start),
  );
  const line = lines[lineIndex];
  const filled = new Set(
    lines.flatMap((item) =>
      item.words.flatMap((word) => (word.fills && time >= word.at + WORD ? [word.fills] : [])),
    ),
  );

  return {
    line,
    lineIndex,
    time,
    filled,
    done,
    running,
    speaking: running && time >= line.start && time < line.end,
    started: time >= LEAD_IN,
    toggle,
  };
}
