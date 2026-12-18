import assert from "node:assert/strict";
import test from "node:test";

import {
  buildActorMetricUpdate,
  buildItemMetricUpdate,
  convertBabeleDocumentDimensions,
  convertDistanceValue,
  convertMovement,
  convertRange,
  convertSenses,
  convertTemplate,
  convertWeight,
  feetToMetres,
  isPhbTranslationContext,
  milesToKilometres,
  poundsToKilograms
} from "../scripts/metric-conversion.mjs";

// The coexistence test needs the local, gitignored reference checkout of
// dnd5e-it-translation under example/. It is skipped when unavailable (e.g. CI).
let convertCoreItBabeleDocumentDimensions = null;
try {
  ({ convertBabeleDocumentDimensions: convertCoreItBabeleDocumentDimensions } = await import(
    "../example/dnd5e-it-translation-foundryVTT/scripts/metric-conversion.mjs"
  ));
} catch {
  convertCoreItBabeleDocumentDimensions = null;
}
const coexistenceSkip = convertCoreItBabeleDocumentDimensions
  ? false
  : "example/dnd5e-it-translation-foundryVTT is not available (local-only reference checkout)";

function withMockFoundry(fn) {
  const previous = globalThis.foundry;
  const merge = (a, b) => {
    const result = structuredClone(a);
    for (const [key, value] of Object.entries(b ?? {})) {
      result[key] = value && typeof value === "object" && !Array.isArray(value)
        ? merge(result[key] ?? {}, value)
        : value;
    }
    return result;
  };
  globalThis.foundry = {
    utils: {
      mergeObject: merge,
      setProperty(obj, path, val) {
        const parts = path.split(".");
        const last = parts.pop();
        const target = parts.reduce((acc, part) => (acc[part] ??= {}), obj);
        target[last] = val;
      }
    }
  };
  try {
    return fn();
  } finally {
    globalThis.foundry = previous;
  }
}

test("scalar converters apply tabletop rounding and preserve non-numeric inputs", () => {
  assert.equal(feetToMetres(5), 1.5);
  assert.equal(feetToMetres("10"), 3);
  assert.equal(milesToKilometres(2), 3);
  assert.equal(poundsToKilograms(7), 3.5);

  for (const value of [0, null, undefined, "", "2d6", "special"]) {
    assert.equal(feetToMetres(value), value);
    assert.equal(milesToKilometres(value), value);
    assert.equal(poundsToKilograms(value), value);
  }
});

test("convertWeight handles dnd5e 6.1.0 object shape idempotently", () => {
  const imperial = { value: 6, units: "lb" };
  const once = convertWeight(imperial);
  assert.deepEqual(once, { value: 3, units: "kg" });
  assert.deepEqual(imperial, { value: 6, units: "lb" });

  assert.strictEqual(convertWeight(once), once);
  assert.equal(convertWeight(6), 6);
});

test("convertDistanceValue converts keel, beam, teleport, and telepathy idempotently", () => {
  const keel = { value: 100, units: "ft" };
  const onceKeel = convertDistanceValue(keel);
  assert.deepEqual(onceKeel, { value: 30, units: "m" });
  assert.strictEqual(convertDistanceValue(onceKeel), onceKeel);

  const telepathy = { value: 1, units: "mi" };
  const onceTelepathy = convertDistanceValue(telepathy);
  assert.deepEqual(onceTelepathy, { value: 1.5, units: "km" });
  assert.strictEqual(convertDistanceValue(onceTelepathy), onceTelepathy);

  const unitOnly = { units: "ft" };
  const onceUnitOnly = convertDistanceValue(unitOnly);
  assert.deepEqual(onceUnitOnly, { units: "m" });
  assert.strictEqual(convertDistanceValue(onceUnitOnly), onceUnitOnly);
});

test("convertRange converts value, long, and reach, scales formulas, and stays idempotent", () => {
  const thrown = { value: 20, long: 60, reach: 5, units: "ft" };
  const onceThrown = convertRange(thrown);
  assert.deepEqual(onceThrown, { value: 6, long: 18, reach: 1.5, units: "m" });
  assert.deepEqual(thrown, { value: 20, long: 60, reach: 5, units: "ft" });
  assert.strictEqual(convertRange(onceThrown), onceThrown);

  const formulaRange = { value: "25 + 5 * @item.level", units: "ft" };
  const onceFormula = convertRange(formulaRange);
  assert.deepEqual(onceFormula, { value: "(25 + 5 * @item.level) * 0.3", units: "m" });
  assert.strictEqual(convertRange(onceFormula), onceFormula);
});

