import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { pageTitle } from "./titles";
import { LANG_COOKIE, resolveLang, type Lang } from "./config";

export async function getRequestLang(): Promise<Lang> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  return resolveLang(cookieStore.get(LANG_COOKIE)?.value, headerStore.get("accept-language"));
}

export async function pageMetadata(path: string): Promise<Metadata> {
  return { title: pageTitle(path, await getRequestLang()) };
}
