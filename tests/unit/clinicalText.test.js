import { describe, expect, it } from "bun:test";
import { serializeJsonLd } from "../../app/libs/jsonLd.js";
import { createDiseaseSchema } from "../../app/libs/validation/schemas.js";

const disease = (definition) => ({ disease: { name: "Test", specialty: "Urgences", definition } });

describe("clinical text", () => {
  it("is stored exactly as written", () => {
    for (const text of [
      "HTA sévère si TA <90/60 ou SpO2 >92% sous oxygène",
      "Fièvre <38°C et CRP >10 mg/L",
      "Signes de gravité: fonction = altérée",
    ]) {
      expect(createDiseaseSchema.parse(disease(text)).disease.definition).toBe(text);
    }
  });

  it("doesn't let padding satisfy the minimum length", () => {
    expect(createDiseaseSchema.safeParse(disease("          ")).success).toBe(false);
  });

  it("cannot close a JSON-LD script tag", () => {
    const out = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
  });
});
