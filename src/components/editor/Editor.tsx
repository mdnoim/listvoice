"use client";

import Link from "next/link";
import { useState } from "react";
import { SaveLabel } from "@/components/account/SaveLabel";
import { Photos } from "@/components/listing/Photos";
import { ProgressHouse } from "@/components/listing/ProgressHouse";
import { useLanguage } from "@/components/site/LanguageProvider";
import { PillButton, PillLink } from "@/components/ui/PillButton";
import { fill } from "@/lib/i18n";
import { blockers, type ListingDraft } from "@/lib/listing/draft";
import { FIELD_IDS, progress } from "@/lib/listing/fields";
import { getDraft, updateDraft, useDraft } from "@/lib/listing/store";
import { flush } from "@/lib/listing/sync";
import { REPRESENTATIVES } from "@/lib/representatives";
import { Description } from "./Description";
import { Field } from "./Field";

export function Editor({ listingId, live }: { listingId: string; live: boolean }) {
  const { t } = useLanguage();
  const draft = useDraft(listingId);
  if (draft) return <Form draft={draft} live={live} />;

  return (
    <main id="content" className="on-dark bg-blue text-white">
      <div className="shell flex min-h-[70vh] flex-col items-start justify-center py-20">
        {draft === undefined ? (
          <p className="text-lead">{t.session.loading}</p>
        ) : (
          <>
            <h1 className="tight max-w-[12ch] text-title">{t.session.notFound}</h1>
            <p className="mt-6 max-w-[44ch] text-lead">{t.session.notFoundBody}</p>
            <PillLink tone="lime" href="/listings" className="mt-9">
              {t.account.toListings}
            </PillLink>
          </>
        )}
      </div>
    </main>
  );
}

function Form({ draft, live }: { draft: ListingDraft; live: boolean }) {
  const { t } = useLanguage();
  const e = t.editor;
  const [message, setMessage] = useState<{ text: string; problem: boolean; at: string } | null>(null);
  // A message is about the draft as it was, so the next edit clears it.
  const notice = message?.at === draft.updatedAt ? message : null;
  const setNotice = (next: { text: string; problem: boolean }) =>
    setMessage({ ...next, at: getDraft(draft.id)?.updatedAt ?? draft.updatedAt });
  const rep = REPRESENTATIVES.find((item) => item.id === draft.representativeId)!;
  const ready = draft.status === "ready_for_review";

  /** Fields save when they lose focus, so leave the one being edited first. */
  const settle = () => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    return new Promise((resolve) => setTimeout(resolve));
  };
  const firstInvalid = () => document.querySelector<HTMLElement>("#details [aria-invalid]");

  const save = async () => {
    await settle();
    const invalid = firstInvalid();
    if (invalid) {
      invalid.focus();
      return setNotice({ text: e.fixFirst, problem: true });
    }
    const saved = await flush();
    setNotice({ text: saved ? e.savedDraft : t.save.failed, problem: !saved });
  };

  const markReady = async () => {
    await settle();
    const invalid = firstInvalid();
    if (invalid) {
      invalid.focus();
      return setNotice({ text: e.fixFirst, problem: true });
    }
    const missing = blockers(getDraft(draft.id) ?? draft);
    if (missing.length > 0) {
      const items = missing.map((id) =>
        (id === "description" ? e.description : t.checklist[id]).toLowerCase(),
      );
      return setNotice({ text: fill(e.missing, { items: items.join(", ") }), problem: true });
    }
    updateDraft(draft.id, () => ({ status: "ready_for_review" }));
    window.scrollTo({ top: 0 });
  };

  return (
    <main id="content" className="on-light bg-mist">
      <div className={ready ? "bg-lime" : "on-dark bg-blue text-white"}>
        <div className="shell pt-6 pb-10 lg:pt-8 lg:pb-14">
          <Link
            href="/listings"
            className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-[6px]"
          >
            {e.back}
          </Link>
          <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <h1 className="tight max-w-[16ch] text-title break-words">
                {draft.fields.address ?? t.listings.noAddress}
              </h1>
              {ready ? (
                <div className="mt-6 max-w-[56ch]">
                  <p className="text-lead font-bold">{e.readyTitle}</p>
                  <p className="mt-1">{e.readyBody}</p>
                </div>
              ) : (
                !draft.completedAt && (
                  <PillLink tone="white" className="mt-7" href={`/session/${draft.id}?mode=${draft.mode}`}>
                    {fill(e.resume, { name: rep.name })}
                  </PillLink>
                )
              )}
            </div>
            <div className="on-dark flex items-end justify-between gap-6 rounded-card bg-ink p-6 text-white">
              <div>
                <p className="leading-tight">{t.session.progress}</p>
                <p className="mt-2 text-6xl sm:text-7xl leading-[0.85] font-bold tracking-[-0.055em] tabular-nums">
                  {progress(draft.fields, draft.photos.length)}%
                </p>
              </div>
              <ProgressHouse draft={draft} className="h-24 min-w-0 shrink" />
            </div>
          </div>
        </div>
      </div>

      <div className="shell grid items-start gap-5 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:py-12">
        <section
          id="details"
          aria-labelledby="details-title"
          className="rounded-card border-[3px] border-ink bg-white p-5 lg:p-8"
        >
          <h2 id="details-title" className="tight text-heading">
            {e.details}
          </h2>
          <form
            className="mt-6 grid gap-x-4 gap-y-5 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              void save();
            }}
          >
            {FIELD_IDS.map((id) => (
              <Field key={id} id={id} draft={draft} />
            ))}
            {/* Lets Enter save from any field. The visible button is in the bar below. */}
            <button type="submit" hidden />
          </form>
        </section>

        <div className="grid gap-5">
          <Description draft={draft} live={live} />
          <section
            aria-labelledby="photos-title"
            className="rounded-card border-[3px] border-ink bg-white p-5 lg:p-8"
          >
            <h2 id="photos-title" className="tight text-heading">
              {e.photos}
            </h2>
            {draft.photos.length > 1 && <p className="mt-3">{e.photosHint}</p>}
            <Photos draft={draft} large />
          </section>
        </div>
      </div>

      <div className="sticky bottom-0 z-10 border-t-[3px] border-ink bg-white">
        <div className="shell flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between lg:py-4">
          <div className="leading-snug">
            {notice ? (
              <p role={notice.problem ? "alert" : "status"} className="font-bold">
                {notice.text}
              </p>
            ) : (
              <SaveLabel />
            )}
          </div>
          <div className="flex gap-2 sm:gap-3">
            <PillButton tone="white" onClick={save} className="max-sm:px-4 max-sm:text-base">
              {e.save}
            </PillButton>
            {ready ? (
              <PillButton
                tone="ink"
                className="max-sm:flex-1 max-sm:px-4 max-sm:text-base"
                onClick={() => updateDraft(draft.id, () => ({ status: "draft" }))}
              >
                {e.unready}
              </PillButton>
            ) : (
              <PillButton
                tone="lime"
                onClick={markReady}
                className="max-sm:flex-1 max-sm:px-4 max-sm:text-base"
              >
                {e.ready}
              </PillButton>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
