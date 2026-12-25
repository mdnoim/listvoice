import "server-only";
import type { ListingDraft } from "@/lib/listing/draft";

export const PHOTO_BUCKET = "listing-photos";

export const LISTING_COLUMNS =
  "id, representative_id, language, status, fields, descriptions, tone, photos, created_at, updated_at, conversations(mode, transcript, last_step, completed_at)";

interface ConversationRow {
  mode: ListingDraft["mode"];
  transcript: ListingDraft["transcript"];
  last_step: ListingDraft["lastStep"];
  completed_at: string | null;
}

export interface ListingRow {
  id: string;
  representative_id: ListingDraft["representativeId"];
  language: ListingDraft["language"];
  status: ListingDraft["status"];
  fields: ListingDraft["fields"];
  descriptions: ListingDraft["descriptions"];
  tone: ListingDraft["tone"];
  photos: ListingDraft["photos"];
  created_at: string;
  updated_at: string;
  /** A list when the database lacks the one-conversation-per-listing constraint. */
  conversations: ConversationRow | ConversationRow[] | null;
}

const iso = (time: string) => new Date(time).toISOString();

export function fromRow(row: ListingRow): ListingDraft {
  const talk = Array.isArray(row.conversations) ? row.conversations[0] : row.conversations;
  return {
    id: row.id,
    representativeId: row.representative_id,
    language: row.language,
    mode: talk?.mode ?? "voice",
    status: row.status,
    fields: row.fields,
    photos: row.photos,
    descriptions: row.descriptions,
    tone: row.tone,
    transcript: talk?.transcript ?? [],
    lastStep: talk?.last_step ?? null,
    completedAt: talk?.completed_at ? iso(talk.completed_at) : null,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

export const toRows = (draft: ListingDraft) => ({
  listing: {
    id: draft.id,
    representative_id: draft.representativeId,
    language: draft.language,
    status: draft.status,
    fields: draft.fields,
    descriptions: draft.descriptions,
    tone: draft.tone,
    photos: draft.photos,
    created_at: draft.createdAt,
    updated_at: draft.updatedAt,
  },
  conversation: {
    mode: draft.mode,
    transcript: draft.transcript,
    last_step: draft.lastStep,
    completed_at: draft.completedAt,
  },
});
