import { cookies, headers } from "next/headers";
import { LANG_COOKIE, resolveLang, type Lang } from "./config";

export async function getRequestLang(): Promise<Lang> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  return resolveLang(cookieStore.get(LANG_COOKIE)?.value, headerStore.get("accept-language"));
}
