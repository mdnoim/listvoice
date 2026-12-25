"use client";

import { LANGUAGES } from "@/lib/i18n/config";
import { useLanguage } from "./LanguageProvider";

const NAMES = { en: "English", es: "Español" };

export function LanguageToggle() {
  const { lang, t, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.nav.language}
      className="flex rounded-full border-[3px] border-ink bg-white p-0.5 text-ink"
    >
      {LANGUAGES.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-label={`${option.toUpperCase()}, ${NAMES[option]}`}
          aria-pressed={lang === option}
          onClick={() => setLang(option)}
          className="min-h-10 min-w-11 cursor-pointer rounded-full px-2.5 text-base font-bold hover:bg-mist aria-pressed:bg-ink aria-pressed:text-white"
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