test("convertMovement and convertSenses support dnd5e 6.1.0 nested speeds/ranges and stay idempotent", () => {
  const movement = {
    units: "ft",
    hover: false,
    speeds: { walk: "30", swim: "60", fly: "", burrow: "" }
  };
  const onceMovement = convertMovement(movement);
  assert.deepEqual(onceMovement, {
    units: "m",
    hover: false,
    speeds: { walk: "9", swim: "18", fly: "", burrow: "" }
  });
  assert.equal(movement.speeds.walk, "30");
  assert.strictEqual(convertMovement(onceMovement, "ft"), onceMovement);

  const nullUnitSenses = {
    units: null,
    special: "",
    ranges: { darkvision: 60, blindsight: null, tremorsense: null, truesight: null }
  };
  const onceSenses = convertSenses(nullUnitSenses, "ft");
  assert.deepEqual(onceSenses, {
    units: "m",
    special: "",
    ranges: { darkvision: 18, blindsight: null, tremorsense: null, truesight: null }
  });
  // Running a second time with the same fallback must remain strictly idempotent.
  assert.strictEqual(convertSenses(onceSenses, "ft"), onceSenses);

  const emptySenses = {
    units: null,
    special: "",
    ranges: { darkvision: null, blindsight: null, tremorsense: null, truesight: null }
  };
  assert.strictEqual(convertSenses(emptySenses, "ft"), emptySenses);
});

test("convertTemplate converts explicit units only and stays idempotent", () => {
  const cone = { type: "cone", size: 30, width: 5, units: "ft" };
  const onceCone = convertTemplate(cone);
  assert.deepEqual(onceCone, { type: "cone", size: 9, width: 1.5, units: "m" });
  assert.strictEqual(convertTemplate(onceCone), onceCone);

  const noUnits = { type: "cube", size: 20 };
  assert.strictEqual(convertTemplate(noUnits), noUnits);
});

test("buildActorMetricUpdate handles prototypeToken.sight.range, null-unit speeds, vehicle keel/beam, and telepathy", () => {
  const creature = {
    prototypeToken: { sight: { enabled: true, range: 60 } },
    system: {
      attributes: {
        movement: { units: null, speeds: { walk: "40", climb: "40" } },
        senses: { units: null, ranges: { darkvision: 60 } }
      },
      traits: {
        languages: {
          communication: {
            telepathy: { value: 1, units: "mi" }
          }
        }
      }
    }
  };
  const creatureUpdates = buildActorMetricUpdate(creature);
  assert.equal(creatureUpdates["prototypeToken.sight.range"], 18);
  assert.deepEqual(creatureUpdates["system.attributes.movement"], {
    units: "m",
    speeds: { walk: "12", climb: "12" }
  });
  assert.deepEqual(creatureUpdates["system.attributes.senses"], {
    units: "m",
    ranges: { darkvision: 18 }
  });
  assert.deepEqual(creatureUpdates["system.traits.languages.communication.telepathy"], {
    value: 1.5,
    units: "km"
  });

  const vehicle = {
    system: {
      attributes: { movement: { units: null, hover: false } },
      traits: {
        weight: { value: 2000, units: "lb" },
        keel: { value: 100, units: "ft" },
        beam: { value: 20, units: "ft" }
      }
    }
  };
  const vehicleUpdates = buildActorMetricUpdate(vehicle);
  assert.deepEqual(vehicleUpdates["system.traits.weight"], { value: 1000, units: "kg" });
  assert.deepEqual(vehicleUpdates["system.traits.keel"], { value: 30, units: "m" });
  assert.deepEqual(vehicleUpdates["system.traits.beam"], { value: 6, units: "m" });
  assert.equal(Object.hasOwn(vehicleUpdates, "system.attributes.movement"), false);
});

