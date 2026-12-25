import { describe, expect, it } from "vitest";
import { duplicateDraft, blockers, newDraft, type ListingDraft } from "./draft";
import { editField } from "./fields";
import { mergeDrafts } from "./sync";

const at = (id: string, minute: number): ListingDraft => ({
  ...newDraft(id, "maya", "en", "text"),
  updatedAt: `2026-01-01T00:${String(minute).padStart(2, "0")}:00.000Z`,
});
const time = (minute: number) => at("x", minute).updatedAt;

describe("mergeDrafts", () => {
  it("keeps a newer unsaved local change", () => {
    const merged = mergeDrafts({ a: at("a", 5) }, [at("a", 3)], { a: time(3) });
    expect(merged.a.updatedAt).toBe(time(5));
  });
  it("takes the account's version when it is newer than the local change", () => {
    const merged = mergeDrafts({ a: at("a", 5) }, [at("a", 9)], { a: time(3) });
    expect(merged.a.updatedAt).toBe(time(9));
  });
  it("drops a draft deleted on another device", () => {
    expect(mergeDrafts({ a: at("a", 3) }, [], { a: time(3) })).toEqual({});
  });
  it("keeps a draft deleted elsewhere if it has unsaved changes here", () => {
    expect(Object.keys(mergeDrafts({ a: at("a", 5) }, [], { a: time(3) }))).toEqual(["a"]);
  });
  it("does not bring back a draft deleted here", () => {
    expect(mergeDrafts({}, [at("a", 3)], { a: time(3) })).toEqual({});
  });
  it("adds drafts from both sides", () => {
    expect(Object.keys(mergeDrafts({ a: at("a", 1) }, [at("b", 2)], {})).sort()).toEqual(["a", "b"]);
  });
});

describe("editing", () => {
  it("treats None as an answer and empty as clearing", () => {
    expect(editField("hoa", "None")).toEqual({ ok: true, value: "None" });
    expect(editField("hoa", "  ")).toEqual({ ok: true, value: undefined });
  });
  it("rejects a number out of range", () => {
    expect(editField("yearBuilt", "12").ok).toBe(false);
    expect(editField("askingPrice", "$525,000")).toEqual({ ok: true, value: 525000 });
  });
  it("lists what a broker would need", () => {
    const draft = at("a", 1);
    expect(blockers(draft)).toEqual(["address", "propertyType", "askingPrice", "description"]);
    expect(
      blockers({
        ...draft,
        fields: { address: "x", propertyType: "house", askingPrice: 1 },
        descriptions: { es: "Hola" },
      }),
    ).toEqual([]);
  });
  it("duplicates into a draft of its own", () => {
    const copy = duplicateDraft({ ...at("a", 1), status: "ready_for_review" }, "b");
    expect([copy.id, copy.status]).toEqual(["b", "draft"]);
  });
});
