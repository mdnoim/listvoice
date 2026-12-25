"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n/config";
import type { RepId, Representative } from "@/lib/representatives";
import { speak, type Speech } from "@/lib/speech";

const SILENT_SAMPLE = 3500;

/** Plays a representative's intro line. */
export function useVoiceSample() {
  const [playing, setPlaying] = useState<RepId | null>(null);
  const [lastPlayed, setLastPlayed] = useState<RepId | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const speech = useRef<Speech | null>(null);

  const stop = useCallback(() => {
    speech.current?.cancel();
    speech.current = null;
    setPlaying(null);
  }, []);

  useEffect(() => {
    // Asking for the list makes Chrome start loading its voices.
    window.speechSynthesis?.getVoices();
    return stop;
  }, [stop]);

  const play = useCallback(
    async (rep: Representative, lang: Lang) => {
      stop();
      setUnavailable(false);
      setPlaying(rep.id);
      setLastPlayed(rep.id);
      const current = speak(rep.intro[lang], lang, rep.sample);
      speech.current = current;

      const spoken = await current.done;
      if (speech.current !== current) return;
      if (!spoken) {
        setUnavailable(true);
        await new Promise((resolve) => setTimeout(resolve, SILENT_SAMPLE));
        if (speech.current !== current) return;
      }
      setPlaying(null);
    },
    [stop],
  );

  return { playing, lastPlayed, unavailable, play, stop };
}
