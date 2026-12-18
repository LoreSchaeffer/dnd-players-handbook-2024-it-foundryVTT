# Architectural Plan: Italian Translation Module for D&D Player's Handbook (2024)

## 0. Hard Constraints & Workspace Boundaries

1. **Strict Language Rule:** All source code, scripts, filenames, JSON keys/metadata, CLI flags, documentation, and code comments MUST be written in **English**. Only localized Italian strings (`lang/it.json`, Babele translation values in `compendium/*.json`, and Italian target columns in `GLOSSARY.md` / `glossary.json`) may be in Italian.
2. **Strict Source Immutability:** `/disk0/foundry/Data/Data/modules/dnd-players-handbook` is strictly **READ-ONLY**. No script or tool may ever create, modify, lock, or delete files inside that directory. All LevelDB reads MUST operate on a disposable copy made in a temporary working directory.
3. **Reference Module Immutability:** `/disk0/phb_translation/example/dnd5e-it-translation-foundryVTT` is strictly **READ-ONLY** reference material.
4. **Target Workspace:** All project files are created inside `/disk0/phb_translation/` (relative path to target PHB module: `../foundry/Data/Data/modules/dnd-players-handbook`).
5. **Runtime Environment:** Node.js `v25.9.0`, npm `11.12.1`; global `fvtt` CLI is not installed.

---

## 1. Module Identity & Compatibility (`module.json`)

### Identity & Metadata
- **Module ID:** `dnd-players-handbook-it`
- **Title:** `Dungeons & Dragons Player's Handbook — Traduzione Italiana`
- **Version:** `0.1.0` (incremented to `1.0.0` once all 9 packs pass validation and in-Foundry verification)
- **Foundry VTT Compatibility:**
  - `minimum`: `"14"`
  - `verified`: `"14"`
- **Entry Points:**
  - `esmodules`: `["scripts/main.mjs"]`
  - `languages`:
    ```json
    [
      {
        "lang": "it",
        "name": "Italiano",
        "path": "lang/it.json"
      }
    ]
    ```

### Relationships & Dependencies
- **Systems:**
  - `dnd5e` (`type: "system"`, `compatibility.minimum: "6.1.0"`) — mirrors `dnd-players-handbook` v3.0.0.
- **Required Modules (`relationships.requires`):**
  - `babele` (`type: "module"`, `compatibility.minimum: "2.9.1"`) — minimum version required for Babele's built-in `structured` and `document` converters (`container: "keyed" | "array"`).
  - `dnd-players-handbook` (`type: "module"`, `compatibility.minimum: "3.0.0"`) — the target premium module being translated.
- **Recommended / Optional Module (`relationships.recommends`):**
  - `dnd5e-it-translation` (`type: "module"`, `compatibility.minimum: "3.1.0"`, `reason: "Provides Italian core dnd5e system localization, shared terminology, and global metric conversion settings."`)
  - **Rationale for `recommends` (not `requires`):** Making `dnd5e-it-translation` recommended rather than hard-required ensures `dnd-players-handbook-it` works seamlessly in both setups:
    1. **Coexistence mode (primary):** Both `dnd5e-it-translation` and `dnd-players-handbook-it` are active; zero duplicate hooks, zero double metric conversion, zero converter name collisions.
    2. **Standalone mode:** Only `dnd-players-handbook`, `babele`, and `dnd-players-handbook-it` are active; all PHB packs still translate and convert to metric cleanly without missing-converter crashes.

### PHB UI Localization (`lang/it.json`)
Inspection of `/disk0/foundry/Data/Data/modules/dnd-players-handbook/lang/en.json` and `scripts/dnd-players-handbook.mjs` shows only 8 UI localization keys (plus our own module setting labels):

