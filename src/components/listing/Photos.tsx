"use client";

import { useRef, useState } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import { CrossIcon, PlusIcon } from "@/components/ui/icons";
import { fill } from "@/lib/i18n";
import type { ListingDraft, Photo } from "@/lib/listing/draft";
import { MAX_PHOTOS, savePhotos } from "@/lib/listing/photos";
import { getDraft, updateDraft } from "@/lib/listing/store";
import { forgetPhoto } from "@/lib/listing/sync";
import { PhotoImage } from "./PhotoImage";

function Thumb({
  photo,
  onRemove,
  onCover,
  isCover,
}: {
  photo: Photo;
  onRemove: () => void;
  /** Leave out where the order can't be changed. */
  onCover?: () => void;
  isCover: boolean;
}) {
  const { t } = useLanguage();
  return (
    <li className="relative aspect-square overflow-hidden rounded-2xl border-[3px] border-ink bg-mist">
      <PhotoImage photo={photo} />
      <button
        type="button"
        aria-label={fill(t.session.removePhoto, { name: photo.name })}
        onClick={onRemove}
        className="absolute top-1 right-1 grid size-9 cursor-pointer place-items-center rounded-full border-2 border-ink bg-white hover:bg-ink hover:text-white"
      >
        <CrossIcon className="size-4" />
      </button>
      {onCover && isCover && (
        <span className="absolute bottom-2 left-2 rounded-full border-2 border-ink bg-lime px-3 py-0.5 text-base font-bold">
          {t.editor.cover}
        </span>
      )}
      {onCover && !isCover && (
        <button
          type="button"
          aria-label={fill(t.editor.makeCover, { name: photo.name })}
          onClick={onCover}
          className="absolute bottom-1.5 left-1.5 min-h-9 cursor-pointer rounded-full border-2 border-ink bg-white px-3 text-base font-bold hover:bg-ink hover:text-white"
        >
          {t.editor.cover}
        </button>
      )}
    </li>
  );
}

export function Photos({
  draft,
  onAdded,
  large = false,
}: {
  draft: ListingDraft;
  onAdded?: (count: number) => void;
  /** The editor's version: bigger pictures, and a choice of cover. */
  large?: boolean;
}) {
  const { t } = useLanguage();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const add = async (list: FileList | null) => {
    const files = [...(list ?? [])];
    if (files.length === 0) return;
    const room = MAX_PHOTOS - draft.photos.length;
    setBusy(true);
    const { saved, failed } = await savePhotos(files.slice(0, room));
    updateDraft(draft.id, ({ photos }) => ({ photos: [...photos, ...saved] }));
    setBusy(false);
    setNotice(
      files.length > room
        ? fill(t.session.photosFull, { count: String(MAX_PHOTOS) })
        : failed
          ? fill(t.session.photosFailed, { count: String(failed) })
          : "",
    );
    if (input.current) input.current.value = "";
    if (saved.length) onAdded?.(getDraft(draft.id)?.photos.length ?? saved.length);
  };

  const remove = (id: string) => {
    updateDraft(draft.id, ({ photos }) => ({ photos: photos.filter((photo) => photo.id !== id) }));
    forgetPhoto(id);
  };

  const makeCover = (id: string) =>
    updateDraft(draft.id, ({ photos }) => ({
      photos: [...photos].sort((a, b) => Number(b.id === id) - Number(a.id === id)),
    }));

  return (
    <div className="pt-4">
      {draft.photos.length > 0 && (
        <ul className={`mb-4 grid ${large ? "grid-cols-2 gap-3 sm:grid-cols-3" : "grid-cols-4 gap-2"}`}>
          {draft.photos.map((photo, index) => (
            <Thumb
              key={photo.id}
              photo={photo}
              isCover={index === 0}
              onRemove={() => remove(photo.id)}
              onCover={large ? () => makeCover(photo.id) : undefined}
            />
          ))}
        </ul>
      )}
      <label
        className={`flex min-h-14 cursor-pointer items-center justify-center gap-2.5 rounded-full border-[3px] border-ink bg-white px-6 text-lg font-bold hover:bg-ink hover:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue ${
          busy ? "pointer-events-none opacity-60" : ""
        }`}
      >
        <PlusIcon />
        {draft.photos.length ? t.session.addMore : t.session.addPhotos}
        <input
          ref={input}
          type="file"
          accept="image/*"
          multiple
          disabled={busy || draft.photos.length >= MAX_PHOTOS}
          onChange={(event) => void add(event.target.files)}
          className="sr-only"
        />
      </label>
      <p role="status" className={notice ? "mt-3" : "sr-only"}>
        {notice}
      </p>
    </div>
  );
}
