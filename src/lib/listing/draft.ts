import type { Lang } from "@/lib/i18n/config";
import type { RepId } from "@/lib/representatives";
import { missingItems, type ChecklistId, type ListingFields } from "./fields";

export type Tone = "warm" | "luxury" | "concise";
export type SessionMode = "voice" | "text";

export interface Message {
  id: string;
  role: "rep" | "you";
  text: string;
  /** The homeowner talked over this line before it finished. */
  interrupted?: boolean;
}

export interface Photo {
  id: string;
  name: string;
  /** Set for the illustrations in the sample listings, which ship with the site. */
  src?: string;
}

export interface ListingDraft {
  id: string;
  representativeId: RepId;
  language: Lang;
  mode: SessionMode;
  status: "draft" | "ready_for_review";
  fields: ListingFields;
  photos: Photo[];
  descriptions: Partial<Record<Lang, string>>;
  tone: Tone;
  transcript: Message[];
  /** What the conversation was about to cover, so it can resume there. */
  lastStep: ChecklistId | null;
  /** Set once the agent has saved the finished conversation. */
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function newDraft(
  id: string,
  representativeId: RepId,
  language: Lang,
  mode: SessionMode,
): ListingDraft {
  const now = new Date().toISOString();
  return {
    id,
    representativeId,
    language,
    mode,
    status: "draft",
    fields: {},
    photos: [],
    descriptions: {},
    tone: representativeId === "grace" ? "luxury" : representativeId === "leo" ? "concise" : "warm",
    transcript: [],
    lastStep: "address",
    completedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

export const nextStep = (draft: Pick<ListingDraft, "fields" | "photos">): ChecklistId | null =>
  missingItems(draft.fields, draft.photos.length)[0] ?? null;

/** A separate draft with the same contents. */
export function duplicateDraft(draft: ListingDraft, id: string): ListingDraft {
  const now = new Date().toISOString();
  return { ...draft, id, status: "draft", createdAt: now, updatedAt: now };
}

/** What a broker couldn't review the listing without. */
export function blockers(
  draft: ListingDraft,
): ("address" | "propertyType" | "askingPrice" | "description")[] {
  const missing: ReturnType<typeof blockers> = (["address", "propertyType", "askingPrice"] as const).filter(
    (id) => draft.fields[id] === undefined,
  );
  if (!draft.descriptions.en?.trim() && !draft.descriptions.es?.trim()) missing.push("description");
  return missing;
}
