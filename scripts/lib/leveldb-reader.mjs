import { cp, mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { ClassicLevel } from "classic-level";

/**
 * Parse a Foundry LevelDB sublevel key into its collection segments and document ID segments.
 * Examples:
 * - "!folders!abc123" -> { collections: ["folders"], ids: ["abc123"] }
 * - "!journal.pages!jId.pId" -> { collections: ["journal", "pages"], ids: ["jId", "pId"] }
 * - "!actors.items.effects!aId.iId.eId" -> { collections: ["actors", "items", "effects"], ids: ["aId", "iId", "eId"] }
 */
export function parseSublevelKey(key) {
  if (typeof key !== "string" || !key.startsWith("!")) {
    throw new Error(`Unexpected LevelDB key without '!' prefix: ${String(key)}`);
  }
  const secondBang = key.indexOf("!", 1);
  if (secondBang < 2) {
    throw new Error(`Malformed Foundry LevelDB sublevel key: ${key}`);
  }
  const collectionPart = key.slice(1, secondBang);
  const idPart = key.slice(secondBang + 1);
  if (!idPart) {
    throw new Error(`Missing document ID in LevelDB key: ${key}`);
  }
  const collections = collectionPart.split(".").filter(Boolean);
  const ids = idPart.split(".").filter(Boolean);
  if (collections.length !== ids.length || collections.length < 1 || collections.length > 3) {
    throw new Error(`Unsupported LevelDB key structure (${collections.length} collections, ${ids.length} ids): ${key}`);
  }
  return { collections, ids };
}

/**
 * Attach embedded child documents onto a parent object, preserving the order of
 * ID references in parent[fieldName] when present and appending any extra entries.
 */
function attachEmbeddedChildren(parent, fieldName, childrenById) {
  const existing = Array.isArray(parent[fieldName]) ? parent[fieldName] : [];
  const ordered = [];
  const seen = new Set();

  for (const entry of existing) {
    const childId = typeof entry === "string" ? entry : entry?._id;
    if (childId && childrenById.has(childId)) {
      ordered.push(childrenById.get(childId));
      seen.add(childId);
    } else if (entry && typeof entry === "object") {
      ordered.push(entry);
      if (entry._id) seen.add(entry._id);
    }
  }

  for (const [childId, childDoc] of [...childrenById.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    if (!seen.has(childId)) {
      ordered.push(childDoc);
    }
  }

  parent[fieldName] = ordered;
}

/**
 * Read a Foundry LevelDB pack directory via a disposable temporary copy so the
 * source directory is never locked or modified.
 */
export async function readPackFromCopy(sourcePackDir) {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "phb-unpack-"));
  const copyDir = path.join(tempRoot, "pack");

  try {
    await cp(sourcePackDir, copyDir, { recursive: true });
    const db = new ClassicLevel(copyDir, { valueEncoding: "json", createIfMissing: false });
    await db.open();

    const folders = new Map();
    const documents = new Map();
    const twoLevelChildren = [];
    const threeLevelChildren = [];

    try {
      for await (const [key, value] of db.iterator()) {
        const { collections, ids } = parseSublevelKey(key);
        if (collections.length === 1 && collections[0] === "folders") {
          folders.set(ids[0], value);
        } else if (collections.length === 1) {
          documents.set(ids[0], value);
        } else if (collections.length === 2) {
          twoLevelChildren.push({ field: collections[1], parentId: ids[0], childId: ids[1], value });
        } else if (collections.length === 3) {
          threeLevelChildren.push({
            midField: collections[1],
            leafField: collections[2],
            parentId: ids[0],
            midId: ids[1],
            leafId: ids[2],
            value
          });
        }
      }
    } finally {
      await db.close();
    }

    // Group 2-level children by (parentId, field).
    const groupedTwoLevel = new Map();
    for (const item of twoLevelChildren) {
      if (!documents.has(item.parentId)) {
        throw new Error(`Orphan embedded child ${item.field}.${item.childId} for missing parent ${item.parentId}`);
      }
      if (!groupedTwoLevel.has(item.parentId)) groupedTwoLevel.set(item.parentId, new Map());
      const byField = groupedTwoLevel.get(item.parentId);
      if (!byField.has(item.field)) byField.set(item.field, new Map());
      byField.get(item.field).set(item.childId, item.value);
    }

    // Group 3-level children by (parentId, midField, midId, leafField).
    const groupedThreeLevel = new Map();
    for (const item of threeLevelChildren) {
      const midMap = groupedTwoLevel.get(item.parentId)?.get(item.midField);
      if (!midMap || !midMap.has(item.midId)) {
        throw new Error(
          `Orphan nested child ${item.leafField}.${item.leafId} for missing ${item.parentId}.${item.midField}.${item.midId}`
        );
      }
      const key = `${item.parentId}\0${item.midField}\0${item.midId}`;
      if (!groupedThreeLevel.has(key)) groupedThreeLevel.set(key, new Map());
      const byLeaf = groupedThreeLevel.get(key);
      if (!byLeaf.has(item.leafField)) byLeaf.set(item.leafField, new Map());
      byLeaf.get(item.leafField).set(item.leafId, item.value);
    }

    // Attach 3-level children onto their 2-level embedded parents.
    for (const [compositeKey, byLeaf] of groupedThreeLevel.entries()) {
      const [parentId, midField, midId] = compositeKey.split("\0");
      const midDoc = groupedTwoLevel.get(parentId).get(midField).get(midId);
      for (const [leafField, childrenById] of byLeaf.entries()) {
        attachEmbeddedChildren(midDoc, leafField, childrenById);
      }
    }

    // Attach 2-level children onto top-level documents.
    for (const [parentId, byField] of groupedTwoLevel.entries()) {
      const parentDoc = documents.get(parentId);
      for (const [fieldName, childrenById] of byField.entries()) {
        attachEmbeddedChildren(parentDoc, fieldName, childrenById);
      }
    }

    const sortedFolders = [...folders.values()].sort((a, b) => (a._id ?? "").localeCompare(b._id ?? ""));
    const sortedDocuments = [...documents.values()].sort((a, b) => (a._id ?? "").localeCompare(b._id ?? ""));

    return {
      folders: sortedFolders,
      documents: sortedDocuments
    };
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
}
