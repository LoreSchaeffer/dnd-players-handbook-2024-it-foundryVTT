const DISTANCE_FIELDS = Object.freeze(["burrow", "climb", "fly", "swim", "walk"]);
const SENSE_FIELDS = Object.freeze(["blindsight", "darkvision", "tremorsense", "truesight"]);
const RANGE_FIELDS = Object.freeze(["value", "long", "reach"]);
const TEMPLATE_FIELDS = Object.freeze(["size", "width", "height"]);

const PHB_PACKAGE_ID = "dnd-players-handbook";

function roundToTwoDecimals(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function convertScalar(value, factor) {
  if (value === 0 || value === null || value === undefined || value === "") return value;
  if (typeof value !== "number" && typeof value !== "string") return value;
  if (typeof value === "string" && !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())) return value;

  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return value;
  const converted = roundToTwoDecimals(numeric * factor);
  return typeof value === "string" ? String(converted) : converted;
}

function convertNumericScalar(value, factor) {
  const result = convertScalar(value, factor);
  if (typeof value === "string" && typeof result === "string" && result !== value) {
    return Number(result);
  }
  return result;
}

export function poundsToKilograms(value) {
  return convertNumericScalar(value, 0.5);
}

export function feetToMetres(value) {
  return convertNumericScalar(value, 0.3);
}

export function milesToKilometres(value) {
  return convertNumericScalar(value, 1.5);
}

function distanceConverter(units) {
  if (units === "ft") return { convert: feetToMetres, units: "m", factor: 0.3 };
  if (units === "mi") return { convert: milesToKilometres, units: "km", factor: 1.5 };
  return null;
}

function isConvertibleFormula(original) {
  if (typeof original !== "string" || !original.trim()) return false;
  const references = original.match(/@[\w.]+/g) ?? [];
  if (references.some((reference) => !["@item.level", "@scaling", "@scaling.increase"].includes(reference))) {
    return false;
  }
  return /^(?=.*[+*/@()\-])[\w\s.@+*/(),\-]+$/.test(original);
}

function convertFields(value, fields, sourceUnits, includeUnits, formulas = false) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  const conversion = distanceConverter(sourceUnits);
  if (!conversion) return value;

  if (formulas && fields.some((field) => {
    const original = value[field];
    if (typeof original !== "string" || !original.trim()) return false;
    const references = original.match(/@[\w.]+/g) ?? [];
    if (references.some((reference) => !["@item.level", "@scaling", "@scaling.increase"].includes(reference))) {
      return true;
    }
    if (Number.isFinite(Number(original))) return false;
    return !/^(?=.*[+*/@()\-])[\w\s.@+*/(),\-]+$/.test(original);
  })) return value;

  const converted = { ...value };
  for (const field of fields) {
    if (!Object.hasOwn(value, field)) continue;
    const original = value[field];
    const result = conversion.convert(original);
    if (
      formulas &&
      typeof original === "string" &&
      original.trim() &&
      result === original &&
      isConvertibleFormula(original)
    ) {
      converted[field] = `(${original}) * ${conversion.factor}`;
    } else {
      converted[field] = result;
    }
  }
  if (includeUnits) converted.units = conversion.units;
  return converted;
}

/**
 * Convert a dnd5e 6.1.0 unit-tagged weight object (`{ value, units: "lb" }`) to `"kg"`.
 * Leaves already-converted (`"kg"`) or non-object values untouched for strict idempotency.
 */
export function convertWeight(weight) {
  if (!weight || typeof weight !== "object" || Array.isArray(weight)) return weight;
  if (weight.units !== "lb") return weight;
  const converted = { ...weight, units: "kg" };
  if (Object.hasOwn(weight, "value")) {
    converted.value = poundsToKilograms(weight.value);
  }
  return converted;
}

/**
 * Convert a unit-tagged distance object (`{ value?, units: "ft" | "mi" }`),
 * such as vehicle `keel`/`beam`, activity `teleport`, or communication `telepathy`.
 */
export function convertDistanceValue(distance) {
  if (!distance || typeof distance !== "object" || Array.isArray(distance)) return distance;
  return convertFields(distance, ["value"], distance.units, true, true);
}

export function convertRange(range) {
  return convertFields(range, RANGE_FIELDS, range?.units, true, true);
}

export function convertTemplate(template) {
  return convertFields(template, TEMPLATE_FIELDS, template?.units, true, true);
}

