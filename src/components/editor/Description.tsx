"use client";

import { useRef, useState } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import { PillButton } from "@/components/ui/PillButton";
import { INPUT } from "@/components/ui/fields";
import { templateDescription } from "@/lib/agent/template";
import { LANGUAGES, type Lang } from "@/lib/i18n/config";
import type { ListingDraft, Tone } from "@/lib/listing/draft";
import { getDraft, updateDraft } from "@/lib/listing/store";

const TONES: Tone[] = ["warm", "luxury", "concise"];

type Descriptions = ListingDraft["descriptions"];

async function write(draft: ListingDraft, live: boolean): Promise<Descriptions> {
  if (!live) {
    return {
      en: templateDescription(draft.fields, draft.tone, "en"),
      es: templateDescription(draft.fields, draft.tone, "es"),
    };
  }
  const response = await fetch("/api/description", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields: draft.fields, tone: draft.tone, langs: LANGUAGES }),
  });
  if (!response.ok) throw new Error(String(response.status));
  return (await response.json()) as Descriptions;
}

export function Description({ draft, live }: { draft: ListingDraft; live: boolean }) {
  const { t, lang } = useLanguage();
  const e = t.editor;
  const [shown, setShown] = useState<Lang>(lang);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [previous, setPrevious] = useState<Descriptions | null>(null);
  const tabs = useRef<Partial<Record<Lang, HTMLButtonElement | null>>>({});

  const names: Record<Lang, string> = { en: e.english, es: e.spanish };
  const hasText = Boolean(draft.descriptions.en || draft.descriptions.es);

  const generate = async () => {
    const latest = getDraft(draft.id) ?? draft;
    if (Object.values(latest.fields).every((value) => value === undefined)) return setNotice(e.needDetails);
    setBusy(true);
    setNotice("");
    try {
      const descriptions = await write(latest, live);
      setPrevious(hasText ? (getDraft(draft.id)?.descriptions ?? null) : null);
      updateDraft(draft.id, () => ({ descriptions }));
    } catch (error) {
      setNotice(error instanceof Error && error.message === "429" ? e.writeLimited : e.writeFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-labelledby="description-title"
      className="rounded-card border-[3px] border-ink bg-white p-5 lg:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="description-title" className="tight text-heading">
          {e.description}
        </h2>
        <div
          role="tablist"
          aria-label={e.language}
          className="flex rounded-full border-[3px] border-ink p-0.5"
        >
          {LANGUAGES.map((item) => (
            <button
              key={item}
              ref={(node) => {
                tabs.current[item] = node;
              }}
              type="button"
              role="tab"
              id={`tab-${item}`}
              aria-selected={shown === item}
              aria-controls="description-panel"
              tabIndex={shown === item ? 0 : -1}
              onClick={() => setShown(item)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
                const other = item === "en" ? "es" : "en";
                setShown(other);
                tabs.current[other]?.focus();
              }}
              className="min-h-11 cursor-pointer rounded-full px-5 font-bold aria-selected:bg-ink aria-selected:text-white"
            >
              {names[item]}
            </button>
          ))}
        </div>
      </div>

      <div id="description-panel" role="tabpanel" aria-labelledby={`tab-${shown}`} className="mt-5">
        <textarea
          lang={shown}
          aria-label={`${e.description}, ${names[shown]}`}
          placeholder={e.placeholder}
          maxLength={5000}
          value={draft.descriptions[shown] ?? ""}
          onChange={({ target }) =>
            updateDraft(draft.id, ({ descriptions }) => ({
              descriptions: { ...descriptions, [shown]: target.value },
            }))
          }
          className={`${INPUT} field-sizing-content min-h-56 resize-none px-5 py-4 leading-relaxed`}
        />
      </div>

      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <fieldset>
          <legend className="sr-only">{e.tone}</legend>
          <div className="flex flex-wrap gap-2">
            {TONES.map((tone) => (
              <label
                key={tone}
                className="flex min-h-12 cursor-pointer items-center rounded-full border-[3px] border-ink px-4 font-bold has-checked:bg-blue has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue"
              >
                <input
                  type="radio"
                  name="tone"
                  value={tone}
                  checked={draft.tone === tone}
                  onChange={() => updateDraft(draft.id, () => ({ tone }))}
                  className="sr-only"
                />
                {e.tones[tone]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <PillButton
            tone="lime"
            disabled={busy}
            onClick={generate}
            className="min-h-12! px-5! py-2! text-base!"
          >
            {busy ? e.writing : hasText ? e.rewrite : e.write}
          </PillButton>
          {previous && !busy && (
            <PillButton
              tone="white"
              className="min-h-12! px-5! py-2! text-base!"
              onClick={() => {
                updateDraft(draft.id, () => ({ descriptions: previous }));
                setPrevious(null);
              }}
            >
              {e.undo}
            </PillButton>
          )}
        </div>
      </div>
      <p role="status" className={notice ? "mt-4 font-bold" : "sr-only"}>
        {notice}
      </p>
      {!live && <p className="mt-4 text-base">{e.templateNote}</p>}
    </section>
  );
}
