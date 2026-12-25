import "server-only";
import OpenAI from "openai";

/** Set these in .env.local to try another model without a code change. */
export const TEXT_MODEL = process.env.OPENAI_TEXT_MODEL || "gpt-6-luna";
export const REALTIME_MODEL = process.env.OPENAI_REALTIME_MODEL || "gpt-realtime-2.1-mini";

/** Without a key the site runs its scripted demo. */
export function hasOpenAIKey(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export function openai(): OpenAI {
  return new OpenAI({ timeout: 45_000, maxRetries: 1 });
}
