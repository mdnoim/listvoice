"use client";

import Link from "next/link";
import { useState } from "react";
import { LanguageToggle } from "@/components/site/LanguageToggle";
import { useLanguage } from "@/components/site/LanguageProvider";
import { LogoMark } from "@/components/site/Logo";
import { MicIcon } from "@/components/ui/icons";
import { PillButton, PillLink } from "@/components/ui/PillButton";
import { RepAvatar } from "@/components/voice/RepAvatar";
import { VoiceOrb } from "@/components/voice/VoiceOrb";
import { fill } from "@/lib/i18n";
import type { ListingDraft, SessionMode } from "@/lib/listing/draft";
import { progress } from "@/lib/listing/fields";
import { useDraft } from "@/lib/listing/store";
import { REPRESENTATIVES } from "@/lib/representatives";
import { Composer } from "./Composer";
import { ListingPanel } from "./ListingPanel";
import { Transcript } from "./Transcript";
import { VoiceControls } from "./VoiceControls";
import { useIntake } from "./useIntake";
import { SaveLabel } from "@/components/account/SaveLabel";

interface SessionProps {
  listingId: string;
  initialMode: SessionMode;
  /** False when no OpenAI key is set, which runs the scripted demo. */
  live: boolean;
}

export function Session(props: SessionProps) {
  const draft = useDraft(props.listingId);
  const { t } = useLanguage();

  if (draft) return <Room {...props} draft={draft} />;
  return (
    <main className="on-dark flex min-h-svh flex-col items-start justify-center bg-blue text-white">
      <div className="shell">
        {draft === undefined ? (
          <p className="text-lead">{t.session.loading}</p>
        ) : (
          <>
            <h1 className="tight max-w-[12ch] text-title">{t.session.notFound}</h1>
            <p className="mt-6 max-w-[44ch] text-lead">{t.session.notFoundBody}</p>
            <PillLink tone="lime" href="/representatives" className="mt-9">
              {t.session.startNew}
            </PillLink>
          </>
        )}
      </div>
    </main>
  );
}

