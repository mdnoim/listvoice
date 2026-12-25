import type { Lang } from "@/lib/i18n/config";
import { newDraft, type ListingDraft, type Message } from "./draft";

const HOUR = 3_600_000;
const ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();

const talk = (id: string, lines: string[]): Message[] =>
  lines.map((text, index) => ({ id: `${id}-${index}`, role: index % 2 ? "you" : "rep", text }));

/** Three invented homes at different stages, for the demo account. */
export function sampleListings(lang: Lang): ListingDraft[] {
  const say = (en: string, es: string) => (lang === "es" ? es : en);

  const alder: ListingDraft = {
    ...newDraft("sample-alder", "maya", lang, "voice"),
    status: "ready_for_review",
    fields: {
      address: "418 Alder Lane",
      propertyType: "house",
      bedrooms: 3,
      bathrooms: 2.5,
      squareFeet: 1850,
      lotSize: say("6,000 sq ft", "6,000 pies²"),
      yearBuilt: 1948,
      upgrades: say(
        "New kitchen last year, roof replaced in 2021",
        "Cocina nueva el año pasado, techo cambiado en 2021",
      ),
      parking: say(
        "One-car garage, two spots in the driveway",
        "Cochera para un auto, dos lugares en la entrada",
      ),
      hoa: say("No HOA", "Sin HOA"),
      highlights: say(
        "Library and Saturday market two blocks away",
        "Biblioteca y mercado de los sábados a dos cuadras",
      ),
      askingPrice: 525_000,
    },
    photos: [
      {
        id: "sample-front",
        name: say("Front of the house", "Frente de la casa"),
        src: "/samples/alder-front.svg",
      },
      { id: "sample-kitchen", name: say("Kitchen", "Cocina"), src: "/samples/alder-kitchen.svg" },
      { id: "sample-garden", name: say("Back garden", "Jardín trasero"), src: "/samples/alder-garden.svg" },
    ],
    descriptions: {
      en: "The kitchen at 418 Alder Lane is new as of last year, and the window over the sink looks onto the back garden. Three bedrooms and two and a half baths sit within 1,850 square feet of a house built in 1948. The roof was replaced in 2021. Park one car in the garage and two more in the driveway. The library and the Saturday market are two blocks away, and there is no HOA.",
      es: "La cocina de 418 Alder Lane se renovó el año pasado y la ventana sobre el fregadero da al jardín trasero. La casa, construida en 1948, reúne tres recámaras y dos baños y medio en 1,850 pies cuadrados. El techo se cambió en 2021. Hay lugar para un auto en la cochera y dos más en la entrada. La biblioteca y el mercado de los sábados quedan a dos cuadras, y no hay HOA.",
    },
    transcript: talk("alder", [
      say(
        "Hi, I'm Maya. We'll take this one question at a time. Where's the home?",
        "Hola, soy Maya. Vamos pregunta por pregunta, sin prisa. ¿Dónde está la casa?",
      ),
      "418 Alder Lane.",
      say("Lovely. And what are you hoping to ask for it?", "Qué bien. ¿Y cuánto te gustaría pedir?"),
      say("Five hundred twenty-five thousand.", "Quinientos veinticinco mil."),
      say(
        "$525,000. That's everything, and your draft is saved.",
        "$525,000. Eso es todo, y tu borrador está guardado.",
      ),
    ]),
    lastStep: null,
    completedAt: ago(52),
    createdAt: ago(74),
    updatedAt: ago(50),
  };

  const mesa: ListingDraft = {
    ...newDraft("sample-mesa", "grace", lang, "voice"),
    fields: {
      address: "27 Mesa Verde Road",
      propertyType: "house",
      bedrooms: 5,
      bathrooms: 4.5,
      squareFeet: 4600,
      lotSize: say("1.2 acres", "1.2 acres"),
      yearBuilt: 2016,
      upgrades: say(
        "Limestone floors, white oak joinery, steel-framed windows",
        "Pisos de piedra caliza, carpintería de roble blanco, ventanas con marco de acero",
      ),
      parking: say("Three-car garage", "Cochera para tres autos"),
      highlights: say("Trailhead at the end of the road", "Un sendero empieza al final de la calle"),
      askingPrice: 2_450_000,
    },
    descriptions: {
      en: "Limestone runs through the ground floor of 27 Mesa Verde Road, meeting white oak joinery and steel-framed windows. Built in 2016, the house holds five bedrooms and four and a half baths across 4,600 square feet, on 1.2 acres. A three-car garage stands to one side. The trailhead is at the end of the road.",
      es: "La piedra caliza recorre la planta baja de 27 Mesa Verde Road y se encuentra con carpintería de roble blanco y ventanas con marco de acero. Construida en 2016, la casa ofrece cinco recámaras y cuatro baños y medio en 4,600 pies cuadrados, sobre 1.2 acres. A un lado, una cochera para tres autos. El sendero empieza al final de la calle.",
    },
    transcript: talk("mesa", [
      say(
        "Good to meet you, I'm Grace. Tell me about the detail of the house you're proudest of.",
        "Mucho gusto, soy Grace. Cuéntame qué detalle de la casa te enorgullece más.",
      ),
      say(
        "The limestone floors. And all the joinery is white oak.",
        "Los pisos de piedra caliza. Y toda la carpintería es de roble blanco.",
      ),
      say(
        "Noted. Your draft is saved. Photos are the main thing still open.",
        "Anotado. Tu borrador está guardado. Lo principal que falta son las fotos.",
      ),
    ]),
    lastStep: "hoa",
    completedAt: ago(20),
    createdAt: ago(28),
    updatedAt: ago(19),
  };

  const harbor: ListingDraft = {
    ...newDraft("sample-harbor", "sam", lang, "text"),
    fields: {
      address: "1105 Harbor Street, Unit 6",
      propertyType: "condo",
      bedrooms: 2,
      bathrooms: 1,
      squareFeet: 910,
    },
    transcript: talk("harbor", [
      say(
        "Hey, I'm Sam. Never sold a home before? Me neither, but I know every question. Where's the home?",
        "Hola, soy Sam. ¿Nunca has vendido una casa? Yo tampoco, pero me sé todas las preguntas. ¿Dónde está la casa?",
      ),
      say("1105 Harbor Street, Unit 6. It's a condo.", "1105 Harbor Street, Unit 6. Es un condominio."),
      say("Got it. How many bedrooms and bathrooms?", "Anotado. ¿Cuántas recámaras y baños?"),
      say(
        "Two bedrooms, one bath. About 910 square feet.",
        "Dos recámaras y un baño. Unos 910 pies cuadrados.",
      ),
      say("Easy, right? What year was it built?", "Fácil, ¿no? ¿En qué año se construyó?"),
    ]),
    lastStep: "yearBuilt",
    createdAt: ago(3),
    updatedAt: ago(2),
  };

  return [alder, mesa, harbor];
}
