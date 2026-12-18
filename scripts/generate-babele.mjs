import { access, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { compareInvariants, detectCrossModuleUuidLeaks } from "./lib/invariants.mjs";
import {
  PACK_LABELS,
  PACK_MAPPINGS,
  REFERENCE_PACK_MAP,
  collectStringLeaves,
  extractSourceEntry
} from "./lib/pack-schema.mjs";
import { detectResiduals } from "./lib/residuals.mjs";

const SRD_TO_PHB_PACK = {
  actors24: "actors",
  classes24: "classes",
  content24: "content",
  effects: "effects",
  equipment24: "equipment",
  feats24: "feats",
  origins24: "origins",
  spells24: "spells",
  tables24: "tables"
};

function parseArgs(argv) {
  const options = {
    extractedRoot: path.resolve(import.meta.dirname, "..", "_extracted"),
    referenceCompendiumRoot: path.resolve(
      import.meta.dirname,
      "..",
      "example",
      "dnd5e-it-translation-foundryVTT",
      "compendium"
    ),
    compendiumRoot: path.resolve(import.meta.dirname, "..", "compendium"),
    statusPath: path.resolve(import.meta.dirname, "..", "config", "translation-status.json"),
    allowlistPath: path.resolve(import.meta.dirname, "..", "config", "allowlist.json"),
    force: false,
    packs: null
  };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--force") options.force = true;
    else if (argv[i] === "--pack") options.packs = argv[++i].split(",").filter(Boolean);
    else if (argv[i] === "--extracted") options.extractedRoot = path.resolve(argv[++i]);
    else if (argv[i] === "--out") options.compendiumRoot = path.resolve(argv[++i]);
    else throw new Error(`Unknown CLI option: ${argv[i]}`);
  }
  return options;
}

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readJsonIfExists(filePath, fallback = null) {
  if (!(await exists(filePath))) return fallback;
  return JSON.parse(await readFile(filePath, "utf8"));
}

function remapDnd5eUuids(text, sourceText) {
  if (typeof text !== "string" || !text.includes("Compendium.dnd5e.")) {
    return { text, remapped: false };
  }
  // Only remap SRD24 pack namespaces when the PHB source uses Compendium.dnd-players-handbook.
  if (!sourceText.includes("Compendium.dnd-players-handbook.")) {
    return { text, remapped: false };
  }
  let remapped = false;
  const updated = text.replace(
    /Compendium\.dnd5e\.([A-Za-z0-9_-]+)\./g,
    (full, srdPack) => {
      const phbPack = SRD_TO_PHB_PACK[srdPack];
      if (!phbPack) return full;
      remapped = true;
      return `Compendium.dnd-players-handbook.${phbPack}.`;
    }
  );
  return { text: updated, remapped };
}

