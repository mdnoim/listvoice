"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/components/site/LanguageProvider";
import { CheckIcon } from "@/components/ui/icons";
import { PillLink } from "@/components/ui/PillButton";
import { fill } from "@/lib/i18n";
import type { ListingDraft } from "@/lib/listing/draft";
import { CHECKLIST, formatField, isFilled, missingItems, progress } from "@/lib/listing/fields";
import { Photos } from "@/components/listing/Photos";
import { ProgressHouse } from "@/components/listing/ProgressHouse";

export function ListingPanel({
  draft,
  onPhotosAdded,
}: {
  draft: ListingDraft;
  onPhotosAdded: (count: number) => void;
}) {
  const { t, lang } = useLanguage();
  const percent = progress(draft.fields, draft.photos.length);
  const open = missingItems(draft.fields, draft.photos.length).length;
  const description = draft.descriptions[lang] ?? draft.descriptions[lang === "en" ? "es" : "en"];
  const descriptionLang = draft.descriptions[lang] ? lang : lang === "en" ? "es" : "en";

  return (
    <div className="p-5 lg:p-7">
      <div className="on-dark flex items-end justify-between gap-6 rounded-card bg-ink p-6 text-white lg:p-7">
        <div>
          <h2 className="leading-tight">{t.session.progress}</h2>
          <p className="mt-2 text-[clamp(4rem,6.4vw,5.75rem)] leading-[0.85] font-bold tracking-[-0.055em] tabular-nums">
            {percent}%
          </p>
        </div>
        <ProgressHouse draft={draft} className="w-[min(46%,12rem)]" />
      </div>

      {draft.completedAt && (
        <div className="mt-5 rounded-card border-[3px] border-ink bg-white p-6">
          <h2 className="tight text-heading">{t.session.doneTitle}</h2>
          {open > 0 && <p className="mt-3">{fill(t.session.doneOpen, { count: String(open) })}</p>}
          {description && (
            <p lang={descriptionLang} className="mt-4 border-t-[3px] border-ink pt-4">
              {description}
            </p>
          )}
          <PillLink tone="ink" href={`/listings/${draft.id}/edit`} className="mt-6 w-full">
            {t.session.editor}
          </PillLink>
        </div>
      )}

      <ul className="mt-5">
        {CHECKLIST.map((id) => {
          const filled = isFilled(id, draft.fields, draft.photos.length);
          const isNext = !draft.completedAt && draft.lastStep === id;
          const value =
            id === "photos"
              ? fill(t.session.photoCount, { count: String(draft.photos.length) })
              : formatField(id, draft.fields, lang);
          return (
            <li key={id} className="border-b-2 border-ink py-3.5 last:border-b-0">
              <div className="grid grid-cols-[1.75rem_minmax(0,2fr)_minmax(0,3fr)] items-start gap-3">
                <span
                  aria-hidden
                  className={`grid size-7 place-items-center rounded-full border-[3px] border-ink ${
                    filled ? "bg-ink text-lime" : "bg-white"
                  }`}
                >
                  {filled && <CheckIcon className="size-4" />}
                </span>
                <span className="pt-px">{t.checklist[id]}</span>
                {filled ? (
                  <motion.span
                    key={value}
                    initial={{ y: 8 }}
                    animate={{ y: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 24 }}
                    className="pt-px text-right leading-snug font-bold break-words"
                  >
                    {value}
                  </motion.span>
                ) : (
                  <span className={`pt-px text-right ${isNext ? "font-bold text-blue" : ""}`}>
                    {isNext ? t.session.next : t.session.open}
                  </span>
                )}
              </div>
              {id === "photos" && <Photos draft={draft} onAdded={onPhotosAdded} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
