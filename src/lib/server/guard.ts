import "server-only";
import { createHash } from "node:crypto";
import { hasOpenAIKey } from "./openai";
import { hasSupabase } from "./supabase";

const WINDOW = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

/**
 * Counts per server instance, so it slows abuse rather than stopping it.
 * The hard ceiling is the spending limit set in the OpenAI dashboard.
 */
function overLimit(key: string, max: number): boolean {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW);
  if (recent.length >= max) return true;
  recent.push(now);
  hits.set(key, recent);
  return false;
}

/** A stable, anonymous id, so OpenAI can act on one abuser and not the whole key. */
export function visitorId(request: Request): string {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  return createHash("sha256").update(`listvoice:${ip}`).digest("hex").slice(0, 32);
}

export const refuse = (status: number, error: string) => Response.json({ error }, { status });

/** True when the request comes from a page on this site. */
function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return origin !== null && URL.canParse(origin) && new URL(origin).host === host;
}

/** Returns a response to send back when an AI request should not go ahead. */
export function guard(request: Request, route: string, perHour: number): Response | null {
  if (!sameOrigin(request)) return refuse(403, "forbidden");
  if (!hasOpenAIKey()) return refuse(503, "no_key");
  if (overLimit(`${route}:${visitorId(request)}`, perHour)) return refuse(429, "rate_limited");
  return null;
}

/** The same for requests that sign people in or change their data. */
export function guardAccount(request: Request, route: string, perHour: number): Response | null {
  if (!sameOrigin(request)) return refuse(403, "forbidden");
  if (!hasSupabase()) return refuse(503, "no_accounts");
  if (overLimit(`${route}:${visitorId(request)}`, perHour)) return refuse(429, "rate_limited");
  return null;
}
