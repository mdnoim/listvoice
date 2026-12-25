import "server-only";
import { isAuthRetryableFetchError, type AuthError } from "@supabase/supabase-js";
import { guardAccount, refuse } from "./guard";
import { hasSupabase, supabase } from "./supabase";

type Client = Awaited<ReturnType<typeof supabase>>;

export interface Signed {
  client: Client;
  userId: string;
}

export const isOutage = (error: AuthError) => isAuthRetryableFetchError(error) || (error.status ?? 0) >= 500;

async function requireUser(): Promise<Signed | Response> {
  const client = await supabase();
  const { data, error } = await client.auth.getClaims();
  if (data) return { client, userId: data.claims.sub };
  // An outage is not a sign-out: the browser keeps the changes and tries again.
  if (error && isOutage(error)) return refuse(502, "unavailable");
  return refuse(401, "signed_out");
}

/** For requests that change data: checks the origin, the hourly limit and the session. */
export async function signedIn(request: Request, route: string, perHour: number) {
  return guardAccount(request, route, perHour) ?? requireUser();
}

/** For requests that only read. */
export async function signedInToRead() {
  return hasSupabase() ? requireUser() : refuse(503, "no_accounts");
}

/** Turns a Supabase auth error into one the login page has words for. */
export function authFailure(error: AuthError): Response {
  switch (error.code) {
    case "invalid_credentials":
      return refuse(401, "invalid");
    case "email_not_confirmed":
      return refuse(403, "unconfirmed");
    case "weak_password":
      return refuse(422, "weak_password");
    case "email_address_invalid":
      return refuse(422, "bad_email");
    // Supabase's built-in mailer only writes to the project's own team.
    case "email_address_not_authorized":
      return refuse(503, "email_off");
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return refuse(429, "rate_limited");
    default:
      console.error("auth failed", error.code, error.status);
      return refuse(502, "unavailable");
  }
}
