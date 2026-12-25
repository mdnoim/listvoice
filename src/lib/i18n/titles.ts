import { copy } from "./index";
import type { Lang } from "./config";

/** The browser tab title for a path, in the visitor's language. */
export function pageTitle(path: string, lang: Lang): string {
  const { titles, meta } = copy[lang];
  const title = path.startsWith("/representatives")
    ? titles.representatives
    : path.startsWith("/session")
      ? titles.session
      : path.startsWith("/listings/")
        ? titles.editor
        : path.startsWith("/listings")
          ? titles.listings
          : path.startsWith("/login")
            ? titles.login
            : null;
  return title ? `${title} | Listvoice` : meta.title;
}
