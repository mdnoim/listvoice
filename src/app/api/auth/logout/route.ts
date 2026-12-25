import { guardAccount } from "@/lib/server/guard";
import { supabase } from "@/lib/server/supabase";

export async function POST(request: Request) {
  const refused = guardAccount(request, "logout", 60);
  if (refused) return refused;
  // Local: other devices stay signed in.
  await (await supabase()).auth.signOut({ scope: "local" });
  return Response.json({ user: null });
}
