import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { hasSupabase, supabase } from "@/lib/server/supabase";

/** Where the links in Supabase's emails land. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  let signedIn = false;
  if (code && hasSupabase()) {
    const { error } = await (await supabase()).auth.exchangeCodeForSession(code);
    signedIn = !error;
  }
  redirect(signedIn ? "/listings" : "/login?link=expired");
}