function normalizeCandidateValue(pack, sourceSkeleton, refEntry, sourceDoc) {
  // Recursively align candidate fields to the exact PHB skeleton structure.
  if (pack === "content" && sourceSkeleton.pages && refEntry.pages) {
    const pagesOut = {};
    for (const page of sourceDoc.pages ?? []) {
      const srcPage = sourceSkeleton.pages[page._id];
      if (!srcPage) continue;
      const refPage = refEntry.pages[page._id] ?? refEntry.pages[page.name];
      if (!refPage) {
        pagesOut[page._id] = srcPage;
        continue;
      }
      const normalized = {};
      if (srcPage.name !== undefined) normalized.name = refPage.name ?? srcPage.name;
      if (srcPage.text !== undefined) {
        if (typeof refPage.text === "string") normalized.text = refPage.text;
        else if (typeof refPage.text?.content === "string") normalized.text = refPage.text.content;
        else if (typeof refPage.system?.description?.value === "string") normalized.text = refPage.system.description.value;
        else normalized.text = srcPage.text;
      }
      if (srcPage.caption !== undefined) {
        normalized.caption = typeof refPage.caption === "string" ? refPage.caption : srcPage.caption;
      }
      if (srcPage.system) {
        normalized.system = {};
        if (srcPage.system.tooltip !== undefined) {
          normalized.system.tooltip = refPage.system?.tooltip ?? srcPage.system.tooltip;
        }
        if (srcPage.system.subclassHeader !== undefined) {
          normalized.system.subclassHeader = refPage.system?.subclassHeader ?? srcPage.system.subclassHeader;
        }
        if (srcPage.system.description) {
          normalized.system.description = {};
          for (const [k, v] of Object.entries(srcPage.system.description)) {
            const candidateDesc = refPage.system?.description?.[k]
              ?? (k === "value" && typeof refPage.text === "string" ? refPage.text : undefined);
            normalized.system.description[k] = typeof candidateDesc === "string" ? candidateDesc : v;
          }
        }
      }
      pagesOut[page._id] = normalized;
    }
    return {
      ...(sourceSkeleton.name !== undefined ? { name: refEntry.name ?? sourceSkeleton.name } : {}),
      pages: pagesOut
    };
  }

  if (pack === "tables" && sourceSkeleton.results && refEntry.results) {
    const resultsOut = {};
    for (const r of sourceDoc.results ?? []) {
      const srcRes = sourceSkeleton.results[r._id];
      if (!srcRes) continue;
      const rangeKey = Array.isArray(r.range) ? `${r.range[0]}-${r.range[1]}` : null;
      const singleRangeKey = Array.isArray(r.range) && r.range[0] === r.range[1] ? String(r.range[0]) : null;
      const refRes = refEntry.results[r._id]
        ?? (rangeKey ? refEntry.results[rangeKey] : undefined)
        ?? (singleRangeKey ? refEntry.results[singleRangeKey] : undefined);
      if (typeof refRes === "string") {
        resultsOut[r._id] = srcRes.description !== undefined
          ? { description: refRes }
          : { name: refRes };
      } else if (refRes && typeof refRes === "object") {
        resultsOut[r._id] = {};
        if (srcRes.name !== undefined) resultsOut[r._id].name = refRes.name ?? refRes.text ?? srcRes.name;
        if (srcRes.description !== undefined) resultsOut[r._id].description = refRes.description ?? refRes.text ?? srcRes.description;
      } else {
        resultsOut[r._id] = srcRes;
      }
    }
    return {
      ...(sourceSkeleton.name !== undefined ? { name: refEntry.name ?? sourceSkeleton.name } : {}),
      ...(sourceSkeleton.description !== undefined ? { description: refEntry.description ?? sourceSkeleton.description } : {}),
      results: resultsOut
    };
  }

  function mergeAligned(srcNode, refNode, keyHint) {
    if (typeof srcNode === "string") {
      return typeof refNode === "string" ? refNode : srcNode;
    }
    if (!srcNode || typeof srcNode !== "object") return srcNode;
    const result = {};
    for (const [k, v] of Object.entries(srcNode)) {
      let candidate = refNode?.[k];
      // Support legacy/alternate Babele shapes in reference files.
      if (candidate === undefined && k === "prototypeToken" && typeof refNode?.tokenName === "string") {
        candidate = { name: refNode.tokenName };
      }
      if (candidate === undefined && keyHint === "activities" && k === "description" && typeof refNode?.chatFlavor === "string") {
        candidate = { chatFlavor: refNode.chatFlavor };
      }
      result[k] = mergeAligned(v, candidate, k);
    }
    return result;
  }

  return mergeAligned(sourceSkeleton, refEntry, pack);
}

function setNestedField(obj, fieldPath, value) {
  const parts = fieldPath.split(".");
  let cursor = obj;
  for (let i = 0; i < parts.length - 1; i += 1) {
    cursor = cursor[parts[i]];
  }
  cursor[parts[parts.length - 1]] = value;
}

function getNestedField(obj, fieldPath) {
  return fieldPath.split(".").reduce((acc, part) => (acc && typeof acc === "object" ? acc[part] : undefined), obj);
}

