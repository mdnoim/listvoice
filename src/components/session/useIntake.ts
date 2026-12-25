"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import { ChatEngine } from "@/lib/agent/chatEngine";
import type { Engine, EngineError, EngineHost, EngineStatus } from "@/lib/agent/engine";
import { RealtimeEngine } from "@/lib/agent/realtimeEngine";
import { ScriptedEngine } from "@/lib/agent/scriptedEngine";
import type { SessionMode } from "@/lib/listing/draft";
import { getDraft, updateDraft } from "@/lib/listing/store";

/** Connects one engine at a time to the draft and to React. */
export function useIntake(listingId: string, initialMode: SessionMode, live: boolean) {
  const { lang } = useLanguage();
  const [mode, setModeState] = useState(initialMode);
  const [status, setStatus] = useState<EngineStatus>("idle");
  const [error, setError] = useState<EngineError | null>(null);
  const [muted, setMuted] = useState(false);
  const [pushToTalk, setPushToTalk] = useState(false);
  const [sound, setSound] = useState(true);

  const engine = useRef<Engine | null>(null);
  const latestLang = useRef(lang);
  const [getLevel] = useState(() => () => engine.current?.getLevel() ?? 0);

  const stop = useCallback(() => {
    engine.current?.stop();
    engine.current = null;
    setStatus("idle");
  }, []);

  const start = useCallback(
    (nextMode: SessionMode) => {
      engine.current?.stop();
      setError(null);

      // Late events from an engine that has been replaced must not land here.
      const isCurrent = () => engine.current === created;
      const host: EngineHost = {
        draft: () => getDraft(listingId)!,
        lang: () => latestLang.current,
        upsertMessage: (message) => {
          if (!isCurrent()) return;
          updateDraft(listingId, ({ transcript }) => ({
            transcript: transcript.some((item) => item.id === message.id)
              ? transcript.map((item) => (item.id === message.id ? message : item))
              : [...transcript, message],
          }));
        },
        removeMessage: (id) =>
          updateDraft(listingId, ({ transcript }) => ({
            transcript: transcript.filter((item) => item.id !== id),
          })),
        apply: ({ fields, descriptions, tone, completed }) =>
          updateDraft(listingId, (draft) => ({
            ...(fields && { fields }),
            ...(descriptions && { descriptions: { ...draft.descriptions, ...descriptions } }),
            ...(tone && { tone }),
            ...(completed && { completedAt: new Date().toISOString() }),
          })),
        setStep: (lastStep) => {
          if (isCurrent()) updateDraft(listingId, () => ({ lastStep }));
        },
        setStatus: (next) => {
          if (isCurrent()) setStatus(next);
        },
        fail: (reason) => {
          if (!isCurrent()) return;
          setError(reason);
          setStatus("idle");
        },
      };

      const created: Engine = !live
        ? new ScriptedEngine(host, { auto: nextMode === "voice" })
        : nextMode === "voice"
          ? new RealtimeEngine(host)
          : new ChatEngine(host);
      engine.current = created;
      setMuted(false);
      setPushToTalk(false);
      setSound(true);
      void created.start();
    },
    [listingId, live],
  );

  const setMode = useCallback(
    (next: SessionMode) => {
      stop();
      setError(null);
      setModeState(next);
      updateDraft(listingId, () => ({ mode: next }));
    },
    [listingId, stop],
  );

  // Typing needs no permission, so it starts by itself. Voice waits for a click.
  useEffect(() => {
    const timer = mode === "text" ? setTimeout(() => start("text")) : undefined;
    return () => {
      clearTimeout(timer);
      engine.current?.stop();
      engine.current = null;
    };
  }, [mode, start]);

  useEffect(() => {
    if (latestLang.current === lang) return;
    latestLang.current = lang;
    updateDraft(listingId, () => ({ language: lang }));
    engine.current?.languageChanged(lang);
  }, [lang, listingId]);

  return {
    mode,
    status,
    error,
    muted,
    pushToTalk,
    sound,
    getLevel,
    setMode,
    start: () => start(mode),
    stop,
    send: (text: string) => {
      setError(null);
      engine.current?.sendText(text);
    },
    photosAdded: (count: number) => engine.current?.photosAdded(count),
    toggleMute: () => {
      if (!(engine.current instanceof RealtimeEngine)) return;
      engine.current.setMuted(!muted);
      setMuted(!muted);
    },
    togglePushToTalk: () => {
      if (!(engine.current instanceof RealtimeEngine)) return;
      engine.current.setPushToTalk(!pushToTalk);
      setPushToTalk(!pushToTalk);
    },
    press: () => engine.current instanceof RealtimeEngine && engine.current.press(),
    letGo: () => engine.current instanceof RealtimeEngine && engine.current.letGo(),
    togglePause: () => {
      if (!(engine.current instanceof ScriptedEngine)) return;
      if (status === "paused") void engine.current.start();
      else engine.current.pause();
    },
    toggleSound: () => {
      if (!(engine.current instanceof ScriptedEngine)) return;
      engine.current.setSound(!sound);
      setSound(!sound);
    },
  };
}

export type Intake = ReturnType<typeof useIntake>;
