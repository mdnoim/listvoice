import { authFailure } from "@/lib/server/account";
import { guardAccount, refuse } from "@/lib/server/guard";
import { credentialsSchema, parseBody } from "@/lib/server/schemas";
import { supabase } from "@/lib/server/supabase";

export async function POST(request: Request) {
  const refused = guardAccount(request, "login", 30);
  if (refused) return refused;

  const body = await parseBody(request, credentialsSchema);
  if (!body) return refuse(401, "invalid");

  const client = await supabase();
  const { data, error } = await client.auth.signInWithPassword(body);
  if (error) return authFailure(error);
  return Response.json({ user: { id: data.user.id, email: data.user.email ?? "" } });
}