export function convertMovement(movement, fallbackUnits) {
  if (!movement || typeof movement !== "object" || Array.isArray(movement)) return movement;
  const explicitUnits = movement.units;
  const sourceUnits = explicitUnits ?? fallbackUnits;
  const conversion = distanceConverter(sourceUnits);
  if (!conversion) return movement;

  // Handle dnd5e 6.1.0 nested `movement.speeds` while remaining compatible with flat movement fields.
  if (movement.speeds && typeof movement.speeds === "object" && !Array.isArray(movement.speeds)) {
    const convertedSpeeds = { ...movement.speeds };
    let anyConverted = false;
    for (const field of DISTANCE_FIELDS) {
      if (!Object.hasOwn(movement.speeds, field)) continue;
      const original = movement.speeds[field];
      const nextValue = typeof original === "string"
        ? convertScalar(original, conversion.factor)
        : conversion.convert(original);
      if (nextValue !== original) anyConverted = true;
      convertedSpeeds[field] = nextValue;
    }
    if (!explicitUnits && !anyConverted) return movement;
    return {
      ...movement,
      speeds: convertedSpeeds,
      units: conversion.units
    };
  }

  if (!explicitUnits) {
    const hasFlatValue = DISTANCE_FIELDS.some((field) => {
      if (!Object.hasOwn(movement, field)) return false;
      const original = movement[field];
      return conversion.convert(original) !== original;
    });
    if (!hasFlatValue) return movement;
  }

  return convertFields(movement, DISTANCE_FIELDS, sourceUnits, true);
}

export function convertSenses(senses, fallbackUnits) {
  if (!senses || typeof senses !== "object" || Array.isArray(senses)) return senses;
  const explicitUnits = senses.units;
  const sourceUnits = explicitUnits ?? fallbackUnits;
  const conversion = distanceConverter(sourceUnits);
  if (!conversion) return senses;

  // Handle dnd5e 6.1.0 nested `senses.ranges` while remaining compatible with flat sense fields.
  if (senses.ranges && typeof senses.ranges === "object" && !Array.isArray(senses.ranges)) {
    const convertedRanges = { ...senses.ranges };
    let anyConverted = false;
    for (const field of SENSE_FIELDS) {
      if (!Object.hasOwn(senses.ranges, field)) continue;
      const original = senses.ranges[field];
      const nextValue = conversion.convert(original);
      if (nextValue !== original) anyConverted = true;
      convertedRanges[field] = nextValue;
    }
    if (!explicitUnits && !anyConverted) return senses;
    const result = { ...senses, ranges: convertedRanges };
    if (Object.hasOwn(senses, "units")) {
      result.units = conversion.units;
    }
    return result;
  }

  if (!explicitUnits) {
    const hasFlatValue = SENSE_FIELDS.some((field) => {
      if (!Object.hasOwn(senses, field)) return false;
      const original = senses[field];
      return conversion.convert(original) !== original;
    });
    if (!hasFlatValue) return senses;
  }

  return convertFields(senses, SENSE_FIELDS, sourceUnits, Object.hasOwn(senses, "units"));
}

function readFlag(document, scope, key) {
  if (typeof document?.getFlag === "function") return document.getFlag(scope, key);
  return document?.flags?.[scope]?.[key];
}

function blocksConversion(document) {
  return Boolean(
    readFlag(document, "babele", "translated") ||
    readFlag(document, "dnd5e-it-translation", "converted") ||
    readFlag(document, "dnd-players-handbook-it", "converted")
  );
}

function inferActorDistanceUnits(movement) {
  if (distanceConverter(movement?.units)) return movement.units;
  if (movement?.units !== null && movement?.units !== undefined) return undefined;

  // In dnd5e 6.1.0, `units: null` defaults to `"ft"` when speeds are authored in imperial feet.
  const speeds = movement?.speeds;
  if (speeds && typeof speeds === "object" && !Array.isArray(speeds)) {
    const hasNumericSpeed = DISTANCE_FIELDS.some((field) => {
      const val = speeds[field];
      return val !== 0 && val !== null && val !== undefined && val !== "" && Number.isFinite(Number(val));
    });
    if (hasNumericSpeed) return "ft";
  }
  return undefined;
}

