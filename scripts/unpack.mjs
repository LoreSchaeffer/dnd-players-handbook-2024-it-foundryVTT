import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { readPackFromCopy } from "./lib/leveldb-reader.mjs";

function parseArgs(argv) {
  const options = {
    sourceRoot: path.resolve(import.meta.dirname, "..", "..", "foundry", "Data", "Data", "modules", "dnd-players-handbook"),
    outputRoot: path.resolve(import.meta.dirname, "..", "_extracted")
  };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--source") options.sourceRoot = path.resolve(argv[++i]);
    else if (argv[i] === "--out") options.outputRoot = path.resolve(argv[++i]);
    else throw new Error(`Unknown CLI option: ${argv[i]}`);
  }
  return options;
}

function summarizeEmbeddedCounts(documents) {
  const counts = {};
  for (const doc of documents) {
    for (const field of ["pages", "items", "effects", "results"]) {
      if (Array.isArray(doc[field]) && doc[field].length > 0) {
        counts[field] = (counts[field] ?? 0) + doc[field].length;
      }
    }
    if (Array.isArray(doc.items)) {
      for (const item of doc.items) {
        if (Array.isArray(item.effects) && item.effects.length > 0) {
          counts["items.effects"] = (counts["items.effects"] ?? 0) + item.effects.length;
        }
      }
    }
  }
  return counts;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const moduleManifestPath = path.join(options.sourceRoot, "module.json");
  const moduleManifest = JSON.parse(await readFile(moduleManifestPath, "utf8"));
  const packs = moduleManifest.packs ?? [];

  if (packs.length === 0) {
    throw new Error(`No packs declared in ${moduleManifestPath}`);
  }

  await rm(options.outputRoot, { recursive: true, force: true });
  await mkdir(options.outputRoot, { recursive: true });

  const manifestSummary = {
    sourceModuleId: moduleManifest.id,
    sourceModuleVersion: moduleManifest.version,
    extractedAt: new Date().toISOString(),
    packs: {}
  };

  for (const pack of packs) {
    const packSourceDir = path.join(options.sourceRoot, pack.path);
    const packOutDir = path.join(options.outputRoot, pack.name);
    const docsOutDir = path.join(packOutDir, "documents");
    await mkdir(docsOutDir, { recursive: true });

    const { folders, documents } = await readPackFromCopy(packSourceDir);

    await writeFile(path.join(packOutDir, "folders.json"), `${JSON.stringify(folders, null, 2)}\n`, "utf8");
    for (const doc of documents) {
      if (!doc._id) {
        throw new Error(`Document in pack '${pack.name}' is missing '_id'`);
      }
      await writeFile(path.join(docsOutDir, `${doc._id}.json`), `${JSON.stringify(doc, null, 2)}\n`, "utf8");
    }

    const embeddedCounts = summarizeEmbeddedCounts(documents);
    manifestSummary.packs[pack.name] = {
      label: pack.label,
      type: pack.type,
      folderCount: folders.length,
      documentCount: documents.length,
      embeddedCounts
    };

    const embeddedLabel = Object.entries(embeddedCounts)
      .map(([k, v]) => `${k}=${v}`)
      .join(", ");
    process.stdout.write(
      `Unpacked ${pack.name} (${pack.type}): ${documents.length} documents, ${folders.length} folders${embeddedLabel ? ` [${embeddedLabel}]` : ""}\n`
    );
  }

  await writeFile(
    path.join(options.outputRoot, "manifest.json"),
    `${JSON.stringify(manifestSummary, null, 2)}\n`,
    "utf8"
  );
  process.stdout.write(`Wrote extraction manifest to ${path.relative(process.cwd(), path.join(options.outputRoot, "manifest.json"))}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.stack ?? error.message}\n`);
  process.exitCode = 1;
});