function validateAndSanitizeReuse({ pack, id, sourceSkeleton, candidateSkeleton, matchMode, allowlist }) {
  const reasons = new Set();
  if (matchMode === "name") reasons.add("name-match");

  const sanitized = structuredClone(candidateSkeleton);
  const sourceLeaves = collectStringLeaves(sourceSkeleton);
  let matchedLeaves = 0;

  for (const { fieldPath, value: sourceText } of sourceLeaves) {
    let candidateText = getNestedField(sanitized, fieldPath);
    if (typeof candidateText !== "string" || candidateText === sourceText) {
      if (candidateText !== sourceText) {
        setNestedField(sanitized, fieldPath, sourceText);
      }
      continue;
    }

    matchedLeaves += 1;
    const { text: remappedText, remapped } = remapDnd5eUuids(candidateText, sourceText);
    if (remapped) {
      reasons.add("uuid-remapped");
      candidateText = remappedText;
    }

    const context = { pack, id, fieldPath };
    const invariants = [
      ...compareInvariants(sourceText, candidateText, context),
      ...detectCrossModuleUuidLeaks(sourceText, candidateText, context)
    ];

    if (invariants.length > 0) {
      reasons.add("html-or-token-fallback");
      setNestedField(sanitized, fieldPath, sourceText);
      continue;
    }

    setNestedField(sanitized, fieldPath, candidateText);

    const residuals = detectResiduals({
      source: sourceText,
      translation: candidateText,
      context,
      allowlist
    });
    if (residuals.length > 0) {
      reasons.add("residual-check");
    }
  }

  if (matchedLeaves === 0) {
    return {
      entry: structuredClone(sourceSkeleton),
      status: "untranslated",
      reasons: []
    };
  }

  if (matchedLeaves < sourceLeaves.length) {
    reasons.add("partial-fields");
  }

  return {
    entry: sanitized,
    status: reasons.size === 0 ? "reused_exact" : "reused_needs_review",
    reasons: [...reasons].sort()
  };
}

function buildReferenceIndex(refPack) {
  const byId = new Map();
  const byName = new Map();
  for (const [key, entry] of Object.entries(refPack?.entries ?? {})) {
    byId.set(key, entry);
    if (entry?._id) byId.set(entry._id, entry);
    if (typeof key === "string") byName.set(key.toLowerCase(), entry);
  }
  return { byId, byName, folders: refPack?.folders ?? {} };
}

