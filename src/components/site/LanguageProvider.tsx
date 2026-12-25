"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { copy, type Copy } from "@/lib/i18n";
import { LANG_COOKIE, type Lang } from "@/lib/i18n/config";
import { pageTitle } from "@/lib/i18n/titles";

interface LanguageValue {
  lang: Lang;
  t: Copy;
  setLang: (lang: Lang) => void;
}

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: React.ReactNode;
}) {
  const [lang, setState] = useState(initialLang);
  const path = usePathname();

  const setLang = useCallback((next: Lang) => {
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    setState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = pageTitle(path, lang);
  }, [lang, path]);

  const value = useMemo(() => ({ lang, t: copy[lang], setLang }), [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageValue {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used inside LanguageProvider");
  return value;
}
