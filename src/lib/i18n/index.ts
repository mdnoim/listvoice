import type { Lang } from "./config";
import { en } from "./en";
import { es } from "./es";

export type FieldId = "address" | "type" | "beds" | "baths" | "sqft" | "price";

export interface ScriptLine {
  who: "rep" | "you";
  /** A field fills in once the part that mentions it has been spoken. */
  parts: { text: string; fills?: FieldId }[];
}

type Widen<T> = T extends string
  ? string
  : T extends (infer U)[]
    ? Widen<U>[]
    : { [K in keyof T]: Widen<T[K]> };

type Base = Widen<typeof en>;

export type Copy = Omit<Base, "hero" | "languages"> & {
  hero: Omit<Base["hero"], "script"> & { script: ScriptLine[] };
  languages: Omit<Base["languages"], "switchLang"> & { switchLang: Lang };
};

export const copy: Record<Lang, Copy> = { en: en as Copy, es };

export { fill } from "./fill";
