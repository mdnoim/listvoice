import type { ToolEffect } from "./tools";

/** One JSON object per line, from /api/chat to the browser. */
export type ChatEvent =
  | { type: "text"; delta: string }
  | { type: "effect"; effect: ToolEffect }
  | { type: "done" }
  | { type: "error" };