test("buildItemMetricUpdate converts weight, range, template, activities, teleport, capacity, and species movement/senses", () => {
  const item = {
    system: {
      weight: { value: 4, units: "lb" },
      capacity: { weight: { value: 30, units: "lb" } },
      range: { value: 30, reach: 10, units: "ft" },
      target: { template: { size: 15, units: "ft" } },
      movement: { units: null, speeds: { walk: "30" } },
      senses: { units: null, ranges: { darkvision: 60 } },
      activities: {
        act1: {
          range: { value: 60, units: "ft" },
          target: { template: { size: 20, units: "ft" } },
          teleport: { value: 500, units: "ft" }
        }
      }
    }
  };
  const updates = buildItemMetricUpdate(item);
  assert.deepEqual(updates["system.weight"], { value: 2, units: "kg" });
  assert.deepEqual(updates["system.capacity.weight"], { value: 15, units: "kg" });
  assert.deepEqual(updates["system.range"], { value: 9, reach: 3, units: "m" });
  assert.deepEqual(updates["system.target.template"], { size: 4.5, units: "m" });
  assert.deepEqual(updates["system.movement"], { units: "m", speeds: { walk: "9" } });
  assert.deepEqual(updates["system.senses"], { units: "m", ranges: { darkvision: 18 } });
  assert.deepEqual(updates["system.activities.act1.range"], { value: 18, units: "m" });
  assert.deepEqual(updates["system.activities.act1.target.template"], { size: 6, units: "m" });
  assert.deepEqual(updates["system.activities.act1.teleport"], { value: 150, units: "m" });
});

test("convertBabeleDocumentDimensions is strictly idempotent across repeated runs for Items and Actors", () => {
  withMockFoundry(() => {
    const itemSource = {
      system: {
        weight: { value: 5, units: "lb" },
        range: { value: 20, long: 60, reach: 5, units: "ft" },
        target: { template: { size: 15, units: "ft" } },
        activities: {
          act1: {
            range: { value: 30, reach: 10, units: "ft" },
            teleport: { value: 30, units: "ft" }
          }
        }
      }
    };
    const itemTranslated = { name: "Oggetto", system: {} };

    assert.equal(
      convertBabeleDocumentDimensions({ metadata: { type: "Item" }, source: itemSource, translated: itemTranslated }),
      true
    );
    const itemSnapshot = structuredClone(itemTranslated);
    assert.equal(
      convertBabeleDocumentDimensions({ metadata: { type: "Item" }, source: itemSource, translated: itemTranslated }),
      false
    );
    assert.deepEqual(itemTranslated, itemSnapshot);
    assert.equal(itemSource.system.weight.units, "lb");

    const actorSource = {
      prototypeToken: { sight: { enabled: true, range: 60 } },
      system: {
        attributes: {
          movement: { units: "ft", speeds: { walk: "30", swim: "60" } },
          senses: { units: null, ranges: { darkvision: 60 } }
        },
        traits: {
          weight: { value: 100, units: "lb" },
          keel: { value: 80, units: "ft" },
          beam: { value: 20, units: "ft" }
        }
      },
      items: [
        {
          _id: "i1",
          system: {
            weight: { value: 2, units: "lb" },
            range: { value: 20, long: 60, reach: 5, units: "ft" }
          }
        }
      ]
    };
    const actorTranslated = { name: "Creatura", system: {} };

    assert.equal(
      convertBabeleDocumentDimensions({ metadata: { type: "Actor" }, source: actorSource, translated: actorTranslated }),
      true
    );
    const actorSnapshot = structuredClone(actorTranslated);
    assert.equal(
      convertBabeleDocumentDimensions({ metadata: { type: "Actor" }, source: actorSource, translated: actorTranslated }),
      false
    );
    assert.deepEqual(actorTranslated, actorSnapshot);
    assert.equal(actorSource.system.attributes.movement.units, "ft");
  });
});

