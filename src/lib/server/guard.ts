import "server-only";
import { createHash } from "node:crypto";
import { hasOpenAIKey } from "./openai";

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

const refuse = (status: number, error: string) => Response.json({ error }, { status });

/** Returns a response to send back when the request should not go ahead. */
export function guard(request: Request, route: string, perHour: number): Response | null {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
    return refuse(403, "forbidden");
  }
  if (!hasOpenAIKey()) return refuse(503, "no_key");
  if (overLimit(`${route}:${visitorId(request)}`, perHour)) return refuse(429, "rate_limited");
  return null;
}
