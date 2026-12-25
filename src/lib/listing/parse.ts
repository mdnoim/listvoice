const strip = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const UNITS: Record<string, number> = {
  zero: 0, cero: 0, studio: 0, estudio: 0,
  one: 1, un: 1, uno: 1, una: 1,
  two: 2, dos: 2, three: 3, tres: 3, four: 4, cuatro: 4, five: 5, cinco: 5,
  six: 6, seis: 6, seven: 7, siete: 7, eight: 8, ocho: 8, nine: 9, nueve: 9,
  ten: 10, diez: 10, eleven: 11, once: 11, twelve: 12, doce: 12,
  thirteen: 13, trece: 13, fourteen: 14, catorce: 14, fifteen: 15, quince: 15,
  sixteen: 16, dieciseis: 16, seventeen: 17, diecisiete: 17,
  eighteen: 18, dieciocho: 18, nineteen: 19, diecinueve: 19,
  veintiuno: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25,
  veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29,
};
const TENS: Record<string, number> = {
  twenty: 20, veinte: 20, thirty: 30, treinta: 30, forty: 40, cuarenta: 40,
  fifty: 50, cincuenta: 50, sixty: 60, sesenta: 60, seventy: 70, setenta: 70,
  eighty: 80, ochenta: 80, ninety: 90, noventa: 90,
};
const HUNDREDS: Record<string, number> = {
  cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400,
  quinientos: 500, seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900,
};
const SCALES: Record<string, number> = {
  thousand: 1e3, mil: 1e3, million: 1e6, millon: 1e6, millones: 1e6,
};
const JOINERS = new Set(["and", "y", "a", "con"]);

function digitsToNumber(match: string): number {
  // Thousands: 1,850 or 525.000. Decimals: 2.5 or 2,5.
  if (/^\d{1,3}([.,]\d{3})+$/.test(match)) return Number(match.replace(/[.,]/g, ""));
  if (/^\d{1,3}(,\d{3})+\.\d+$/.test(match)) return Number(match.replace(/,/g, ""));
  return Number(match.replace(",", "."));
}

function wordsToNumber(words: string[]): number | null {
  let total = 0;
  let group = 0;
  let found = false;
  let last: "unit" | "ten" | "hundred" | "scale" | null = null;

  for (const word of words) {
    if (word in UNITS || word in TENS) {
      const isTen = word in TENS;
      const value = isTen ? TENS[word] : UNITS[word];
      // "five twenty-five" and "nineteen eighty-four" are pairs, not sums.
      if (last === "unit" && (isTen || value >= 10)) group *= 100;
      group += value;
      last = isTen ? "ten" : "unit";
    } else if (word === "hundred") {
      group = Math.max(group, 1) * 100;
      last = "hundred";
    } else if (word in HUNDREDS) {
      group += HUNDREDS[word];
      last = "hundred";
    } else if (word in SCALES) {
      total += Math.max(group, 1) * SCALES[word];
      group = 0;
      last = "scale";
    } else if (word === "half" || word === "medio" || word === "media") {
      group += 0.5;
      last = null;
    } else if (JOINERS.has(word)) {
      continue;
    } else if (found) {
      // Stop at the end of the first number, unless "and a half" follows.
      const rest = words.slice(words.indexOf(word) + 1);
      if (rest[0] === "and" || rest[0] === "y") {
        if (rest.slice(1, 3).some((w) => w === "half" || w === "medio" || w === "media")) group += 0.5;
      }
      break;
    } else {
      continue;
    }
    found = true;
  }
  return found ? total + group : null;
}

/** Reads the first number in a sentence, in digits or in English or Spanish words. */
export function parseNumber(input: string): number | null {
  const text = strip(input).replace(/-/g, " ");
  const digits = text.match(/\d+(?:[.,]\d+)*/);
  if (digits) {
    let value = digitsToNumber(digits[0]);
    if (Number.isNaN(value)) return null;
    const after = text.slice(digits.index! + digits[0].length);
    if (/^\s*(k\b|thousand|mil\b)/.test(after)) value *= 1e3;
    else if (/^\s*(m\b|mm\b|million|millon)/.test(after)) value *= 1e6;
    else if (/^\s*(1\/2|½|and a half|y medio|y media)/.test(after)) value += 0.5;
    return value;
  }
  return wordsToNumber(text.split(/[^a-z]+/).filter(Boolean));
}

/** "I don't know", "skip", "no sé"… leaves the item open. */
export function isSkip(input: string): boolean {
  const text = strip(input).replace(/[’']/g, "").trim();
  // Short words only count alone, so "Paso Robles" and "Pass Road" stay answers.
  return (
    /^(skip|pass|later|not sure|no idea|unknown|n\/a|luego|despues|mas tarde|paso|saltar)( (it|this|that|for now|por ahora))?[\s.!]*$/.test(
      text,
    ) ||
    /\b(i do ?nt know|dont know|im not sure|no idea|no se|no lo se|ni idea|no estoy segur[oa]|(photos|them|some) later|fotos (luego|despues|mas tarde)|skip (it|this|that))\b/.test(
      text,
    )
  );
}
