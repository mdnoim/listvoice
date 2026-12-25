import { describe, expect, it } from "vitest";
import { runTool } from "@/lib/agent/tools";
import { parseField, progress, type FieldId } from "./fields";
import { isSkip, parseNumber } from "./parse";

describe("parseNumber", () => {
  it.each([
    ["3", 3],
    ["about 1,850 square feet", 1850],
    ["$525,000", 525000],
    ["525.000", 525000],
    ["2.5", 2.5],
    ["2,5 baños", 2.5],
    ["525k", 525000],
    ["1.2 million", 1200000],
    ["2 and a half", 2.5],
    ["three beds", 3],
    ["two and a half baths", 2.5],
    ["dos baños y medio", 2.5],
    ["tres recámaras", 3],
    ["five twenty-five", 525],
    ["five hundred twenty five thousand", 525000],
    ["quinientos veinticinco mil", 525000],
    ["nineteen eighty-four", 1984],
    ["mil novecientos ochenta y cuatro", 1984],
    ["eighteen hundred and fifty", 1850],
    ["a million two hundred thousand", 1200000],
    ["un millón doscientos mil", 1200000],
    ["no number here", null],
  ])("%s → %s", (text, expected) => expect(parseNumber(text)).toBe(expected));
});

describe("parseField", () => {
  it.each<[FieldId, string, string | number]>([
    ["askingPrice", "five twenty-five", 525000],
    ["askingPrice", "$525,000", 525000],
    ["propertyType", "a single-family house", "house"],
    ["propertyType", "Townhome", "townhouse"],
    ["propertyType", "multi_family", "multi_family"],
    ["propertyType", "una casa unifamiliar", "house"],
    ["hoa", "None", "None"],
    ["hoa", "No", "No"],
    ["address", "  418   Alder Lane. ", "418 Alder Lane"],
  ])("%s: %s", (id, raw, value) => expect(parseField(id, raw)).toEqual({ ok: true, value }));

  it.each<[FieldId, string]>([
    ["yearBuilt", "3"],
    ["bedrooms", "lots"],
    ["squareFeet", "5"],
    ["upgrades", "I don't know"],
    ["propertyType", "spaceship"],
  ])("rejects %s: %s", (id, raw) => expect(parseField(id, raw).ok).toBe(false));
});

describe("isSkip", () => {
  it.each(["skip", "I don't know", "I’m not sure", "no sé", "Luego", "I'll add photos later", "Las fotos después."])("%s", (text) =>
    expect(isSkip(text)).toBe(true),
  );
  it.each(["No", "None", "Two-car garage", "Paso Robles 12", "Pass Road 4"])("not: %s", (text) =>
    expect(isSkip(text)).toBe(false),
  );
});

describe("runTool", () => {
  const write = async () => ({ en: "A house." });
  const state = { fields: { bedrooms: 3 }, photoCount: 0 };

  it("saves, reports and clears a field", async () => {
    const saved = await runTool("updateListingField", '{"field":"bathrooms","value":"2.5"}', state, write);
    expect(saved.effect.fields).toEqual({ bedrooms: 3, bathrooms: 2.5 });
    expect(saved.result.percentComplete).toBe(progress({ bedrooms: 3, bathrooms: 2.5 }, 0));
    const cleared = await runTool("updateListingField", '{"field":"bedrooms","value":""}', state, write);
    expect(cleared.effect.fields).toEqual({});
  });

  it("refuses bad input without changing the draft", async () => {
    for (const [name, args] of [
      ["updateListingField", '{"field":"__proto__","value":"x"}'],
      ["updateListingField", "not json"],
      ["dropTables", "{}"],
    ]) {
      const { result, effect } = await runTool(name, args, state, write);
      expect(result.ok).toBe(false);
      expect(effect).toEqual({});
    }
  });
});
