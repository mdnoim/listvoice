"use client";

import { PillLink } from "@/components/ui/PillButton";
import { useLanguage } from "./LanguageProvider";

export function MissingPage() {
  const { t } = useLanguage();
  return (
    <main id="content" className="on-dark bg-blue text-white">
      <div className="shell flex min-h-[70vh] flex-col items-start justify-center py-20">
        <h1 className="tight max-w-[10ch] text-title">{t.missing.title}</h1>
        <p className="mt-7 max-w-[40ch] text-lead">{t.missing.body}</p>
        <PillLink tone="lime" href="/" className="mt-9">
          {t.missing.back}
        </PillLink>
      </div>
    </main>
  );
}
