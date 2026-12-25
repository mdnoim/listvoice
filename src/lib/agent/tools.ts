import type { Lang } from "@/lib/i18n/config";
import type { Tone } from "@/lib/listing/draft";
import {
  FIELD_IDS,
  isFieldId,
  missingItems,
  parseField,
  progress,
  type ListingFields,
} from "@/lib/listing/fields";

/** One tool list for voice and text. Both APIs accept this shape. */
export const AGENT_TOOLS = [
  {
    type: "function" as const,
    name: "updateListingField",
    description:
      "Save one detail the homeowner has just given or corrected. Call it once per detail, as soon as you hear it.",
    parameters: {
      type: "object",
      properties: {
        field: { type: "string", enum: [...FIELD_IDS] },
        value: {
          type: "string",
          description:
            "The value in the homeowner's words. Numbers as digits, for example 2.5 or 525000. An empty string clears the field.",
        },
      },
      required: ["field", "value"],
      additionalProperties: false,
    },
  },
  {
    type: "function" as const,
    name: "getMissingFields",
    description: "List the checklist items that are still open, and the percent complete.",
    parameters: { type: "object", properties: {}, required: [], additionalProperties: false },
  },
  {
    type: "function" as const,
    name: "generateDescription",
    description:
      "Write the listing description from the saved details. Call it when the homeowner has finished or asks for a draft.",
    parameters: {
      type: "object",
      properties: {
        tone: { type: "string", enum: ["warm", "luxury", "concise"] },
        language: { type: "string", enum: ["en", "es", "both"] },
      },
      required: ["tone", "language"],
      additionalProperties: false,
    },
  },
  {
    type: "function" as const,
    name: "saveListing",
    description: "Save the draft and finish the conversation. Call it once, at the end.",
    parameters: { type: "object", properties: {}, required: [], additionalProperties: false },
  },
];

export interface ToolState {
  fields: ListingFields;
  photoCount: number;
}

/** What a tool call changes. The caller applies it to the draft. */
export interface ToolEffect {
  fields?: ListingFields;
  descriptions?: Partial<Record<Lang, string>>;
  tone?: Tone;
  completed?: boolean;
}

export interface ToolOutcome {
  /** Sent back to the model. */
  result: Record<string, unknown>;
  effect: ToolEffect;
}

export type DescriptionWriter = (
  fields: ListingFields,
  tone: Tone,
  langs: Lang[],
) => Promise<Partial<Record<Lang, string>>>;

const TONES: Tone[] = ["warm", "luxury", "concise"];

const summary = ({ fields, photoCount }: ToolState) => ({
  percentComplete: progress(fields, photoCount),
  missing: missingItems(fields, photoCount),
});

/** Runs one tool. The browser uses this for voice and the server uses it for text. */
export async function runTool(
  name: string,
  rawArgs: string,
  state: ToolState,
  writeDescription: DescriptionWriter,
): Promise<ToolOutcome> {
  let args: Record<string, unknown>;
  try {
    args = JSON.parse(rawArgs || "{}") as Record<string, unknown>;
  } catch {
    return { result: { ok: false, error: "The arguments were not valid JSON." }, effect: {} };
  }

  switch (name) {
    case "updateListingField": {
      if (!isFieldId(args.field)) {
        return { result: { ok: false, error: "Unknown field." }, effect: {} };
      }
      const raw = String(args.value ?? "").trim();
      const fields = { ...state.fields };
      if (raw === "") {
        delete fields[args.field];
      } else {
        const parsed = parseField(args.field, raw);
        if (!parsed.ok) return { result: parsed, effect: {} };
        Object.assign(fields, { [args.field]: parsed.value });
      }
      return {
        result: { ok: true, field: args.field, saved: fields[args.field] ?? null, ...summary({ ...state, fields }) },
        effect: { fields },
      };
    }
    case "getMissingFields":
      return { result: { ok: true, ...summary(state) }, effect: {} };
    case "generateDescription": {
      const tone = TONES.find((option) => option === args.tone) ?? "warm";
      const langs: Lang[] = args.language === "en" || args.language === "es" ? [args.language] : ["en", "es"];
      try {
        const descriptions = await writeDescription(state.fields, tone, langs);
        return { result: { ok: true, descriptions }, effect: { descriptions, tone } };
      } catch {
        return { result: { ok: false, error: "The description could not be written." }, effect: {} };
      }
    }
    case "saveListing":
      return { result: { ok: true, saved: true, ...summary(state) }, effect: { completed: true } };
    default:
      return { result: { ok: false, error: "Unknown tool." }, effect: {} };
  }
}
