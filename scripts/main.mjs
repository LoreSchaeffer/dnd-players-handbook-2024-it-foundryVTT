import { translateAdvancement } from "./advancement-translation.mjs";
import { journalPageMapping, translateJournalPageText } from "./journal-page-translation.mjs";
import { convertBabeleDocumentDimensions, isPhbTranslationContext } from "./metric-conversion.mjs";

const MODULE_ID = "dnd-players-handbook-it";
const CORE_IT_MODULE_ID = "dnd5e-it-translation";
const CORE_IT_CONVERT_SETTING = "convert";
const CONVERT_METRIC_SETTING = "convertMetric";

function syncSystemMetricSetting(enabled) {
  if (game.settings.settings?.has("dnd5e.metricWeightUnits")) {
    game.settings.set("dnd5e", "metricWeightUnits", enabled);
  }
}

/**
 * Determine whether automatic metric conversion should run for PHB compendiums.
 * When `dnd5e-it-translation` is active, defer to its `convert` setting so both modules
 * share a single user toggle; otherwise read this module's standalone `convertMetric` setting.
 */
export function isMetricConversionEnabled(coreItActive) {
  if (coreItActive) {
    if (game.settings.settings && !game.settings.settings.has(`${CORE_IT_MODULE_ID}.${CORE_IT_CONVERT_SETTING}`)) {
      return true;
    }
    return Boolean(game.settings.get(CORE_IT_MODULE_ID, CORE_IT_CONVERT_SETTING));
  }
  return Boolean(game.settings.get(MODULE_ID, CONVERT_METRIC_SETTING));
}

/**
 * Register Babele sources, converters, mappings, settings, and metric conversion hooks.
 */
export function initializePhbTranslation() {
  const coreItActive = game.modules.get(CORE_IT_MODULE_ID)?.active === true;

  if (typeof Babele !== "undefined") {
    Babele.get().register({
      module: MODULE_ID,
      lang: "it",
      dir: "compendium"
    });

    // Register module-namespaced converters unconditionally to avoid load-order races.
    Babele.get().registerConverters({
      phbItAdvancement: translateAdvancement,
      phbItJournalPageText: translateJournalPageText
    });

    // When `dnd5e-it-translation` is active, leave its global `JournalEntryPage` mapping intact:
    // `dnd-players-handbook.content.json` carries a pack-local `pages` mapping (compendium-local
    // precedence in Babele 2.9+) covering `image.caption` and PHB 2024 `system.description.*` fields.
    if (!coreItActive) {
      Babele.get().registerMapping(journalPageMapping);
    }
  }

  // Only register standalone metric settings when `dnd5e-it-translation` is inactive,
  // avoiding duplicate toggles in Foundry's settings UI.
  if (!coreItActive) {
    game.settings.register(MODULE_ID, CONVERT_METRIC_SETTING, {
      name: "PHB_IT.SETTING.CONVERT_METRIC.name",
      hint: "PHB_IT.SETTING.CONVERT_METRIC.hint",
      scope: "world",
      config: true,
      type: Boolean,
      default: true,
      onChange: (enabled) => syncSystemMetricSetting(Boolean(enabled))
    });

    Hooks.once("ready", () => {
      syncSystemMetricSetting(isMetricConversionEnabled(false));
    });
  }

  // Always run our idempotent metric converter on `dnd-players-handbook` packs so dnd5e 6.1.0
  // fields missed by `dnd5e-it-translation` (reach, object weight, nested movement.speeds and
  // senses.ranges, prototypeToken.sight.range, vehicle keel/beam, species movement/senses,
  // activity teleport) are converted with zero double-conversion.
  Hooks.on("babele.translateDocumentData", (context) => {
    if (!isMetricConversionEnabled(coreItActive)) return;
    if (!isPhbTranslationContext(context)) return;
    convertBabeleDocumentDimensions(context);
  });
}

if (typeof Hooks !== "undefined") {
  Hooks.once("init", initializePhbTranslation);
}