async function loadExtractedPack(packDir) {
  const folders = await readJsonIfExists(path.join(packDir, "folders.json"), []);
  const docsDir = path.join(packDir, "documents");
  const files = (await readdir(docsDir)).filter((f) => f.endsWith(".json")).sort();
  const documents = await Promise.all(
    files.map(async (f) => JSON.parse(await readFile(path.join(docsDir, f), "utf8")))
  );
  return { folders, documents };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const manifest = await readJsonIfExists(path.join(options.extractedRoot, "manifest.json"));
  if (!manifest?.packs) {
    throw new Error(`Missing extracted manifest at ${options.extractedRoot}. Run 'npm run unpack' first.`);
  }

  await mkdir(options.compendiumRoot, { recursive: true });
  await mkdir(path.dirname(options.statusPath), { recursive: true });

  const allowlist = await readJsonIfExists(options.allowlistPath, { entries: [] });
  const existingStatus = await readJsonIfExists(options.statusPath, { packs: {} });
  const nextStatus = {
    generatedAt: new Date().toISOString(),
    sourceModuleVersion: manifest.sourceModuleVersion,
    packs: {},
    totals: {
      total: 0,
      done: 0,
      reused_exact: 0,
      reused_needs_review: 0,
      untranslated: 0
    }
  };

  // Generate pack folders translation file (preserving existing if present unless --force).
  const packFoldersPath = path.join(options.compendiumRoot, "dnd-players-handbook._packs-folders.json");
  const existingPackFolders = await readJsonIfExists(packFoldersPath);
  if (!existingPackFolders || options.force) {
    const packFoldersPayload = {
      entries: {
        "Player's Handbook": "Manuale del Giocatore"
      }
    };
    await writeFile(packFoldersPath, `${JSON.stringify(packFoldersPayload, null, 2)}\n`, "utf8");
  }

  const allPackNames = Object.keys(manifest.packs);
  const targetPacks = options.packs ?? allPackNames;

  for (const pack of allPackNames) {
    if (!targetPacks.includes(pack)) {
      if (existingStatus.packs?.[pack]) {
        nextStatus.packs[pack] = existingStatus.packs[pack];
      }
      continue;
    }

    const { folders, documents } = await loadExtractedPack(path.join(options.extractedRoot, pack));
    const refFileName = REFERENCE_PACK_MAP[pack];
    const refPack = refFileName
      ? await readJsonIfExists(path.join(options.referenceCompendiumRoot, refFileName), { entries: {}, folders: {} })
      : { entries: {}, folders: {} };
    const refIndex = buildReferenceIndex(refPack);

    const outPath = path.join(options.compendiumRoot, `dnd-players-handbook.${pack}.json`);
    const existingBabele = await readJsonIfExists(outPath, { folders: {}, entries: {} });
    const prevPackStatus = existingStatus.packs?.[pack]?.entries ?? {};

    const foldersOut = {};
    for (const folder of [...folders].sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""))) {
      if (!folder.name) continue;
      if (!options.force && existingBabele.folders?.[folder.name] && existingBabele.folders[folder.name] !== folder.name) {
        foldersOut[folder.name] = existingBabele.folders[folder.name];
      } else {
        foldersOut[folder.name] = refIndex.folders[folder.name] ?? folder.name;
      }
    }

    const entriesOut = {};
    const statusEntries = {};
    const counts = { total: 0, done: 0, reused_exact: 0, reused_needs_review: 0, untranslated: 0 };

    for (const doc of documents) {
      const id = doc._id;
      const prevEntryStatus = prevPackStatus[id];
      const existingEntry = existingBabele.entries?.[id];

      if (!options.force && prevEntryStatus?.status === "done" && existingEntry) {
        entriesOut[id] = existingEntry;
        statusEntries[id] = prevEntryStatus;
        counts.total += 1;
        counts.done += 1;
        continue;
      }

      const sourceSkeleton = extractSourceEntry(pack, doc);
      let refEntry = refIndex.byId.get(id);
      let matchMode = "id";
      if (!refEntry && pack === "effects" && doc.name) {
        refEntry = refIndex.byName.get(doc.name.toLowerCase());
        if (refEntry) matchMode = "name";
      }

      let classification;
      if (refEntry) {
        const candidateSkeleton = normalizeCandidateValue(pack, sourceSkeleton, refEntry, doc);
        classification = validateAndSanitizeReuse({
          pack,
          id,
          sourceSkeleton,
          candidateSkeleton,
          matchMode,
          allowlist
        });
      } else {
        classification = {
          entry: sourceSkeleton,
          status: "untranslated",
          reasons: []
        };
      }

      entriesOut[id] = classification.entry;
      statusEntries[id] = {
        name: doc.name ?? "",
        status: classification.status,
        ...(classification.reasons.length ? { reasons: classification.reasons } : {})
      };
      counts.total += 1;
      counts[classification.status] += 1;
    }

    const payload = {
      label: PACK_LABELS[pack] ?? pack,
      ...(PACK_MAPPINGS[pack] ? { mapping: PACK_MAPPINGS[pack] } : {}),
      folders: foldersOut,
      entries: entriesOut
    };

    await writeFile(outPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
    nextStatus.packs[pack] = { counts, entries: statusEntries };
  }

  for (const packData of Object.values(nextStatus.packs)) {
    const c = packData.counts ?? {};
    nextStatus.totals.total += c.total ?? 0;
    nextStatus.totals.done += c.done ?? 0;
    nextStatus.totals.reused_exact += c.reused_exact ?? 0;
    nextStatus.totals.reused_needs_review += c.reused_needs_review ?? 0;
    nextStatus.totals.untranslated += c.untranslated ?? 0;
  }

  await writeFile(options.statusPath, `${JSON.stringify(nextStatus, null, 2)}\n`, "utf8");

  for (const pack of allPackNames) {
    const c = nextStatus.packs[pack]?.counts;
    if (!c) continue;
    process.stdout.write(
      `Generated ${pack}: total=${c.total} | done=${c.done} | reused_exact=${c.reused_exact} | reused_needs_review=${c.reused_needs_review} | untranslated=${c.untranslated}\n`
    );
  }
  process.stdout.write(
    `Totals: total=${nextStatus.totals.total}, done=${nextStatus.totals.done}, reused_exact=${nextStatus.totals.reused_exact}, reused_needs_review=${nextStatus.totals.reused_needs_review}, untranslated=${nextStatus.totals.untranslated}\n`
  );
}

main().catch((error) => {
  process.stderr.write(`${error.stack ?? error.message}\n`);
  process.exitCode = 1;
});
