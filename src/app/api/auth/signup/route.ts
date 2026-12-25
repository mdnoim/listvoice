import { authFailure } from "@/lib/server/account";
import { guardAccount, refuse } from "@/lib/server/guard";
import { emailSchema, parseBody, signupSchema } from "@/lib/server/schemas";
import { supabase } from "@/lib/server/supabase";

export async function POST(request: Request) {
  const refused = guardAccount(request, "signup", 10);
  if (refused) return refused;

  const copy = request.clone();
  const body = await parseBody(request, signupSchema);
  if (!body) return refuse(422, (await parseBody(copy, emailSchema)) ? "weak_password" : "bad_email");

  const client = await supabase();
  const { data, error } = await client.auth.signUp({
    ...body,
    options: { emailRedirectTo: new URL("/api/auth/callback", request.headers.get("origin")!).href },
  });
  // Says the same whether or not the address already has an account.
  if (error?.code === "user_already_exists") return Response.json({ user: null });
  if (error) return authFailure(error);

  const user = data.session && data.user ? { id: data.user.id, email: data.user.email ?? "" } : null;
  return Response.json({ user });
}
