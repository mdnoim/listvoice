"use client";

import type { Photo } from "./draft";

export const MAX_PHOTOS = 20;
const MAX_EDGE = 1600;
const DB = "listvoice";
const STORE = "photos";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const request = action(db.transaction(STORE, mode).objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

/** Resizes in the browser, which also drops location data stored in the photo. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("encode"))), "image/jpeg", 0.82),
  );
}

/** Saves the images it can read and reports how many it could not. */
export async function savePhotos(files: File[]): Promise<{ saved: Photo[]; failed: number }> {
  const saved: Photo[] = [];
  for (const file of files) {
    try {
      const blob = await shrink(file);
      const id = crypto.randomUUID();
      await run("readwrite", (store) => store.put(blob, id));
      saved.push({ id, name: file.name });
    } catch {
      // Counted below: not an image this browser can open, or storage is full.
    }
  }
  return { saved, failed: files.length - saved.length };
}

export const loadPhoto = (id: string) =>
  run<Blob | undefined>("readonly", (store) => store.get(id) as IDBRequest<Blob | undefined>);

export const deletePhoto = (id: string) => run("readwrite", (store) => store.delete(id));
