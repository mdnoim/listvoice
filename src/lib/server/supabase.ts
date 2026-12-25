import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Without a project the site keeps drafts in the browser and offers the demo login. */
export function hasSupabase(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);
}

/**
 * Acts as the signed-in visitor, so row level security applies to every query.
 * Use it in route handlers only: they can write the refreshed session cookies.
 */
export async function supabase() {
  const store = await cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    // No browser code needs the session, so page scripts can't read it.
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production" && !process.env.SUPABASE_URL!.startsWith("http://"),
    },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (items) => items.forEach(({ name, value, options }) => store.set(name, value, options)),
    },
  });
}

export async function hasSessionCookie(): Promise<boolean> {
  return (await cookies()).getAll().some(({ name }) => /^sb-.+-auth-token/.test(name));
}
