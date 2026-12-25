export const LANGUAGES = ["en", "es"] as const;
export type Lang = (typeof LANGUAGES)[number];

export const LANG_COOKIE = "listvoice-lang";

export function isLang(value: unknown): value is Lang {
  return value === "en" || value === "es";
}

/** Saved choice first, then the browser's first language, then English. */
export function resolveLang(
  cookie: string | undefined,
  acceptLanguage: string | null,
): Lang {
  if (isLang(cookie)) return cookie;
  return acceptLanguage?.trim().toLowerCase().startsWith("es") ? "es" : "en";
}