| Key | English Source | Proposed Italian (`lang/it.json`) |
| :--- | :--- | :--- |
| `PHB.Title` | `Player's Handbook` | `Manuale del Giocatore` |
| `PHB.JOURNAL.Label` | `Player's Handbook Journal` | `Diario del Manuale del Giocatore` |
| `PHB.JOURNAL.Previous` | `Previous` | `Precedente` |
| `PHB.JOURNAL.Up` | `Up` | `Su` |
| `PHB.JOURNAL.Next` | `Next` | `Successivo` |
| `PHB.SETTING.VERSION.name` | `Last Version` | `Ultima Versione` |
| `PHB.SETTING.VERSION.hint` | `The last version checked against to determine whether to show the changelog.` | `L'ultima versione verificata per determinare se mostrare il registro delle modifiche.` |
| `SOURCE.BOOK.PHB2024` | `Player's Handbook (2024)` | `Manuale del Giocatore (2024)` |

> **Note on `scripts/dnd-players-handbook.mjs`:** PHB registers a custom `PlayersHandbookJournalSheet`, merges `CONFIG.DND5E.rules` / `CONFIG.DND5E.conditionTypes` pointing to `Compendium.dnd-players-handbook.content.JournalEntry...` UUIDs, and declares `flags.dnd5e.spellLists` pointing to `JournalEntryPage` UUIDs in `content`. Because Babele preserves all `_id`s and UUIDs, these features continue working automatically with no monkey-patching required.

---

## 2. Runtime Babele & Metric Integration (`scripts/main.mjs`)

### Directory Layout (Runtime Files)
```text
/disk0/phb_translation/
├── module.json
├── package.json
├── lang/
│   └── it.json
├── scripts/
│   ├── main.mjs                        # Runtime entry point (Foundry esmodule)
│   ├── converters/
│   │   ├── advancement.mjs             # Advancement converter (array + keyed safe)
│   │   ├── journal-page.mjs            # JournalEntryPage text converter + mapping
│   │   └── metric.mjs                  # Idempotent metric conversion (standalone fallback)
│   └── tools/                          # Offline Node.js pipeline scripts (not loaded by Foundry)
│       ├── unpack.mjs
│       ├── generate-babele.mjs
│       ├── validate.mjs
│       └── lib/
│           ├── leveldb-reader.mjs
│           ├── html-invariants.mjs
│           ├── foundry-tokens.mjs
│           ├── residuals.mjs
│           └── glossary.mjs
├── compendium/
│   ├── dnd-players-handbook._packs-folders.json
│   ├── dnd-players-handbook.actors.json
│   ├── dnd-players-handbook.classes.json
│   ├── dnd-players-handbook.content.json
│   ├── dnd-players-handbook.effects.json
│   ├── dnd-players-handbook.equipment.json
│   ├── dnd-players-handbook.feats.json
│   ├── dnd-players-handbook.origins.json
│   ├── dnd-players-handbook.spells.json
│   └── dnd-players-handbook.tables.json
├── config/
│   ├── allowlist.json                  # Approved English/proper-noun/measurement exceptions
│   └── translation-status.json         # Machine-readable progress & reuse-audit tracker
├── glossary/
│   └── glossary.json                   # Synced + PHB-2024-extended canonical Italian glossary
├── GLOSSARY.md                         # Human-readable glossary guide (synced from glossary.json)
├── _extracted/                         # Git-ignored read-only JSON dump of unpacked PHB packs
└── reports/                            # Validation & coverage reports (JSON + Markdown)
```

### Babele Registration (`Hooks.once("init", ...)`)
Babele discovers pack translation files in `dir: "compendium"` by matching `<packageId>.<packName>.json` plus `<packageId>._packs-folders.json`:

```javascript
const MODULE_ID = "dnd-players-handbook-it";
const TARGET_MODULE_ID = "dnd-players-handbook";
const CORE_IT_MODULE_ID = "dnd5e-it-translation";

Hooks.once("init", () => {
  if (typeof Babele === "undefined") return;

  Babele.get().register({
    module: MODULE_ID,
    lang: "it",
    dir: "compendium"
  });
});
```

