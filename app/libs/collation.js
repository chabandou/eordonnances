// French, case- and accent-insensitive. The unique index in scripts/createIndexes.mjs
// must use this exact value, or the query will not use the index.
export const FR_COLLATION = { locale: "fr", strength: 1 };
