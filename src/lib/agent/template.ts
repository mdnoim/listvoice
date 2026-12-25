import type { Lang } from "@/lib/i18n/config";
import type { Tone } from "@/lib/listing/draft";
import { formatField, type ListingFields } from "@/lib/listing/fields";

const sentence = (text: string) => {
  const trimmed = text.trim().replace(/[.\s]+$/, "");
  return trimmed ? `${trimmed[0].toUpperCase()}${trimmed.slice(1)}.` : "";
};

/** A plain description built from the fields, for when no AI key is connected. */
export function templateDescription(fields: ListingFields, tone: Tone, lang: Lang): string {
  const es = lang === "es";
  const type = fields.propertyType ? formatField("propertyType", fields, lang).toLowerCase() : es ? "propiedad" : "home";
  const size = [
    fields.bedrooms !== undefined && `${fields.bedrooms} ${es ? (fields.bedrooms === 1 ? "recámara" : "recámaras") : fields.bedrooms === 1 ? "bedroom" : "bedrooms"}`,
    fields.bathrooms !== undefined && `${fields.bathrooms} ${es ? (fields.bathrooms === 1 ? "baño" : "baños") : fields.bathrooms === 1 ? "bath" : "baths"}`,
    fields.squareFeet !== undefined && formatField("squareFeet", fields, lang),
  ].filter(Boolean) as string[];
  const price = fields.askingPrice !== undefined ? formatField("askingPrice", fields, lang) : "";
  const place = fields.address ?? "";

  if (tone === "concise") {
    return [
      sentence([type, ...size].join(", ")),
      fields.upgrades && sentence(fields.upgrades),
      fields.parking && sentence(fields.parking),
      price && `${price}.`,
    ]
      .filter(Boolean)
      .join(" ");
  }

  const list = new Intl.ListFormat(lang, { type: "conjunction" }).format(size);
  const opening = {
    en: {
      warm: `Welcome to ${place || "this home"}, a ${type}${list ? ` with ${list}` : ""}`,
      luxury: `Presenting ${place || "this residence"}, a ${type}${list ? ` offering ${list}` : ""}`,
    },
    es: {
      warm: `${place ? `En ${place} te espera` : "Te espera"} una propiedad tipo ${type}${list ? ` con ${list}` : ""}`,
      luxury: `Presentamos ${place || "esta residencia"}, ${type}${list ? ` con ${list}` : ""}`,
    },
  }[lang][tone];

  return [
    sentence(opening),
    fields.yearBuilt && (es ? `Construida en ${fields.yearBuilt}.` : `Built in ${fields.yearBuilt}.`),
    fields.upgrades && sentence(fields.upgrades),
    fields.lotSize && sentence(es ? `Lote: ${fields.lotSize}` : `Lot: ${fields.lotSize}`),
    fields.parking && sentence(es ? `Estacionamiento: ${fields.parking}` : `Parking: ${fields.parking}`),
    fields.highlights && sentence(es ? `Cerca: ${fields.highlights}` : `Nearby: ${fields.highlights}`),
    price && (es ? `Precio: ${price}.` : `Offered at ${price}.`),
  ]
    .filter(Boolean)
    .join(" ");
}
