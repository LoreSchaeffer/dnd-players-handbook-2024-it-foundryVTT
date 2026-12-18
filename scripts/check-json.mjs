#!/usr/bin/env node
/**
 * Validates JSON syntax of every runtime JSON file shipped with the module:
 * module.json, lang/*.json and compendium/*.json.
 *
 * Deliberately independent of _extracted/ (gitignored, unavailable in CI).
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

async function jsonFilesIn(directory) {
  const entries = await readdir(path.join(root, directory));
  return entries.filter(file => file.endsWith(".json")).sort().map(file => `${directory}/${file}`);
}

const files = ["module.json", ...(await jsonFilesIn("lang")), ...(await jsonFilesIn("compendium"))];
let failures = 0;

for (const file of files) {
  try {
    const text = await readFile(path.join(root, file), "utf8");
    if (text.charCodeAt(0) === 0xfeff) throw new Error("file starts with a UTF-8 BOM");
    JSON.parse(text);
    process.stdout.write(`ok   ${file}\n`);
  } catch (error) {
    failures += 1;
    process.stdout.write(`FAIL ${file}: ${error.message}\n`);
  }
}

const manifest = JSON.parse(await readFile(path.join(root, "module.json"), "utf8"));
for (const key of ["id", "title", "version", "compatibility", "url", "manifest", "download"]) {
  if (!manifest[key]) {
    failures += 1;
    process.stdout.write(`FAIL module.json: missing "${key}"\n`);
  }
}

process.stdout.write(`\n${files.length - Math.min(failures, files.length)}/${files.length} JSON files valid, ${failures} problem(s)\n`);
process.exitCode = failures ? 1 : 0;