test("coexistence with dnd5e-it-translation produces identical metric output regardless of hook order", { skip: coexistenceSkip }, () => {
  withMockFoundry(() => {
    const itemSource = {
      system: {
        weight: { value: 6, units: "lb" },
        range: { value: 20, long: 60, reach: 5, units: "ft" },
        activities: {
          a1: {
            range: { value: 30, reach: 10, units: "ft" },
            target: { template: { size: 15, units: "ft" } }
          }
        }
      }
    };

    // Order 1: dnd5e-it-translation runs first, then PHB converter runs second.
    const coreFirst = { name: "Arma", system: {} };
    convertCoreItBabeleDocumentDimensions({ metadata: { type: "Item" }, source: itemSource, translated: coreFirst });
    convertBabeleDocumentDimensions({ metadata: { type: "Item" }, source: itemSource, translated: coreFirst });
    // Running PHB converter a second time stays a no-op.
    assert.equal(
      convertBabeleDocumentDimensions({ metadata: { type: "Item" }, source: itemSource, translated: coreFirst }),
      false
    );

    // Order 2: PHB converter runs first, then dnd5e-it-translation runs second.
    const phbFirst = { name: "Arma", system: {} };
    convertBabeleDocumentDimensions({ metadata: { type: "Item" }, source: itemSource, translated: phbFirst });
    convertCoreItBabeleDocumentDimensions({ metadata: { type: "Item" }, source: itemSource, translated: phbFirst });

    const expectedItem = {
      name: "Arma",
      system: {
        weight: { value: 3, units: "kg" },
        range: { value: 6, long: 18, reach: 1.5, units: "m" },
        activities: {
          a1: {
            range: { value: 9, reach: 3, units: "m" },
            target: { template: { size: 4.5, units: "m" } }
          }
        }
      }
    };
    assert.deepEqual(coreFirst, expectedItem);
    assert.deepEqual(phbFirst, expectedItem);

    // Same order-independence check for Actor with embedded Item + dnd5e 6.1.0 actor fields.
    const actorSource = {
      prototypeToken: { sight: { enabled: true, range: 60 } },
      system: {
        attributes: {
          movement: { units: "ft", speeds: { walk: "30" } },
          senses: { units: null, ranges: { darkvision: 60 } }
        },
        traits: {
          keel: { value: 60, units: "ft" },
          beam: { value: 15, units: "ft" }
        }
      },
      items: [
        {
          _id: "w1",
          system: {
            weight: { value: 4, units: "lb" },
            range: { value: 20, long: 60, reach: 5, units: "ft" }
          }
        }
      ]
    };

    const actorCoreFirst = { name: "Nave", system: {} };
    convertCoreItBabeleDocumentDimensions({ metadata: { type: "Actor" }, source: actorSource, translated: actorCoreFirst });
    convertBabeleDocumentDimensions({ metadata: { type: "Actor" }, source: actorSource, translated: actorCoreFirst });

    const actorPhbFirst = { name: "Nave", system: {} };
    convertBabeleDocumentDimensions({ metadata: { type: "Actor" }, source: actorSource, translated: actorPhbFirst });
    convertCoreItBabeleDocumentDimensions({ metadata: { type: "Actor" }, source: actorSource, translated: actorPhbFirst });

    assert.deepEqual(actorCoreFirst, actorPhbFirst);
    assert.equal(actorCoreFirst.prototypeToken.sight.range, 18);
    assert.deepEqual(actorCoreFirst.system.attributes.movement, { units: "m", speeds: { walk: "9" } });
    assert.deepEqual(actorCoreFirst.system.attributes.senses, { units: "m", ranges: { darkvision: 18 } });
    assert.deepEqual(actorCoreFirst.system.traits.keel, { value: 18, units: "m" });
    assert.deepEqual(actorCoreFirst.system.traits.beam, { value: 4.5, units: "m" });
    assert.deepEqual(actorCoreFirst.items[0].system.weight, { value: 2, units: "kg" });
    assert.deepEqual(actorCoreFirst.items[0].system.range, { value: 6, long: 18, reach: 1.5, units: "m" });
  });
});

test("isPhbTranslationContext scopes strictly to dnd-players-handbook packs", () => {
  assert.equal(isPhbTranslationContext({ metadata: { packageName: "dnd-players-handbook" } }), true);
  assert.equal(isPhbTranslationContext({ pack: { collection: "dnd-players-handbook.spells" } }), true);
  assert.equal(isPhbTranslationContext({ metadata: { packageName: "dnd5e" } }), false);
  assert.equal(isPhbTranslationContext({ pack: { collection: "dnd5e.spells24" } }), false);
});
