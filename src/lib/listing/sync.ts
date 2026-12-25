"use client";

import { useSyncExternalStore } from "react";
import { getAccount } from "@/lib/account/account";
import type { ListingDraft } from "./draft";
import { deleteLocalPhoto, localPhoto } from "./photos";
import {
  draftsKey,
  getDrafts,
  replaceDrafts,
  setDraftsLoading,
  setLocalChangeListener,
  type Drafts,
} from "./store";

/**
 * Copies a Supabase account's drafts to the database.
 *
 * What has been saved is remembered per draft by its updatedAt, and the list is
 * kept in the browser. A save that fails, or a tab that closes too early, is
 * picked up on the next visit.
 */
interface Ledger {
  /** Draft id to the updatedAt that the database has. */
  saved: Record<string, string>;
  photos: string[];
  deletedPhotos: string[];
}

export type SaveState = "saved" | "saving" | "failed" | "signed_out";

const SAVE_DELAY = 1200;
const RETRY_DELAY = 10_000;

let state: SaveState = "saved";
const listeners = new Set<() => void>();

function setState(next: SaveState) {
  if (next === state) return;
  state = next;
  listeners.forEach((listener) => listener());
}

export function useSaveState(): SaveState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => "saved",
  );
}

const ledgerKey = (userId: string) => `listvoice:sync:${userId}:v1`;

function readLedger(userId: string): Ledger {
  const empty: Ledger = { saved: {}, photos: [], deletedPhotos: [] };
  try {
    return { ...empty, ...(JSON.parse(localStorage.getItem(ledgerKey(userId)) ?? "{}") as Partial<Ledger>) };
  } catch {
    return empty;
  }
}

function editLedger(userId: string, change: (ledger: Ledger) => void) {
  const ledger = readLedger(userId);
  change(ledger);
  try {
    localStorage.setItem(ledgerKey(userId), JSON.stringify(ledger));
  } catch {
    // Without storage, the worst case is saving a draft twice.
  }
}

class SignedOut extends Error {}

async function call(url: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(url, init);
  if (response.status === 401) throw new SignedOut();
  if (!response.ok) throw new Error(`${init?.method ?? "GET"} ${url}: ${response.status}`);
  return response;
}

const currentUser = () => {
  const account = getAccount();
  return account.kind === "user" ? account.id : null;
};

function unsavedDrafts(userId: string): ListingDraft[] {
  const { saved } = readLedger(userId);
  return Object.values(getDrafts()).filter((draft) => saved[draft.id] !== draft.updatedAt);
}

async function savePhotosOf(draft: ListingDraft, userId: string) {
  for (const { id } of draft.photos) {
    if (readLedger(userId).photos.includes(id)) continue;
    const blob = await localPhoto(id);
    if (!blob) continue;
    await call(`/api/photos/${id}`, { method: "PUT", body: blob, headers: { "Content-Type": "image/jpeg" } });
    editLedger(userId, (ledger) => ledger.photos.push(id));
  }
}

async function push(userId: string) {
  const here = () => currentUser() === userId;

  for (const id of Object.keys(readLedger(userId).saved)) {
    if (!here()) return;
    if (getDrafts()[id]) continue;
    await call(`/api/listings/${id}`, { method: "DELETE" });
    editLedger(userId, (ledger) => delete ledger.saved[id]);
  }
  for (const draft of unsavedDrafts(userId)) {
    if (!here()) return;
    await savePhotosOf(draft, userId);
    // The photos may have taken a while: send the draft as it is now.
    const latest = here() ? getDrafts()[draft.id] : undefined;
    if (!latest) continue;
    await call(`/api/listings/${latest.id}`, {
      method: "PUT",
      body: JSON.stringify(latest),
      headers: { "Content-Type": "application/json" },
    });
    editLedger(userId, (ledger) => (ledger.saved[latest.id] = latest.updatedAt));
  }
  for (const id of readLedger(userId).deletedPhotos) {
    if (!here()) return;
    await call(`/api/photos/${id}`, { method: "DELETE" });
    editLedger(userId, (ledger) => {
      ledger.deletedPhotos = ledger.deletedPhotos.filter((item) => item !== id);
      ledger.photos = ledger.photos.filter((item) => item !== id);
    });
  }
}

let running: Promise<void> | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

function schedule(delay: number) {
  if (timer !== undefined) return;
  timer = setTimeout(() => void flush(), delay);
}

function hasWork(userId: string): boolean {
  const { saved, deletedPhotos } = readLedger(userId);
  const drafts = getDrafts();
  return (
    unsavedDrafts(userId).length > 0 ||
    deletedPhotos.length > 0 ||
    Object.keys(saved).some((id) => !drafts[id])
  );
}

