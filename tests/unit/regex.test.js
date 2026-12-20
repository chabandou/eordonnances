import { describe, expect, it } from "bun:test";
import { accentInsensitivePattern, escapeRegex } from "../../app/libs/regex.js";

const matches = (term, value) =>
  new RegExp(accentInsensitivePattern(term), "i").test(value);

describe("escapeRegex", () => {
  it("escapes every regex special character", () => {
    expect(escapeRegex("a.b*c+d?e^f$g{h}i(j)k|l[m]n\\o")).toBe(
      "a\\.b\\*c\\+d\\?e\\^f\\$g\\{h\\}i\\(j\\)k\\|l\\[m\\]n\\\\o",
    );
  });
});

describe("accentInsensitivePattern", () => {
  it("matches accented and unaccented spellings in any case", () => {
    for (const term of ["cephalee", "CEPHALEE", "céphalée", "Céphalée"]) {
      expect(matches(term, "Céphalée")).toBe(true);
      expect(matches(term, "cephalee")).toBe(true);
    }
  });

  it("covers each accented letter family", () => {
    const cases = [
      ["a", "à"], ["c", "ç"], ["e", "é"], ["e", "ê"], ["i", "î"],
      ["o", "ô"], ["u", "û"], ["y", "ÿ"],
    ];
    for (const [plain, accented] of cases) {
      expect(matches(plain, accented)).toBe(true);
      expect(matches(accented, plain)).toBe(true);
      expect(matches(accented.toUpperCase(), plain)).toBe(true);
    }
  });

  it("treats regex characters literally", () => {
    expect(matches("C++", "C++")).toBe(true);
    expect(matches("C++", "C")).toBe(false);

    expect(matches("(adulte)", "(adulte)")).toBe(true);
    expect(matches("(adulte)", "adulte")).toBe(false);

    expect(matches("a.b", "a.b")).toBe(true);
    expect(matches("a.b", "axb")).toBe(false);

    expect(matches("^x", "^x")).toBe(true);
    expect(matches("^x", "x")).toBe(false);

    expect(matches("$y", "$y")).toBe(true);
    expect(matches("$y", "y")).toBe(false);
  });

  it("adds no quantifiers, so it cannot backtrack", () => {
    expect(accentInsensitivePattern("C++")).toBe("[cCçÇ]\\+\\+");
  });
});
