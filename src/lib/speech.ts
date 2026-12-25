"use client";

import type { Lang } from "@/lib/i18n/config";

export interface Speech {
  /** Resolves false when this browser could not speak the line. */
  done: Promise<boolean>;
  cancel: () => void;
}

/** How long to wait for the browser to start speaking before giving up. */
const START_TIMEOUT = 1500;

/** Reads a line with the browser's built-in voice. */
export function speak(
  text: string,
  lang: Lang,
  { rate, pitch }: { rate: number; pitch: number },
): Speech {
  const synth = window.speechSynthesis;
  if (!synth) return { done: Promise.resolve(false), cancel: () => {} };

  let finish: (spoken: boolean) => void = () => {};
  const done = new Promise<boolean>((resolve) => (finish = resolve));

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = lang === "es" ? "es-US" : "en-US";
  speech.rate = rate;
  speech.pitch = pitch;
  const voice = synth.getVoices().find((item) => item.lang.startsWith(lang));
  if (voice) speech.voice = voice;

  const giveUp = setTimeout(() => {
    synth.cancel();
    finish(false);
  }, START_TIMEOUT);
  speech.onstart = () => clearTimeout(giveUp);
  speech.onend = () => {
    clearTimeout(giveUp);
    finish(true);
  };
  speech.onerror = () => {
    clearTimeout(giveUp);
    finish(false);
  };

  synth.cancel();
  synth.speak(speech);
  return {
    done,
    cancel: () => {
      clearTimeout(giveUp);
      synth.cancel();
      finish(true);
    },
  };
}

/** Stands in for a microphone: a level that rises and falls like speech. */
export function simulatedLevel(): number {
  const t = performance.now() / 1000;
  return 0.45 + 0.55 * Math.abs(Math.sin(t * 5.1) * Math.sin(t * 2.3 + 1));
}
