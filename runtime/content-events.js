(function attachChessContentEvents(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessContentEvents = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createChessContentEventsModule() {
  "use strict";

  const DEFAULTS = Object.freeze({
    schemaVersion: 1,
    historyLimit: 40,
    maxBeats: 24,
    maxPackEvents: 64,
    maxPackBytes: 262144,
    idPattern: /^[a-z0-9][a-z0-9._-]{1,63}$/i,
    flagPattern: /^[a-z0-9][a-z0-9._-]{1,63}$/i,
    ratingOrder: Object.freeze({ general: 0, suggestive: 1, adult: 2 }),
    beatTypes: Object.freeze(["image", "dialogue", "fx", "sfx", "choice"]),
    fxPresets: Object.freeze(["heartbeatPulse", "scentTrail", "sniffFocus", "vignette"]),
    sfxCues: Object.freeze(["heartbeat", "sniff", "breath", "ui", "vision", "contract", "check", "lose", "win"]),
    resultTypes: Object.freeze(["flag", "sfx", "aiPressure", "aiDifficultySet", "cheatPressure", "clockDelta", "arousalGain", "visionDebuff", "pieceNameCorruption", "advantageReversal"]),
    windows: Object.freeze(["turn", "settlement", "any"]),
    presentations: Object.freeze(["scene", "footrubParallel", "seductionParallel", "advantageReversalInteractive"]),
    packKeys: Object.freeze(["schemaVersion", "id", "label", "contentRating", "enabledByDefault", "events"]),
    definitionKeys: Object.freeze(["id", "rating", "triggers", "window", "presentation", "weight", "chance", "cooldownTurns", "once", "when", "results", "beats"]),
    whenKeys: Object.freeze(["minTurn", "maxTurn", "minAILevel", "maxAILevel", "phases", "flags", "absentFlags"]),
    choiceOptionKeys: Object.freeze(["id", "text", "results", "nextBeat"]),
    beatKeys: Object.freeze({
      image: Object.freeze(["type", "src", "alt", "focalPoint", "durationMs"]),
      dialogue: Object.freeze(["type", "text", "speaker", "durationMs"]),
      fx: Object.freeze(["type", "preset", "intensity", "durationMs"]),
      sfx: Object.freeze(["type", "cue", "durationMs"]),
      choice: Object.freeze(["type", "prompt", "speaker", "options"])
    }),
    resultKeys: Object.freeze({
      flag: Object.freeze(["type", "key", "value"]),
      sfx: Object.freeze(["type", "cue"]),
      aiPressure: Object.freeze(["type", "value"]),
      aiDifficultySet: Object.freeze(["type", "value"]),
      cheatPressure: Object.freeze(["type", "amount"]),
      clockDelta: Object.freeze(["type", "side", "ms"]),
      arousalGain: Object.freeze(["type", "amount", "source", "oncePerTurn"]),
      visionDebuff: Object.freeze(["type", "level", "turns"]),
      pieceNameCorruption: Object.freeze(["type", "level"]),
      advantageReversal: Object.freeze(["type"])
    })
  });

  function requiredFunction(owner, name, group = "content events") {
    const value = owner && owner[name];
    if (typeof value !== "function") throw new TypeError(`${group} requires ${name}()`);
    return value;
  }

  function optionalFunction(owner, name, fallback = () => {}) {
    const value = owner && owner[name];
    return typeof value === "function" ? value : fallback;
  }

  function isPlainObject(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  }

  function hasOnlyKeys(value, allowedKeys) {
    const keys = allowedKeys instanceof Set ? allowedKeys : new Set(allowedKeys || []);
    return isPlainObject(value) && Object.keys(value).every((key) => keys.has(key));
  }

  function createKeySets(schema) {
    return Object.keys(schema).reduce((sets, key) => {
      sets[key] = new Set(schema[key]);
      return sets;
    }, {});
  }

  function containsExecutable(value, seen = new Set()) {
    if (typeof value === "function") return true;
    if (!value || typeof value !== "object") return false;
    if (seen.has(value)) return false;
    seen.add(value);
    return Object.values(value).some((entry) => containsExecutable(entry, seen));
  }

  function safeAssetPath(src) {
    if (typeof src !== "string") return false;
    const value = src.replace(/\\/g, "/");
    if (!value || value.includes("..") || value.includes(":") || value.includes("%") || value.startsWith("/")) return false;
    if (!(value.startsWith("generated-assets/") || value.startsWith("content-assets/"))) return false;
    return /\.(?:avif|jpe?g|png|webp)$/i.test(value);
  }

  function createValidator(options = {}) {
    const supportedLocales = Array.isArray(options.supportedLocales) ? options.supportedLocales.slice() : ["en"];
    const red = options.red || "red";
    const black = options.black || "black";
    const arousalMax = Number.isFinite(options.arousalMax) ? options.arousalMax : 100;
    const activeVisionDebuffLevel = Number.isFinite(options.activeVisionDebuffLevel) ? options.activeVisionDebuffLevel : 1;
    const maxVisionDebuffLevel = Number.isFinite(options.maxVisionDebuffLevel) ? options.maxVisionDebuffLevel : 3;
    const normalizeLocale = typeof options.normalizeLocale === "function" ? options.normalizeLocale : (locale) => locale;
    const beatTypes = new Set(DEFAULTS.beatTypes);
    const fxPresets = new Set(DEFAULTS.fxPresets);
    const sfxCues = new Set(DEFAULTS.sfxCues);
    const resultTypes = new Set(DEFAULTS.resultTypes);
    const windows = new Set(DEFAULTS.windows);
    const presentations = new Set(DEFAULTS.presentations);
    const packKeys = new Set(DEFAULTS.packKeys);
    const definitionKeys = new Set(DEFAULTS.definitionKeys);
    const whenKeys = new Set(DEFAULTS.whenKeys);
    const choiceOptionKeys = new Set(DEFAULTS.choiceOptionKeys);
    const beatKeys = createKeySets(DEFAULTS.beatKeys);
    const resultKeys = createKeySets(DEFAULTS.resultKeys);

    function validLocalizedText(value, maxLength = 600) {
      if (typeof value === "string") return value.length <= maxLength;
      if (!isPlainObject(value)) return false;
      const entries = Object.entries(value);
      return entries.length > 0 && entries.every(([locale, text]) => (
        supportedLocales.includes(locale)
        && typeof text === "string"
        && text.length <= maxLength
      ));
    }

    function validateResult(result) {
      if (!isPlainObject(result) || !resultTypes.has(result.type)) return "unsupported result";
      if (!hasOnlyKeys(result, resultKeys[result.type])) return "unsupported result field";
      if (result.type === "flag") {
        if (typeof result.key !== "string" || !DEFAULTS.flagPattern.test(result.key)) return "invalid flag key";
        if (!["boolean", "number", "string"].includes(typeof result.value)) return "invalid flag value";
        if (typeof result.value === "number" && !Number.isFinite(result.value)) return "invalid numeric flag value";
        if (typeof result.value === "string" && result.value.length > 120) return "flag value too long";
      }
      if (result.type === "sfx" && !sfxCues.has(result.cue)) return "invalid sfx result";
      if (result.type === "aiPressure" && (!Number.isFinite(result.value) || result.value < 1 || result.value > 5)) return "invalid AI pressure result";
      if (result.type === "aiDifficultySet" && (!Number.isInteger(result.value) || result.value < 1 || result.value > 5)) return "invalid AI difficulty result";
      if (result.type === "cheatPressure" && (!Number.isFinite(result.amount) || Math.abs(result.amount) > 5)) return "invalid cheat pressure result";
      if (result.type === "clockDelta" && (![red, black].includes(result.side) || !Number.isFinite(result.ms) || Math.abs(result.ms) > 60000)) return "invalid clock delta result";
      if (result.type === "arousalGain") {
        if (!Number.isInteger(result.amount) || result.amount < 0 || result.amount > arousalMax) return "invalid arousal gain";
        if (result.source !== undefined && (typeof result.source !== "string" || !DEFAULTS.idPattern.test(result.source))) return "invalid arousal source";
        if (result.oncePerTurn !== undefined && typeof result.oncePerTurn !== "boolean") return "invalid arousal once-per-turn flag";
      }
      if (result.type === "visionDebuff") {
        if (!Number.isInteger(result.level) || result.level < activeVisionDebuffLevel || result.level > maxVisionDebuffLevel) return "invalid vision debuff level";
        if (!Number.isInteger(result.turns) || result.turns < 1 || result.turns > 12) return "invalid vision debuff turns";
      }
      if (result.type === "pieceNameCorruption" && (!Number.isInteger(result.level) || result.level < 1 || result.level > 3)) return "invalid piece-name corruption level";
      return "";
    }

    function validateBeat(beat, beatIndex = 0, beatCount = DEFAULTS.maxBeats) {
      if (!isPlainObject(beat) || !beatTypes.has(beat.type)) return "unsupported beat";
      if (!hasOnlyKeys(beat, beatKeys[beat.type])) return "unsupported beat field";
      if (beat.durationMs !== undefined && (!Number.isFinite(beat.durationMs) || beat.durationMs < 300 || beat.durationMs > 12000)) return "invalid beat duration";
      if (beat.type === "image") {
        if (!safeAssetPath(beat.src)) return "unsafe image path";
        if (!validLocalizedText(beat.alt || "", 180)) return "invalid image alt";
        if (beat.focalPoint !== undefined) {
          if (typeof beat.focalPoint !== "string") return "invalid focal point";
          const match = beat.focalPoint.match(/^(\d{1,3})%\s+(\d{1,3})%$/);
          if (!match || Number(match[1]) > 100 || Number(match[2]) > 100) return "invalid focal point";
        }
      }
      if (beat.type === "dialogue" && !validLocalizedText(beat.text)) return "invalid dialogue";
      if ((beat.type === "dialogue" || beat.type === "choice") && beat.speaker !== undefined && !validLocalizedText(beat.speaker, 120)) return "invalid speaker";
      if (beat.type === "fx" && !fxPresets.has(beat.preset)) return "invalid fx preset";
      if (beat.type === "fx" && beat.intensity !== undefined && (!Number.isFinite(beat.intensity) || beat.intensity < 0 || beat.intensity > 1)) return "invalid fx intensity";
      if (beat.type === "sfx" && !sfxCues.has(beat.cue)) return "invalid sfx cue";
      if (beat.type === "choice") {
        if (!validLocalizedText(beat.prompt)) return "invalid choice prompt";
        if (!Array.isArray(beat.options) || beat.options.length < 2 || beat.options.length > 4) return "invalid choice options";
        const optionIds = new Set();
        for (const option of beat.options) {
          if (!hasOnlyKeys(option, choiceOptionKeys)) return "unsupported choice option field";
          if (typeof option.id !== "string" || !DEFAULTS.flagPattern.test(option.id) || optionIds.has(option.id)) return "invalid choice option id";
          optionIds.add(option.id);
          if (!validLocalizedText(option.text, 180)) return "invalid choice option text";
          if (option.results !== undefined) {
            if (!Array.isArray(option.results) || option.results.length > 6) return "invalid choice results";
            const resultError = option.results.map(validateResult).find(Boolean);
            if (resultError) return resultError;
          }
          if (option.nextBeat !== undefined && option.nextBeat !== "end" && (!Number.isInteger(option.nextBeat) || option.nextBeat <= beatIndex || option.nextBeat >= beatCount)) {
            return "next beat must move forward inside the event";
          }
        }
      }
      return "";
    }

    function validateWhen(when) {
      if (when === undefined) return "";
      if (!isPlainObject(when) || containsExecutable(when)) return "invalid event conditions";
      if (Object.keys(when).some((key) => !whenKeys.has(key))) return "unsupported event condition";
      for (const key of ["minTurn", "maxTurn"]) {
        if (when[key] !== undefined && (!Number.isInteger(when[key]) || when[key] < 0 || when[key] > 9999)) return `invalid ${key}`;
      }
      for (const key of ["minAILevel", "maxAILevel"]) {
        if (when[key] !== undefined && (!Number.isInteger(when[key]) || when[key] < 1 || when[key] > 5)) return `invalid ${key}`;
      }
      if (when.minTurn !== undefined && when.maxTurn !== undefined && when.minTurn > when.maxTurn) return "invalid turn range";
      if (when.minAILevel !== undefined && when.maxAILevel !== undefined && when.minAILevel > when.maxAILevel) return "invalid AI level range";
      if (when.phases !== undefined && (!Array.isArray(when.phases) || !when.phases.length || when.phases.length > 12 || when.phases.some((phase) => typeof phase !== "string" || !DEFAULTS.idPattern.test(phase)))) return "invalid phases";
      if (when.flags !== undefined) {
        if (!isPlainObject(when.flags) || Object.keys(when.flags).length > 16) return "invalid required flags";
        for (const [key, value] of Object.entries(when.flags)) {
          if (!DEFAULTS.flagPattern.test(key) || !["boolean", "number", "string"].includes(typeof value) || typeof value === "number" && !Number.isFinite(value)) return "invalid required flag";
        }
      }
      if (when.absentFlags !== undefined && (!Array.isArray(when.absentFlags) || when.absentFlags.length > 16 || when.absentFlags.some((key) => typeof key !== "string" || !DEFAULTS.flagPattern.test(key)))) return "invalid absent flags";
      return "";
    }

    function validateDefinition(event, packId) {
      if (!isPlainObject(event) || containsExecutable(event)) return { ok: false, error: "event must be declarative data" };
      if (!hasOnlyKeys(event, definitionKeys)) return { ok: false, error: "unsupported event field" };
      if (typeof event.id !== "string" || !DEFAULTS.idPattern.test(event.id)) return { ok: false, error: "invalid event id" };
      if (typeof event.rating !== "string" || !Object.prototype.hasOwnProperty.call(DEFAULTS.ratingOrder, event.rating)) return { ok: false, error: "invalid content rating" };
      if (!Array.isArray(event.triggers) || !event.triggers.length || event.triggers.length > 16 || event.triggers.some((trigger) => typeof trigger !== "string" || !DEFAULTS.idPattern.test(trigger))) return { ok: false, error: "invalid event triggers" };
      if ((event.window !== undefined && typeof event.window !== "string") || !windows.has(event.window || "turn")) return { ok: false, error: "invalid event window" };
      if ((event.presentation !== undefined && typeof event.presentation !== "string") || !presentations.has(event.presentation || "scene")) return { ok: false, error: "invalid event presentation" };
      if (!Number.isFinite(event.weight) || event.weight < 0 || event.weight > 100) return { ok: false, error: "invalid event weight" };
      if (event.chance !== undefined && (!Number.isFinite(event.chance) || event.chance < 0 || event.chance > 1)) return { ok: false, error: "invalid event chance" };
      if (event.once !== undefined && typeof event.once !== "boolean") return { ok: false, error: "invalid once flag" };
      const whenError = validateWhen(event.when);
      if (whenError) return { ok: false, error: whenError };
      if (event.cooldownTurns !== undefined && (!Number.isInteger(event.cooldownTurns) || event.cooldownTurns < 0 || event.cooldownTurns > 999)) return { ok: false, error: "invalid cooldown" };
      if (event.results !== undefined) {
        if (!Array.isArray(event.results) || event.results.length > 6) return { ok: false, error: "invalid event results" };
        const resultError = event.results.map(validateResult).find(Boolean);
        if (resultError) return { ok: false, error: resultError };
      }
      if (!Array.isArray(event.beats) || !event.beats.length || event.beats.length > DEFAULTS.maxBeats) return { ok: false, error: "invalid beat count" };
      const beatError = event.beats.map((beat, index) => validateBeat(beat, index, event.beats.length)).find(Boolean);
      if (beatError) return { ok: false, error: beatError };
      let normalized;
      try {
        normalized = JSON.parse(JSON.stringify(event));
      } catch (error) {
        return { ok: false, error: "event is not serializable" };
      }
      normalized.packId = packId;
      normalized.window = normalized.window || "turn";
      normalized.presentation = normalized.presentation || "scene";
      normalized.cooldownTurns = normalized.cooldownTurns || 0;
      normalized.chance = normalized.chance === undefined ? 1 : normalized.chance;
      normalized.once = Boolean(normalized.once);
      return { ok: true, event: normalized };
    }

    function initializePacks(input) {
      const packs = Array.isArray(input) ? input : [];
      const registry = [];
      const errors = [];
      const eventIds = new Set();
      const packIds = new Set();
      const packState = {};
      packs.forEach((pack, packIndex) => {
        let serializedBytes = Infinity;
        try {
          serializedBytes = JSON.stringify(pack).length * 2;
        } catch (error) {}
        if (!isPlainObject(pack) || !hasOnlyKeys(pack, packKeys) || pack.schemaVersion !== DEFAULTS.schemaVersion || typeof pack.id !== "string" || !DEFAULTS.idPattern.test(pack.id) || !Array.isArray(pack.events) || pack.events.length > DEFAULTS.maxPackEvents || serializedBytes > DEFAULTS.maxPackBytes || (pack.enabledByDefault !== undefined && typeof pack.enabledByDefault !== "boolean") || (pack.label !== undefined && !validLocalizedText(pack.label, 120)) || (pack.contentRating !== undefined && typeof pack.contentRating !== "string") || !Object.prototype.hasOwnProperty.call(DEFAULTS.ratingOrder, pack.contentRating || "general")) {
          errors.push({ pack: String(pack && pack.id || packIndex), error: "invalid pack" });
          return;
        }
        if (packIds.has(pack.id)) {
          errors.push({ pack: pack.id, error: "duplicate pack id" });
          return;
        }
        packIds.add(pack.id);
        const packRating = pack.contentRating || "general";
        packState[pack.id] = { enabled: Boolean(pack.enabledByDefault), rating: packRating };
        pack.events.forEach((event) => {
          const validation = validateDefinition(event, pack.id);
          if (!validation.ok) {
            errors.push({ pack: pack.id, event: String(event && event.id || "unknown"), error: validation.error });
            return;
          }
          if (eventIds.has(validation.event.id)) {
            errors.push({ pack: pack.id, event: validation.event.id, error: "duplicate event id" });
            return;
          }
          eventIds.add(validation.event.id);
          validation.event.effectiveRating = DEFAULTS.ratingOrder[packRating] > DEFAULTS.ratingOrder[validation.event.rating] ? packRating : validation.event.rating;
          registry.push(validation.event);
        });
      });
      return { registry, packs: packState, errors };
    }

    function localizationReadiness(registry, validationErrors, locale = "en") {
      const targetLocale = normalizeLocale(locale);
      const missing = [];
      const requireLocale = (eventId, field, value) => {
        if (!isPlainObject(value) || typeof value[targetLocale] !== "string" || !value[targetLocale].trim()) missing.push({ eventId, field, locale: targetLocale });
      };
      (Array.isArray(registry) ? registry : []).forEach((event) => {
        event.beats.forEach((beat, beatIndex) => {
          const prefix = `beats.${beatIndex}`;
          if (beat.type === "image") requireLocale(event.id, `${prefix}.alt`, beat.alt);
          if (beat.type === "dialogue") {
            requireLocale(event.id, `${prefix}.text`, beat.text);
            if (beat.speaker !== undefined) requireLocale(event.id, `${prefix}.speaker`, beat.speaker);
          }
          if (beat.type === "choice") {
            requireLocale(event.id, `${prefix}.prompt`, beat.prompt);
            if (beat.speaker !== undefined) requireLocale(event.id, `${prefix}.speaker`, beat.speaker);
            beat.options.forEach((option, optionIndex) => requireLocale(event.id, `${prefix}.options.${optionIndex}.text`, option.text));
          }
        });
      });
      const errors = Array.isArray(validationErrors) ? validationErrors.slice() : [];
      return { pass: missing.length === 0 && errors.length === 0, locale: targetLocale, missing, validationErrors: errors };
    }

    return Object.freeze({
      initializePacks,
      localizationReadiness,
      validLocalizedText,
      validateBeat,
      validateDefinition,
      validateResult,
      validateWhen
    });
  }

  function createController(options = {}) {
    const getState = requiredFunction(options, "getState");
    const catalog = options.catalog || {};
    const rules = options.rules || {};
    const environment = options.environment || {};
    const view = options.view || {};
    const flow = options.flow || {};
    const results = options.results || {};
    const director = options.director || {};
    const presentations = options.presentations || {};
    const validator = options.validator || createValidator(options.validation);
    const getPacks = requiredFunction(catalog, "getPacks", "content catalog");
    const localize = requiredFunction(catalog, "localize", "content catalog");
    const normalizeLocale = optionalFunction(catalog, "normalizeLocale", (locale) => locale);
    const getLocale = requiredFunction(catalog, "getLocale", "content catalog");
    const defaultSpeaker = optionalFunction(catalog, "defaultSpeaker", () => "");
    const progressText = optionalFunction(catalog, "progressText", (current, total) => `${current}/${total}`);
    const currentTurnIndex = requiredFunction(rules, "currentTurnIndex", "content rules");
    const getTurn = requiredFunction(rules, "getTurn", "content rules");
    const isGameOver = requiredFunction(rules, "isGameOver", "content rules");
    const getPhase = requiredFunction(rules, "getPhase", "content rules");
    const getAILevel = requiredFunction(rules, "getAILevel", "content rules");
    const interactionBlocked = requiredFunction(rules, "interactionBlocked", "content rules");
    const contentAllowed = optionalFunction(rules, "contentAllowed", () => true);
    const featureEnabled = requiredFunction(rules, "featureEnabled", "content rules");
    const featureGateBypassed = requiredFunction(rules, "featureGateBypassed", "content rules");
    const red = rules.red || "red";
    const black = rules.black || "black";
    const now = requiredFunction(environment, "now", "content environment");
    const random = requiredFunction(environment, "random", "content environment");
    const visibilityState = requiredFunction(environment, "visibilityState", "content environment");
    const setTimeoutFn = requiredFunction(environment, "setTimeout", "content environment");
    const clearTimeoutFn = requiredFunction(environment, "clearTimeout", "content environment");
    const captureFocus = optionalFunction(view, "captureFocus", () => null);
    const restoreFocus = optionalFunction(view, "restoreFocus");
    const openView = optionalFunction(view, "open");
    const closeView = optionalFunction(view, "close");
    const suspendView = optionalFunction(view, "suspend");
    const resumeView = optionalFunction(view, "resume");
    const renderView = requiredFunction(view, "renderBeat", "content view");
    const resetFX = optionalFunction(view, "resetFX");
    const releaseImage = optionalFunction(view, "releaseImage");
    const focusPrimary = optionalFunction(view, "focusPrimary");
    const cancelAI = optionalFunction(flow, "cancelAI");
    const pauseClock = optionalFunction(flow, "pauseClock", () => true);
    const resumeClock = optionalFunction(flow, "resumeClock");
    const clockPausedForContent = optionalFunction(flow, "clockPausedForContent", () => false);
    const scheduleAI = optionalFunction(flow, "scheduleAI");
    const resumeFalseOpening = optionalFunction(flow, "resumeFalseOpening");
    const scheduleWarmup = optionalFunction(flow, "scheduleWarmup");
    const setDialogueLine = optionalFunction(results, "setDialogueLine");
    const setDialogueState = optionalFunction(results, "setDialogueState");
    const playSound = optionalFunction(results, "playSound");
    const finalizeDispatch = optionalFunction(director, "finalize");
    const abandonDispatch = optionalFunction(director, "abandon");
    const startParallel = optionalFunction(presentations, "startParallel", () => false);
    const startAdvantage = optionalFunction(presentations, "startAdvantage", () => false);

    function state() {
      const value = getState();
      if (!value || typeof value !== "object") throw new TypeError("content getState() must return the contentEvents state object");
      return value;
    }

    function initialize() {
      const initialized = validator.initializePacks(getPacks());
      const target = state();
      target.registry = initialized.registry;
      target.packs = initialized.packs;
      target.validationErrors = initialized.errors;
      return { packs: Object.keys(initialized.packs).length, events: initialized.registry.length, errors: initialized.errors.slice() };
    }

    function setPackEnabled(packId, enabled) {
      const pack = state().packs[packId];
      if (!pack) return false;
      pack.enabled = Boolean(enabled);
      return pack.enabled;
    }

    function ratingAllowed(event) {
      const rating = event && (event.effectiveRating || event.rating);
      const target = state();
      if (!event || !Object.prototype.hasOwnProperty.call(DEFAULTS.ratingOrder, rating)) return false;
      return DEFAULTS.ratingOrder[rating] <= DEFAULTS.ratingOrder[target.allowedRating];
    }

    function windowAvailable(event, eventOptions = {}) {
      if (!event || interactionBlocked() || visibilityState() === "hidden") return false;
      if (eventOptions.forceWindow) return true;
      if (event.window === "settlement") return isGameOver();
      if (event.window === "any") return true;
      return !isGameOver() && getTurn() === red;
    }

    function conditionsMet(event) {
      const when = event && event.when;
      if (!when) return true;
      const turn = currentTurnIndex();
      const target = state();
      if (when.minTurn !== undefined && turn < when.minTurn) return false;
      if (when.maxTurn !== undefined && turn > when.maxTurn) return false;
      if (when.minAILevel !== undefined && getAILevel() < when.minAILevel) return false;
      if (when.maxAILevel !== undefined && getAILevel() > when.maxAILevel) return false;
      if (when.phases && !when.phases.includes(getPhase())) return false;
      if (when.flags && Object.entries(when.flags).some(([key, value]) => target.flags[key] !== value)) return false;
      if (when.absentFlags && when.absentFlags.some((key) => Object.prototype.hasOwnProperty.call(target.flags, key))) return false;
      return true;
    }

    function eligible(event, eventOptions = {}) {
      // Authored stage eligibility applies to every route, including dispatch()
      // and forced starts. Force can bypass timing, never editorial approval.
      try { if (contentAllowed(event) !== true) return false; }
      catch (_error) { return false; }
      if (!event || !ratingAllowed(event) || !windowAvailable(event, eventOptions) || (!eventOptions.force && !conditionsMet(event))) return false;
      const target = state();
      const pack = target.packs[event.packId];
      if (!eventOptions.force && (!pack || !pack.enabled || event.weight <= 0)) return false;
      if (!eventOptions.force && event.once && target.completed[event.id]) return false;
      const nextTurn = Number(target.cooldowns[event.id]) || 0;
      return eventOptions.force || currentTurnIndex() >= nextTurn;
    }

    function byId(eventId) {
      return state().registry.find((event) => event.id === eventId) || null;
    }

    function recordHistory(entry) {
      const target = state();
      target.history.push({ at: now(), turn: currentTurnIndex(), ...entry });
      if (target.history.length > DEFAULTS.historyLimit) target.history.splice(0, target.history.length - DEFAULTS.historyLimit);
    }

    function clearTimer() {
      const target = state();
      if (target.timer === null || target.timer === undefined) return false;
      clearTimeoutFn(target.timer);
      target.timer = null;
      return true;
    }

    function scheduleAdvance(durationMs, scheduleOptions = {}) {
      clearTimer();
      const requested = Number(durationMs);
      const delay = scheduleOptions.exact
        ? Math.max(0, Math.min(12000, Number.isFinite(requested) ? requested : 0))
        : Math.max(300, Math.min(12000, Number.isFinite(requested) ? requested : 0));
      const target = state();
      if (target.active) target.active.advanceAt = now() + delay;
      const activeId = target.active && target.active.id;
      const beatIndex = target.active && target.active.index;
      const handle = setTimeoutFn(() => {
        const current = state();
        if (current.timer !== handle) return;
        current.timer = null;
        if (!current.active || current.active.id !== activeId || current.active.index !== beatIndex) return;
        advance();
      }, delay);
      target.timer = handle;
      return handle;
    }

    function viewModel(event, beat, active, resumeOffsetMs = 0) {
      return {
        eventId: event.id,
        index: active.index,
        total: event.beats.length,
        progressText: progressText(active.index + 1, event.beats.length),
        image: active.imageSrc ? {
          src: active.imageSrc,
          alt: localize(active.imageAltSource),
          focalPoint: active.imageFocalPoint
        } : null,
        dialogue: active.dialogueText,
        speaker: active.speaker,
        choices: beat.type === "choice" ? beat.options.map((option) => ({ id: option.id, text: localize(option.text) })) : [],
        canAdvance: beat.type !== "choice",
        fx: beat.type === "fx" ? {
          preset: beat.preset,
          intensity: Math.max(0, Math.min(1, Number(beat.intensity) || 0.5)),
          resumeOffsetMs: Number.isFinite(Number(resumeOffsetMs)) ? Number(resumeOffsetMs) : 0
        } : null
      };
    }

    function render(options = {}) {
      const target = state();
      const active = target.active;
      const event = active ? byId(active.id) : null;
      if (!active || !event) return false;
      const beat = event.beats[active.index];
      if (!beat) return complete("exhausted");
      const firstApplication = active.appliedBeatIndex !== active.index;
      if (firstApplication) {
        clearTimer();
        resetFX();
      }
      if (beat.type === "image") {
        active.imageSrc = beat.src;
        active.imageAltSource = beat.alt || "";
        active.imageFocalPoint = beat.focalPoint || "50% 40%";
      }
      if (beat.type === "dialogue") {
        active.dialogueSource = beat.text;
        active.speakerSource = beat.speaker || "";
        active.hasDialogue = true;
        if (firstApplication) setDialogueLine(localize(active.dialogueSource), "contentEvent");
      }
      if (beat.type === "choice") {
        active.dialogueSource = beat.prompt;
        active.hasDialogue = true;
        if (beat.speaker) active.speakerSource = beat.speaker;
      }
      if (beat.type === "sfx" && firstApplication) playSound(beat.cue);
      active.appliedBeatIndex = active.index;
      active.dialogueText = localize(active.dialogueSource);
      active.speaker = localize(active.speakerSource) || defaultSpeaker();
      if (active.hasDialogue) setDialogueState(active.dialogueText);
      const renderResult = renderView(viewModel(event, beat, active, options.resumeOffsetMs));
      if (beat.type === "choice" && (firstApplication || renderResult === true || renderResult && (renderResult.choicesChanged || renderResult.choiceControlsChanged))) focusPrimary();
      if (firstApplication && beat.type !== "choice" && beat.durationMs) scheduleAdvance(beat.durationMs);
      return true;
    }

    function start(eventOrId, context = {}, startOptions = {}) {
      const event = typeof eventOrId === "string" ? byId(eventOrId) : eventOrId;
      if (!eligible(event, startOptions)) return false;
      if (event.presentation === "footrubParallel" || event.presentation === "seductionParallel") return startParallel(event, context);
      if (event.presentation === "advantageReversalInteractive") return startAdvantage(event, context);
      cancelAI();
      if (!isGameOver() && !pauseClock("contentEvent")) return false;
      const target = state();
      target.focusRestore = captureFocus();
      target.active = {
        id: event.id,
        packId: event.packId,
        index: 0,
        appliedBeatIndex: -1,
        startedAt: now(),
        advanceAt: 0,
        remainingMs: 0,
        suspended: false,
        trigger: String(context.trigger || "manual"),
        context: { ...context },
        imageSrc: "",
        imageAltSource: "",
        imageFocalPoint: "50% 40%",
        dialogueSource: "",
        speakerSource: "",
        hasDialogue: false,
        dialogueText: "",
        speaker: "",
        committed: false,
        commitReason: "",
        appliedResults: []
      };
      openView();
      recordHistory({ type: "start", eventId: event.id, trigger: target.active.trigger });
      render();
      focusPrimary();
      return true;
    }

    function suspend() {
      const target = state();
      const active = target.active;
      if (!active || active.suspended) return false;
      const event = byId(active.id);
      const beat = event && event.beats[active.index];
      active.remainingMs = target.timer && active.advanceAt ? Math.max(0, active.advanceAt - now()) : 0;
      active.resumeFX = Boolean(beat && beat.type === "fx");
      active.suspended = true;
      clearTimer();
      resetFX();
      releaseImage();
      suspendView();
      recordHistory({ type: "suspend", eventId: active.id, reason: "visibility" });
      return true;
    }

    function resume() {
      const target = state();
      const active = target.active;
      if (!active || !active.suspended || visibilityState() === "hidden") return false;
      const event = byId(active.id);
      const beat = event && event.beats[active.index];
      active.suspended = false;
      resumeView();
      const remainingMs = Math.max(0, Number(active.remainingMs) || 0);
      const resumeOffsetMs = active.resumeFX && beat && beat.type === "fx" ? -Math.max(0, (Number(beat.durationMs) || 0) - remainingMs) : 0;
      render({ resumeOffsetMs });
      focusPrimary();
      active.resumeFX = false;
      active.remainingMs = 0;
      if (beat && beat.type !== "choice" && beat.durationMs) scheduleAdvance(remainingMs, { exact: true });
      recordHistory({ type: "resume", eventId: active.id, reason: "visibility" });
      return true;
    }

    function advance() {
      const target = state();
      const active = target.active;
      const event = active ? byId(active.id) : null;
      if (!active || !event) return false;
      clearTimer();
      if (active.index + 1 >= event.beats.length) return complete("complete");
      active.index += 1;
      active.appliedBeatIndex = -1;
      return render();
    }

    function applyResult(result, resultOptions = {}) {
      if (validator.validateResult(result)) return false;
      const active = state().active;
      const eventId = typeof resultOptions.eventId === "string" ? resultOptions.eventId : active && active.id || "";
      const context = resultOptions.context && typeof resultOptions.context === "object" ? resultOptions.context : active && active.context ? active.context : {};
      if (result.type === "flag") state().flags[result.key] = result.value;
      if (result.type === "sfx") playSound(result.cue);
      if (result.type === "aiPressure") optionalFunction(results, "setAIPressure")(result.value);
      if (result.type === "aiDifficultySet") optionalFunction(results, "setAIDifficulty")(result.value);
      if (result.type === "cheatPressure") optionalFunction(results, "adjustCheatPressure")(result.amount, "contentEvent");
      if (result.type === "clockDelta") optionalFunction(results, "adjustClock")(result.side, result.ms);
      if (result.type === "arousalGain") optionalFunction(results, "gainArousal")(result.amount, result.source || eventId || "scene", { oncePerTurnKey: result.oncePerTurn ? result.source || eventId || "scene" : "" });
      if (result.type === "visionDebuff") return optionalFunction(results, "applyVisionDebuff", () => false)(result.level, result.turns, context);
      if (result.type === "pieceNameCorruption") return optionalFunction(results, "applyPieceNameCorruption", () => false)(result.level, eventId || "contentEvent", context);
      if (result.type === "advantageReversal") return Boolean(optionalFunction(results, "commitAdvantageReversal", () => false)(context));
      return true;
    }

    function commitResults(event, reason = "complete") {
      const active = state().active;
      if (!active || !event || active.id !== event.id || active.committed) return false;
      active.committed = true;
      active.commitReason = reason;
      active.appliedResults = (event.results || []).reduce((applied, result) => {
        if (applyResult(result)) applied.push(result.type);
        return applied;
      }, []);
      finalizeDispatch(event, reason, active.appliedResults);
      return true;
    }

    function resolveChoice(optionId) {
      const active = state().active;
      const event = active ? byId(active.id) : null;
      const beat = event && event.beats[active.index];
      if (!active || !event || !beat || beat.type !== "choice") return false;
      const option = beat.options.find((candidate) => candidate.id === optionId);
      if (!option) return false;
      (option.results || []).forEach((result) => applyResult(result));
      recordHistory({ type: "choice", eventId: event.id, optionId: option.id });
      if (option.nextBeat === "end") return complete("choice");
      if (Number.isInteger(option.nextBeat) && option.nextBeat < event.beats.length) {
        active.index = option.nextBeat;
        active.appliedBeatIndex = -1;
        return render();
      }
      return advance();
    }

    function complete(reason = "complete") {
      const target = state();
      const active = target.active;
      const event = active ? byId(active.id) : null;
      if (!active || !event) return false;
      commitResults(event, reason);
      target.completed[event.id] = (Number(target.completed[event.id]) || 0) + 1;
      target.cooldowns[event.id] = currentTurnIndex() + (Number(event.cooldownTurns) || 0);
      recordHistory({ type: "complete", eventId: event.id, reason, committedResults: active.appliedResults.slice() });
      return dispose(reason);
    }

    function skip(reason = "skip") {
      const target = state();
      const active = target.active;
      const event = active ? byId(active.id) : null;
      if (!active || !event) return false;
      commitResults(event, reason);
      target.cooldowns[event.id] = currentTurnIndex() + Math.max(1, Number(event.cooldownTurns) || 0);
      if (event.once) target.completed[event.id] = (Number(target.completed[event.id]) || 0) + 1;
      recordHistory({ type: "skip", eventId: event.id, reason, committedResults: active.appliedResults.slice() });
      return dispose(reason);
    }

    function dispose(reason = "skip") {
      const target = state();
      const active = target.active;
      clearTimer();
      if (active && !active.committed) abandonDispatch(active.id, reason);
      if (active && !["complete", "exhausted", "choice", "skip", "escape"].includes(reason)) recordHistory({ type: "dispose", eventId: active.id, reason });
      target.active = null;
      resetFX();
      releaseImage();
      closeView({ restoreCapturedFocus: false });
      const focusRestore = target.focusRestore;
      target.focusRestore = null;
      if (visibilityState() !== "hidden") restoreFocus(focusRestore);
      if (clockPausedForContent() && !isGameOver()) resumeClock("contentEvent");
      if (!isGameOver() && getTurn() === black && !interactionBlocked()) scheduleAI();
      resumeFalseOpening();
      if (!interactionBlocked()) scheduleWarmup();
      return Boolean(active);
    }

    function maybeTrigger(trigger, context = {}) {
      if (!featureEnabled("contentEvents") && !featureGateBypassed(context)) return false;
      const candidates = state().registry.filter((event) => event.triggers.includes(trigger) && eligible(event) && random() < event.chance);
      const totalWeight = candidates.reduce((sum, event) => sum + event.weight, 0);
      if (!candidates.length || totalWeight <= 0) return false;
      let roll = random() * totalWeight;
      const selected = candidates.find((event) => {
        roll -= event.weight;
        return roll <= 0;
      }) || candidates[candidates.length - 1];
      return start(selected, { ...context, trigger });
    }

    function snapshot() {
      const target = state();
      return {
        packs: Object.entries(target.packs).reduce((packs, [id, pack]) => {
          packs[id] = { ...pack };
          return packs;
        }, {}),
        registeredEvents: target.registry.map((event) => ({ id: event.id, packId: event.packId, rating: event.rating, effectiveRating: event.effectiveRating, beats: event.beats.length })),
        active: target.active ? { ...target.active, context: { ...target.active.context } } : null,
        allowedRating: target.allowedRating,
        completed: { ...target.completed },
        cooldowns: { ...target.cooldowns },
        flags: { ...target.flags },
        history: target.history.slice(),
        validationErrors: target.validationErrors.slice()
      };
    }

    function localizationReadiness(locale = "en") {
      const target = state();
      return validator.localizationReadiness(target.registry, target.validationErrors, normalizeLocale(locale));
    }

    return Object.freeze({
      advance,
      applyResult,
      byId,
      clearTimer,
      commitResults,
      complete,
      conditionsMet,
      dispose,
      eligible,
      initialize,
      localizationReadiness,
      maybeTrigger,
      ratingAllowed,
      recordHistory,
      render,
      resolveChoice,
      resume,
      scheduleAdvance,
      setPackEnabled,
      skip,
      snapshot,
      start,
      suspend,
      windowAvailable
    });
  }

  return Object.freeze({
    DEFAULTS,
    containsExecutable,
    createController,
    createValidator,
    hasOnlyKeys,
    isPlainObject,
    safeAssetPath
  });
});
