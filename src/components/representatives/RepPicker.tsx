"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import { CheckIcon, MicIcon, PauseIcon, PlayIcon } from "@/components/ui/icons";
import { PillButton, PillLink } from "@/components/ui/PillButton";
import { PORTRAITS, RepAvatar } from "@/components/voice/RepAvatar";
import { useVoiceSample } from "@/components/voice/useVoiceSample";
import { fill } from "@/lib/i18n";
import { newDraft, type ListingDraft, type SessionMode } from "@/lib/listing/draft";
import { progress } from "@/lib/listing/fields";
import { latestOpenDraft, putDraft, subscribeDrafts } from "@/lib/listing/store";
import { REPRESENTATIVES, formatUsd, type RepId } from "@/lib/representatives";

const sessionUrl = (draft: ListingDraft, mode = draft.mode) => `/session/${draft.id}?mode=${mode}`;

export function RepPicker({ initial }: { initial: RepId }) {
  const { t, lang } = useLanguage();
  const router = useRouter();
  const [selected, setSelected] = useState<RepId>(initial);
  const sample = useVoiceSample();
  const unfinished = useSyncExternalStore(subscribeDrafts, latestOpenDraft, () => null);
  const rep = REPRESENTATIVES.find((item) => item.id === selected)!;

  const start = (mode: SessionMode) => {
    sample.stop();
    const draft = newDraft(crypto.randomUUID(), selected, lang, mode);
    putDraft(draft);
    router.push(sessionUrl(draft));
  };

  return (
    <main id="content" className="on-light bg-mist">
      <div className="shell pt-12 pb-10 lg:pt-20">
        {unfinished && (
          <div className="mb-10 flex flex-col gap-4 rounded-card border-[3px] border-ink bg-white p-5 sm:flex-row sm:items-center sm:justify-between lg:px-7">
            <p className="text-lead font-bold">{t.choose.resume}</p>
            <PillLink tone="ink" href={sessionUrl(unfinished)}>
              {fill(t.choose.resumeCta, {
                name: unfinished.fields.address ?? t.choose.untitled,
                percent: String(progress(unfinished.fields, unfinished.photos.length)),
              })}
            </PillLink>
          </div>
        )}

        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end">
          <h1 className="tight max-w-[12ch] text-title">{t.choose.title}</h1>
          <p className="max-w-[38ch] text-lead">{t.choose.lead}</p>
        </div>

        <fieldset className="mt-10 lg:mt-16">
          <legend className="sr-only">{t.choose.legend}</legend>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {REPRESENTATIVES.map((item) => {
              const isSelected = item.id === selected;
              const isPlaying = sample.playing === item.id;
              return (
                <div
                  key={item.id}
                  className={`relative grid grid-cols-[7.5rem_1fr] overflow-hidden rounded-card border-[3px] border-ink bg-white md:grid-rows-[auto_1fr] xl:flex xl:flex-col has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue ${
                    isSelected ? "ring-[5px] ring-blue" : ""
                  }`}
                >
                  <div
                    className="flex items-end border-r-[3px] border-b-[3px] border-ink xl:border-r-0"
                    style={{ background: PORTRAITS[item.id].bg }}
                  >
                    <RepAvatar id={item.id} talking={isPlaying} className="block w-full" />
                  </div>
                  {/* The label covers the card, so a click anywhere selects it. */}
                  <label className="flex cursor-pointer flex-col justify-center border-b-[3px] border-ink px-5 py-4 after:absolute after:inset-0 xl:border-b-0 xl:pb-0">
                    <input
                      type="radio"
                      name="representative"
                      value={item.id}
                      checked={isSelected}
                      onChange={() => {
                        sample.stop();
                        setSelected(item.id);
                      }}
                      className="sr-only"
                    />
                    <span className="tight block text-[2.5rem]">{item.name}</span>
                    <span className="mt-1.5 block leading-snug font-bold">{item.role[lang]}</span>
                  </label>
                  {isSelected && (
                    <span className="absolute top-3 left-3 grid size-9 place-items-center rounded-full border-[3px] border-ink bg-lime">
                      <CheckIcon className="size-5" />
                      <span className="sr-only">{t.choose.selected}</span>
                    </span>
                  )}
                  <div className="col-span-2 flex flex-1 flex-col p-5 xl:pt-3">
                    <p className="text-base leading-[1.45]">{item.personality[lang]}</p>
                    <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-4">
                      <span className="tight text-[1.75rem]">{formatUsd(item.priceCents, lang)}</span>
                      <span className="text-base">{t.reps.fee}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => (isPlaying ? sample.stop() : sample.play(item, lang))}
                      className="relative mt-3 flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-[3px] border-ink px-4 text-base leading-tight font-bold hover:bg-ink hover:text-white"
                    >
                      {isPlaying ? <PauseIcon /> : <PlayIcon />}
                      {isPlaying ? t.reps.stop : fill(t.reps.hear, { name: item.name })}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <p role="status" className="mt-5 min-h-12 max-w-[70ch] sm:min-h-6">
            {sample.unavailable
              ? `“${REPRESENTATIVES.find((item) => item.id === sample.lastPlayed)?.intro[lang] ?? ""}” ${t.reps.unavailable}`
              : t.reps.note}
          </p>
        </fieldset>
      </div>

      <div className="sticky bottom-0 z-10 border-t-[3px] border-ink bg-white">
        <div className="shell flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:py-4">
          <p className="flex items-baseline gap-3">
            <span className="tight text-[1.75rem] sm:text-heading">{rep.name}</span>
            <span>
              {formatUsd(rep.priceCents, lang)} {t.reps.fee}
            </span>
          </p>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-3">
            <PillButton tone="lime" onClick={() => start("voice")} className="max-sm:px-3 max-sm:text-base">
              <MicIcon className="size-6 max-sm:hidden" />
              {t.cta.voice}
            </PillButton>
            <PillButton tone="white" onClick={() => start("text")} className="max-sm:px-3 max-sm:text-base">
              {t.cta.type}
            </PillButton>
          </div>
        </div>
      </div>
    </main>
  );
}
