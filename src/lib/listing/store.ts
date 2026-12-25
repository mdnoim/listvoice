"use client";

import { useSyncExternalStore } from "react";
import { getAccount, subscribeAccount, type Account } from "@/lib/account/account";
import type { ListingDraft } from "./draft";
import { nextStep } from "./draft";
import { isFilled } from "./fields";

/**
 * Every draft is kept in this browser first, one set per account.
 * For Supabase accounts, sync.ts copies the changes to the database.
 */
export type Drafts = Record<string, ListingDraft>;

const GUEST_KEY = "listvoice:drafts:v1";

export function draftsKey(account: Account): string {
  if (account.kind === "demo") return "listvoice:drafts:demo:v1";
  if (account.kind === "user") return `listvoice:drafts:${account.id}:v1`;
  return GUEST_KEY;
}

function load(key: string): Drafts {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") as Drafts;
  } catch {
    return {};
  }
}

let cache: { key: string; drafts: Drafts } | null = null;
let loading = false;
let onLocalChange: () => void = () => {};
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

/** All of the current account's drafts. */
export function getDrafts(): Drafts {
  const key = draftsKey(getAccount());
  if (cache?.key !== key) cache = { key, drafts: load(key) };
  return cache.drafts;
}

/** Stores drafts as they are, without marking them as changed. */
export function replaceDrafts(drafts: Drafts) {
  const key = draftsKey(getAccount());
  cache = { key, drafts };
  try {
    localStorage.setItem(key, JSON.stringify(drafts));
  } catch {
    // Storage is full or blocked: the drafts still work until the tab closes.
  }
  emit();
}

function onStorage(event: StorageEvent) {
  if (event.key !== draftsKey(getAccount())) return;
  cache = null;
  emit();
}

let unsubscribeAccount = () => {};

export function subscribeDrafts(listener: () => void) {
  if (listeners.size === 0) {
    window.addEventListener("storage", onStorage);
    unsubscribeAccount = subscribeAccount(emit);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.removeEventListener("storage", onStorage);
    unsubscribeAccount();
  };
}

/** While true, a draft that isn't here may still arrive from the account. */
export function setDraftsLoading(next: boolean) {
  loading = next;
  emit();
}

export function setLocalChangeListener(listener: () => void) {
  onLocalChange = listener;
}

export function getDraft(id: string): ListingDraft | undefined {
  return getDrafts()[id];
}

export function putDraft(draft: ListingDraft) {
  replaceDrafts({ ...getDrafts(), [draft.id]: draft });
  onLocalChange();
}

export function removeDraft(id: string) {
  const rest = { ...getDrafts() };
  delete rest[id];
  replaceDrafts(rest);
  onLocalChange();
}

export function updateDraft(id: string, change: (draft: ListingDraft) => Partial<ListingDraft>) {
  const draft = getDraft(id);
  if (!draft) return;
  const next = { ...draft, ...change(draft), updatedAt: new Date().toISOString() };
  const waiting = next.lastStep !== null && !isFilled(next.lastStep, next.fields, next.photos.length);
  putDraft({ ...next, lastStep: waiting ? next.lastStep : nextStep(next) });
}

/** Takes the drafts made before signing in, so they can move into the account. */
export function takeGuestDrafts(): Drafts {
  const drafts = load(GUEST_KEY);
  localStorage.removeItem(GUEST_KEY);
  if (cache?.key === GUEST_KEY) cache = null;
  return drafts;
}

/** The newest conversation that has begun but not been finished. */
export function latestOpenDraft(): ListingDraft | null {
  return (
    Object.values(getDrafts())
      .filter((draft) => !draft.completedAt && Object.keys(draft.fields).length > 0)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] ?? null
  );
}

/** undefined while loading, null when there is no such draft. */
export function useDraft(id: string): ListingDraft | null | undefined {
  return useSyncExternalStore(
    subscribeDrafts,
    () => getDrafts()[id] ?? (loading ? undefined : null),
    () => undefined,
  );
}

/** undefined while loading. */
export function useDrafts(): Drafts | undefined {
  return useSyncExternalStore(
    subscribeDrafts,
    () => {
      const drafts = getDrafts();
      return loading && Object.keys(drafts).length === 0 ? undefined : drafts;
    },
    () => undefined,
  );
}
