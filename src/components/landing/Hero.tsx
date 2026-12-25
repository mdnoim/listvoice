"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import { MicIcon, PauseIcon, PlayIcon, ReplayIcon } from "@/components/ui/icons";
import { PillLink } from "@/components/ui/PillButton";
import { VoiceOrb } from "@/components/voice/VoiceOrb";
import type { FieldId } from "@/lib/i18n";
import { useHeroDemo } from "./useHeroDemo";

const FIELDS: { id: FieldId; span: string }[] = [
  { id: "address", span: "col-span-2 lg:col-span-1" },
  { id: "type", span: "" },
  { id: "beds", span: "" },
  { id: "baths", span: "" },
  { id: "sqft", span: "" },
  { id: "price", span: "col-span-2 lg:col-span-1" },
];

/** Stands in for a microphone: a level that rises and falls like speech. */
function speechLevel() {
  const t = performance.now() / 1000;
  return 0.45 + 0.55 * Math.abs(Math.sin(t * 5.1) * Math.sin(t * 2.3 + 1));
}

export function Hero() {
  const { t } = useLanguage();
  const demo = useHeroDemo(t.hero.script);
  const speaking = useRef(false);
  const [getLevel] = useState(() => () => (speaking.current ? speechLevel() : 0.05));

  useEffect(() => {
    speaking.current = demo.speaking;
  }, [demo.speaking]);

  const control = demo.done
    ? { label: t.hero.replay, icon: <ReplayIcon /> }
    : demo.running
      ? { label: t.hero.pause, icon: <PauseIcon /> }
      : { label: t.hero.play, icon: <PlayIcon /> };

  const percent = Math.round((demo.filled.size / FIELDS.length) * 100);

  return (
    <section className="on-dark bg-blue text-white">
      <div className="shell grid gap-x-10 gap-y-12 pt-8 pb-12 lg:gap-y-0 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:pt-3 lg:pb-9">
        <div>
          <h1 className="tight max-w-[8.4ch] text-wrap text-display">{t.hero.title}</h1>
          <p className="mt-7 max-w-[38rem] text-lead text-pretty">{t.hero.lead}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <PillLink tone="lime" href="/representatives?mode=voice" prefetch={false}>
              <MicIcon />
              {t.cta.voice}
            </PillLink>
            <PillLink tone="outline" href="/representatives?mode=text" prefetch={false}>
              {t.cta.type}
            </PillLink>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <p className="sr-only">{t.hero.summary}</p>
          <VoiceOrb
            shape={demo.done ? "house" : "orb"}
            active={demo.running}
            getLevel={getLevel}
            className={`w-[min(68vw,17rem)] transition-colors duration-300 lg:w-[min(29vw,46svh,27rem)] ${
              demo.line.who === "you" && !demo.done ? "text-white" : "text-lime"
            }`}
          />
          <div aria-hidden className="mt-5 min-h-26 w-full max-w-md text-center">
            <p className="font-bold">{demo.line.who === "you" ? t.hero.you : "Maya"}</p>
            <p className="mt-1 text-[1.375rem] leading-snug tracking-[-0.01em]">
              {demo.line.words.map((word, index) => (
                <span
                  key={`${demo.lineIndex}-${index}`}
                  className={`transition-opacity duration-150 ${
                    demo.time >= word.at ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {word.text}{" "}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-[linear-gradient(to_bottom,var(--color-blue)_50%,var(--color-white)_50%)]">
        <div className="shell">
          <div className="on-light rounded-card border-[3px] border-ink bg-white text-ink">
            <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink py-1.5 pr-2 pl-5 lg:pl-7">
              <p className="leading-tight">{t.hero.sample}</p>
              <div className="flex items-center gap-4">
                <p className="text-xl font-bold tabular-nums">{percent}%</p>
                <button
                  type="button"
                  onClick={demo.toggle}
                  className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-ink px-4 text-base font-bold text-white hover:bg-blue"
                >
                  {control.icon}
                  <span className="max-[359px]:sr-only">{control.label}</span>
                </button>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-6 px-5 py-6 lg:grid-cols-[2.1fr_1.1fr_0.9fr_0.8fr_1fr_1.4fr] lg:px-7 lg:py-7">
              {FIELDS.map(({ id, span }) => {
                const filled = demo.filled.has(id);
                return (
                  <div key={id} className={span}>
                    <dt className="text-base">{t.hero.fields[id]}</dt>
                    <dd className="tight mt-1.5 flex h-[1.15em] items-center text-[clamp(1.75rem,2.7vw,2.625rem)] whitespace-nowrap">
                      {filled ? (
                        <motion.span
                          initial={{ y: 14, scale: 0.92 }}
                          animate={{ y: 0, scale: 1 }}
                          transition={{ type: "spring", stiffness: 520, damping: 22 }}
                          className="origin-left"
                        >
                          {t.hero.values[id]}
                        </motion.span>
                      ) : (
                        <span aria-hidden className="h-3 w-12 rounded-full bg-mist" />
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
