import { isOutage } from "@/lib/server/account";
import { hasSessionCookie, hasSupabase, supabase } from "@/lib/server/supabase";

/** Who is signed in. Answers null without asking Supabase when there is no session. */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  if (!hasSupabase() || !(await hasSessionCookie())) return Response.json({ user: null }, { headers });

  const client = await supabase();
  const { data, error } = await client.auth.getUser();
  // An outage is not a sign-out.
  if (error && isOutage(error)) {
    return Response.json({ error: "unavailable" }, { status: 502, headers });
  }
  const user = data.user ? { id: data.user.id, email: data.user.email ?? "" } : null;
  return Response.json({ user }, { headers });
}
