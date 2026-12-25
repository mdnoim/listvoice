import "server-only";
import { z } from "zod";
import { LANGUAGES } from "@/lib/i18n/config";
import { PROPERTY_TYPES } from "@/lib/listing/fields";

const text = z.string().max(600).optional();
const number = z.number().finite().optional();

export const fieldsSchema = z.strictObject({
  address: text,
  propertyType: z.enum(PROPERTY_TYPES).optional(),
  bedrooms: number,
  bathrooms: number,
  squareFeet: number,
  lotSize: text,
  yearBuilt: number,
  upgrades: text,
  parking: text,
  hoa: text,
  highlights: text,
  askingPrice: number,
});

export const sessionSchema = z.object({
  representativeId: z.enum(["maya", "diego", "grace", "sam", "leo"]),
  lang: z.enum(LANGUAGES),
  fields: fieldsSchema,
  photoCount: z.number().int().min(0).max(100),
  resuming: z.boolean(),
});

export const chatSchema = sessionSchema.extend({
  messages: z
    .array(z.object({ role: z.enum(["rep", "you"]), text: z.string().min(1).max(2000) }))
    .min(1)
    .max(40),
});

export const descriptionSchema = z.object({
  fields: fieldsSchema,
  tone: z.enum(["warm", "luxury", "concise"]),
  langs: z.array(z.enum(LANGUAGES)).min(1).max(2),
});

export async function parseBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.infer<T> | null> {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  return parsed.success ? parsed.data : null;
}
