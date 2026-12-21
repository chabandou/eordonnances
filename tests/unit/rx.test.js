import { describe, expect, it } from "bun:test";
import { normalizeRx } from "../../app/libs/rx.js";
import { rxSchema } from "../../app/libs/validation/schemas.js";

const items = (rx) => rx.flatMap((section) => section.items);

describe("normalizeRx", () => {
  it("wraps a plain item array in one untitled section", () => {
    expect(normalizeRx([{ name: "A", dosage: "1cp" }])).toEqual([
      { title: null, items: [{ name: "A", dosage: "1cp" }] },
    ]);
  });

  it("turns a category object into one section per key, in key order", () => {
    expect(
      normalizeRx({ Adultes: [{ name: "A" }], Enfants: ["B"] }),
    ).toEqual([
      { title: "Adultes", items: [{ name: "A" }] },
      { title: "Enfants", items: [{ name: "B" }] },
    ]);
  });

  it("turns plain-string items into { name }", () => {
    expect(normalizeRx(["A", "B"])).toEqual([
      { title: null, items: [{ name: "A" }, { name: "B" }] },
    ]);
  });

  it("renames mdc to name", () => {
    expect(items(normalizeRx([{ mdc: "A", dosage: "1cp" }]))).toEqual([
      { name: "A", dosage: "1cp" },
    ]);
  });

  it("accepts the capital-I Instructions key", () => {
    expect(items(normalizeRx([{ name: "A", Instructions: ["x", "y"] }]))).toEqual([
      { name: "A", instructions: ["x", "y"] },
    ]);
  });

  it("wraps a string instructions value in an array", () => {
    expect(items(normalizeRx([{ name: "A", instructions: "le soir" }]))).toEqual([
      { name: "A", instructions: ["le soir"] },
    ]);
  });

  it("joins a dosage list with ' | '", () => {
    expect(items(normalizeRx([{ name: "A", dosage: ["1cp", "2cp"] }]))).toEqual([
      { name: "A", dosage: "1cp | 2cp" },
    ]);
  });

  it("omits null dosage and quantity", () => {
    expect(items(normalizeRx([{ name: "A", dosage: null, quantity: null }]))).toEqual([
      { name: "A" },
    ]);
  });

  it("keeps alternative and wraps a single object into an array", () => {
    const rx = normalizeRx([
      {
        name: "A",
        dosage: "1cp",
        alternative: { name: "B", dosage: "2cp", alternative: [{ name: "C" }] },
      },
    ]);
    expect(items(rx)).toEqual([
      {
        name: "A",
        dosage: "1cp",
        alternative: [{ name: "B", dosage: "2cp", alternative: [{ name: "C" }] }],
      },
    ]);
  });

  it("keeps an alternative array as an array", () => {
    const rx = normalizeRx([{ name: "A", alternative: [{ name: "B" }, { name: "C" }] }]);
    expect(items(rx)[0].alternative).toEqual([{ name: "B" }, { name: "C" }]);
  });

  it("returns canonical input unchanged", () => {
    const canonical = [
      { title: null, items: [{ name: "A", dosage: "1cp", instructions: ["le soir"] }] },
      { title: "Enfants", items: [{ name: "B", quantity: "1fl" }] },
    ];
    expect(normalizeRx(canonical)).toEqual(canonical);
  });

  it("is idempotent on every legacy shape", () => {
    const shapes = [
      null,
      [],
      ["A"],
      [{ name: "A" }],
      { Adultes: [{ mdc: "A", dosage: null }] },
      [{ name: "A", Instructions: "x", alternative: { name: "B" } }],
    ];
    for (const raw of shapes) {
      const once = normalizeRx(raw);
      expect(normalizeRx(once)).toEqual(once);
      expect(rxSchema.safeParse(once).success).toBe(true);
    }
  });

  it("drops a stray Mongo _id on items, top-level and nested", () => {
    const rx = normalizeRx([
      {
        _id: "65d7af68787151eebc5712ba",
        name: "Vit C",
        alternative: [{ _id: "x", name: "Autre" }],
      },
    ]);
    expect(items(rx)).toEqual([{ name: "Vit C", alternative: [{ name: "Autre" }] }]);
    expect(rxSchema.safeParse(rx).success).toBe(true);
  });

  it("keeps unknown item keys so the strict schema fails loudly", () => {
    const rx = normalizeRx([{ name: "A", foo: "bar" }]);
    expect(items(rx)[0].foo).toBe("bar");
    expect(rxSchema.safeParse(rx).success).toBe(false);
  });
});