Files automatically resolved by Babele for `dnd-players-handbook`:
1. `dnd-players-handbook._packs-folders.json` (translates the `"Player's Handbook"` compendium folder label)
2. `dnd-players-handbook.actors.json` (`Actor`)
3. `dnd-players-handbook.classes.json` (`Item`: `class`, `subclass`, `feat`)
4. `dnd-players-handbook.content.json` (`JournalEntry`)
5. `dnd-players-handbook.effects.json` (`ActiveEffect`)
6. `dnd-players-handbook.equipment.json` (`Item`: `weapon`, `equipment`, `consumable`, `tool`, `loot`, `feat`, `container`)
7. `dnd-players-handbook.feats.json` (`Item`: `feat`)
8. `dnd-players-handbook.origins.json` (`Item`: `race`, `background`, `feat`)
9. `dnd-players-handbook.spells.json` (`Item`: `spell`)
10. `dnd-players-handbook.tables.json` (`RollTable`)

### Babele Mappings Strategy per Pack
Based on inspection of `example/dnd5e-it-translation-foundryVTT/compendium/*24.json` (using Babele 2.9+ `structured` and `document` converters):
- **`spells`**: `description`, `materials`, `activities` (`structured`, `keyed` by `_id`: `name`, `chatFlavor`, `description.value`), `effects` (`structured`, `array` by `_id`: `name`, `description`).
- **`equipment`**: `description`, `activities` (`structured`, `keyed` by `_id`: `name`, `chatFlavor`, `description.value`, `roll.name`, `profiles[].name`), `effects` (`structured`, `array` by `_id`), `unidentified` (`structured`, `one`: `name`, `description`).
- **`classes`**, **`origins`**, **`feats`**: `description`, `requirements`, `activities`, `effects`, and `advancement` using our namespaced converter (`phbItAdvancement`) which handles both array and keyed advancement containers transparently across `dnd5e` schema versions.
- **`actors`**: `details` (`alignment`, `type.custom`, `biography.value`), `traits` (`languages.custom`), `effects` (`structured`, `array`), `items` (`document`, `documentType: "Item"`, `fallbackPolicy: "source-first"` with nested `materials`, `requirements`, `activities`, `advancement`), plus `tokenName` / `prototypeToken.name`.
- **`tables`**: Babele default `RollTable` mapping (`name`, `description`, `results`) plus any `activities` if present (verified after unpack).
- **`effects`**: Babele default `ActiveEffect` mapping (`name`, `description`).
- **`content`**: `JournalEntry` pages via `JournalEntryPage` type mapping (`text.content` via `phbItJournalPageText`, plus `system.tooltip`, `system.subclassHeader`, `system.description.value`, `system.description.subclass`).

> Exact field paths for `dnd-players-handbook` v3.0.0 (`dnd5e >= 6.1.0`) will be verified programmatically against `_extracted/` during Step 2 (`generate-babele.mjs`) so no schema drift goes unnoticed.

### Coexistence Strategy with `dnd5e-it-translation`

Inspection of `example/dnd5e-it-translation-foundryVTT/main.js` and `scripts/metric-conversion.mjs` reveals critical interaction details:

1. **Custom Converters — Avoid Name Collisions & Load-Order Races:**
   - `dnd5e-it-translation` registers `italianAdvancement`, `italianJournalPageText`, `weight`, `range`, `movement`, and `token` inside `Hooks.once("init")`.
   - Depending on alphabetical/dependency module load order, `dnd-players-handbook-it`'s `init` hook may run *before* `dnd5e-it-translation`'s `init` hook.
   - **Solution:** Register our own module-namespaced converters unconditionally (`phbItAdvancement`, `phbItJournalPageText`) in `scripts/main.mjs` and reference those names in our `compendium/dnd-players-handbook.*.json` files. This eliminates any load-order dependency while keeping behavior identical to `dnd5e-it-translation`.
   - For the global `JournalEntryPage` type mapping (`Babele.get().registerMapping(...)`): check `const coreItActive = game.modules.get(CORE_IT_MODULE_ID)?.active === true;`.
     - If `coreItActive` is `true`: do **not** overwrite `JournalEntryPage` mapping — `dnd5e-it-translation` already registers the exact same `JournalEntryPage` mapping (`text.content` + `system.tooltip/subclassHeader/description`) globally for all compendia.
     - If `coreItActive` is `false`: register `JournalEntryPage` mapping using `phbItJournalPageText`.

