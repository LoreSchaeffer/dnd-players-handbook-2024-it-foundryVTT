import assert from "node:assert/strict";
import test from "node:test";

import { compareInvariants, detectCrossModuleUuidLeaks } from "../scripts/lib/invariants.mjs";
import { detectResiduals } from "../scripts/lib/residuals.mjs";
import { validateBabeleMapping, validatePackData } from "../scripts/validate.mjs";

test("compareInvariants detects HTML mismatches and altered Foundry enrichers", () => {
  const source = '<p class="lead">Roll [[/r 1d20]] and see @UUID[Compendium.dnd-players-handbook.spells.Item.abc]{Fireball}.</p>';
  const validTranslation = '<p class="lead">Tira [[/r 1d20]] e vedi @UUID[Compendium.dnd-players-handbook.spells.Item.abc]{Palla di Fuoco}.</p>';
  assert.deepEqual(compareInvariants(source, validTranslation), []);

  const brokenHtml = '<p class="other">Tira [[/r 1d20]] e vedi @UUID[Compendium.dnd-players-handbook.spells.Item.abc]{Palla di Fuoco}.</p>';
  assert.equal(compareInvariants(source, brokenHtml).some((d) => d.code === "html-attributes"), true);

  const brokenUuid = '<p class="lead">Tira [[/r 1d20]] e vedi @UUID[Compendium.dnd-players-handbook.spells.Item.wrong]{Palla di Fuoco}.</p>';
  assert.equal(compareInvariants(source, brokenUuid).some((d) => d.code === "foundry-references"), true);
});

test("detectCrossModuleUuidLeaks flags leaked Compendium.dnd5e references", () => {
  const source = "@UUID[Compendium.dnd-players-handbook.spells.Item.abc]{Bless}";
  const leaked = "@UUID[Compendium.dnd5e.spells24.Item.abc]{Benedizione}";
  const leaks = detectCrossModuleUuidLeaks(source, leaked);
  assert.equal(leaks.length, 1);
  assert.equal(leaks[0].code, "cross-module-uuid-leak");
});

test("detectResiduals flags leftover imperial units while allowing idioms and allowlisted items", () => {
  const imperial = detectResiduals({
    source: "<p>Range 30 feet.</p>",
    translation: "<p>Gittata 30 piedi.</p>",
    context: { pack: "spells", id: "s1", fieldPath: "description" }
  });
  assert.equal(imperial.some((i) => i.code === "imperial-unit"), true);

  const crowbar = detectResiduals({
    source: "<p>A crowbar grants advantage.</p>",
    translation: "<p>Un piede di porco concede vantaggio.</p>",
    context: { pack: "equipment", id: "e1", fieldPath: "description" }
  });
  assert.equal(crowbar.some((i) => i.code === "imperial-unit"), false);

  const allowlisted = detectResiduals({
    source: "Bugbear",
    translation: "Bugbear",
    context: { pack: "origins", id: "o1", fieldPath: "name" },
    allowlist: { entries: [{ pack: "origins", id: "o1", fieldPath: "name", code: "unchanged-english" }] }
  });
  assert.equal(allowlisted.length, 0);
});

test("validateBabeleMapping enforces Babele 2.9 structured container rules", () => {
  const invalid = validateBabeleMapping({
    activities: {
      path: "system.activities",
      converter: "structured",
      cardinality: "many",
      container: "array"
    }
  });
  assert.equal(invalid.some((i) => i.code === "babele-mapping-activities"), true);
});

test("validatePackData detects missing and orphan entries", () => {
  const issues = validatePackData({
    pack: "effects",
    babeleData: { folders: {}, entries: { extra: { name: "Extra" } } },
    sourceDocs: [{ _id: "real1", name: "Blinded", description: "" }],
    sourceFolders: []
  });
  assert.equal(issues.some((i) => i.code === "orphan-entry" && i.id === "extra"), true);
  assert.equal(issues.some((i) => i.code === "missing-entry" && i.id === "real1"), true);
});
