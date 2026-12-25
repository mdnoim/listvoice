"use client";

import { useEffect, useState } from "react";
import type { Photo } from "@/lib/listing/draft";
import { loadPhoto } from "@/lib/listing/photos";

export function PhotoImage({ photo, className = "" }: { photo: Photo; className?: string }) {
  const [url, setUrl] = useState<string | undefined>(photo.src);

  useEffect(() => {
    if (photo.src) return;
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
  }, [photo.id, photo.src]);

  if (!url) return null;
  // eslint-disable-next-line @next/next/no-img-element -- a local blob or an SVG, nothing to optimise
  return <img src={url} alt={photo.name} className={`size-full object-cover ${className}`} />;
}
