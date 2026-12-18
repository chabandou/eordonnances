export const SPECIALTY_COLORS = {
  "Dermatologie": { g1: "#ff9d7e", g2: "hsl(12, 59%, 70%)", g3: "#49537d" },
  "Chirurgie": { g1: "#2b2d42", g2: "#8d99ae", g3: "#edf2f4" },
  "Cardiologie": { g1: "#d90429", g2: "#ef233c", g3: "#a8dadc" },
  "Neurologie": { g1: "#f48c06", g2: "#faa307", g3: "#ffddd2" },
  "Gynéco-Obstétrique": { g1: "#ff7096", g2: "#ff477e", g3: "#ff0a54" },
  "Gastro-entérologie": { g1: "#b88b4a", g2: "#754043", g3: "#533e2d" },
  "Urologie": { g1: "#9d4edd", g2: "#4361ee", g3: "#3a0ca3" },
  "Oto-rhino-laryngologie": { g1: "#3793ff", g2: "#0017e4", g3: "hsl(239, 94%, 25%)" },
  "Urgences": { g1: "#ff4757", g2: "#dc2626", g3: "#7f1d1d" },
  "Pneumologie": { g1: "#00c7a9", g2: "#008148", g3: "#133c55" }, // Default/Fallback
  "Ophtalmologie": { g1: "#06b6d4", g2: "#0e7490", g3: "#164e63" },
  "Infectiologie": { g1: "#76b000", g2: "#3f6212", g3: "#1a2e05" },
  "Médecine générale": { g1: "#157347", g2: "#22a06b", g3: "#0b3d2e" },
  "Pédiatrie": { g1: "#f5c800", g2: "#c48a00", g3: "#fff3b0" },
  "Psychiatrie": { g1: "#64748b", g2: "#475569", g3: "#94a3b8" },
  "Rhumatologie": { g1: "#b83280", g2: "#831843", g3: "#fce7f3" },
  "Oncologie": { g1: "#5a1846", g2: "#900c3f", g3: "#2b0a20" },
  "Orthopédie": { g1: "#7a6a4f", g2: "#5a4e3a", g3: "#b8aa92" },
};

const SPECIALTY_ALIASES = {
  "Gynécologie": "Gynéco-Obstétrique",
  "ORL": "Oto-rhino-laryngologie",
};

export const getSpecialtyColors = (specialty) => {
  const key = SPECIALTY_ALIASES[specialty] || specialty;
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
