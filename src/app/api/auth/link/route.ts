import { authFailure } from "@/lib/server/account";
import { guardAccount, refuse } from "@/lib/server/guard";
import { emailSchema, parseBody } from "@/lib/server/schemas";
import { supabase } from "@/lib/server/supabase";

/** Emails a sign-in link, which is also the way back in after a forgotten password. */
export async function POST(request: Request) {
  const refused = guardAccount(request, "link", 6);
  if (refused) return refused;

  const body = await parseBody(request, emailSchema);
  if (!body) return refuse(422, "bad_email");

  const client = await supabase();
  const { error } = await client.auth.signInWithOtp({
    email: body.email,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: new URL("/api/auth/callback", request.headers.get("origin")!).href,
    },
  });
  // Don't reveal which addresses have an account.
  if (error && error.code !== "otp_disabled" && error.code !== "user_not_found") return authFailure(error);
  return Response.json({ sent: true });
}