function Room({ listingId, initialMode, live, draft }: SessionProps & { draft: ListingDraft }) {
  const { t, lang } = useLanguage();
  const s = t.session;
  const intake = useIntake(listingId, initialMode, live);
  const [tab, setTab] = useState<"talk" | "listing">("talk");
  const rep = REPRESENTATIVES.find((item) => item.id === draft.representativeId)!;
  const voice = intake.mode === "voice";
  const percent = progress(draft.fields, draft.photos.length);

  const statusText = fill(
    !live && draft.completedAt && intake.status !== "speaking" && intake.status !== "thinking"
      ? s.status.done
      : voice
        ? !live && intake.status === "hearing"
          ? s.status.hearingDemo
          : s.status[intake.status]
        : intake.status === "thinking" || intake.status === "speaking"
          ? s.status.typing
          : s.status.waiting,
    { name: rep.name },
  );

  return (
    <main className="flex h-svh flex-col bg-blue">
      <h1 className="sr-only">{fill(s.title, { name: rep.name })}</h1>
      <header className="on-dark flex min-h-18 shrink-0 items-center gap-2 bg-blue px-5 text-white sm:gap-3 lg:border-b-[3px] lg:border-ink lg:px-7">
        <Link
          href="/"
          aria-label="Listvoice"
          className="flex min-h-11 items-center gap-2.5 text-[1.375rem] font-bold tracking-[-0.04em]"
        >
          <LogoMark className="h-6 text-lime" />
          <span className="max-sm:sr-only">Listvoice</span>
        </Link>
        <p className="mr-auto ml-5 hidden text-base lg:block">
          <SaveLabel />
        </p>
        <p className="mr-auto lg:hidden" />
        <LanguageToggle />
        <Link
          href="/listings"
          className="flex min-h-12 items-center rounded-full border-[3px] border-white px-4 font-bold hover:bg-white hover:text-ink"
        >
          {s.exit}
        </Link>
      </header>

      <div
        role="group"
        aria-label={`${s.tabs.talk}, ${s.tabs.listing}`}
        className="on-dark flex shrink-0 gap-2 bg-blue px-5 pb-3 lg:hidden"
      >
        {(["talk", "listing"] as const).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className="min-h-12 flex-1 cursor-pointer rounded-full border-[3px] border-white px-3 font-bold text-white aria-pressed:bg-white aria-pressed:text-ink"
          >
            {id === "talk" ? s.tabs.talk : `${s.tabs.listing} ${percent}%`}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <section
          aria-label={s.tabs.talk}
          className={`on-dark min-h-0 flex-col bg-blue text-white lg:flex ${tab === "talk" ? "flex" : "hidden"}`}
        >
          <div
            className={`flex shrink-0 items-center ${
              voice
                ? "flex-col gap-4 px-5 pt-3 lg:px-10 lg:pt-8"
                : "mx-auto w-full max-w-2xl gap-3 px-5 sm:gap-4 pt-2 lg:px-0 lg:pt-7"
            }`}
          >
            {voice ? (
              <VoiceOrb
                shape={draft.completedAt && intake.status !== "speaking" ? "house" : "orb"}
                active={!["idle", "paused"].includes(intake.status)}
                getLevel={intake.getLevel}
                className={`w-[min(44vw,24svh)] transition-colors duration-300 lg:w-[min(24vw,36svh)] ${
                  intake.status === "hearing" ? "text-white" : "text-lime"
                }`}
              />
            ) : (
              <RepAvatar id={rep.id} className="size-16 shrink-0 rounded-full border-[3px] border-ink" />
            )}
            <div className={voice ? "text-center" : "mr-auto"}>
              {!voice && <p className="tight text-2xl">{rep.name}</p>}
              <p role="status" className={voice ? "text-lg font-bold" : "mt-1"}>
                {statusText}
              </p>
            </div>
            {!voice && (
              <button
                type="button"
                onClick={() => intake.setMode("voice")}
                className="flex min-h-12 cursor-pointer items-center gap-2 rounded-full border-[3px] border-white px-4 text-base leading-tight font-bold hover:bg-white hover:text-ink"
              >
                <MicIcon className="size-5 shrink-0" />
                {s.toVoice}
              </button>
            )}
          </div>

          {voice && draft.transcript.length === 0 && (
            <p
              aria-hidden
              className="tight mx-auto my-auto max-w-[14ch] px-5 text-center text-[clamp(2.25rem,4.4vw,4rem)]"
            >
              {fill(s.title, { name: rep.name })}
            </p>
          )}
          {(!voice || draft.transcript.length > 0) && (
            <Transcript messages={draft.transcript} repName={rep.name} />
          )}

          <div className="shrink-0 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:px-10 lg:pb-8">
            {intake.error && (
              <div
                role="alert"
                className="on-light mx-auto mb-4 flex max-w-2xl flex-col gap-3 rounded-3xl border-[3px] border-ink bg-white p-4 text-ink sm:flex-row sm:items-center"
              >
                <p className="flex-1 leading-snug font-bold">{s.errors[intake.error]}</p>
                {intake.error === "connection" && (
                  <PillButton tone="ink" className="min-h-12! py-2! text-base!" onClick={intake.start}>
                    {s.retry}
                  </PillButton>
                )}
              </div>
            )}
            {voice ? (
              <VoiceControls intake={intake} draft={draft} live={live} />
            ) : (
              <>
                <Composer draft={draft} live={live} onSend={intake.send} />
                {!live && <p className="mx-auto mt-3 max-w-2xl text-base leading-snug">{s.demoTextNote}</p>}
              </>
            )}
          </div>
        </section>

        <aside
          aria-label={s.progress}
          lang={lang}
          className={`on-light min-h-0 overflow-y-auto bg-mist lg:block lg:border-l-[3px] lg:border-ink ${
            tab === "listing" ? "" : "hidden"
          }`}
        >
          <ListingPanel draft={draft} onPhotosAdded={intake.photosAdded} />
        </aside>
      </div>
    </main>
  );
}
