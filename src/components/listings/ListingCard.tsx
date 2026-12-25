"use client";

import { useLanguage } from "@/components/site/LanguageProvider";
import { PhotoImage } from "@/components/listing/PhotoImage";
import { ProgressHouse } from "@/components/listing/ProgressHouse";
import { PillButton, PillLink } from "@/components/ui/PillButton";
import { fill } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n/config";
import type { ListingDraft } from "@/lib/listing/draft";
import { formatField, formatSize, progress } from "@/lib/listing/fields";
import { REPRESENTATIVES } from "@/lib/representatives";

function timeAgo(iso: string, lang: Lang): string {
  const minutes = Math.round((Date.parse(iso) - Date.now()) / 60_000);
  const format = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  if (minutes > -1) return format.format(0, "second");
  if (minutes > -60) return format.format(minutes, "minute");
  if (minutes > -60 * 24) return format.format(Math.round(minutes / 60), "hour");
  return format.format(Math.round(minutes / 60 / 24), "day");
}

const SMALL = "min-h-12! px-4.5! py-2! text-base!";

export function ListingCard({
  draft,
  onDuplicate,
  onDelete,
}: {
  draft: ListingDraft;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { t, lang } = useLanguage();
  const l = t.listings;
  const rep = REPRESENTATIVES.find((item) => item.id === draft.representativeId)!;
  const percent = progress(draft.fields, draft.photos.length);
  const name = draft.fields.address ?? l.noAddress;
  const facts = [
    ...(draft.fields.propertyType ? [formatField("propertyType", draft.fields, lang)] : []),
    ...formatSize(draft.fields, lang),
  ];

  return (
    <li
      data-listing={draft.id}
      className="grid overflow-hidden rounded-card border-[3px] border-ink bg-white md:grid-cols-[17rem_1fr] xl:grid-cols-[20rem_1fr_auto]"
    >
      <div className="on-dark grid h-48 place-items-center overflow-hidden border-b-[3px] border-ink bg-ink md:h-full md:max-h-80 md:min-h-60 md:border-r-[3px] md:border-b-0 xl:row-span-1">
        {draft.photos[0] ? (
          <PhotoImage photo={draft.photos[0]} />
        ) : (
          <ProgressHouse draft={draft} className="h-28 md:h-32" />
        )}
      </div>

      <div className="flex flex-col p-5 lg:p-7">
        <h3 className="tight text-heading">{name}</h3>
        <p className="mt-3 text-lead font-bold">
          {draft.fields.askingPrice === undefined
            ? l.noPrice
            : formatField("askingPrice", draft.fields, lang)}
        </p>
        <p className="mt-1">{facts.join(", ")}</p>
        <p className="mt-1">
          {fill(l.updated, { time: timeAgo(draft.updatedAt, lang) })}, {fill(l.withRep, { name: rep.name })}
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          {!draft.completedAt && draft.status === "draft" && (
            <PillLink tone="lime" className={SMALL} href={`/session/${draft.id}?mode=${draft.mode}`}>
              {fill(l.resume, { name: rep.name })}
            </PillLink>
          )}
          <PillLink
            tone={draft.completedAt || draft.status !== "draft" ? "ink" : "white"}
            className={SMALL}
            href={`/listings/${draft.id}/edit`}
            aria-label={`${l.edit}: ${name}`}
          >
            {l.edit}
          </PillLink>
          <PillButton
            tone="white"
            className={SMALL}
            aria-label={`${l.duplicate}: ${name}`}
            onClick={onDuplicate}
          >
            {l.duplicate}
          </PillButton>
          <PillButton tone="white" className={SMALL} aria-label={`${l.remove}: ${name}`} onClick={onDelete}>
            {l.remove}
          </PillButton>
        </div>
      </div>

      <p className="flex items-center justify-between gap-4 border-t-[3px] border-ink px-5 py-3 md:col-span-2 lg:px-7 xl:col-span-1 xl:flex-col xl:items-end xl:justify-start xl:border-t-0 xl:py-7">
        <span className="xl:order-2">{t.session.progress}</span>
        <span className="text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.85] font-bold tracking-[-0.055em] tabular-nums">
          {percent}%
        </span>
      </p>
    </li>
  );
}