export function buildActorMetricUpdate(actor) {
  if (!actor || blocksConversion(actor)) return null;

  const updates = {};
  const movement = actor.system?.attributes?.movement;
  const movementUnits = inferActorDistanceUnits(movement);
  const convertedMovement = convertMovement(movement, movementUnits);

  if (convertedMovement !== movement) {
    updates["system.attributes.movement"] = convertedMovement;
  }

  const senses = actor.system?.attributes?.senses;
  const convertedSenses = convertSenses(senses, movementUnits);
  if (convertedSenses !== senses) {
    updates["system.attributes.senses"] = convertedSenses;
  }

  const tokenConverter = distanceConverter(movementUnits)?.convert;
  if (tokenConverter && actor.prototypeToken) {
    if (Object.hasOwn(actor.prototypeToken.sight ?? {}, "range")) {
      const convertedSight = tokenConverter(actor.prototypeToken.sight.range);
      if (convertedSight !== actor.prototypeToken.sight.range) {
        updates["prototypeToken.sight.range"] = convertedSight;
      }
    }
    for (const field of ["dimSight", "brightSight"]) {
      if (Object.hasOwn(actor.prototypeToken, field)) {
        const convertedSight = tokenConverter(actor.prototypeToken[field]);
        if (convertedSight !== actor.prototypeToken[field]) {
          updates[`prototypeToken.${field}`] = convertedSight;
        }
      }
    }
  }

  const traits = actor.system?.traits;
  if (traits && typeof traits === "object") {
    if (Object.hasOwn(traits, "weight")) {
      const convertedWeight = convertWeight(traits.weight);
      if (convertedWeight !== traits.weight) {
        updates["system.traits.weight"] = convertedWeight;
      }
    }

    // Vehicle hull dimensions in dnd5e 6.1.0 (`system.traits.keel`, `system.traits.beam`).
    for (const hullField of ["keel", "beam"]) {
      if (!Object.hasOwn(traits, hullField)) continue;
      const convertedHull = convertDistanceValue(traits[hullField]);
      if (convertedHull !== traits[hullField]) {
        updates[`system.traits.${hullField}`] = convertedHull;
      }
    }

    // Special communication ranges (e.g., telepathy in miles/feet).
    const communication = traits.languages?.communication;
    if (communication && typeof communication === "object" && !Array.isArray(communication)) {
      for (const [key, entry] of Object.entries(communication)) {
        const convertedComm = convertDistanceValue(entry);
        if (convertedComm !== entry) {
          updates[`system.traits.languages.communication.${key}`] = convertedComm;
        }
      }
    }
  }

  return Object.keys(updates).length ? updates : null;
}

export function buildItemMetricUpdate(item) {
  if (!item || blocksConversion(item)) return null;

  const updates = {};
  const system = item._source?.system ?? item.system;
  const range = system?.range;
  const convertedRange = convertRange(range);
  if (convertedRange !== range) updates["system.range"] = convertedRange;

  const template = system?.target?.template;
  const convertedTemplate = convertTemplate(template);
  if (convertedTemplate !== template) updates["system.target.template"] = convertedTemplate;

  const weight = system?.weight;
  const convertedWeight = convertWeight(weight);
  if (convertedWeight !== weight) updates["system.weight"] = convertedWeight;

  const capacityWeight = system?.capacity?.weight;
  const convertedCapacityWeight = convertWeight(capacityWeight);
  if (convertedCapacityWeight !== capacityWeight) {
    updates["system.capacity.weight"] = convertedCapacityWeight;
  }

  // Species (`race`) items store movement and senses directly under `system`.
  const itemMovement = system?.movement;
  const itemMovementUnits = inferActorDistanceUnits(itemMovement);
  const convertedItemMovement = convertMovement(itemMovement, itemMovementUnits);
  if (convertedItemMovement !== itemMovement) {
    updates["system.movement"] = convertedItemMovement;
  }

  const itemSenses = system?.senses;
  const convertedItemSenses = convertSenses(itemSenses, itemMovementUnits ?? "ft");
  if (convertedItemSenses !== itemSenses) {
    updates["system.senses"] = convertedItemSenses;
  }

  const activities = system?.activities;
  if (activities && typeof activities === "object" && !Array.isArray(activities)) {
    for (const [id, activity] of Object.entries(activities)) {
      const activityRange = activity.range;
      const convertedActivityRange = convertRange(activityRange);
      if (convertedActivityRange !== activityRange) {
        updates[`system.activities.${id}.range`] = convertedActivityRange;
      }

      const activityTemplate = activity.target?.template;
      const convertedActivityTemplate = convertTemplate(activityTemplate);
      if (convertedActivityTemplate !== activityTemplate) {
        updates[`system.activities.${id}.target.template`] = convertedActivityTemplate;
      }

      const activityTeleport = activity.teleport;
      const convertedActivityTeleport = convertDistanceValue(activityTeleport);
      if (convertedActivityTeleport !== activityTeleport) {
        updates[`system.activities.${id}.teleport`] = convertedActivityTeleport;
      }
    }
  }

  return Object.keys(updates).length ? updates : null;
}

