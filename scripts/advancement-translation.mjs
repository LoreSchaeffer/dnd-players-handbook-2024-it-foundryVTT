/**
 * Translate advancement entries for both array-based and keyed-object
 * `system.advancement` structures without mutating the source data.
 */
export function translateAdvancement(advancement, translations) {
  if (!advancement || typeof advancement !== "object" || !translations) return advancement;

  const translateEntry = (entry, key) => {
    if (!entry || typeof entry !== "object") return entry;
    const translated = translations[entry._id] ?? translations[key];
    if (!translated || typeof translated !== "object") return entry;

    const result = { ...entry };
    for (const field of ["name", "title", "hint"]) {
      if (typeof translated[field] === "string" && typeof entry[field] === "string") {
        result[field] = translated[field];
      }
    }
    return result;
  };

  if (Array.isArray(advancement)) {
    return advancement.map((entry, index) => translateEntry(entry, String(index)));
  }

  return Object.fromEntries(
    Object.entries(advancement).map(([key, entry]) => [key, translateEntry(entry, key)])
  );
}
