/**
 * Accept either a plain HTML string or a `{ content }` object for JournalEntryPage text.
 */
export function translateJournalPageText(value, translation) {
  if (typeof translation === "string") return translation;
  if (typeof translation?.content === "string") return translation.content;
  return value;
}

/**
 * Field-level JournalEntryPage Babele mapping covering Foundry v14 / dnd5e 6.1.0 PHB page types
 * (`text`, `image`, `rule`, `spells`, `class`, `subclass`).
 */
export const journalPageFieldsMapping = {
  text: { path: "text.content", converter: "phbItJournalPageText" },
  caption: "image.caption",
  system: {
    path: "system",
    converter: "structured",
    cardinality: "one",
    mapping: {
      tooltip: "tooltip",
      subclassHeader: "subclassHeader",
      description: {
        path: "description",
        converter: "structured",
        cardinality: "one",
        mapping: {
          value: "value",
          subclass: "subclass",
          additionalHitPoints: "additionalHitPoints",
          additionalTraits: "additionalTraits",
          additionalEquipment: "additionalEquipment"
        }
      }
    }
  }
};

/**
 * Global JournalEntryPage Babele mapping wrapper used when running standalone.
 */
export const journalPageMapping = {
  JournalEntryPage: journalPageFieldsMapping
};
