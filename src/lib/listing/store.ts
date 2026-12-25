"use client";

import { useSyncExternalStore } from "react";
import type { ListingDraft } from "./draft";
import { nextStep } from "./draft";
import { isFilled } from "./fields";

/**
 * Drafts live in this browser. The demo login keeps using this store;
 * signed-in accounts will save to Supabase instead.
 */
const KEY = "listvoice:drafts:v1";

type Drafts = Record<string, ListingDraft>;

let cache: Drafts | null = null;
const listeners = new Set<() => void>();

function read(): Drafts {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Drafts;
  } catch {
    cache = {};
  }
  return cache;
}

function write(next: Drafts) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is full or blocked: the draft still works until the tab closes.
  }
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key !== KEY) return;
  cache = null;
  listeners.forEach((listener) => listener());
}

export function subscribeDrafts(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function getDraft(id: string): ListingDraft | undefined {
  return read()[id];
}

export function putDraft(draft: ListingDraft) {
  write({ ...read(), [draft.id]: draft });
}

export function updateDraft(id: string, change: (draft: ListingDraft) => Partial<ListingDraft>) {
  const draft = read()[id];
  if (!draft) return;
  const next = { ...draft, ...change(draft), updatedAt: new Date().toISOString() };
  const waiting =
    next.lastStep !== null && !isFilled(next.lastStep, next.fields, next.photos.length);
  putDraft({ ...next, lastStep: waiting ? next.lastStep : nextStep(next) });
}

/** The newest conversation that has begun but not been finished. */
export function latestOpenDraft(): ListingDraft | null {
  return (
    Object.values(read())
      .filter((draft) => !draft.completedAt && Object.keys(draft.fields).length > 0)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] ?? null
  );
}

/** undefined while loading on the server, null when there is no such draft. */
export function useDraft(id: string): ListingDraft | null | undefined {
  return useSyncExternalStore(
    subscribeDrafts,
    () => read()[id] ?? null,
    () => undefined,
  );
}
