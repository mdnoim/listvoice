import type { Lang } from "@/lib/i18n/config";
import type { ListingDraft, Message } from "@/lib/listing/draft";
import type { ChecklistId } from "@/lib/listing/fields";
import type { ToolEffect } from "./tools";

export type EngineStatus =
  | "idle"
  | "connecting"
  | "listening"
  /** The homeowner is talking. */
  | "hearing"
  | "thinking"
  | "speaking"
  | "paused";

export type EngineError =
  | "mic_denied"
  | "mic_missing"
  | "rate_limited"
  | "connection"
  | "time_limit";

/** What an engine may touch: the draft, the transcript and the status line. */
export interface EngineHost {
  draft: () => ListingDraft;
  lang: () => Lang;
  upsertMessage: (message: Message) => void;
  removeMessage: (id: string) => void;
  apply: (effect: ToolEffect) => void;
  /** The checklist item being asked about. */
  setStep: (step: ChecklistId) => void;
  setStatus: (status: EngineStatus) => void;
  fail: (error: EngineError) => void;
}

/** The scripted demo, the text chat and the live voice call all look like this. */
export interface Engine {
  start: () => Promise<void>;
  stop: () => void;
  sendText: (text: string) => void;
  /** 0 to 1, read every frame by the orb. */
  getLevel: () => number;
  languageChanged: (lang: Lang) => void;
  photosAdded: (count: number) => void;
}

export const messageId = () => crypto.randomUUID().replaceAll("-", "").slice(0, 32);
