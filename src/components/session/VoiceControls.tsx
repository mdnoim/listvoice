"use client";

import { useLanguage } from "@/components/site/LanguageProvider";
import { MicIcon, MicOffIcon, PauseIcon, PlayIcon, SoundIcon } from "@/components/ui/icons";
import { PillButton } from "@/components/ui/PillButton";
import type { ListingDraft } from "@/lib/listing/draft";
import type { Intake } from "./useIntake";

const CONTROL = "max-sm:flex-1 max-sm:px-4 max-sm:text-base";

export function VoiceControls({ intake, draft, live }: { intake: Intake; draft: ListingDraft; live: boolean }) {
  const { t } = useLanguage();
  const s = t.session;
  const resuming = draft.transcript.length > 0;
  const toText = (
    <PillButton tone="outline" className={CONTROL} onClick={() => intake.setMode("text")}>
      {s.toText}
    </PillButton>
  );

  if (intake.status === "idle") {
    const label = live ? (resuming ? s.resumeVoice : s.startVoice) : resuming ? s.resumeDemo : s.startDemo;
    return (
      <div className="mx-auto max-w-xl text-center">
        <div className="flex flex-wrap justify-center gap-3">
          {(live || !draft.completedAt) && (
            <PillButton tone="lime" className={CONTROL} onClick={intake.start}>
              {live ? <MicIcon /> : <PlayIcon />}
              {label}
            </PillButton>
          )}
          {toText}
        </div>
        <p className="mt-4 text-base leading-snug">{live ? s.micNote : s.demoNote}</p>
      </div>
    );
  }

  if (!live) {
    return (
      <div className="flex flex-wrap justify-center gap-3">
        {!draft.completedAt && (
          <PillButton tone="white" className={CONTROL} onClick={intake.togglePause}>
            {intake.status === "paused" ? <PlayIcon /> : <PauseIcon />}
            {intake.status === "paused" ? s.resume : s.pause}
          </PillButton>
        )}
        <PillButton
          tone="outline"
          className={CONTROL}
          aria-label={intake.sound ? s.soundOn : s.soundOff}
          onClick={intake.toggleSound}
        >
          <SoundIcon off={!intake.sound} />
          <span className="max-sm:hidden">{intake.sound ? s.soundOn : s.soundOff}</span>
        </PillButton>
        {toText}
      </div>
    );
  }

  const holding = intake.pushToTalk && intake.status === "hearing";
  return (
    <div className="mx-auto max-w-2xl">
      {intake.pushToTalk && (
        <PillButton
          tone="lime"
          className={`mb-3 min-h-20 w-full touch-none text-xl select-none ${holding ? "bg-white" : ""}`}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            intake.press();
          }}
          onPointerUp={intake.letGo}
          onPointerCancel={intake.letGo}
          onContextMenu={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (event.key !== " " && event.key !== "Enter") return;
            event.preventDefault();
            if (!event.repeat) intake.press();
          }}
          onKeyUp={(event) => {
            if (event.key === " " || event.key === "Enter") intake.letGo();
          }}
          onBlur={intake.letGo}
        >
          <MicIcon />
          {holding ? s.holding : s.hold}
        </PillButton>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        {!intake.pushToTalk && (
          <PillButton tone={intake.muted ? "lime" : "white"} className={CONTROL} onClick={intake.toggleMute}>
            {intake.muted ? <MicOffIcon /> : <MicIcon />}
            {intake.muted ? s.unmute : s.mute}
          </PillButton>
        )}
        <PillButton
          tone={intake.pushToTalk ? "white" : "outline"}
          className={CONTROL}
          aria-pressed={intake.pushToTalk}
          onClick={intake.togglePushToTalk}
        >
          {s.pushToTalk}
        </PillButton>
        <PillButton tone="outline" className={CONTROL} onClick={intake.stop}>
          {s.end}
        </PillButton>
        {toText}
      </div>
    </div>
  );
}
