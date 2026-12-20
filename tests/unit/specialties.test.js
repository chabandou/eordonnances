import { describe, expect, it } from "bun:test";
import {
  canonicalSpecialty,
  getSpecialtyColors,
  SPECIALTIES,
  SPECIALTY_COLORS,
  SPECIALTY_NAMES,
} from "../../app/libs/specialties.js";

describe("canonicalSpecialty", () => {
  it("returns canonical names unchanged", () => {
    expect(canonicalSpecialty("Dermatologie")).toBe("Dermatologie");
    expect(canonicalSpecialty("Néphrologie")).toBe("Néphrologie");
  });

  it("ignores case, accents and surrounding whitespace", () => {
    expect(canonicalSpecialty("dermatologie")).toBe("Dermatologie");
    expect(canonicalSpecialty("DERMATOLOGIE")).toBe("Dermatologie");
    expect(canonicalSpecialty("  nephrologie ")).toBe("Néphrologie");
    expect(canonicalSpecialty("gyneco-obstetrique")).toBe("Gynéco-Obstétrique");
  });

  it("resolves aliases to their canonical name", () => {
    expect(canonicalSpecialty("Gastro-entièrelogie")).toBe("Gastro-entérologie");
    expect(canonicalSpecialty("ORL")).toBe("Oto-rhino-laryngologie");
    expect(canonicalSpecialty("Oto-rhino-laryngologie (ORL)")).toBe(
      "Oto-rhino-laryngologie",
    );
    expect(canonicalSpecialty("Nephrologie")).toBe("Néphrologie");
  });

  it("keeps the three gyn/obstetric names separate", () => {
    expect(canonicalSpecialty("Gynécologie")).toBe("Gynécologie");
    expect(canonicalSpecialty("Gynéco-Obstétrique")).toBe("Gynéco-Obstétrique");
    expect(canonicalSpecialty("Obstétrique")).toBe("Obstétrique");
  });

  it("returns null for unknown values and non-strings", () => {
    expect(canonicalSpecialty("Inconnue")).toBeNull();
    expect(canonicalSpecialty("")).toBeNull();
    expect(canonicalSpecialty(null)).toBeNull();
    expect(canonicalSpecialty(undefined)).toBeNull();
    expect(canonicalSpecialty(["Dermatologie"])).toBeNull();
  });
});

describe("specialty list", () => {
  it("has unique names and unique folded aliases", () => {
    expect(new Set(SPECIALTY_NAMES).size).toBe(SPECIALTY_NAMES.length);
    const folded = new Set();
    for (const { name, aliases } of SPECIALTIES) {
      for (const key of [name, ...aliases]) {
        const k = key.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        expect(folded.has(k)).toBe(false);
        folded.add(k);
      }
    }
  });

  it("gives every specialty a color set", () => {
    for (const name of SPECIALTY_NAMES) {
      expect(SPECIALTY_COLORS[name]).toEqual({
        g1: expect.any(String),
        g2: expect.any(String),
        g3: expect.any(String),
      });
    }
  });

  it("keeps Gynécologie colors equal to Gynéco-Obstétrique", () => {
    expect(getSpecialtyColors("Gynécologie")).toEqual(
      getSpecialtyColors("Gynéco-Obstétrique"),
    );
  });

  it("resolves colors through aliases and falls back to Pneumologie", () => {
    expect(getSpecialtyColors("ORL")).toEqual(getSpecialtyColors("Oto-rhino-laryngologie"));
    expect(getSpecialtyColors("Inconnue")).toEqual(getSpecialtyColors("Pneumologie"));
  });
});
