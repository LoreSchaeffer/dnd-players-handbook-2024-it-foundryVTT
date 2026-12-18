import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { compareInvariants, detectCrossModuleUuidLeaks } from "./lib/invariants.mjs";
import { collectStringLeaves, extractSourceEntry } from "./lib/pack-schema.mjs";
import { detectResiduals } from "./lib/residuals.mjs";

function parseArgs(argv) {
  const options = {
    root: path.resolve(import.meta.dirname, ".."),
    file: null,
    packs: null,
    strict: false
  };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--file") options.file = path.resolve(argv[++i]);
    else if (argv[i] === "--pack") options.packs = argv[++i].split(",").filter(Boolean);
    else if (argv[i] === "--strict") options.strict = true;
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

function getNestedField(obj, fieldPath) {
  return fieldPath.split(".").reduce((acc, part) => (acc && typeof acc === "object" ? acc[part] : undefined), obj);
}

/**
 * Validate Babele 2.9+ structured and document mapping definitions recursively.
 */
export function validateBabeleMapping(mapping, prefix = "") {
  const issues = [];
  if (!mapping || typeof mapping !== "object") return issues;

  for (const [field, spec] of Object.entries(mapping)) {
    if (!spec || typeof spec !== "object") continue;
    const fieldPath = prefix ? `${prefix}.${field}` : field;
    if (spec.converter === "structured") {
      if (spec.cardinality !== "one" && !["array", "keyed"].includes(spec.container)) {
        issues.push({
          code: "babele-mapping-container",
          severity: "blocking",
          fieldPath,
          message: `Structured mapping '${fieldPath}' requires container 'array' or 'keyed' when cardinality != 'one'`
        });
      }
      if (field === "activities" && spec.container !== "keyed") {
        issues.push({
          code: "babele-mapping-activities",
          severity: "blocking",
          fieldPath,
          message: `Activities mapping '${fieldPath}' must use container 'keyed'`
        });
      }
      if (spec.mapping) {
        issues.push(...validateBabeleMapping(spec.mapping, fieldPath));
      }
    } else if (spec.converter === "document") {
      if (!spec.documentType) {
        issues.push({
          code: "babele-mapping-document-type",
          severity: "blocking",
          fieldPath,
          message: `Document mapping '${fieldPath}' is missing 'documentType'`
        });
      }
      if (spec.mapping) {
        issues.push(...validateBabeleMapping(spec.mapping, fieldPath));
      }
    }
  }
  return issues;
}

/**
 * Validate one Babele compendium payload against unpacked source documents and status metadata.
 */
export function validatePackData({
  pack,
  babeleData,
  sourceDocs,
  sourceFolders = [],
  statusEntries = {},
  allowlist = { entries: [] },
  strict = false
}) {
  const issues = [];

  for (const mappingIssue of validateBabeleMapping(babeleData.mapping)) {
    issues.push({ ...mappingIssue, pack });
  }

  // Check folder coverage.
  const expectedFolders = new Set(sourceFolders.map((f) => f.name).filter(Boolean));
  const actualFolders = babeleData.folders ?? {};
  for (const folderName of expectedFolders) {
    if (!Object.hasOwn(actualFolders, folderName)) {
      issues.push({
        code: "missing-folder",
        severity: "blocking",
        pack,
        fieldPath: `folders.${folderName}`,
        message: `Missing folder key '${folderName}'`
      });
    }
  }

  // Check document coverage and orphan keys.
  const sourceById = new Map(sourceDocs.map((d) => [d._id, d]));
  const entries = babeleData.entries ?? {};

  for (const docId of Object.keys(entries)) {
    if (!sourceById.has(docId)) {
      issues.push({
        code: "orphan-entry",
        severity: "blocking",
        pack,
        id: docId,
        message: `Entry '${docId}' does not exist in unpacked source pack '${pack}'`
      });
    }
  }

  for (const doc of sourceDocs) {
    const id = doc._id;
    const translatedEntry = entries[id];
    if (!translatedEntry || typeof translatedEntry !== "object") {
      issues.push({
        code: "missing-entry",
        severity: "blocking",
        pack,
        id,
        message: `Missing Babele entry for source document '${id}'`
      });
      continue;
    }

    const sourceSkeleton = extractSourceEntry(pack, doc);
    const sourceLeaves = collectStringLeaves(sourceSkeleton);
    const entryStatus = statusEntries[id]?.status ?? "done";

    for (const { fieldPath, value: sourceText } of sourceLeaves) {
      const translatedText = getNestedField(translatedEntry, fieldPath);
      if (typeof translatedText !== "string") {
        issues.push({
          code: "missing-field",
          severity: "blocking",
          pack,
          id,
          fieldPath,
          message: `Missing string field '${fieldPath}'`
        });
        continue;
      }

      const context = { pack, id, fieldPath };
      issues.push(...compareInvariants(sourceText, translatedText, context));
      issues.push(...detectCrossModuleUuidLeaks(sourceText, translatedText, context));

      if (entryStatus === "untranslated" && !strict) {
        continue;
      }

      const residualSeverity =
        entryStatus === "done" || entryStatus === "reused_exact" || strict ? "blocking" : "warning";
      issues.push(
        ...detectResiduals({
          source: sourceText,
          translation: translatedText,
          context,
          allowlist,
          severity: residualSeverity
        })
      );
    }
  }

  return issues;
}

async function readJsonSafe(filePath, issues, label) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    issues.push({
      code: "invalid-json",
      severity: "blocking",
      pack: label,
      message: `Invalid JSON in ${filePath}: ${error.message}`
    });
    return null;
  }
}