/**
 * Repair `range.reach` when an earlier hook (e.g. `dnd5e-it-translation` v3.1.1)
 * converted `value`/`long` and flipped `range.units` to metric while leaving `reach`
 * at its original imperial value. Remains strictly idempotent because once converted,
 * `mergedRange.reach !== sourceRange.reach`.
 */
function repairPartialRangeReach(sourceRange, mergedRange) {
  if (!sourceRange || !mergedRange) return null;
  const conversion = distanceConverter(sourceRange.units);
  if (!conversion) return null;
  if (mergedRange.units !== conversion.units) return null;
  if (!Object.hasOwn(sourceRange, "reach")) return null;

  const sourceReach = sourceRange.reach;
  if (mergedRange.reach !== sourceReach) return null;

  const convertedReach = typeof sourceReach === "string" && sourceReach.trim() && isConvertibleFormula(sourceReach)
    ? `(${sourceReach}) * ${conversion.factor}`
    : conversion.convert(sourceReach);

  if (convertedReach === sourceReach) return null;
  return { ...mergedRange, reach: convertedReach };
}

/**
 * Apply metric dimensions to Babele's translation payload before it is merged.
 */
export function convertBabeleItemDimensions(source, translated) {
  if (!source?.system || !translated || typeof translated !== "object") return false;
  const system = foundry.utils.mergeObject(source.system, translated.system ?? {}, { inplace: false });
  const updates = buildItemMetricUpdate({ system }) ?? {};

  // Catch `reach` left unconverted if `dnd5e-it-translation` ran first and flipped `units` to metric.
  if (!Object.hasOwn(updates, "system.range")) {
    const repairedRange = repairPartialRangeReach(source.system.range, system.range);
    if (repairedRange) updates["system.range"] = repairedRange;
  }

  const sourceActivities = source.system.activities;
  const mergedActivities = system.activities;
  if (sourceActivities && typeof sourceActivities === "object" && mergedActivities && typeof mergedActivities === "object") {
    for (const [id, sourceActivity] of Object.entries(sourceActivities)) {
      const rangeKey = `system.activities.${id}.range`;
      if (Object.hasOwn(updates, rangeKey)) continue;
      const repairedActivityRange = repairPartialRangeReach(sourceActivity?.range, mergedActivities[id]?.range);
      if (repairedActivityRange) updates[rangeKey] = repairedActivityRange;
    }
  }

  if (!Object.keys(updates).length) return false;

  for (const [path, value] of Object.entries(updates)) {
    foundry.utils.setProperty(translated, path, value);
  }
  return true;
}

/**
 * Convert dimensions on a Babele-translated Item or Actor document payload.
 * Merges `source` with `translated` before computing updates so repeated runs
 * (or runs after `dnd5e-it-translation`) are strictly idempotent.
 */
export function convertBabeleDocumentDimensions({ metadata, source, translated }) {
  if (!translated || typeof translated !== "object") return false;
  if (metadata?.type === "Item") return convertBabeleItemDimensions(source, translated);
  if (metadata?.type !== "Actor") return false;

  let changed = false;
  const mergedActor = foundry.utils.mergeObject(source ?? {}, translated, { inplace: false });
  const actorUpdates = buildActorMetricUpdate(mergedActor);
  if (actorUpdates) {
    for (const [path, value] of Object.entries(actorUpdates)) {
      foundry.utils.setProperty(translated, path, value);
    }
    changed = true;
  }

  if (Array.isArray(source?.items)) {
    const items = Array.isArray(translated.items) ? translated.items : structuredClone(source.items);
    const originals = new Map(source.items.map((item) => [item._id, item]));
    let itemsChanged = false;
    for (const item of items) {
      const original = originals.get(item._id);
      if (original && convertBabeleItemDimensions(original, item)) {
        itemsChanged = true;
      }
    }
    if (itemsChanged) {
      translated.items = items;
      changed = true;
    }
  }

  return changed;
}

/**
 * Restrict metric conversion hooks strictly to `dnd-players-handbook` packs.
 */
export function isPhbTranslationContext(context) {
  if (!context || typeof context !== "object") return false;
  if (context.metadata?.packageName === PHB_PACKAGE_ID) return true;
  if (context.metadata?.package === PHB_PACKAGE_ID) return true;
  if (typeof context.pack?.metadata?.packageName === "string") {
    return context.pack.metadata.packageName === PHB_PACKAGE_ID;
  }
  if (typeof context.pack?.collection === "string") {
    return context.pack.collection.startsWith(`${PHB_PACKAGE_ID}.`);
  }
  return false;
}
