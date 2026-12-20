// Single source of truth for specialties: dropdown, form validation, filter,
// colors and the data migration all read this list.
// Gynécologie, Obstétrique and Gynéco-Obstétrique are deliberately separate.
export const SPECIALTIES = [
  {
    name: "Dermatologie",
    aliases: [],
    colors: { g1: "#ff9d7e", g2: "hsl(12, 59%, 70%)", g3: "#49537d" },
  },
  {
    name: "Chirurgie",
    aliases: [],
    colors: { g1: "#2b2d42", g2: "#8d99ae", g3: "#edf2f4" },
  },
  {
    name: "Cardiologie",
    aliases: [],
    colors: { g1: "#d90429", g2: "#ef233c", g3: "#a8dadc" },
  },
  {
    name: "Neurologie",
    aliases: [],
    colors: { g1: "#f48c06", g2: "#faa307", g3: "#ffddd2" },
  },
  {
    name: "Gynéco-Obstétrique",
    aliases: [],
    colors: { g1: "#ff7096", g2: "#ff477e", g3: "#ff0a54" },
  },
  {
    // Same palette as Gynéco-Obstétrique, as before.
    name: "Gynécologie",
    aliases: [],
    colors: { g1: "#ff7096", g2: "#ff477e", g3: "#ff0a54" },
  },
  {
    name: "Gastro-entérologie",
    aliases: ["Gastro-entièrelogie"],
    colors: { g1: "#b88b4a", g2: "#754043", g3: "#533e2d" },
  },
  {
    name: "Urologie",
    aliases: [],
    colors: { g1: "#9d4edd", g2: "#4361ee", g3: "#3a0ca3" },
  },
  {
    name: "Oto-rhino-laryngologie",
    aliases: ["ORL", "Oto-rhino-laryngologie (ORL)"],
    colors: { g1: "#3793ff", g2: "#0017e4", g3: "hsl(239, 94%, 25%)" },
  },
  {
    name: "Urgences",
    aliases: [],
    colors: { g1: "#ff4757", g2: "#dc2626", g3: "#7f1d1d" },
  },
  {
    // Default/Fallback
    name: "Pneumologie",
    aliases: [],
    colors: { g1: "#00c7a9", g2: "#008148", g3: "#133c55" },
  },
  {
    name: "Ophtalmologie",
    aliases: [],
    colors: { g1: "#06b6d4", g2: "#0e7490", g3: "#164e63" },
  },
  {
    name: "Infectiologie",
    aliases: [],
    colors: { g1: "#76b000", g2: "#3f6212", g3: "#1a2e05" },
  },
  {
    name: "Médecine générale",
    aliases: [],
    colors: { g1: "#157347", g2: "#22a06b", g3: "#0b3d2e" },
  },
  {
    name: "Pédiatrie",
    aliases: [],
    colors: { g1: "#f5c800", g2: "#c48a00", g3: "#fff3b0" },
  },
  {
    name: "Psychiatrie",
    aliases: [],
    colors: { g1: "#64748b", g2: "#475569", g3: "#94a3b8" },
  },
  {
    name: "Rhumatologie",
    aliases: [],
    colors: { g1: "#b83280", g2: "#831843", g3: "#fce7f3" },
  },
  {
    name: "Oncologie",
    aliases: [],
    colors: { g1: "#5a1846", g2: "#900c3f", g3: "#2b0a20" },
  },
  {
    name: "Orthopédie",
    aliases: [],
    colors: { g1: "#7a6a4f", g2: "#5a4e3a", g3: "#b8aa92" },
  },
  {
    name: "Allergologie",
    aliases: [],
    colors: { g1: "#e879f9", g2: "#a21caf", g3: "#4a044e" },
  },
  {
    name: "Réanimation",
    aliases: [],
    colors: { g1: "#f43f5e", g2: "#9f1239", g3: "#1c1917" },
  },
  {
    name: "Odontologie",
    aliases: [],
    colors: { g1: "#bae6fd", g2: "#0284c7", g3: "#0c4a6e" },
  },
  {
    name: "Médecine vasculaire",
    aliases: [],
    colors: { g1: "#7f1d1d", g2: "#b91c1c", g3: "#fee2e2" },
  },
  {
    name: "Chirurgie thoracique",
    aliases: [],
    colors: { g1: "#84cc16", g2: "#3f6212", g3: "#1a2e05" },
  },
  {
    name: "Néphrologie",
    aliases: [],
    colors: { g1: "#6366f1", g2: "#312e81", g3: "#e0e7ff" },
  },
  {
    name: "Obstétrique",
    aliases: [],
    colors: { g1: "#6ee7b7", g2: "#047857", g3: "#ecfdf5" },
  },
];

export const SPECIALTY_NAMES = SPECIALTIES.map((specialty) => specialty.name);

export const SPECIALTY_COLORS = Object.fromEntries(
  SPECIALTIES.map((specialty) => [specialty.name, specialty.colors]),
);

const fold = (value) =>
  String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

const CANONICAL_BY_KEY = new Map();
for (const specialty of SPECIALTIES) {
  for (const key of [specialty.name, ...specialty.aliases]) {
    CANONICAL_BY_KEY.set(fold(key), specialty.name);
  }
}

// Canonical name for a stored value or query parameter; null when unknown.
// Ignores case, accents and surrounding whitespace; checks aliases.
export function canonicalSpecialty(value) {
  if (typeof value !== "string") return null;
  return CANONICAL_BY_KEY.get(fold(value)) ?? null;
}

export const getSpecialtyColors = (specialty) => {
  const key = canonicalSpecialty(specialty) || specialty;
  return SPECIALTY_COLORS[key] || SPECIALTY_COLORS["Pneumologie"];
};

/**
 * Returns specialty colors with pre-computed darker/lighter variants.
 * Eliminates repeated lightness comparison logic across components.
 */
export const getSpecialtyColorsWithShading = (specialty) => {
  const colors = getSpecialtyColors(specialty);

  // Inline lightness calculation to avoid circular dependency with utils.js
  const getLightness = (color) => {
    if (!color) return 0;
    if (color.startsWith('hsl')) {
      const match = color.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
      return match ? parseInt(match[3]) : 0;
    }
    if (color.startsWith('#')) {
      const hex = color.substring(1);
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      const max = Math.max(r, g, b) / 255;
      const min = Math.min(r, g, b) / 255;
      return ((max + min) / 2) * 100;
    }
    return 0;
  };

  const l1 = getLightness(colors.g1);
  const l2 = getLightness(colors.g2);

  return {
    ...colors,
    darker: l1 < l2 ? colors.g1 : colors.g2,
    lighter: l1 < l2 ? colors.g2 : colors.g1
  };
};
