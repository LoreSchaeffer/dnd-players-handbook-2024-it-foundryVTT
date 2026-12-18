#!/usr/bin/env node
/**
 * Release builder for the dnd-players-handbook-it Foundry VTT module.
 *
 * Packages ONLY the Foundry runtime files into `dist/module.zip` and writes the
 * release manifest to `dist/module.json`, with `version`, `url`, `manifest` and
 * `download` injected for the target GitHub release.
 *
 * Usage:
 *   node scripts/build-release.mjs [--version 1.2.3 | --tag v1.2.3] [--repo owner/repo] [--output dist]
 *
 * Environment fallbacks (used by GitHub Actions):
 *   RELEASE_TAG        e.g. "v1.2.3" (falls back to GITHUB_REF_NAME when it is a v* tag)
 *   GITHUB_REPOSITORY  e.g. "LoreSchaeffer/dnd-players-handbook-2024-it-foundryVTT"
 *
 * Without flags/env, the version comes from module.json and the repository is
 * derived from module.json `url`.
 *
 * Resulting URLs:
 *   url      = https://github.com/<repo>
 *   manifest = https://github.com/<repo>/releases/latest/download/module.json
 *   download = https://github.com/<repo>/releases/download/v<version>/module.zip
 */
import { mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";

export const DEFAULT_REPOSITORY = "LoreSchaeffer/dnd-players-handbook-2024-it-foundryVTT";

/** Runtime scripts loaded by Foundry (main.mjs and its static imports). */
export const RUNTIME_SCRIPTS = Object.freeze([
  "scripts/main.mjs",
  "scripts/metric-conversion.mjs",
  "scripts/advancement-translation.mjs",
  "scripts/journal-page-translation.mjs"
]);

/** Babele translation files expected in compendium/ (9 packs + folder mapping). */
export const COMPENDIUM_FILES = Object.freeze([
  "compendium/dnd-players-handbook._packs-folders.json",
  "compendium/dnd-players-handbook.actors.json",
  "compendium/dnd-players-handbook.classes.json",
  "compendium/dnd-players-handbook.content.json",
  "compendium/dnd-players-handbook.effects.json",
  "compendium/dnd-players-handbook.equipment.json",
  "compendium/dnd-players-handbook.feats.json",
  "compendium/dnd-players-handbook.origins.json",
  "compendium/dnd-players-handbook.spells.json",
  "compendium/dnd-players-handbook.tables.json"
]);

/** Required runtime files (module.json is generated, not copied). */
export const REQUIRED_FILES = Object.freeze([
  "lang/it.json",
  ...COMPENDIUM_FILES,
  ...RUNTIME_SCRIPTS,
  "README.md"
]);

/** Copied only when present in the repository root. */
export const OPTIONAL_FILES = Object.freeze(["LICENSE"]);

/** Paths that must never end up in the archive (defense in depth). */
const FORBIDDEN_PREFIXES = Object.freeze([
  "_extracted/", "example/", "node_modules/", "tests/", "config/", "tmp/", "dist/",
  ".github/", "scripts/lib/", "scripts/unpack.mjs", "scripts/generate-babele.mjs",
  "scripts/validate.mjs", "scripts/build-release.mjs", "scripts/check-json.mjs",
  "PLAN.md", "GLOSSARY.md"
]);

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const REPO_SLUG = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

export function normalizeVersion(value) {
  if (value == null || value === "") return null;
  const version = String(value).trim().replace(/^v/, "");
  if (!SEMVER.test(version)) {
    throw new Error(`invalid release version "${value}" (expected X.Y.Z or vX.Y.Z)`);
  }
  return version;
}

export function repositoryFromUrl(url) {
  const match = /^https:\/\/github\.com\/([^/]+\/[^/#?]+?)(?:\.git)?\/?$/.exec(url ?? "");
  return match ? match[1] : null;
}

export function releaseUrls(repository, version) {
  if (!REPO_SLUG.test(repository ?? "")) {
    throw new Error(`invalid GitHub repository "${repository}" (expected owner/repo)`);
  }
  const base = `https://github.com/${repository}`;
  return {
    url: base,
    manifest: `${base}/releases/latest/download/module.json`,
    download: `${base}/releases/download/v${version}/module.zip`
  };
}

/** Builds the release manifest object from the source manifest. */
export function buildManifest(source, { version, repository }) {
  const urls = releaseUrls(repository, version);
  const manifest = { ...source, version, ...urls };
  // Keep Foundry's conventional key order: URLs right after the relationships block.
  const { url, manifest: manifestUrl, download, flags, ...rest } = manifest;
  return { ...rest, url, manifest: manifestUrl, download, ...(flags ? { flags } : {}) };
}

// ---------------------------------------------------------------------------
// Minimal, dependency-free ZIP writer (DEFLATE, no ZIP64 — plenty for this module).
// ---------------------------------------------------------------------------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function dosDateTime(date) {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
}

/**
 * @param {{name: string, data: Buffer}[]} entries
 * @param {Date} [date]
 * @returns {Buffer}
 */
export function createZip(entries, date = new Date()) {
  const { time, day } = dosDateTime(date);
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const nameBuffer = Buffer.from(name, "utf8");
    const compressed = deflateRawSync(data, { level: 9 });
    const crc = crc32(data);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4); // version needed
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(8, 8); // DEFLATE
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(day, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuffer.length, 26);
    local.writeUInt16LE(0, 28);
    localParts.push(local, nameBuffer, compressed);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(0x0314, 4); // made by: UNIX, spec 2.0
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(day, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuffer.length, 28);
    central.writeUInt32LE(0, 30); // extra + comment length
    central.writeUInt32LE(0, 34); // disk number + internal attrs
    central.writeUInt32LE((0o100644 << 16) >>> 0, 38); // -rw-r--r--
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, nameBuffer);

    offset += local.length + nameBuffer.length + compressed.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...localParts, ...centralParts, end]);
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------

