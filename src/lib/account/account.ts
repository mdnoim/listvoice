"use client";

import { useSyncExternalStore } from "react";

/**
 * Whose drafts are on screen.
 * - guest: not signed in; drafts stay in this browser.
 * - demo: the shared demo login; also stays in this browser, with sample listings.
 * - user: a Supabase account; drafts are copied to the database.
 */
export type Account =
  { kind: "guest" } | { kind: "demo"; email: string } | { kind: "user"; id: string; email: string };

/** Public on purpose: it opens sample data in the visitor's own browser. */
export const DEMO = { email: "demo@listvoice.app", password: "demo123" };

const KEY = "listvoice:account:v1";
const GUEST: Account = { kind: "guest" };

let current: Account | null = null;
const listeners = new Set<() => void>();

export function getAccount(): Account {
  if (current) return current;
  try {
    current = (JSON.parse(localStorage.getItem(KEY) ?? "null") as Account | null) ?? GUEST;
  } catch {
    current = GUEST;
  }
  return current;
}

export function setAccount(next: Account) {
  current = next;
  try {
    if (next.kind === "guest") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is blocked: the choice lasts until the tab closes.
  }
  listeners.forEach((listener) => listener());
}

/** Another tab signed in or out. */
function onStorage(event: StorageEvent) {
  if (event.key !== KEY) return;
  current = null;
  listeners.forEach((listener) => listener());
}

export function subscribeAccount(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function useAccount(): Account {
  return useSyncExternalStore(subscribeAccount, getAccount, () => GUEST);
}