/** Saves everything that is waiting. Resolves to whether it all arrived. */
export async function flush(): Promise<boolean> {
  clearTimeout(timer);
  timer = undefined;
  if (running) await running;
  const userId = currentUser();
  if (!userId) return true;
  if (!hasWork(userId)) {
    setState("saved");
    return true;
  }

  setState("saving");
  running = push(userId)
    .then(() => {
      if (currentUser() !== userId) return;
      if (hasWork(userId)) schedule(SAVE_DELAY);
      else setState("saved");
    })
    .catch((error: unknown) => {
      if (error instanceof SignedOut) return setState("signed_out");
      setState("failed");
      schedule(RETRY_DELAY);
    })
    .finally(() => (running = null));
  await running;
  return state === "saved";
}

/** Combines the account's drafts with the ones here. Unsaved local changes win only if newer. */
export function mergeDrafts(local: Drafts, remote: ListingDraft[], saved: Ledger["saved"]): Drafts {
  const merged: Drafts = {};
  for (const draft of remote) {
    const mine = local[draft.id];
    // Deleted here, and the deletion hasn't been sent yet.
    if (!mine && saved[draft.id]) continue;
    const unsaved = mine && saved[mine.id] !== mine.updatedAt;
    merged[draft.id] = unsaved && mine.updatedAt > draft.updatedAt ? mine : draft;
  }
  for (const draft of Object.values(local)) {
    if (merged[draft.id]) continue;
    // Known to the database once and gone now: deleted on another device.
    if (saved[draft.id] === draft.updatedAt) continue;
    merged[draft.id] = draft;
  }
  return merged;
}

async function pull(userId: string) {
  const response = await call("/api/listings");
  const { listings } = (await response.json()) as { listings: ListingDraft[] };
  if (currentUser() !== userId) return;

  const { saved } = readLedger(userId);
  const merged = mergeDrafts(getDrafts(), listings, saved);
  editLedger(userId, (ledger) => {
    const pendingDeletes = Object.entries(ledger.saved).filter(
      ([id]) => !merged[id] && listings.some((draft) => draft.id === id),
    );
    ledger.saved = Object.fromEntries([
      ...pendingDeletes,
      ...listings.filter((draft) => merged[draft.id]).map((draft) => [draft.id, draft.updatedAt]),
    ]);
    ledger.photos = [...new Set([...ledger.photos, ...listings.flatMap((d) => d.photos.map((p) => p.id))])];
  });
  replaceDrafts(merged);
}

/** Call after a Supabase account becomes the current one. */
export async function startSync() {
  const userId = currentUser();
  if (!userId) return;
  setDraftsLoading(true);
  try {
    await pull(userId);
  } catch (error) {
    setState(error instanceof SignedOut ? "signed_out" : "failed");
    if (!(error instanceof SignedOut)) schedule(RETRY_DELAY);
    return;
  } finally {
    setDraftsLoading(false);
  }
  await flush();
}

/** Forgets a photo unless another listing still shows it. */
export function forgetPhoto(id: string) {
  if (Object.values(getDrafts()).some((draft) => draft.photos.some((photo) => photo.id === id))) return;
  void deleteLocalPhoto(id).catch(() => {});
  const userId = currentUser();
  if (!userId || !readLedger(userId).photos.includes(id)) return;
  editLedger(userId, (ledger) => ledger.deletedPhotos.push(id));
  schedule(SAVE_DELAY);
}

/** Removes an account's copies from this browser, once they are all in the database. */
export function clearLocalCopies() {
  const account = getAccount();
  if (account.kind !== "user" || hasWork(account.id)) return;
  for (const draft of Object.values(getDrafts())) {
    draft.photos.forEach((photo) => void deleteLocalPhoto(photo.id).catch(() => {}));
  }
  localStorage.removeItem(draftsKey(account));
  localStorage.removeItem(ledgerKey(account.id));
}

/** Connects the store and the page's lifecycle to the saving above. */
export function listenForChanges(): () => void {
  setLocalChangeListener(() => {
    if (currentUser() && state !== "signed_out") {
      setState("saving");
      schedule(SAVE_DELAY);
    }
  });
  const now = () => {
    if (state !== "signed_out") void flush();
  };
  const onHide = () => document.visibilityState === "hidden" && now();
  window.addEventListener("online", now);
  document.addEventListener("visibilitychange", onHide);
  return () => {
    setLocalChangeListener(() => {});
    window.removeEventListener("online", now);
    document.removeEventListener("visibilitychange", onHide);
    clearTimeout(timer);
    timer = undefined;
  };
}
