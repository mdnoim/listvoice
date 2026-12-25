"use client";

import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import { PauseIcon, PlayIcon } from "@/components/ui/icons";
import { PillButton, PillLink } from "@/components/ui/PillButton";
import { PORTRAITS, RepAvatar } from "@/components/voice/RepAvatar";
import { useVoiceSample } from "@/components/voice/useVoiceSample";
import { fill } from "@/lib/i18n";
import { REPRESENTATIVES, formatUsd } from "@/lib/representatives";

export function Representatives() {
  const { t, lang } = useLanguage();
  const [index, setIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const sample = useVoiceSample();
  const rep = REPRESENTATIVES[index];
  const isPlaying = sample.playing === rep.id;

  const select = (next: number) => {
    if (next === index) return;
    sample.stop();
    setIndex(next);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const count = REPRESENTATIVES.length;
    const next = {
      ArrowDown: (index + 1) % count,
      ArrowRight: (index + 1) % count,
      ArrowUp: (index - 1 + count) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="representatives" className="on-light bg-mist py-20 lg:py-32">
      <div className="shell">
        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end">
          <h2 className="tight max-w-[12ch] text-title">{t.reps.title}</h2>
          <p className="max-w-[36ch] text-lead">{t.reps.lead}</p>
        </div>

        <div className="mt-12 grid gap-x-14 gap-y-8 lg:mt-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div
            role="tablist"
            aria-label={t.reps.tabs}
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
            className="grid grid-cols-5 gap-2 lg:flex lg:flex-col lg:justify-between lg:gap-0"
          >
            {REPRESENTATIVES.map((item, position) => {
              const selected = position === index;
              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    tabs.current[position] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`rep-tab-${item.id}`}
                  aria-selected={selected}
                  aria-controls="rep-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(position)}
                  className="group relative cursor-pointer text-center lg:min-h-24 lg:py-2 lg:text-left"
                >
                  <RepAvatar
                    id={item.id}
                    className={`aspect-square w-full rounded-2xl border-[3px] lg:hidden ${
                      selected ? "border-ink" : "border-transparent"
                    }`}
                  />
                  <span
                    className={`relative mt-1 inline-block text-base font-bold lg:mt-0 lg:text-[clamp(3.5rem,6.2vw,5.75rem)] lg:leading-none lg:tracking-[-0.045em] ${
                      selected ? "text-blue" : "text-ink group-hover:text-blue"
                    }`}
                  >
                    {item.name}
                    {selected && (
                      <motion.span
                        layoutId="rep"
                        transition={{ type: "spring", stiffness: 480, damping: 36 }}
                        className="absolute inset-x-0 -bottom-1 h-1 rounded-full bg-blue lg:-bottom-3 lg:h-1.5"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id="rep-panel"
            aria-labelledby={`rep-tab-${rep.id}`}
            className="grid overflow-hidden rounded-card border-[3px] border-ink bg-white md:grid-cols-2"
          >
            <div
              className="on-dark flex flex-col justify-between border-b-[3px] border-ink text-white md:border-r-[3px] md:border-b-0"
              style={{ background: PORTRAITS[rep.id].bg }}
            >
              <p className="p-6 text-[1.5rem] leading-[1.2] font-bold tracking-[-0.02em] text-pretty lg:p-8 lg:text-[1.75rem]">
                “{rep.intro[lang]}”
              </p>
              <RepAvatar
                id={rep.id}
                talking={isPlaying}
                className="mx-auto block w-full max-w-80 md:max-w-none"
              />
            </div>
            <div className="flex flex-col p-6 lg:min-h-[38rem] lg:p-9">
              <h3 className="tight text-heading">{rep.role[lang]}</h3>
              <p className="mt-4 text-lead">{rep.personality[lang]}</p>
              <p className="mt-auto flex flex-wrap items-baseline gap-x-3 pt-8">
                <span className="tight text-[2.75rem]">{formatUsd(rep.priceCents, lang)}</span>
                <span>{t.reps.fee}</span>
              </p>
              <div className="mt-5 flex flex-col gap-3">
                <PillLink tone="ink" href={`/representatives?rep=${rep.id}`} prefetch={false}>
                  {fill(t.reps.talk, { name: rep.name })}
                </PillLink>
                <PillButton
                  tone="white"
                  onClick={() => (isPlaying ? sample.stop() : sample.play(rep, lang))}
                >
                  {isPlaying ? <PauseIcon /> : <PlayIcon />}
                  {isPlaying ? t.reps.stop : fill(t.reps.hear, { name: rep.name })}
                </PillButton>
              </div>
              <p role="status" className="mt-4 text-base">
                {sample.unavailable ? t.reps.unavailable : t.reps.note}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
