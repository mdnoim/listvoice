"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import { SendIcon } from "@/components/ui/icons";
import { SAMPLE_ANSWERS } from "@/lib/agent/script";
import type { ListingDraft } from "@/lib/listing/draft";

const CHIP =
  "min-h-11 cursor-pointer rounded-full border-2 border-white px-4 text-base font-bold hover:bg-white hover:text-ink";

export function Composer({
  draft,
  live,
  onSend,
}: {
  draft: ListingDraft;
  live: boolean;
  onSend: (text: string) => void;
}) {
  const { t, lang } = useLanguage();
  const [text, setText] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // On a phone this would open the keyboard over the first question.
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus();
  }, []);

  const send = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText("");
    input.current?.focus({ preventScroll: true });
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      {!live && !draft.completedAt && draft.lastStep && (
        <div className="mb-3 flex flex-wrap gap-2">
          <button type="button" className={CHIP} onClick={() => send(SAMPLE_ANSWERS[lang][draft.lastStep!])}>
            {t.session.sample}
          </button>
          <button type="button" className={CHIP} onClick={() => send(t.session.skipText)}>
            {t.session.skip}
          </button>
        </div>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(text);
        }}
        className="on-light flex items-end gap-2 rounded-[2rem] border-[3px] border-ink bg-white p-1.5 text-ink has-[textarea:focus-visible]:outline-3 has-[textarea:focus-visible]:outline-offset-3 has-[textarea:focus-visible]:outline-white"
      >
        <textarea
          ref={input}
          rows={1}
          value={text}
          maxLength={2000}
          aria-label={t.session.placeholder}
          placeholder={t.session.placeholder}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            send(text);
          }}
          className="field-sizing-content max-h-36 min-h-12 flex-1 resize-none bg-transparent px-4 py-2.5 text-lg outline-none placeholder:text-ink/65"
        />
        <button
          type="submit"
          aria-label={t.session.send}
          className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full border-[3px] border-ink bg-lime hover:bg-ink hover:text-white"
        >
          <SendIcon />
        </button>
      </form>
    </div>
  );
}
