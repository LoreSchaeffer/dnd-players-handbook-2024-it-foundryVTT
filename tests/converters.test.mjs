import assert from "node:assert/strict";
import test from "node:test";

import { translateAdvancement } from "../scripts/advancement-translation.mjs";
import {
  journalPageFieldsMapping,
  journalPageMapping,
  translateJournalPageText
} from "../scripts/journal-page-translation.mjs";
import { PACK_MAPPINGS } from "../scripts/lib/pack-schema.mjs";
import { initializePhbTranslation } from "../scripts/main.mjs";

function withMockRuntime({ coreItActive, coreConvert = true, standaloneConvert = true }, fn) {
  const previous = {
    Hooks: globalThis.Hooks,
    Babele: globalThis.Babele,
    game: globalThis.game,
    foundry: globalThis.foundry
  };

  const hooksOn = new Map();
  const hooksOnce = new Map();
  const registeredSettings = [];
  const registeredMappings = [];
  const registeredConverters = [];
  const registeredModules = [];
  const settingValues = new Map([
    ["dnd5e-it-translation.convert", coreConvert],
    ["dnd-players-handbook-it.convertMetric", standaloneConvert],
    ["dnd5e.metricWeightUnits", false]
  ]);

  globalThis.Hooks = {
    on(name, cb) {
      const list = hooksOn.get(name) ?? [];
      list.push(cb);
      hooksOn.set(name, list);
    },
    once(name, cb) {
      const list = hooksOnce.get(name) ?? [];
      list.push(cb);
      hooksOnce.set(name, list);
    }
  };

  const babeleInstance = {
    register(cfg) {
      registeredModules.push(cfg);
    },
    registerConverters(converters) {
      registeredConverters.push(converters);
    },
    registerMapping(mapping) {
      registeredMappings.push(mapping);
    }
  };
  globalThis.Babele = { get: () => babeleInstance };

  globalThis.game = {
    modules: new Map([["dnd5e-it-translation", { active: coreItActive }]]),
    settings: {
      settings: settingValues,
      register(moduleId, key, spec) {
        registeredSettings.push({ moduleId, key, spec });
        if (!settingValues.has(`${moduleId}.${key}`)) {
          settingValues.set(`${moduleId}.${key}`, spec.default);
        }
      },
      get(moduleId, key) {
        return settingValues.get(`${moduleId}.${key}`);
      },
      set(moduleId, key, value) {
        settingValues.set(`${moduleId}.${key}`, value);
      }
    }
  };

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
    return fn({
      hooksOn,
      hooksOnce,
      registeredSettings,
      registeredMappings,
      registeredConverters,
      registeredModules,
      settingValues
    });
  } finally {
    globalThis.Hooks = previous.Hooks;
    globalThis.Babele = previous.Babele;
    globalThis.game = previous.game;
    globalThis.foundry = previous.foundry;
  }
}

test("translateAdvancement handles keyed object advancement without mutation", () => {
  const source = {
    adv1: { _id: "adv1", type: "Trait", name: "Protector", hint: "Original hint" },
    adv2: { _id: "adv2", type: "ItemGrant", title: "Untouched" }
  };
  const translations = {
    adv1: { name: "Protettore", hint: "Suggerimento tradotto" }
  };
  const result = translateAdvancement(source, translations);
  assert.equal(result.adv1.name, "Protettore");
  assert.equal(result.adv1.hint, "Suggerimento tradotto");
  assert.equal(result.adv2.title, "Untouched");
  assert.equal(source.adv1.name, "Protector");
});

test("translateAdvancement handles array advancement structures used in origins and feats", () => {
  const source = [
    { _id: "a1", type: "AbilityScoreImprovement", title: "Ability Score", hint: "Choose scores" },
    { _id: "a2", type: "Trait", title: "Skill Proficiency" }
  ];
  const translations = {
    a1: { title: "Punteggi di Caratteristica", hint: "Scegli i punteggi" }
  };
  const result = translateAdvancement(source, translations);
  assert.equal(Array.isArray(result), true);
  assert.equal(result[0].title, "Punteggi di Caratteristica");
  assert.equal(result[0].hint, "Scegli i punteggi");
  assert.equal(result[1].title, "Skill Proficiency");
  assert.equal(source[0].title, "Ability Score");
});