async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

export async function buildRelease({ root, outputRoot, version: requestedVersion, repository: requestedRepository }) {
  const resolvedRoot = path.resolve(root);
  const resolvedOutput = path.resolve(outputRoot);
  const rootRelativeToOutput = path.relative(resolvedOutput, resolvedRoot);
  if (rootRelativeToOutput === "" || (!rootRelativeToOutput.startsWith("..") && !path.isAbsolute(rootRelativeToOutput))) {
    throw new Error("output directory must not be the repository root or one of its ancestors");
  }

  const source = JSON.parse(await readFile(path.join(resolvedRoot, "module.json"), "utf8"));
  const version = normalizeVersion(requestedVersion) ?? normalizeVersion(source.version);
  const repository = requestedRepository || repositoryFromUrl(source.url) || DEFAULT_REPOSITORY;
  const warnings = [];
  if (version !== source.version) {
    warnings.push(`release version ${version} differs from module.json version ${source.version}; the packaged manifest uses ${version}`);
  }

  // Guard against unexpected extra/missing compendium files.
  const compendiumOnDisk = (await readdir(path.join(resolvedRoot, "compendium")))
    .filter(file => file.endsWith(".json"))
    .map(file => `compendium/${file}`)
    .sort();
  const unexpected = compendiumOnDisk.filter(file => !COMPENDIUM_FILES.includes(file));
  if (unexpected.length) throw new Error(`unexpected compendium files: ${unexpected.join(", ")}`);

  const files = [...REQUIRED_FILES];
  for (const file of OPTIONAL_FILES) {
    if (await exists(path.join(resolvedRoot, file))) files.push(file);
  }

  const manifest = buildManifest(source, { version, repository });
  const manifestText = `${JSON.stringify(manifest, null, 2)}\n`;
  const entries = [{ name: "module.json", data: Buffer.from(manifestText, "utf8") }];

  for (const file of files) {
    if (FORBIDDEN_PREFIXES.some(prefix => file === prefix || file.startsWith(prefix))) {
      throw new Error(`refusing to package non-runtime file: ${file}`);
    }
    const absolute = path.join(resolvedRoot, file);
    if (!(await exists(absolute))) throw new Error(`missing runtime file: ${file}`);
    const data = await readFile(absolute);
    if (file.endsWith(".json")) JSON.parse(data.toString("utf8")); // fail fast on broken JSON
    entries.push({ name: file, data });
  }

  // Every esmodule/language path referenced by the manifest must be shipped.
  const shipped = new Set(entries.map(entry => entry.name));
  const referenced = [...(manifest.esmodules ?? []), ...(manifest.languages ?? []).map(lang => lang.path)];
  const missingRefs = referenced.filter(file => !shipped.has(file));
  if (missingRefs.length) throw new Error(`module.json references files not in the archive: ${missingRefs.join(", ")}`);

  await rm(resolvedOutput, { recursive: true, force: true });
  await mkdir(resolvedOutput, { recursive: true });
  const zipPath = path.join(resolvedOutput, "module.zip");
  const manifestPath = path.join(resolvedOutput, "module.json");
  await writeFile(zipPath, createZip(entries));
  await writeFile(manifestPath, manifestText);

  return {
    version,
    repository,
    manifest: manifest.manifest,
    download: manifest.download,
    files: entries.map(entry => entry.name),
    outputs: [path.relative(resolvedRoot, manifestPath), path.relative(resolvedRoot, zipPath)],
    warnings
  };
}

function parseArguments(argv, env) {
  const options = {};
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    const next = () => {
      const value = argv[++index];
      if (value === undefined) throw new Error(`missing value for ${argument}`);
      return value;
    };
    if (argument === "--version" || argument === "--tag") options.version = next();
    else if (argument === "--repo" || argument === "--repository") options.repository = next();
    else if (argument === "--output") options.outputRoot = next();
    else throw new Error(`unknown argument: ${argument}`);
  }

  const refTag = /^v\d/.test(env.GITHUB_REF_NAME ?? "") ? env.GITHUB_REF_NAME : undefined;
  options.version ??= env.RELEASE_TAG || refTag;
  options.repository ??= env.GITHUB_REPOSITORY;
  options.outputRoot ??= "dist";
  return options;
}

async function main() {
  const root = path.resolve(import.meta.dirname, "..");
  const options = parseArguments(process.argv.slice(2), process.env);
  const result = await buildRelease({ root, ...options, outputRoot: path.resolve(root, options.outputRoot) });
  for (const warning of result.warnings) process.stderr.write(`warning: ${warning}\n`);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    process.stderr.write(`${error.stack ?? error.message}\n`);
    process.exitCode = 1;
  });
}
