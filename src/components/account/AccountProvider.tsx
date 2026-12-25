"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { getAccount } from "@/lib/account/account";
import { resumeSession } from "@/lib/account/session";
import { setDraftsLoading } from "@/lib/listing/store";
import { listenForChanges } from "@/lib/listing/sync";

const EmailAccounts = createContext(false);

/** True when this copy of the site is connected to Supabase. */
export const useEmailAccounts = () => useContext(EmailAccounts);

export function AccountProvider({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  // Before the first draft is looked up, so it isn't reported missing too soon.
  useState(() => {
    if (typeof window !== "undefined" && enabled && getAccount().kind !== "demo") setDraftsLoading(true);
  });

  useEffect(() => {
    if (!enabled) return;
    const stop = listenForChanges();
    void resumeSession().finally(() => setDraftsLoading(false));
    return stop;
  }, [enabled]);

  return <EmailAccounts value={enabled}>{children}</EmailAccounts>;
}
