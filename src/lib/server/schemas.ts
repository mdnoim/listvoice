import "server-only";
import { z } from "zod";
import { LANGUAGES } from "@/lib/i18n/config";
import { CHECKLIST, PROPERTY_TYPES } from "@/lib/listing/fields";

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

const time = z.iso.datetime();
const description = z.string().max(5000).optional();

export const listingSchema = z.object({
  id: z.uuid(),
  representativeId: z.enum(["maya", "diego", "grace", "sam", "leo"]),
  language: z.enum(LANGUAGES),
  mode: z.enum(["voice", "text"]),
  status: z.enum(["draft", "ready_for_review"]),
  fields: fieldsSchema,
  photos: z.array(z.object({ id: z.uuid(), name: z.string().max(300) })).max(20),
  descriptions: z.strictObject({ en: description, es: description }),
  tone: z.enum(["warm", "luxury", "concise"]),
  transcript: z
    .array(
      z.object({
        id: z.string().max(200),
        role: z.enum(["rep", "you"]),
        text: z.string().max(5000),
        interrupted: z.boolean().optional(),
      }),
    )
    .max(1000),
  lastStep: z.enum(CHECKLIST).nullable(),
  completedAt: time.nullable(),
  createdAt: time,
  updatedAt: time,
});

export const credentialsSchema = z.object({
  email: z.email().max(320),
  password: z.string().min(1).max(200),
});

export const signupSchema = credentialsSchema.extend({ password: z.string().min(8).max(200) });

export const emailSchema = credentialsSchema.pick({ email: true });

export async function parseBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.infer<T> | null> {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  return parsed.success ? parsed.data : null;
}