async function loadExtractedPack(extractedPackDir) {
  const folders = JSON.parse(await readFile(path.join(extractedPackDir, "folders.json"), "utf8"));
  const docsDir = path.join(extractedPackDir, "documents");
  const files = (await readdir(docsDir)).filter((f) => f.endsWith(".json")).sort();
  const documents = await Promise.all(
    files.map(async (f) => JSON.parse(await readFile(path.join(docsDir, f), "utf8")))
  );
  return { folders, documents };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const globalIssues = [];

  const extractedRoot = path.join(options.root, "_extracted");
  const manifestPath = path.join(extractedRoot, "manifest.json");
  if (!(await exists(manifestPath))) {
    throw new Error(`Missing ${manifestPath}. Run 'npm run unpack' first.`);
  }
  const extractedManifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const statusData = (await exists(path.join(options.root, "config", "translation-status.json")))
    ? await readJsonSafe(path.join(options.root, "config", "translation-status.json"), globalIssues, "status")
    : { packs: {} };
  const allowlist = (await exists(path.join(options.root, "config", "allowlist.json")))
    ? await readJsonSafe(path.join(options.root, "config", "allowlist.json"), globalIssues, "allowlist")
    : { entries: [] };

  let targetPacks = Object.keys(extractedManifest.packs);
  let explicitFile = null;

  if (options.file) {
    const base = path.basename(options.file);
    const match = base.match(/^dnd-players-handbook\.([^.]+)\.json$/);
    if (!match) {
      await readJsonSafe(options.file, globalIssues, base);
      targetPacks = [];
    } else if (match[1] === "_packs-folders") {
      await readJsonSafe(options.file, globalIssues, "_packs-folders");
      targetPacks = [];
    } else {
      targetPacks = [match[1]];
      explicitFile = options.file;
    }
  } else if (options.packs) {
    targetPacks = options.packs;
  } else {
    // Full run also checks module.json, lang/it.json, and _packs-folders.json.
    await readJsonSafe(path.join(options.root, "module.json"), globalIssues, "module.json");
    await readJsonSafe(path.join(options.root, "lang", "it.json"), globalIssues, "lang/it.json");
    await readJsonSafe(
      path.join(options.root, "compendium", "dnd-players-handbook._packs-folders.json"),
      globalIssues,
      "_packs-folders"
    );
  }

  let totalBlocking = globalIssues.filter((i) => i.severity === "blocking").length;
  let totalWarnings = globalIssues.filter((i) => i.severity === "warning").length;

  for (const issue of globalIssues) {
    process.stderr.write(`[${issue.severity.toUpperCase()}] ${issue.pack ?? "global"}: ${issue.message}\n`);
  }

  for (const pack of targetPacks) {
    const filePath = explicitFile ?? path.join(options.root, "compendium", `dnd-players-handbook.${pack}.json`);
    const fileIssues = [];
    const babeleData = await readJsonSafe(filePath, fileIssues, pack);
    let issues = [...fileIssues];

    if (babeleData) {
      const { folders, documents } = await loadExtractedPack(path.join(extractedRoot, pack));
      issues.push(
        ...validatePackData({
          pack,
          babeleData,
          sourceDocs: documents,
          sourceFolders: folders,
          statusEntries: statusData?.packs?.[pack]?.entries ?? {},
          allowlist,
          strict: options.strict
        })
      );
    }

    const blocking = issues.filter((i) => i.severity === "blocking");
    const warnings = issues.filter((i) => i.severity === "warning");
    totalBlocking += blocking.length;
    totalWarnings += warnings.length;

    process.stdout.write(
      `[validate] ${pack.padEnd(10)} entries=${String(Object.keys(babeleData?.entries ?? {}).length).padStart(4)} | blocking=${blocking.length} | warnings=${warnings.length}\n`
    );

    for (const issue of blocking.slice(0, 15)) {
      process.stderr.write(
        `  [BLOCKING] ${issue.pack}/${issue.id ?? "-"} (${issue.fieldPath ?? "-"}) [${issue.code}]: ${issue.message}\n`
      );
    }
    if (blocking.length > 15) {
      process.stderr.write(`  ... and ${blocking.length - 15} more blocking issues in ${pack}\n`);
    }
  }

  process.stdout.write(`Validation complete: ${totalBlocking} blocking, ${totalWarnings} warnings.\n`);
  if (totalBlocking > 0) process.exitCode = 1;
}

if (import.meta.main) {
  main().catch((error) => {
    process.stderr.write(`${error.stack ?? error.message}\n`);
    process.exitCode = 1;
  });
}