2. **Metric Conversion — Zero Double Conversion:**
   - `dnd5e-it-translation` attaches a **global** `Hooks.on("babele.translateDocumentData", (context) => { if (convertEnabled()) convertBabeleDocumentDimensions(context); })` that converts `Item` `system.range`, `system.target.template`, `system.activities.*.range`, `system.activities.*.target.template`, and embedded `Actor.items` dimensions for **all** Babele-translated compendia (including `dnd-players-handbook`).
   - It also synchronizes `dnd5e`'s native `metricWeightUnits` setting.
   - **Solution:**
     - **When `dnd5e-it-translation` IS active:** `dnd-players-handbook-it` does **NOT** register a duplicate `babele.translateDocumentData` hook, nor a duplicate metric toggle setting. Metric conversion of PHB items/actors is handled automatically by `dnd5e-it-translation`, respecting the user's single world setting (`dnd5e-it-translation.convert`).
     - **When `dnd5e-it-translation` is NOT active:** `dnd-players-handbook-it` registers a world setting `dnd-players-handbook-it.convertMetric` (Boolean, default `true`) and attaches a `babele.translateDocumentData` hook **strictly scoped** to `context.metadata?.packageName === "dnd-players-handbook"` (verified against Babele's context shape), running an identical idempotent converter (`5 ft = 1.5 m`, `1 ft = 0.3 m`, `1 mi = 1.5 km`, `1 lb = 0.5 kg`, no-op if `units` is already `"m"`, `"km"`, or `"kg"`).
   - **Actor Movement/Senses & Item Weight Verification:** After unpacking `_extracted/`, we will check how `dnd-players-handbook` v3.0.0 (`dnd5e >= 6.1.0`) stores `weight`, `movement`, and `senses`, and confirm whether native `dnd5e` v6 metric settings (`metricWeightUnits` / `metricLengthUnits`) handle them natively or if scoped Babele conversion is needed for `actors` / `equipment`.

---

## 3. Unpack Pipeline (`scripts/tools/unpack.mjs`)

### Library Choice for Node.js `v25.9.0`
| Option | Pros | Cons |
| :--- | :--- | :--- |
| **`classic-level` (Recommended)** | Tiny dependency tree; uses ABI-stable N-API prebuilds (clean install on Node v25.9.0); zero Foundry-CLI version coupling; full programmatic control over read-only temp copy and folder/sublevel extraction. | Requires ~70 lines of JS in `lib/leveldb-reader.mjs` to reassemble Foundry sublevel keys (`!folders!`, `!<docType>!`, `!<docType>.<embedded>!`). |
| `@foundryvtt/foundryvtt-cli` | Official `extractPack` helper handles sublevel reassembly automatically. | Heavy dependency tree; uses `classic-level` internally anyway; CLI version must track Foundry v14 LevelDB schema updates. |

**Decision:** Use **`classic-level`** as a local `devDependency` in `package.json`, with a small, well-tested `scripts/tools/lib/leveldb-reader.mjs` that:
1. Discovers all packs from `../foundry/Data/Data/modules/dnd-players-handbook/module.json` (`packs[]`).
2. Copies each pack directory (`packs/<name>`) into a fresh temp directory via `fs.mkdtemp` + `fs.cp` (**never opening LevelDB directly on `/disk0/foundry/...`** so `LOCK`/`LOG` are never touched).
3. Opens the temp copy with `ClassicLevel(..., { valueEncoding: "json" })`, reads all key-value entries, and reassembles Foundry's standard sublevel prefixes:
   - `!folders!<id>` → `folders/<id>.json`
   - `!journal!<id>` + `!journal.pages!<journalId>.<pageId>` → attaches `pages[]` sorted by `sort`
   - `!actors!<id>` + `!actors.items!<actorId>.<itemId>` + `!actors.effects!<actorId>.<effectId>` → attaches `items[]` and `effects[]`
   - `!items!<id>` + `!items.effects!<itemId>.<effectId>` → attaches `effects[]`
   - `!tables!<id>` + `!tables.results!<tableId>.<resultId>` → attaches `results[]`
   - `!effects!<id>` → top-level `ActiveEffect`
4. Writes deterministic, pretty-printed JSON files into `_extracted/<packName>/` (plus `_extracted/manifest.json` summary with counts per pack and document type) and deletes the temp copy in a `finally` block.
5. `_extracted/` is added to `.gitignore` so copyrighted WotC English source text is never committed to git.

---

## 4. Reuse & Skeleton Generation (`scripts/tools/generate-babele.mjs`)

### Leveraging SRD 2024 Translations Safely
Inspection of `example/dnd5e-it-translation-foundryVTT/compendium/*24.json` confirms that many SRD 2024 documents share exact `_id`s with PHB 2024 (e.g., `phbEvilAndGoodPr`, `phbEquipment0000`, `phbeffSilenced00`). However, SRD 2024 text is often abbreviated or links to `Compendium.dnd5e.*24.*` instead of `Compendium.dnd-players-handbook.*`.

#### Pack-to-Reference Mapping
| PHB Pack | Reference File(s) in `example/.../compendium/` |
| :--- | :--- |
| `actors` | `dnd5e.actors24.json` |
| `classes` | `dnd5e.classes24.json` |
| `content` | `dnd5e.content24.json` |
| `effects` | `dnd5e.effects.json` |
| `equipment` | `dnd5e.equipment24.json` |
| `feats` | `dnd5e.feats24.json` |
| `origins` | `dnd5e.origins24.json` |
| `spells` | `dnd5e.spells24.json` |
| `tables` | `dnd5e.tables24.json` |

#### Matching & Verification Rules
For every unpacked PHB document and folder in `_extracted/<pack>/`:
1. **Exact `_id` Match** against the corresponding reference file's `entries` (and for `effects`, fallback exact English `name` match since `dnd5e.effects.json` keys some entries by name).
2. **Source Similarity & Structural Verification** (two layers):
   - **Layer A (English SRD diff, if available):** Compare against the English SRD 2024 source in `example/.../tmp/dnd5e-source-*/packs/` (if present) using normalized text equality. Exact English match → high-confidence reuse candidate.
   - **Layer B (Structural & Token Invariant Check — always runs):** Compare the candidate Italian translation directly against the unpacked PHB English source:
     - HTML tag sequence & attributes match?
     - Foundry enricher targets (`@UUID`, `@Embed`, `&Reference`, `[[...]]`, formulas) match?
     - Embedded child `_id`s (`pages`, `activities`, `effects`, `advancement`, `items`, `results`) match?
   - **UUID Namespace Guard:** If a reused Italian text contains `Compendium.dnd5e.<pack>24.` where the PHB English source has `Compendium.dnd-players-handbook.<pack>.`, **never silently copy the broken `dnd5e` UUID**. Auto-remap ONLY when the exact document `_id` and target match the PHB source token 1:1, and always flag the entry as `status: "reused_needs_review"` with `reason: "uuid-remapped"`.
3. **Classification in `config/translation-status.json`:**
   - `reused_exact`: Matched by `_id`, English source verified identical (when SRD source available), and 0 structural/token diffs.
   - `reused_needs_review`: Matched by `_id` (or name), candidate Italian pre-filled, but flagged with specific diffs (e.g., `html-mismatch`, `token-mismatch`, `srd-english-diff`, `extra-child-ids`, `uuid-remapped`) for human/agent review before marking `done`.
   - `untranslated`: No reference match; skeleton pre-populated with exact PHB English fields (or empty template for missing child keys) ready for batch translation.
   - `done`: Manually translated or reviewed and verified; **protected from overwrite** on re-runs.

#### Incremental Re-Run Safety
- `generate-babele.mjs` loads any existing `compendium/dnd-players-handbook.<pack>.json` and `config/translation-status.json` before writing.
- Entries marked `done` (or `reviewed`) in `translation-status.json` are **preserved verbatim**.
- Only `untranslated` entries, newly added PHB entries (e.g., after a PHB module update), or entries explicitly targeted via `--reset <pack>` / `--force` are regenerated.
- Produces clean, deterministic JSON (2-space indentation, sorted folder/entry keys, top-level `label`, `mapping`, `folders`, `entries`).

---

## 5. Validation & Quality Assurance (`scripts/tools/validate.mjs`)

Ported and adapted from `example/dnd5e-it-translation-foundryVTT/scripts/audit-translations.mjs` and `scripts/lib/{invariants,residuals}.mjs`, operating directly against `_extracted/` (the unpacked PHB source) and `compendium/`:

### Blocking Checks (non-zero exit code)
1. **JSON & Manifest Integrity:**
   - Valid UTF-8 JSON across `module.json`, `lang/it.json`, `compendium/*.json`, `config/*.json`, `glossary/glossary.json`.
   - Babele 2.9+ mapping validation (all `structured` converters specify valid `cardinality` and `container: "keyed" | "array"`; `activities` uses `keyed`).
2. **Coverage & Key Integrity:**
   - Every entry `_id`, folder name, and nested translatable child (`pages`, `activities`, `effects`, `advancement`, `items`, `results`) in `_extracted/` exists in the corresponding Babele file (or is accounted for in `translation-status.json` when running in `--in-progress` mode).
   - No orphan/unknown entry `_id`s that do not exist in `_extracted/`.
3. **HTML Format Preservation (`lib/html-invariants.mjs`):**
   - Balanced HTML tags; zero unclosed/stray tags.
   - Identical tag sequence (`kind`, `name`, `selfClosing`) and identical HTML attributes (`class`, `style`, `data-*`, `href`, `src`, `colspan`, `rowspan`) compared to `_extracted/` source.
4. **Foundry Enricher & Formula Preservation (`lib/foundry-tokens.mjs`):**
   - Exact count, order, and targets of `@UUID[...]`, `@Compendium[...]`, `@Embed[...]`, `&Reference[...]`, `@Check[...]`, `@Save[...]`, `@Damage[...]`, `@Template[...]`, `@Condition[...]`, `[[...]]` inline rolls, slash commands, `{{...}}` Handlebars placeholders, and `@data` formula references. Only visible `{label}` text may be translated.
   - **Cross-module UUID leak check:** Blocking error if any `Compendium.dnd5e.` reference appears where the PHB source uses `Compendium.dnd-players-handbook.`.
5. **Imperial Units & English Residual Detection (`lib/residuals.mjs`):**
   - Blocks leftover imperial units in translated visible prose (`feet`, `foot`, `ft`, `miles`, `mi`, `pounds`, `lbs`, `inches`, plus Italian imperial units `piedi`, `miglia`, `libbre`, `pollici`, excluding allowlisted idioms such as `piede di porco`).
   - Blocks untouched English fields (`sourceVisible === translationVisible`) and high-confidence English residual phrases in entries marked `done`, subject to `config/allowlist.json` (proper nouns, unchanged loanwords like `Halfling`, `Bugbear`, `Tiefling`, `Background`).

### Warning Checks (reported in `reports/validation-report.md` & `.json`)
6. **Glossary Consistency (`lib/glossary.mjs`):**
   - Flags forbidden/deprecated Italian variants documented in `glossary/glossary.json` (e.g., `tiro di salvezza` → `tiro salvezza`, `azione aggiuntiva` → `azione bonus`, `tiro d'attacco` → `tiro per colpire`).
7. **Progress Summary:**
   - Per-pack counts of `done`, `reused_exact`, `reused_needs_review`, `untranslated`, and blocking/warning issue totals.

### CLI Modes
- `npm run unpack` → unpacks PHB packs into `_extracted/`
- `npm run generate` → generates/updates Babele skeletons + `translation-status.json`
- `npm run validate` → validates all packs (supports `--pack <name>`, `--strict` to treat untranslated as blocking, `--report` to emit `reports/validation-report.{json,md}`)
- `npm test` → Node built-in `node --test` unit tests covering converters, LevelDB reader, HTML/Foundry invariants, and metric idempotency.

---

## 6. Translation Execution Roadmap

### Glossary Synchronization Strategy
1. Seed `glossary/glossary.json` from `example/dnd5e-it-translation-foundryVTT/glossary/glossary.json` (currently 77 canonical D&D 5e Italian entries covering abilities, skills, conditions, creature types, sizes, alignments, magic schools, damage types, actions, spell components, combat, effects, and metric units).
2. Extend `glossary/glossary.json` with **PHB 2024–specific terms** (e.g., Weapon Mastery properties — `Cleave`, `Graze`, `Nick`, `Push`, `Sap`, `Slow`, `Topple`, `Vex`; 2024 actions — `Influence`, `Magic`, `Study`, `Utilize`; 2024 terminology — `Emanation`, `D20 Test`, `Heroic Inspiration`, `Origin Feat`, `Species`, `Bloodied`, `Exhaustion` 2024 rules; all 12 classes, 48 subclasses, and core spells).
3. Generate/keep `GLOSSARY.md` synced from `glossary/glossary.json` as the single source of truth so every translation batch adheres to identical Italian terminology.

### Recommended Pack Execution Order & Batch Sizing

Ordered to (a) validate the end-to-end toolchain early on small packs, and (b) finalize all canonical Item/Spell/Class/Feat names **before** translating `content` (JournalEntry handbook chapters) and `actors` (embedded items/spells), ensuring 100% consistent `@UUID{Label}` text across the book:

| Phase | Pack | `.ldb` Size | Strategy & Batch Sizing |
| :---: | :--- | ---: | :--- |
| **1** | `effects` | ~8.5 KB | Full pack in 1 batch. End-to-end smoke test (unpack → generate → translate → validate → load in Foundry). |
| **2** | `tables` | ~52 KB | 1–2 batches. Tabular results; verify RollTable `results` key matching (`range` vs `_id`). |
| **3** | `feats` | ~101 KB | 2–3 batches (~25–30 feats/batch). Locks Origin, General, Fighting Style, and Epic Boon feat names. |
| **4** | `origins` | ~114 KB | 2–3 batches (Species + traits, then Backgrounds). High reuse from `dnd5e.origins24.json`. |
| **5** | `equipment` | ~218 KB | 4–5 batches by folder/category (Weapons + Mastery, Armor, Tools, Adventuring Gear, Mounts/Vehicles, Magic/Consumables). Verifies metric weights/ranges. |
| **6** | `spells` | ~709 KB | ~8–10 batches grouped by spell level (Cantrips, 1st–9th). Very high reuse from `dnd5e.spells24.json`; review diffs carefully for 2024 PHB vs SRD wording. Locks all spell names for classes & journals. |
| **7** | `classes` | ~797 KB | 12 batches (1 batch per Class + its 4 Subclasses + Class/Subclass Features + Advancements). |
| **8** | `actors` | ~1.30 MB | Batched by creature folder/category (~20–30 actors/batch). Reuses finalized Italian names/descriptions for embedded spells, weapons, and features; high overlap with `dnd5e.actors24.json`. |
| **9** | `content` | ~533 KB | Batched by JournalEntry / Chapter (1 chapter or 5–8 dense pages per batch). Translated last so all `@UUID` labels, spell lists, class names, feat names, and rules glossary cross-references are 100% locked. |

### Per-Batch Workflow
1. Inspect batch entries from `_extracted/<pack>/` + current candidate status in `config/translation-status.json`.
2. Translate / review batch into `compendium/dnd-players-handbook.<pack>.json`, converting all prose measurements to metric (`5 ft → 1,5 m`, `1 mi → 1,5 km`, `1 lb → 0,5 kg`) and preserving HTML + Foundry syntax identically.
3. Update `config/translation-status.json` entries to `done` (and add any new canonical terms to `glossary/glossary.json` / `GLOSSARY.md`).
4. Run `npm run validate -- --pack <pack>` — require **0 blocking issues** before moving to the next batch.
5. Periodically verify in Foundry VTT v14 (both with and without `dnd5e-it-translation` enabled) to confirm Babele rendering, JournalEntry sheet navigation, spell lists, and metric conversion.