test("translateJournalPageText accepts both string and object formats", () => {
  assert.equal(translateJournalPageText("<p>En</p>", "<p>It</p>"), "<p>It</p>");
  assert.equal(translateJournalPageText("<p>En</p>", { content: "<p>It obj</p>" }), "<p>It obj</p>");
  assert.equal(translateJournalPageText("<p>En</p>", undefined), "<p>En</p>");
});

test("journalPageMapping and PACK_MAPPINGS.content cover PHB class, subclass, rule, and image caption fields", () => {
  const page = journalPageMapping.JournalEntryPage;
  assert.strictEqual(page, journalPageFieldsMapping);
  assert.equal(page.text.converter, "phbItJournalPageText");
  assert.equal(page.caption, "image.caption");
  assert.equal(page.system.mapping.tooltip, "tooltip");
  assert.equal(page.system.mapping.subclassHeader, "subclassHeader");
  assert.deepEqual(page.system.mapping.description.mapping, {
    value: "value",
    subclass: "subclass",
    additionalHitPoints: "additionalHitPoints",
    additionalTraits: "additionalTraits",
    additionalEquipment: "additionalEquipment"
  });

  // Pack-local content mapping ensures coexistence even when dnd5e-it-translation is active.
  assert.equal(PACK_MAPPINGS.content.pages.converter, "document");
  assert.equal(PACK_MAPPINGS.content.pages.documentType, "JournalEntryPage");
  assert.deepEqual(PACK_MAPPINGS.content.pages.mapping, journalPageFieldsMapping);
});

test("initializePhbTranslation coexists with dnd5e-it-translation while converting PHB 6.1.0 dimensions", () => {
  withMockRuntime({ coreItActive: true, coreConvert: true }, (env) => {
    initializePhbTranslation();

    // Does not duplicate settings or override global JournalEntryPage mapping when core IT is active.
    assert.equal(env.registeredSettings.length, 0);
    assert.equal(env.registeredMappings.length, 0);
    assert.equal(env.registeredModules.length, 1);
    assert.equal(env.registeredConverters.length, 1);

    const hooks = env.hooksOn.get("babele.translateDocumentData") ?? [];
    assert.equal(hooks.length, 1);

    // Converts PHB Item dimensions when dnd5e-it-translation.convert is true.
    const phbContext = {
      metadata: { packageName: "dnd-players-handbook", type: "Item" },
      source: { system: { weight: { value: 4, units: "lb" }, range: { value: 20, reach: 5, units: "ft" } } },
      translated: { name: "Spada", system: {} }
    };
    hooks[0](phbContext);
    assert.deepEqual(phbContext.translated.system.weight, { value: 2, units: "kg" });
    assert.deepEqual(phbContext.translated.system.range, { value: 6, reach: 1.5, units: "m" });

    // Respects dnd5e-it-translation.convert = false.
    env.settingValues.set("dnd5e-it-translation.convert", false);
    const disabledContext = {
      metadata: { packageName: "dnd-players-handbook", type: "Item" },
      source: { system: { weight: { value: 4, units: "lb" } } },
      translated: { name: "Scudo", system: {} }
    };
    hooks[0](disabledContext);
    assert.equal(disabledContext.translated.system.weight, undefined);

    // Never mutates non-PHB packs.
    env.settingValues.set("dnd5e-it-translation.convert", true);
    const srdContext = {
      metadata: { packageName: "dnd5e", type: "Item" },
      source: { system: { weight: { value: 4, units: "lb" } } },
      translated: { name: "SRD Item", system: {} }
    };
    hooks[0](srdContext);
    assert.equal(srdContext.translated.system.weight, undefined);
  });
});

test("initializePhbTranslation registers standalone settings and global JournalEntryPage mapping when core IT is inactive", () => {
  withMockRuntime({ coreItActive: false, standaloneConvert: true }, (env) => {
    initializePhbTranslation();

    assert.equal(env.registeredSettings.length, 1);
    assert.equal(env.registeredSettings[0].key, "convertMetric");
    assert.equal(env.registeredMappings.length, 1);
    assert.deepEqual(env.registeredMappings[0], journalPageMapping);
    assert.equal((env.hooksOn.get("babele.translateDocumentData") ?? []).length, 1);
    assert.equal((env.hooksOnce.get("ready") ?? []).length, 1);
  });
});
