"use client";

import type { Lang } from "@/lib/i18n/config";
import { sampleListings } from "@/lib/listing/samples";
import { getDrafts, putDraft, replaceDrafts, takeGuestDrafts } from "@/lib/listing/store";
import { clearLocalCopies, flush, startSync } from "@/lib/listing/sync";
import { DEMO, getAccount, setAccount } from "./account";

interface User {
  id: string;
  email: string;
}

export type AuthError =
  | "invalid"
  | "unconfirmed"
  | "weak_password"
  | "bad_email"
  | "rate_limited"
  | "no_accounts"
  | "email_off"
  | "unavailable";

export type AuthResult = { ok: true; user: User | null } | { ok: false; error: AuthError };

const KNOWN: AuthError[] = [
  "invalid",
  "unconfirmed",
  "weak_password",
  "bad_email",
  "rate_limited",
  "no_accounts",
  "email_off",
];

async function post(path: string, body?: object): Promise<AuthResult> {
  try {
    const response = await fetch(`/api/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    const data = (await response.json()) as { user?: User | null; error?: AuthError };
    if (response.ok) return { ok: true, user: data.user ?? null };
    return { ok: false, error: KNOWN.find((code) => code === data.error) ?? "unavailable" };
  } catch {
    return { ok: false, error: "unavailable" };
  }
}

const isDemo = (email: string) => email.trim().toLowerCase() === DEMO.email;

/** Drafts started before signing in move into the account. */
function bringGuestDrafts() {
  Object.values(takeGuestDrafts()).forEach(putDraft);
}

function enter(user: User) {
  setAccount({ kind: "user", ...user });
  bringGuestDrafts();
  void startSync();
}

/** Opens the demo account with a fresh copy of the sample listings. */
export function enterDemo(lang: Lang) {
  setAccount({ kind: "demo", email: DEMO.email });
  const samples = sampleListings(lang);
  replaceDrafts({ ...getDrafts(), ...Object.fromEntries(samples.map((draft) => [draft.id, draft])) });
  bringGuestDrafts();
}

export async function logIn(email: string, password: string, lang: Lang): Promise<AuthResult> {
  if (isDemo(email)) {
    if (password !== DEMO.password) return { ok: false, error: "invalid" };
    enterDemo(lang);
    return { ok: true, user: null };
  }
  const result = await post("login", { email: email.trim(), password });
  if (result.ok && result.user) enter(result.user);
  return result;
}

/** user is null when the address has to be confirmed by email first. */
export async function signUp(email: string, password: string): Promise<AuthResult> {
  const result = await post("signup", { email: email.trim(), password });
  if (result.ok && result.user) enter(result.user);
  return result;
}

export const emailLink = (email: string) => post("link", { email: email.trim() });

/** Returns false when the session couldn't be closed, so nobody is left signed in by accident. */
export async function logOut(): Promise<boolean> {
  if (getAccount().kind === "user") {
    await flush();
    const result = await post("logout");
    if (!result.ok) return false;
    clearLocalCopies();
  }
  setAccount({ kind: "guest" });
  return true;
}

/** Checks the session cookie when the page loads, and starts syncing if it's valid. */
export async function resumeSession() {
  let user: User | null;
  try {
    const response = await fetch("/api/auth/session");
    if (!response.ok) throw new Error(String(response.status));
    ({ user } = (await response.json()) as { user: User | null });
  } catch {
    // Offline or an outage: keep working on the copies in this browser.
    return startSync();
  }
  const account = getAccount();
  if (!user) {
    if (account.kind === "user") setAccount({ kind: "guest" });
    return;
  }
  if (account.kind === "demo") return;
  if (account.kind === "user" && account.id === user.id) return startSync();
  enter(user);
}
