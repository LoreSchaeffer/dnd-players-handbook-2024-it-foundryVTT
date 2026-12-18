/**
 * Canonical Babele mappings and translatable field extractors for all 9 PHB packs,
 * aligned with the verified dnd5e 6.1.0 / Foundry v14 schemas.
 */

import { journalPageFieldsMapping } from "../journal-page-translation.mjs";

const ACTIVITIES_MAPPING = {
  path: "system.activities",
  converter: "structured",
  cardinality: "many",
  container: "keyed",
  key: "_id",
  mapping: {
    name: "name",
    chatFlavor: "description.chatFlavor",
    description: {
      path: "description",
      converter: "structured",
      cardinality: "one",
      mapping: {
        value: "value",
        chatFlavor: "chatFlavor"
      }
    },
    roll: {
      path: "roll",
      converter: "structured",
      cardinality: "one",
      mapping: {
        name: "name"
      }
    },
    profiles: {
      path: "profiles",
      converter: "structured",
      cardinality: "many",
      container: "array",
      key: "_id",
      mapping: {
        name: "name"
      }
    }
  }
};

const EFFECTS_MAPPING = {
  path: "effects",
  converter: "structured",
  cardinality: "many",
  container: "array",
  key: "_id",
  mapping: {
    name: "name",
    description: "description"
  }
};

const ADVANCEMENT_MAPPING = {
  path: "system.advancement",
  converter: "phbItAdvancement"
};

export const PACK_LABELS = {
  actors: "Attori",
  classes: "Classi",
  content: "Manuale del Giocatore",
  effects: "Effetti",
  equipment: "Equipaggiamento",
  feats: "Talenti",
  origins: "Origini",
  spells: "Incantesimi",
  tables: "Tabelle Casuali"
};

export const REFERENCE_PACK_MAP = {
  actors: "dnd5e.actors24.json",
  classes: "dnd5e.classes24.json",
  content: "dnd5e.content24.json",
  effects: "dnd5e.effects.json",
  equipment: "dnd5e.equipment24.json",
  feats: "dnd5e.feats24.json",
  origins: "dnd5e.origins24.json",
  spells: "dnd5e.spells24.json",
  tables: "dnd5e.tables24.json"
};

export const PACK_MAPPINGS = {
  actors: {
    details: {
      path: "system.details",
      converter: "structured",
      cardinality: "one",
      mapping: {
        alignment: "alignment",
        trait: "trait",
        type: {
          path: "type",
          converter: "structured",
          cardinality: "one",
          mapping: {
            custom: "custom"
          }
        },
        biography: {
          path: "biography",
          converter: "structured",
          cardinality: "one",
          mapping: {
            value: "value"
          }
        }
      }
    },
    traits: {
      path: "system.traits",
      converter: "structured",
      cardinality: "one",
      mapping: {
        dimensions: "dimensions",
        languages: {
          path: "languages",
          converter: "structured",
          cardinality: "one",
          mapping: {
            custom: "custom"
          }
        }
      }
    },
    prototypeToken: {
      path: "prototypeToken",
      converter: "structured",
      cardinality: "one",
      mapping: {
        name: "name"
      }
    },
    effects: EFFECTS_MAPPING,
    items: {
      path: "items",
      converter: "document",
      documentType: "Item",
      cardinality: "many",
      fallbackPolicy: "source-first",
      mapping: {
        materials: "system.materials.value",
        requirements: "system.requirements",
        activities: ACTIVITIES_MAPPING,
        advancement: ADVANCEMENT_MAPPING,
        effects: EFFECTS_MAPPING
      }
    }
  },
  classes: {
    description: "system.description.value",
    descriptionChat: "system.description.chat",
    activities: ACTIVITIES_MAPPING,
    effects: EFFECTS_MAPPING,
    requirements: "system.requirements",
    advancement: ADVANCEMENT_MAPPING
  },
  content: {
    pages: {
      path: "pages",
      converter: "document",
      documentType: "JournalEntryPage",
      cardinality: "many",
      mapping: journalPageFieldsMapping
    }
  },
  effects: undefined,
  equipment: {
    description: "system.description.value",
    activities: ACTIVITIES_MAPPING,
    effects: EFFECTS_MAPPING,
    unidentified: {
      path: "system.unidentified",
      converter: "structured",
      cardinality: "one",
      mapping: {
        name: "name",
        description: "description"
      }
    }
  },
  feats: {
    description: "system.description.value",
    activities: ACTIVITIES_MAPPING,
    effects: EFFECTS_MAPPING,
    requirements: "system.requirements",
    advancement: ADVANCEMENT_MAPPING
  },
  origins: {
    description: "system.description.value",
    activities: ACTIVITIES_MAPPING,
    effects: EFFECTS_MAPPING,
    requirements: "system.requirements",
    advancement: ADVANCEMENT_MAPPING
  },
  spells: {
    description: "system.description.value",
    activities: ACTIVITIES_MAPPING,
    effects: EFFECTS_MAPPING,
    materials: "system.materials.value"
  },
  tables: {
    description: "description",
    results: {
      path: "results",
      converter: "structured",
      cardinality: "many",
      container: "array",
      key: "_id",
      mapping: {
        name: "name",
        description: "description"
      }
    }
  }
};

