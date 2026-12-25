"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import { CrossIcon, PlusIcon } from "@/components/ui/icons";
import { fill } from "@/lib/i18n";
import type { ListingDraft, Photo } from "@/lib/listing/draft";
import { MAX_PHOTOS, deletePhoto, loadPhoto, savePhotos } from "@/lib/listing/photos";
import { getDraft, updateDraft } from "@/lib/listing/store";

function Thumb({ photo, onRemove }: { photo: Photo; onRemove: () => void }) {
  const { t } = useLanguage();
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let current: string | null = null;
    let gone = false;
    loadPhoto(photo.id)
      .then((blob) => {
        if (gone || !blob) return;
        current = URL.createObjectURL(blob);
        setUrl(current);
      })
      .catch(() => {});
    return () => {
      gone = true;
      if (current) URL.revokeObjectURL(current);
    };
  }, [photo.id]);

  return (
    <li className="relative aspect-square overflow-hidden rounded-2xl border-[3px] border-ink bg-mist">
      {/* eslint-disable-next-line @next/next/no-img-element -- a local blob, nothing to optimise */}
      {url && <img src={url} alt={photo.name} className="size-full object-cover" />}
      <button
        type="button"
        aria-label={fill(t.session.removePhoto, { name: photo.name })}
        onClick={onRemove}
        className="absolute top-1 right-1 grid size-9 cursor-pointer place-items-center rounded-full border-2 border-ink bg-white hover:bg-ink hover:text-white"
      >
        <CrossIcon className="size-4" />
      </button>
    </li>
  );
}

export function Photos({ draft, onAdded }: { draft: ListingDraft; onAdded: (count: number) => void }) {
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
    if (saved.length) onAdded(getDraft(draft.id)?.photos.length ?? saved.length);
  };

  const remove = (id: string) => {
    updateDraft(draft.id, ({ photos }) => ({ photos: photos.filter((photo) => photo.id !== id) }));
    void deletePhoto(id).catch(() => {});
  };

  return (
    <div className="pt-4">
      {draft.photos.length > 0 && (
        <ul className="mb-4 grid grid-cols-4 gap-2">
          {draft.photos.map((photo) => (
            <Thumb key={photo.id} photo={photo} onRemove={() => remove(photo.id)} />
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
