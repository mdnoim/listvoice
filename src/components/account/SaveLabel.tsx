"use client";

import { useLanguage } from "@/components/site/LanguageProvider";
import { useAccount } from "@/lib/account/account";
import { useSaveState } from "@/lib/listing/sync";

/** Where the drafts are saved, and whether the latest change has arrived. */
export function SaveLabel() {
  const { t } = useLanguage();
  const account = useAccount();
  const state = useSaveState();
  return <span role="status">{account.kind === "user" ? t.save[state] : t.save.browser}</span>;
}