function isNonEmptyString(value) {
  return typeof value === "string" && value.length > 0;
}

function extractActivities(activities) {
  if (!activities || typeof activities !== "object") return undefined;
  const out = {};
  for (const [key, act] of Object.entries(activities)) {
    if (!act || typeof act !== "object") continue;
    const actId = act._id ?? key;
    const entry = {};
    if (isNonEmptyString(act.name)) entry.name = act.name;
    if (isNonEmptyString(act.description?.chatFlavor) || isNonEmptyString(act.description?.value)) {
      entry.description = {};
      if (isNonEmptyString(act.description.value)) entry.description.value = act.description.value;
      if (isNonEmptyString(act.description.chatFlavor)) entry.description.chatFlavor = act.description.chatFlavor;
    }
    if (isNonEmptyString(act.roll?.name)) {
      entry.roll = { name: act.roll.name };
    }
    if (Array.isArray(act.profiles) && act.profiles.length > 0) {
      const profiles = {};
      for (const profile of act.profiles) {
        if (profile?._id && isNonEmptyString(profile.name)) {
          profiles[profile._id] = { name: profile.name };
        }
      }
      if (Object.keys(profiles).length > 0) entry.profiles = profiles;
    }
    if (Object.keys(entry).length > 0) out[actId] = entry;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function extractEffects(effects) {
  if (!Array.isArray(effects) || effects.length === 0) return undefined;
  const out = {};
  for (const eff of effects) {
    if (!eff?._id) continue;
    const entry = {};
    if (isNonEmptyString(eff.name)) entry.name = eff.name;
    if (isNonEmptyString(eff.description)) entry.description = eff.description;
    if (Object.keys(entry).length > 0) out[eff._id] = entry;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function extractAdvancement(advancement) {
  if (!advancement || typeof advancement !== "object") return undefined;
  const out = {};
  const entries = Array.isArray(advancement)
    ? advancement.map((entry, idx) => [entry?._id ?? String(idx), entry])
    : Object.entries(advancement).map(([key, entry]) => [entry?._id ?? key, entry]);
  for (const [id, entry] of entries) {
    if (!entry || typeof entry !== "object") continue;
    const item = {};
    for (const field of ["name", "title", "hint"]) {
      if (isNonEmptyString(entry[field])) item[field] = entry[field];
    }
    if (Object.keys(item).length > 0) out[id] = item;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function extractItemBody(doc, { includeMaterials = false, includeRequirements = false, includeUnidentified = false, includeDescriptionChat = false } = {}) {
  const out = {};
  if (isNonEmptyString(doc.name)) out.name = doc.name;
  if (isNonEmptyString(doc.system?.description?.value)) out.description = doc.system.description.value;
  if (includeDescriptionChat && isNonEmptyString(doc.system?.description?.chat)) {
    out.descriptionChat = doc.system.description.chat;
  }
  if (includeMaterials && isNonEmptyString(doc.system?.materials?.value)) {
    out.materials = doc.system.materials.value;
  }
  if (includeRequirements && isNonEmptyString(doc.system?.requirements)) {
    out.requirements = doc.system.requirements;
  }
  if (includeUnidentified) {
    const unid = {};
    if (isNonEmptyString(doc.system?.unidentified?.name)) unid.name = doc.system.unidentified.name;
    if (isNonEmptyString(doc.system?.unidentified?.description)) unid.description = doc.system.unidentified.description;
    if (Object.keys(unid).length > 0) out.unidentified = unid;
  }
  const activities = extractActivities(doc.system?.activities);
  if (activities) out.activities = activities;
  const advancement = extractAdvancement(doc.system?.advancement);
  if (advancement) out.advancement = advancement;
  const effects = extractEffects(doc.effects);
  if (effects) out.effects = effects;
  return out;
}

/**
 * Extract the exact translatable Babele skeleton object for a PHB source document.
 */
export function extractSourceEntry(pack, doc) {
  switch (pack) {
    case "effects": {
      const out = {};
      if (isNonEmptyString(doc.name)) out.name = doc.name;
      if (isNonEmptyString(doc.description)) out.description = doc.description;
      return out;
    }
    case "tables": {
      const out = {};
      if (isNonEmptyString(doc.name)) out.name = doc.name;
      if (isNonEmptyString(doc.description)) out.description = doc.description;
      if (Array.isArray(doc.results) && doc.results.length > 0) {
        const results = {};
        for (const r of doc.results) {
          if (!r?._id) continue;
          const entry = {};
          if (isNonEmptyString(r.name)) entry.name = r.name;
          if (isNonEmptyString(r.description)) entry.description = r.description;
          if (Object.keys(entry).length > 0) results[r._id] = entry;
        }
        if (Object.keys(results).length > 0) out.results = results;
      }
      return out;
    }
    case "spells":
      return extractItemBody(doc, { includeMaterials: true });
    case "equipment":
      return extractItemBody(doc, { includeUnidentified: true });
    case "classes":
      return extractItemBody(doc, { includeRequirements: true, includeDescriptionChat: true });
    case "origins":
    case "feats":
      return extractItemBody(doc, { includeRequirements: true });
    case "content": {
      const out = {};
      if (isNonEmptyString(doc.name)) out.name = doc.name;
      if (Array.isArray(doc.pages) && doc.pages.length > 0) {
        const pages = {};
        for (const page of doc.pages) {
          if (!page?._id) continue;
          const p = {};
          if (isNonEmptyString(page.name)) p.name = page.name;
          if (isNonEmptyString(page.text?.content)) p.text = page.text.content;
          if (isNonEmptyString(page.image?.caption)) p.caption = page.image.caption;
          const sys = {};
          if (isNonEmptyString(page.system?.tooltip)) sys.tooltip = page.system.tooltip;
          if (isNonEmptyString(page.system?.subclassHeader)) sys.subclassHeader = page.system.subclassHeader;
          if (page.system?.description && typeof page.system.description === "object") {
            const desc = {};
            for (const key of ["value", "subclass", "additionalHitPoints", "additionalTraits", "additionalEquipment"]) {
              if (isNonEmptyString(page.system.description[key])) {
                desc[key] = page.system.description[key];
              }
            }
            if (Object.keys(desc).length > 0) sys.description = desc;
          }
          if (Object.keys(sys).length > 0) p.system = sys;
          if (Object.keys(p).length > 0) pages[page._id] = p;
        }
        if (Object.keys(pages).length > 0) out.pages = pages;
      }
      return out;
    }
    case "actors": {
      const out = {};
      if (isNonEmptyString(doc.name)) out.name = doc.name;
      if (isNonEmptyString(doc.prototypeToken?.name)) {
        out.prototypeToken = { name: doc.prototypeToken.name };
      }
      const details = {};
      if (isNonEmptyString(doc.system?.details?.alignment)) details.alignment = doc.system.details.alignment;
      if (isNonEmptyString(doc.system?.details?.trait)) details.trait = doc.system.details.trait;
      if (isNonEmptyString(doc.system?.details?.type?.custom)) details.type = { custom: doc.system.details.type.custom };
      if (isNonEmptyString(doc.system?.details?.biography?.value)) details.biography = { value: doc.system.details.biography.value };
      if (Object.keys(details).length > 0) out.details = details;

      const traits = {};
      if (isNonEmptyString(doc.system?.traits?.dimensions)) traits.dimensions = doc.system.traits.dimensions;
      if (isNonEmptyString(doc.system?.traits?.languages?.custom)) {
        traits.languages = { custom: doc.system.traits.languages.custom };
      }
      if (Object.keys(traits).length > 0) out.traits = traits;

      const effects = extractEffects(doc.effects);
      if (effects) out.effects = effects;

      if (Array.isArray(doc.items) && doc.items.length > 0) {
        const items = {};
        for (const item of doc.items) {
          if (!item?._id) continue;
          const body = extractItemBody(item, { includeMaterials: true, includeRequirements: true });
          if (Object.keys(body).length > 0) items[item._id] = body;
        }
        if (Object.keys(items).length > 0) out.items = items;
      }
      return out;
    }
    default:
      throw new Error(`Unsupported pack '${pack}'`);
  }
}

/**
 * Flatten every string leaf in an extracted/Babele entry into `{ fieldPath, value }` pairs.
 */
export function collectStringLeaves(obj, prefix = "") {
  const leaves = [];
  if (typeof obj === "string") {
    leaves.push({ fieldPath: prefix, value: obj });
    return leaves;
  }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return leaves;
  for (const [key, val] of Object.entries(obj)) {
    const nextPath = prefix ? `${prefix}.${key}` : key;
    leaves.push(...collectStringLeaves(val, nextPath));
  }
  return leaves;
}
