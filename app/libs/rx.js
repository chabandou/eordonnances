// Rx data is stored as Mixed in MongoDB and comes in two shapes:
// 1. An Array of medication objects/strings.
// 2. An Object where keys are categories (e.g. "Adultes") and values are Arrays/Strings.

// Normalizes Rx into [{ title, items }] sections
export function normalizeRxSections(medications) {
  if (!medications) return [];
  if (Array.isArray(medications)) return [{ title: null, items: medications }];
  if (typeof medications === "object") {
    return Object.entries(medications).map(([key, value]) => ({
      title: key, // e.g., "Adultes", "Enfants"
      items: Array.isArray(value) ? value : [value],
    }));
  }
  // Fallback for single string or unknown
  return [{ title: null, items: [medications] }];
}

// Extracts medication fields safely
export function getMedData(med) {
  if (typeof med === "string") return { name: med };

  return {
    name: med.name || med.mdc || "Médicament sans nom",
    dosage: Array.isArray(med.dosage) ? med.dosage.join(" | ") : med.dosage,
    quantity: med.quantity,
    instructions: med.instructions || med.Instructions, // Handle capitalized version
    notes: med.note,
  };
}
