import type { Lang } from "@/lib/i18n/config";
import { formatUsd } from "@/lib/representatives";
import { isSkip, parseNumber } from "./parse";

export const PROPERTY_TYPES = [
  "house",
  "townhouse",
  "condo",
  "multi_family",
  "manufactured",
  "land",
  "other",
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

/** Fields the agent fills in by conversation, in the order it suggests asking. */
export const FIELD_IDS = [
  "address",
  "propertyType",
  "bedrooms",
  "bathrooms",
  "squareFeet",
  "lotSize",
  "yearBuilt",
  "upgrades",
  "parking",
  "hoa",
  "highlights",
  "askingPrice",
] as const;
export type FieldId = (typeof FIELD_IDS)[number];

/** The checklist also counts photos, which arrive by upload. */
export const CHECKLIST = [...FIELD_IDS, "photos"] as const;
export type ChecklistId = (typeof CHECKLIST)[number];

export interface ListingFields {
  address?: string;
  propertyType?: PropertyType;
  bedrooms?: number;
  bathrooms?: number;
  squareFeet?: number;
  lotSize?: string;
  yearBuilt?: number;
  upgrades?: string;
  parking?: string;
  hoa?: string;
  highlights?: string;
  askingPrice?: number;
}

export function isFieldId(value: unknown): value is FieldId {
  return FIELD_IDS.includes(value as FieldId);
}

const TYPE_WORDS: [PropertyType, RegExp][] = [
  ["townhouse", /town\s?(house|home)|row\s?house|casa adosada|adosad/i],
  ["multi_family", /multi|duplex|dúplex|triplex|fourplex|varias unidades/i],
  ["manufactured", /manufactured|mobile home|prefabricad|casa móvil/i],
  ["condo", /condo|apartment|\bflat\b|apartamento|departamento/i],
  ["land", /\bland\b|vacant lot|empty lot|terreno/i],
  ["house", /house|home|single|bungalow|craftsman|ranch|cabin|casa|unifamiliar|cabaña/i],
  ["other", /other|otro|otra/i],
];

interface NumberRule {
  min: number;
  max: number;
  step: number;
}

export const NUMBER_RULES: Partial<Record<FieldId, NumberRule>> = {
  bedrooms: { min: 0, max: 50, step: 1 },
  bathrooms: { min: 0, max: 50, step: 0.25 },
  squareFeet: { min: 100, max: 100_000, step: 1 },
  yearBuilt: { min: 1600, max: new Date().getFullYear() + 2, step: 1 },
  askingPrice: { min: 10_000, max: 500_000_000, step: 1 },
};

const MAX_TEXT = 600;

export type ParsedField = { ok: true; value: string | number } | { ok: false; error: string };

/** Turns "$525,000", "two and a half" or "Craftsman bungalow" into a stored value. */
export function parseField(id: FieldId, raw: string): ParsedField {
  const text = raw.trim().replace(/\s+/g, " ");
  if (!text) return { ok: false, error: "The value is empty." };

  if (id === "propertyType") {
    const exact = PROPERTY_TYPES.find((type) => type === text.toLowerCase());
    const match = exact ?? TYPE_WORDS.find(([, words]) => words.test(text))?.[0];
    return match
      ? { ok: true, value: match }
      : { ok: false, error: `Use one of: ${PROPERTY_TYPES.join(", ")}.` };
  }

  const rule = NUMBER_RULES[id];
  if (rule) {
    let value = parseNumber(text);
    if (value === null) return { ok: false, error: "No number found in that value." };
    // People say "five twenty-five" for $525,000.
    if (id === "askingPrice" && value >= 50 && value < 1000) value *= 1000;
    if (value < rule.min || value > rule.max) {
      return { ok: false, error: `Expected a number from ${rule.min} to ${rule.max}.` };
    }
    return { ok: true, value: Math.round(value / rule.step) * rule.step };
  }

  if (isSkip(text)) return { ok: false, error: "That is not an answer. Leave the field open." };
  // Speech transcripts end in a full stop; a saved value should not.
  return { ok: true, value: text.slice(0, MAX_TEXT).replace(/\.+$/, "") };
}

/** Like parseField, but for a form: "None" is a real answer there, and empty clears the field. */
export function editField(id: FieldId, raw: string): ParsedField | { ok: true; value: undefined } {
  const text = raw.trim();
  if (!text) return { ok: true, value: undefined };
  if (id === "propertyType" || NUMBER_RULES[id]) return parseField(id, text);
  return { ok: true, value: text.slice(0, MAX_TEXT) };
}

export function isFilled(id: ChecklistId, fields: ListingFields, photoCount: number): boolean {
  return id === "photos" ? photoCount > 0 : fields[id] !== undefined;
}

export function missingItems(fields: ListingFields, photoCount: number): ChecklistId[] {
  return CHECKLIST.filter((id) => !isFilled(id, fields, photoCount));
}

export function progress(fields: ListingFields, photoCount: number): number {
  const done = CHECKLIST.length - missingItems(fields, photoCount).length;
  return Math.round((done / CHECKLIST.length) * 100);
}

export const TYPE_LABELS: Record<Lang, Record<PropertyType, string>> = {
  en: {
    house: "House",
    townhouse: "Townhouse",
    condo: "Condo",
    multi_family: "Multi-family",
    manufactured: "Manufactured home",
    land: "Land",
    other: "Other",
  },
  es: {
    house: "Casa",
    townhouse: "Casa adosada",
    condo: "Condominio",
    multi_family: "Multifamiliar",
    manufactured: "Casa prefabricada",
    land: "Terreno",
    other: "Otro",
  },
};

const ROOMS = {
  en: { bedrooms: ["bedroom", "bedrooms"], bathrooms: ["bath", "baths"] },
  es: { bedrooms: ["recámara", "recámaras"], bathrooms: ["baño", "baños"] },
};

/** "3 bedrooms, 2.5 baths, 1,850 sq ft", leaving out what isn't known. */
export function formatSize(fields: ListingFields, lang: Lang): string[] {
  const rooms = (["bedrooms", "bathrooms"] as const)
    .filter((id) => fields[id] !== undefined)
    .map((id) => `${fields[id]} ${ROOMS[lang][id][fields[id] === 1 ? 0 : 1]}`);
  return fields.squareFeet === undefined ? rooms : [...rooms, formatField("squareFeet", fields, lang)];
}

export function formatField(id: FieldId, fields: ListingFields, lang: Lang): string {
  const value = fields[id];
  if (value === undefined) return "";
  if (id === "propertyType") return TYPE_LABELS[lang][value as PropertyType];
  if (id === "askingPrice") return formatUsd((value as number) * 100, lang);
  if (id === "squareFeet") {
    return `${(value as number).toLocaleString("en-US")} ${lang === "es" ? "pies²" : "sq ft"}`;
  }
  return String(value);
}
