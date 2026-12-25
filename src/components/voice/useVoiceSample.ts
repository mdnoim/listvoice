"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n/config";
import type { RepId, Representative } from "@/lib/representatives";

/** How long to wait for the browser to start speaking before giving up. */
const START_TIMEOUT = 1500;
const SILENT_SAMPLE = 3500;

/** Reads a representative's intro line with the browser's built-in voice. */
export function useVoiceSample() {
  const [playing, setPlaying] = useState<RepId | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Ignores events from a sample that has since been stopped or replaced. */
  const run = useRef(0);

  const stop = useCallback(() => {
    run.current++;
    clearTimeout(timer.current);
    window.speechSynthesis?.cancel();
    setPlaying(null);
  }, []);

  useEffect(() => {
    // Asking for the list makes Chrome start loading its voices.
    window.speechSynthesis?.getVoices();
    return stop;
  }, [stop]);

  const play = useCallback(
    (rep: Representative, lang: Lang) => {
      stop();
      const id = run.current;
      const current = () => id === run.current;
      setPlaying(rep.id);
      setUnavailable(false);

      const showSilently = () => {
        if (!current()) return;
        window.speechSynthesis?.cancel();
        setUnavailable(true);
        timer.current = setTimeout(() => current() && setPlaying(null), SILENT_SAMPLE);
      };

      if (!window.speechSynthesis) return showSilently();

      const speech = new SpeechSynthesisUtterance(rep.intro[lang]);
      speech.lang = lang === "es" ? "es-US" : "en-US";
      speech.rate = rep.sample.rate;
      speech.pitch = rep.sample.pitch;
      const voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith(lang));
      if (voice) speech.voice = voice;
      speech.onstart = () => current() && clearTimeout(timer.current);
      speech.onend = () => current() && setPlaying(null);
      speech.onerror = () => {
        clearTimeout(timer.current);
        showSilently();
      };
      timer.current = setTimeout(showSilently, START_TIMEOUT);
      window.speechSynthesis.speak(speech);
    },
    [stop],
  );

  return { playing, unavailable, play, stop };
}
