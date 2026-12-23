import { describe, expect, it } from "bun:test";
import { buildPrintSections, countMeds, listAlternatives } from "../../app/libs/rx.js";

const sections = [
  {
    title: null,
    items: [
      {
        name: "A",
        dosage: "1cp",
        instructions: ["CI: asthme"],
        alternative: [{ name: "B", alternative: [{ name: "C" }] }],
      },
    ],
  },
];
const printed = (choice) => buildPrintSections(sections, choice && { "0-0": choice });

describe("medication count", () => {
  it("counts lines across sections and ignores alternatives", () => {
    expect(countMeds(sections)).toBe(1);
    expect(countMeds({ Adultes: [{ name: "A" }], Enfants: ["B", "C"] })).toBe(3);
    expect(countMeds(undefined)).toBe(0);
  });
});

describe("print choices", () => {
  it("prints the prescribed item without instructions by default", () => {
    expect(printed()[0].items).toEqual([{ name: "A", dosage: "1cp", quantity: undefined, details: [] }]);
  });

  it("replaces it with the chosen alternative, without borrowing its dosage", () => {
    expect(listAlternatives(sections[0].items[0]).map((a) => a.name)).toEqual(["B", "C"]);
    expect(printed({ pick: 2 })[0].items[0]).toMatchObject({ name: "C", dosage: undefined });
  });

  it("adds instructions only when asked", () => {
    expect(printed({ details: true })[0].items[0].details).toEqual(["CI: asthme"]);
  });

  it("drops a left-out line and its empty section", () => {
    expect(printed({ pick: -1 })).toEqual([]);
  });
});
