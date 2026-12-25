import type { Lang } from "@/lib/i18n/config";
import type { ChecklistId } from "@/lib/listing/fields";
import type { RepId } from "@/lib/representatives";

type Lines = Record<ChecklistId, string>;

export const QUESTIONS: Record<Lang, { full: Lines; brief: Lines }> = {
  en: {
    full: {
      address: "What's the address?",
      propertyType: "What kind of home is it? A house, a condo, a townhouse?",
      bedrooms: "How many bedrooms?",
      bathrooms: "And bathrooms? Half baths count.",
      squareFeet: "Roughly how many square feet inside?",
      lotSize: "How big is the lot? A rough size is fine.",
      yearBuilt: "What year was it built?",
      upgrades: "What have you upgraded or renovated?",
      parking: "What's the parking like?",
      hoa: "Is there an HOA, and what does it cost?",
      highlights: "What's nearby that you actually use?",
      askingPrice: "What price would you like to ask?",
      photos: "Last thing: photos. Add some with the button next to the checklist, or tell me you'll do it later.",
    },
    brief: {
      address: "Address?",
      propertyType: "House, condo or townhouse?",
      bedrooms: "Beds?",
      bathrooms: "Baths?",
      squareFeet: "Square feet?",
      lotSize: "Lot size?",
      yearBuilt: "Year built?",
      upgrades: "Upgrades?",
      parking: "Parking?",
      hoa: "HOA?",
      highlights: "What's nearby?",
      askingPrice: "Asking price?",
      photos: "Photos now or later?",
    },
  },
  es: {
    full: {
      address: "¿Cuál es la dirección?",
      propertyType: "¿Qué tipo de propiedad es? ¿Casa, condominio, casa adosada?",
      bedrooms: "¿Cuántas recámaras tiene?",
      bathrooms: "¿Y baños? Los medios baños también cuentan.",
      squareFeet: "¿Más o menos cuántos pies cuadrados tiene por dentro?",
      lotSize: "¿De qué tamaño es el lote? Un aproximado está bien.",
      yearBuilt: "¿En qué año se construyó?",
      upgrades: "¿Qué has mejorado o renovado?",
      parking: "¿Cómo es el estacionamiento?",
      hoa: "¿Hay HOA? ¿Cuánto cuesta?",
      highlights: "¿Qué hay cerca que de verdad uses?",
      askingPrice: "¿Qué precio te gustaría pedir?",
      photos: "Por último, las fotos. Agrégalas con el botón junto a la lista o dime que las subes después.",
    },
    brief: {
      address: "¿Dirección?",
      propertyType: "¿Casa, condominio o adosada?",
      bedrooms: "¿Recámaras?",
      bathrooms: "¿Baños?",
      squareFeet: "¿Pies cuadrados?",
      lotSize: "¿Tamaño del lote?",
      yearBuilt: "¿Año de construcción?",
      upgrades: "¿Mejoras?",
      parking: "¿Estacionamiento?",
      hoa: "¿HOA?",
      highlights: "¿Qué hay cerca?",
      askingPrice: "¿Precio?",
      photos: "¿Fotos ahora o después?",
    },
  },
};

export const SAMPLE_ANSWERS: Record<Lang, Lines> = {
  en: {
    address: "418 Alder Lane.",
    propertyType: "It's a single-family house.",
    bedrooms: "Three.",
    bathrooms: "Two and a half.",
    squareFeet: "About 1,850.",
    lotSize: "Around 6,000 square feet.",
    yearBuilt: "1948.",
    upgrades: "New kitchen last year, and the roof was replaced in 2021.",
    parking: "One-car garage plus two spots in the driveway.",
    hoa: "No HOA.",
    highlights: "The library and the Saturday market are two blocks away.",
    askingPrice: "Five twenty-five.",
    photos: "I'll add the photos later.",
  },
  es: {
    address: "418 Alder Lane.",
    propertyType: "Es una casa unifamiliar.",
    bedrooms: "Tres.",
    bathrooms: "Dos y medio.",
    squareFeet: "Unos 1,850.",
    lotSize: "Como 6,000 pies cuadrados.",
    yearBuilt: "1948.",
    upgrades: "Cocina nueva el año pasado, y el techo se cambió en 2021.",
    parking: "Garaje para un auto y dos lugares en la entrada.",
    hoa: "No hay HOA.",
    highlights: "La biblioteca y el mercado de los sábados están a dos cuadras.",
    askingPrice: "Quinientos veinticinco mil.",
    photos: "Subo las fotos después.",
  },
};

export const ACKS: Record<Lang, Record<RepId, string[]>> = {
  en: {
    maya: ["Lovely.", "Got it.", "Thank you.", "That helps."],
    diego: ["Perfecto.", "Great.", "Got it.", "Muy bien."],
    grace: ["Noted.", "Very good.", "Thank you."],
    sam: ["Nice.", "Easy, right?", "Got it.", "You're doing great."],
    leo: ["Good.", "Next.", "Got it."],
  },
  es: {
    maya: ["Qué bien.", "Anotado.", "Gracias.", "Eso ayuda."],
    diego: ["Perfecto.", "Muy bien.", "Anotado.", "Excelente."],
    grace: ["Anotado.", "Muy bien.", "Gracias."],
    sam: ["¡Bien!", "Fácil, ¿no?", "Anotado.", "Vas muy bien."],
    leo: ["Bien.", "Siguiente.", "Anotado."],
  },
};

/** Which item each intro line already asks about, and whether to spell it out. */
export const OPENINGS: Record<RepId, { step: ChecklistId; ask: boolean }> = {
  maya: { step: "address", ask: false },
  diego: { step: "address", ask: false },
  grace: { step: "upgrades", ask: false },
  sam: { step: "address", ask: true },
  leo: { step: "address", ask: true },
};

export const LINES = {
  en: {
    skipped: "No problem, we'll leave that open.",
    number: "I need a number for that one. For example, {example}",
    type: "Is that a house, a condo, a townhouse, multi-family or land?",
    unclear: "Sorry, I didn't catch that. Could you say it another way?",
    photos: "Thanks, I can see your photos.",
    writing: "That's everything I ask about. I'm writing the description now.",
    finished: "Your draft is saved. Read it over and change anything you like.",
    finishedOpen: "Your draft is saved. Still open: {count}. Add the rest whenever you're ready.",
    after: "Your draft is saved. This demo follows a script, so I can't take changes here.",
  },
  es: {
    skipped: "No hay problema, lo dejamos pendiente.",
    number: "Para eso necesito un número. Por ejemplo: {example}",
    type: "¿Es casa, condominio, casa adosada, multifamiliar o terreno?",
    unclear: "Perdón, no entendí. ¿Me lo dices de otra forma?",
    photos: "Gracias, ya veo tus fotos.",
    writing: "Eso es todo lo que pregunto. Ahora escribo la descripción.",
    finished: "Tu borrador está guardado. Léelo y cambia lo que quieras.",
    finishedOpen: "Tu borrador está guardado. Pendientes: {count}. Completa el resto cuando quieras.",
    after: "Tu borrador está guardado. Esta demo sigue un guion, así que aquí no puedo hacer cambios.",
  },
};
