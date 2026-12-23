// Canonical Rx shape: [{ title: string | null, items: [Item] }]
// Item: { name, dosage?, quantity?, instructions?: string[], note?, alternative?: Item[] }
//
// Stored Rx used to be Mixed and came in two container shapes (an array of items, or an
// object keyed by category) with inconsistent item keys. normalizeRx turns any of them into
// the canonical shape and is idempotent: canonical input comes back unchanged.

const LEGACY_KEYS = new Set([
  "name",
  "mdc",
  "dosage",
  "quantity",
  "instructions",
  "Instructions",
  "note",
  "alternative",
]);

// Unknown keys are carried over so the strict Zod schema fails loudly instead of silently
// dropping data (which is how `alternative` disappeared before).
function normalizeItem(item) {
  if (typeof item === "string") return { name: item };
  if (!item || typeof item !== "object" || Array.isArray(item)) return { name: item };

  const out = {};
  const name = item.name ?? item.mdc;
  if (name !== undefined) out.name = name;

  // The UI has always shown a dosage list joined with " | ".
  if (item.dosage != null) {
    out.dosage = Array.isArray(item.dosage) ? item.dosage.join(" | ") : item.dosage;
  }
  if (item.quantity != null) out.quantity = item.quantity;

  const instructions = item.instructions ?? item.Instructions;
  if (instructions != null) {
    out.instructions = Array.isArray(instructions) ? instructions : [instructions];
  }
  if (item.note != null) out.note = item.note;

  if (item.alternative != null) {
    const alternatives = Array.isArray(item.alternative) ? item.alternative : [item.alternative];
    out.alternative = alternatives.map(normalizeItem);
  }

  for (const key of Object.keys(item)) {
    // Mongo left an _id on a couple of hand-inserted items; it is noise, not content.
    if (key !== "_id" && !LEGACY_KEYS.has(key)) out[key] = item[key];
  }

  return out;
}

const isSection = (value) =>
  Boolean(value) &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Array.isArray(value.items) &&
  "title" in value &&
  Object.keys(value).every((key) => key === "title" || key === "items");

export function normalizeRx(raw) {
  if (raw == null) return [];

  if (Array.isArray(raw)) {
    // Already canonical: an array of sections.
    if (raw.every(isSection)) {
      return raw.map((section) => ({
        title: section.title ?? null,
        items: section.items.map(normalizeItem),
      }));
    }
    return [{ title: null, items: raw.map(normalizeItem) }];
  }

  if (typeof raw === "object") {
    return Object.entries(raw).map(([title, value]) => ({
      title,
      items: (Array.isArray(value) ? value : [value]).map(normalizeItem),
    }));
  }

  return [{ title: null, items: [normalizeItem(raw)] }];
}

// Prescribed lines across all sections. Alternatives are substitutes, so they don't add up.
export function countMeds(rx) {
  return normalizeRx(rx).reduce((total, section) => total + section.items.length, 0);
}

// Every alternative of an item as a flat list, including alternatives of alternatives.
export function listAlternatives(item) {
  return (item?.alternative ?? []).flatMap((alt) => [alt, ...listAlternatives(alt)]);
}

// Instructions and note of an item as non-empty lines.
export function itemDetails(item) {
  return [...(item?.instructions ?? []), item?.note].filter((line) => String(line ?? "").trim());
}

export const printKey = (sectionIdx, itemIdx) => `${sectionIdx}-${itemIdx}`;

// What goes on paper. `choices[key]` is { pick, details }: pick 0 is the prescribed item,
// n is its nth alternative, -1 leaves the line out. Instructions and notes are printed only
// when `details` is ticked, because some of them are meant for the prescriber, not the patient.
export function buildPrintSections(sections, choices = {}) {
  return sections
    .map((section, sectionIdx) => ({
      title: section.title,
      items: section.items.flatMap((item, itemIdx) => {
        const { pick = 0, details = false } = choices[printKey(sectionIdx, itemIdx)] ?? {};
        if (pick < 0) return [];
        const chosen = pick === 0 ? item : listAlternatives(item)[pick - 1];
        if (!chosen) return [];
        const { name, dosage, quantity } = chosen;
        return [{ name, dosage, quantity, details: details ? itemDetails(chosen) : [] }];
      }),
    }))
    .filter((section) => section.items.length > 0);
}
