const ENGLISH_SIGNAL = /\b(?:the|and|you|your|this|that|these|those|with|within|must|target|spell|attack|damage|saving throw|feet|foot|miles?|pounds?|inches?)\b/i;
const IMPERIAL_UNIT_WORD = /\b(?:\d+(?:[.,]\d+)?\s*)?(?:feet|foot|miles?|pounds?|inches?)\b/i;
const IMPERIAL_UNIT_ABBREVIATION = /\b\d+(?:[.,]\d+)?\s*(?:(?:ft|mi|lbs?)\b\.?|in\.(?!\w))/;
const ITALIAN_IMPERIAL_MEASUREMENT = /\b(?:\d+d\d+|\d+(?:[.,]\d+)?|un|uno|una)\s+(?:pied[ei]|migli[ao]|libbr[ae]|pollic[ei]|gallon[ei]|onc[ei])\b/i;

export function visibleText(value) {
  return String(value ?? "")
    .replace(/&(?:amp;)?reference\[[^\]]*\](?:\{([^{}]*)\})?/gi, (_, label) => label ?? "")
    .replace(/@(UUID|Compendium|Embed|Check|Save|Damage|Template|Condition)\[[^\]]*\](?:\{([^{}]*)\})?/gi, (_, _type, label) => label ?? "")
    .replace(/\[\[[\s\S]*?\]\](?=\s*(?:pied[ei]|migli[ao]|libbr[ae]|pollic[ei]|gallon[ei]|onc[ei])\b)/gi, "1")
    .replace(/\[\[[\s\S]*?\]\]/g, "")
    .replace(/\{\{\{?[\s\S]*?\}\}\}?/g, "")
    .replace(/\$\{[^{}]*\}/g, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isAllowlisted(issue, context, allowlist) {
  const entries = allowlist?.entries ?? [];
  return entries.some((entry) => {
    if (entry.pack && entry.pack !== context.pack) return false;
    if (entry.id && entry.id !== context.id) return false;
    if (entry.fieldPath && entry.fieldPath !== context.fieldPath) return false;
    if (entry.code && entry.code !== issue.code) return false;
    if (entry.value && entry.value !== issue.value) return false;
    return true;
  });
}

/**
 * Detect untouched English, high-confidence English residuals, and leftover Imperial units
 * in visible translated prose.
 */
export function detectResiduals({ source, translation, context = {}, allowlist = { entries: [] }, severity = "blocking" }) {
  const sourceVisible = visibleText(source);
  const translationVisible = visibleText(translation);
  const candidates = [];

  if (sourceVisible && sourceVisible === translationVisible && /[A-Za-z]/.test(sourceVisible)) {
    candidates.push({
      code: "unchanged-english",
      value: translationVisible,
      message: "Visible translation is identical to the English source"
    });
  }

  const proseWithoutPlaceholders = translationVisible.replace(/\{[^{}]+\}/g, "");
  if (ENGLISH_SIGNAL.test(proseWithoutPlaceholders)) {
    candidates.push({
      code: "english-residual",
      value: translationVisible,
      message: "High-confidence English wording remains visible"
    });
  }

  const measurementText = translationVisible.replace(/\bpied[ei]\s+di\s+porco\b/gi, "");
  if (
    IMPERIAL_UNIT_WORD.test(translationVisible) ||
    IMPERIAL_UNIT_ABBREVIATION.test(translationVisible) ||
    ITALIAN_IMPERIAL_MEASUREMENT.test(measurementText)
  ) {
    candidates.push({
      code: "imperial-unit",
      value: translationVisible,
      message: "An imperial unit remains visible"
    });
  }

  return candidates
    .filter((issue) => !isAllowlisted(issue, context, allowlist))
    .map((issue) => ({ ...issue, severity, ...context }));
}
