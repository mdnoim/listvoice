import type { Lang } from "./i18n/config";

export type RepId = "maya" | "diego" | "grace" | "sam" | "leo";

type Localized = Record<Lang, string>;

export interface Representative {
  id: RepId;
  name: string;
  /** Sample flat fee, in US cents. */
  priceCents: number;
  role: Localized;
  personality: Localized;
  intro: Localized;
  /** Browser speech settings for the voice sample. */
  sample: { rate: number; pitch: number };
}

export const REPRESENTATIVES: Representative[] = [
  {
    id: "maya",
    name: "Maya",
    priceCents: 149900,
    role: { en: "The friendly guide", es: "La guía cercana" },
    personality: {
      en: "Asks one thing at a time and explains why it matters. A good pick if you want company through the whole listing.",
      es: "Pregunta una cosa a la vez y te explica por qué importa. Ideal si quieres compañía durante todo el anuncio.",
    },
    intro: {
      en: "Hi, I'm Maya. We'll take this one question at a time. Where's the home?",
      es: "Hola, soy Maya. Vamos pregunta por pregunta, sin prisa. ¿Dónde está la casa?",
    },
    sample: { rate: 1, pitch: 1.1 },
  },
  {
    id: "diego",
    name: "Diego",
    priceCents: 149900,
    role: { en: "Bilingual, Spanish first", es: "Bilingüe, primero en español" },
    personality: {
      en: "Starts in Spanish and follows you if you switch to English halfway through a sentence. Writes the listing in both.",
      es: "Empieza en español y te sigue si cambias al inglés a mitad de frase. Redacta el anuncio en los dos idiomas.",
    },
    intro: {
      en: "Hola, I'm Diego. Spanish, English or a bit of both, whatever feels natural. Shall we start with the address?",
      es: "Hola, soy Diego. En español, en inglés o mezclando los dos, como te salga. ¿Empezamos por la dirección?",
    },
    sample: { rate: 1, pitch: 0.9 },
  },
  {
    id: "grace",
    name: "Grace",
    priceCents: 299900,
    role: { en: "For luxury homes", es: "Para casas de lujo" },
    personality: {
      en: "Unhurried and precise. Asks about the architect, the stone, the joinery and the view, then writes with restraint.",
      es: "Pausada y precisa. Pregunta por el arquitecto, la piedra, la carpintería y las vistas, y luego escribe con mesura.",
    },
    intro: {
      en: "Good to meet you, I'm Grace. Tell me about the detail of the house you're proudest of.",
      es: "Mucho gusto, soy Grace. Cuéntame qué detalle de la casa te enorgullece más.",
    },
    sample: { rate: 0.88, pitch: 0.95 },
  },
  {
    id: "sam",
    name: "Sam",
    priceCents: 129900,
    role: { en: "For first‑time sellers", es: "Para quien vende por primera vez" },
    personality: {
      en: "Explains lot size, HOA and every other term in plain words. No question is too basic, and “I don't know” is a fine answer.",
      es: "Explica el tamaño del lote, la HOA y cualquier otro término con palabras sencillas. “No sé” también es una buena respuesta.",
    },
    intro: {
      en: "Hey, I'm Sam. Never sold a home before? Me neither, but I know every question. Ready for an easy one?",
      es: "Hola, soy Sam. ¿Nunca has vendido una casa? Yo tampoco, pero me sé todas las preguntas. ¿Empezamos con una fácil?",
    },
    sample: { rate: 1.04, pitch: 1.2 },
  },
  {
    id: "leo",
    name: "Leo",
    priceCents: 99900,
    role: { en: "Fast and direct", es: "Rápido y directo" },
    personality: {
      en: "Short questions, no small talk. Give five answers in one breath and Leo files all five.",
      es: "Preguntas cortas, sin rodeos. Da cinco respuestas de un tirón y Leo anota las cinco.",
    },
    intro: {
      en: "Leo here. Address, beds, baths, price. Go.",
      es: "Soy Leo. Dirección, recámaras, baños, precio. Adelante.",
    },
    sample: { rate: 1.18, pitch: 0.8 },
  },
];

export function formatUsd(cents: number, lang: Lang): string {
  return new Intl.NumberFormat(lang === "es" ? "es-US" : "en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
