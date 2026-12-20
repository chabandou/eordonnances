// Pure helpers: no imports, so they can be unit tested without Next or Mongoose.

const REGEX_SPECIALS = /[.*+?^${}()|[\]\\]/g;

// Both cases listed explicitly so the pattern does not depend on the engine's
// Unicode case folding.
const LETTER_CLASSES = {
  a: "aAàâäãåÀÂÄÃÅ",
  c: "cCçÇ",
  e: "eEéèêëÉÈÊË",
  i: "iIîïíìÎÏÍÌ",
  o: "oOôöóòõÔÖÓÒÕ",
  u: "uUûüùúÛÜÙÚ",
  y: "yYÿŸ",
};

export function escapeRegex(str) {
  return String(str ?? "").replace(REGEX_SPECIALS, "\\$&");
}

// "céphalée" and "cephalee" both become a pattern that matches either spelling.
// Classes only, no quantifiers added, so there is no backtracking risk.
export function accentInsensitivePattern(str) {
  const stripped = String(str ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return escapeRegex(stripped).replace(
    /[aceiouy]/gi,
    (letter) => `[${LETTER_CLASSES[letter.toLowerCase()]}]`,
  );
}
