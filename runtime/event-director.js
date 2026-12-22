(function attachEventDirector(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessEventDirector = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createEventDirectorModule() {
  "use strict";

  const DEFAULT_MECHANICS = Object.freeze(["switchChess", "reviveCheat", "aiTimeCheat"]);
  const DEFAULT_FAMILY_COOLDOWN_TURNS = Object.freeze({ seduction: 4 });
  const DEFAULT_PROGRESSION_TRIGGERS = Object.freeze(["onMovePiece", "onPlayerPieceCaptured", "onPlayerInDanger"]);
  const DEFAULT_SCENE_RULES = Object.freeze([
    Object.freeze({
      id: "slice4.footrub-vision",
      family: "seduction",
      feature: "visionDebuff",
      mechanic: "visionDebuff",
      minArousal: 20,
      triggers: Object.freeze(["onMovePiece", "onPlayerPieceCaptured", "onPlayerInDanger"]),
      weights: Object.freeze({ rising: 6, high: 3, overwhelmed: 2 })
    }),
    Object.freeze({
      id: "slice5.footjob-corruption",
      family: "seduction",
      feature: "pieceNameCorruption",
      mechanic: "pieceNameCorruption",
      minArousal: 45,
      triggers: Object.freeze(["onMovePiece", "onPlayerPieceCaptured", "onPlayerInDanger"]),
      weights: Object.freeze({ high: 6, overwhelmed: 4 })
    }),
    Object.freeze({
      id: "slice10.shoesniff-max",
      family: "seduction",
      feature: "pieceNameCorruption",
      features: Object.freeze(["visionDebuff", "pieceNameCorruption"]),
      mechanic: "dualDebuff",
      minArousal: 65,
      triggers: Object.freeze(["onMovePiece", "onPlayerPieceCaptured", "onPlayerInDanger"]),
      weights: Object.freeze({ high: 5, overwhelmed: 7 })
    }),
    Object.freeze({
      id: "slice8.advantage-reversal",
      family: "seduction",
      feature: "advantageReversal",
      mechanic: "advantageReversal",
      minArousal: 75,
      triggers: Object.freeze(["onMovePiece", "onPlayerPieceCaptured", "onPlayerInDanger"]),
      weights: Object.freeze({ overwhelmed: 8 })
    }),
    Object.freeze({
      id: "seduction.stroke-corruption",
      family: "seduction",
      feature: "pieceNameCorruption",
      mechanic: "pieceNameCorruption",
      minArousal: 80,
      triggers: Object.freeze(["onMovePiece", "onPlayerPieceCaptured", "onPlayerInDanger"]),
      weights: Object.freeze({ overwhelmed: 5 })
    })
  ]);

  const DEFAULT_CONFIG = Object.freeze({
    historyLimit: 40,
    passiveArousalPerTurn: 4,
    mechanics: DEFAULT_MECHANICS,
    familyCooldownTurns: DEFAULT_FAMILY_COOLDOWN_TURNS,
    progressionTriggers: DEFAULT_PROGRESSION_TRIGGERS,
    sceneRules: DEFAULT_SCENE_RULES
  });

  function requiredFunction(owner, name) {
    const value = owner && owner[name];
    if (typeof value !== "function") throw new TypeError(`event director requires ${name}()`);
    return value;
  }

  function createEventDirector(options = {}) {
    const getState = requiredFunction(options, "getState");
    const host = options.host || {};
    const currentTurnIndex = requiredFunction(host, "currentTurnIndex");
    const arousalBand = requiredFunction(host, "arousalBand");
    const arousalSnapshot = requiredFunction(host, "arousalSnapshot");
    const gameplayFeatureEnabled = requiredFunction(host, "gameplayFeatureEnabled");
    const gameplayFeatureGateBypassed = requiredFunction(host, "gameplayFeatureGateBypassed");
    const interactionBlocked = requiredFunction(host, "interactionBlocked");
    const isHidden = requiredFunction(host, "isHidden");
    const gainArousal = requiredFunction(host, "gainArousal");
    const contentById = requiredFunction(host, "contentById");
    const contentEligible = requiredFunction(host, "contentEligible");
    const startContent = requiredFunction(host, "startContent");
    const resolverEligible = requiredFunction(host, "resolverEligible");
    const now = typeof options.now === "function" ? options.now : Date.now;
    const idPattern = options.idPattern instanceof RegExp ? options.idPattern : /^[a-z0-9][a-z0-9._-]{1,63}$/i;
    const playerSide = options.playerSide;
    if (!playerSide) throw new TypeError("event director requires playerSide");
    const historyLimit = Math.max(1, Number(options.historyLimit) || DEFAULT_CONFIG.historyLimit);
    const passiveArousalPerTurn = Number.isFinite(Number(options.passiveArousalPerTurn))
      ? Number(options.passiveArousalPerTurn)
      : DEFAULT_CONFIG.passiveArousalPerTurn;
    const mechanics = Object.freeze((Array.isArray(options.mechanics) ? options.mechanics : DEFAULT_MECHANICS).slice());
    const familyCooldownTurns = { ...DEFAULT_FAMILY_COOLDOWN_TURNS, ...(options.familyCooldownTurns || {}) };
    const progressionTriggers = new Set(Array.isArray(options.progressionTriggers)
      ? options.progressionTriggers
      : DEFAULT_PROGRESSION_TRIGGERS);
    const sceneRules = (Array.isArray(options.sceneRules) ? options.sceneRules : DEFAULT_SCENE_RULES).slice();

    // Read domains: eventDirector, arousal, aiDifficulty, gameOver, turn,
    // footrubParallel. These are always read lazily because session reset may
    // replace a nested domain while retaining the root state object.
    function state() {
      const value = getState();
      if (!value || typeof value !== "object" || !value.eventDirector) {
        throw new TypeError("event director requires state.eventDirector");
      }
      return value;
    }

    function directorState() {
      return state().eventDirector;
    }

    function recordHistory(entry) {
      const director = directorState();
      director.history.push({ at: now(), turn: currentTurnIndex(), ...entry });
      if (director.history.length > historyLimit) {
        director.history.splice(0, director.history.length - historyLimit);
      }
    }

    function reset() {
      const director = directorState();
      director.bags = {};
      director.mechanicBags = {};
      director.cooldowns = {};
      director.familyCooldowns = {};
      director.committedScenes = {};
      director.history = [];
      director.activeDispatch = null;
      return snapshot();
    }

    function normalizedRoll(rng) {
      const roll = Number((typeof rng === "function" ? rng : Math.random)());
      if (!Number.isFinite(roll)) return 0;
      return Math.max(0, Math.min(0.999999999, roll));
    }

    function drawWeightedCandidate(family, candidates, rng = Math.random) {
      const familyId = typeof family === "string" && idPattern.test(family) ? family : "default";
      const seen = new Set();
      const eligible = (Array.isArray(candidates) ? candidates : []).filter((candidate) => {
        if (!candidate || typeof candidate.id !== "string" || !idPattern.test(candidate.id)) return false;
        if (!Number.isFinite(candidate.weight) || candidate.weight <= 0 || seen.has(candidate.id)) return false;
        seen.add(candidate.id);
        return true;
      }).map((candidate) => ({ id: candidate.id, weight: candidate.weight }));
      if (!eligible.length) return null;
      const director = directorState();
      const eligibleIds = new Set(eligible.map((candidate) => candidate.id));
      const previous = director.bags[familyId] || { consumed: [] };
      let consumed = previous.consumed.filter((id) => eligibleIds.has(id));
      let remaining = eligible.filter((candidate) => !consumed.includes(candidate.id));
      if (!remaining.length) {
        consumed = [];
        remaining = eligible.slice();
      }
      const totalWeight = remaining.reduce((sum, candidate) => sum + candidate.weight, 0);
      let roll = normalizedRoll(rng) * totalWeight;
      const selected = remaining.find((candidate) => {
        roll -= candidate.weight;
        return roll < 0;
      }) || remaining[remaining.length - 1];
      consumed.push(selected.id);
      director.bags[familyId] = { consumed };
      recordHistory({ type: "scene-draw", family: familyId, selectedId: selected.id });
      return selected.id;
    }

    function drawUniformMechanic(validMechanics, rng = Math.random, bagId = "underTable") {
      const validSet = new Set(Array.isArray(validMechanics) ? validMechanics : []);
      const eligible = mechanics.filter((mechanicId) => validSet.has(mechanicId));
      if (!eligible.length) return null;
      const normalizedBagId = typeof bagId === "string" && idPattern.test(bagId) ? bagId : "underTable";
      const director = directorState();
      const previous = director.mechanicBags[normalizedBagId] || { consumed: [] };
      let consumed = previous.consumed.filter((id) => eligible.includes(id));
      let remaining = eligible.filter((id) => !consumed.includes(id));
      if (!remaining.length) {
        consumed = [];
        remaining = eligible.slice();
      }
      const selected = remaining[Math.floor(normalizedRoll(rng) * remaining.length)] || remaining[0];
      consumed.push(selected);
      director.mechanicBags[normalizedBagId] = { consumed };
      recordHistory({ type: "mechanic-draw", family: normalizedBagId, selectedId: selected });
      return selected;
    }

    function snapshot() {
      const rootState = state();
      const director = rootState.eventDirector;
      const cloneBags = (bags) => Object.keys(bags).reduce((copy, key) => {
        copy[key] = { consumed: bags[key].consumed.slice() };
        return copy;
      }, {});
      return {
        bags: cloneBags(director.bags),
        mechanicBags: cloneBags(director.mechanicBags),
        cooldowns: { ...director.cooldowns },
        familyCooldowns: { ...director.familyCooldowns },
        committedScenes: { ...director.committedScenes },
        history: director.history.map((entry) => ({ ...entry })),
        activeDispatch: director.activeDispatch ? { ...director.activeDispatch } : null,
        arousal: arousalSnapshot(),
        aiDifficulty: { ...rootState.aiDifficulty }
      };
    }

    function sceneWeight(rule, value = state().arousal.value) {
      if (!rule || !rule.weights) return 0;
      return Math.max(0, Number(rule.weights[arousalBand(value)]) || 0);
    }

    function familyCooldownFor(family) {
      return Math.max(0, Number(familyCooldownTurns[family]) || 0);
    }

    function sceneEligible(rule, trigger, context = {}, eligibleOptions = {}) {
      const rootState = state();
      const director = rootState.eventDirector;
      const gateBypassed = Boolean(eligibleOptions.force) || gameplayFeatureGateBypassed(context);
      const requiredFeatures = rule && Array.isArray(rule.features) ? rule.features : [rule && rule.feature];
      if (!rule || !rule.triggers.includes(trigger) || rootState.gameOver || rootState.turn !== playerSide || interactionBlocked()) return false;
      if (rootState.footrubParallel.active && ["visionDebuff", "pieceNameCorruption", "dualDebuff"].includes(rule.mechanic)) return false;
      if (!gateBypassed && (
        !gameplayFeatureEnabled("contentEvents")
        || !gameplayFeatureEnabled("eventDirector")
        || requiredFeatures.some((featureId) => !featureId || !gameplayFeatureEnabled(featureId))
      )) return false;
      if (!gateBypassed && (rootState.arousal.value < rule.minArousal || sceneWeight(rule) <= 0)) return false;
      const cooldownUntil = Number(director.cooldowns[rule.id]) || 0;
      if (!gateBypassed && currentTurnIndex() < cooldownUntil) return false;
      const familyCooldownUntil = Number(director.familyCooldowns[rule.family]) || 0;
      if (!gateBypassed && currentTurnIndex() < familyCooldownUntil) return false;
      if (!resolverEligible(rule.mechanic, { ...context, force: gateBypassed })) return false;
      const event = contentById(rule.id);
      if (!event || !event.triggers.includes("eventDirector")) return false;
      return contentEligible(event, {
        force: gateBypassed,
        forceWindow: Boolean(eligibleOptions.forceWindow)
      });
    }

    function candidates(trigger, context = {}, candidateOptions = {}) {
      return sceneRules.reduce((result, rule) => {
        if (!sceneEligible(rule, trigger, context, candidateOptions)) return result;
        result.push({ id: rule.id, family: rule.family, weight: sceneWeight(rule) || 1 });
        return result;
      }, []);
    }

    function advanceProgression(trigger, context = {}, progressionOptions = {}) {
      const rootState = state();
      if (
        progressionOptions.progression === false
        || progressionOptions.force
        || gameplayFeatureGateBypassed(context)
        || rootState.gameOver
        || rootState.turn !== playerSide
        || !progressionTriggers.has(trigger)
        || !gameplayFeatureEnabled("contentEvents")
        || !gameplayFeatureEnabled("eventDirector")
      ) {
        return {
          applied: false,
          amount: 0,
          value: rootState.arousal.value,
          source: "eventDirectorProgression",
          turn: currentTurnIndex(),
          reason: "not-production-ai-turn"
        };
      }
      const result = gainArousal(passiveArousalPerTurn, "eventDirectorProgression", {
        oncePerTurnKey: "eventDirectorProgression"
      });
      if (result.applied) {
        recordHistory({
          type: "progression",
          trigger,
          amount: result.amount,
          arousal: result.value,
          band: result.band
        });
      }
      return result;
    }

    function coverageCandidates(candidateList) {
      const eligible = Array.isArray(candidateList) ? candidateList.filter(Boolean) : [];
      const committedScenes = directorState().committedScenes;
      const unseen = eligible.filter((candidate) => !committedScenes[candidate.id]);
      return unseen.length ? unseen : eligible;
    }

    function maybeRun(trigger, context = {}, runOptions = {}) {
      if (directorState().activeDispatch || isHidden()) return false;
      advanceProgression(trigger, context, runOptions);
      const available = candidates(trigger, context, runOptions);
      if (!available.length) return false;
      const family = available[0].family;
      const familyCandidates = available.filter((candidate) => candidate.family === family);
      const drawCandidates = coverageCandidates(familyCandidates);
      const selectedId = drawWeightedCandidate(family, drawCandidates, runOptions.rng || Math.random);
      const selected = drawCandidates.find((candidate) => candidate.id === selectedId);
      const event = selected ? contentById(selected.id) : null;
      if (!event) return false;
      const dispatch = {
        eventId: event.id,
        family,
        trigger,
        weight: selected.weight,
        turn: currentTurnIndex(),
        committed: false
      };
      directorState().activeDispatch = dispatch;
      recordHistory({ type: "dispatch", eventId: event.id, family, trigger, weight: selected.weight });
      const started = startContent(event, {
        ...context,
        trigger: "eventDirector",
        source: runOptions.force ? "qa" : "eventDirector",
        sourceEvent: trigger
      }, {
        force: Boolean(runOptions.force),
        forceWindow: Boolean(runOptions.forceWindow)
      });
      if (started) return true;
      recordHistory({ type: "dispatch-cancel", eventId: event.id, reason: "scene-start-failed" });
      directorState().activeDispatch = null;
      return false;
    }

    function finalizeDispatch(event, reason, appliedResults = []) {
      const director = directorState();
      const dispatch = director.activeDispatch;
      if (!dispatch || !event || dispatch.eventId !== event.id || dispatch.committed) return false;
      dispatch.committed = true;
      director.committedScenes[event.id] = true;
      director.cooldowns[event.id] = currentTurnIndex() + Math.max(1, Number(event.cooldownTurns) || 0);
      const familyTurns = familyCooldownFor(dispatch.family);
      if (familyTurns > 0) director.familyCooldowns[dispatch.family] = currentTurnIndex() + familyTurns;
      recordHistory({
        type: "commit",
        eventId: event.id,
        family: dispatch.family,
        reason,
        appliedResults: appliedResults.slice(),
        familyCooldownUntil: Number(director.familyCooldowns[dispatch.family]) || 0
      });
      directorState().activeDispatch = null;
      return true;
    }

    function abandonDispatch(eventId, reason = "dispose") {
      const director = directorState();
      const dispatch = director.activeDispatch;
      if (!dispatch || dispatch.eventId !== eventId) return false;
      recordHistory({ type: "abandon", eventId, family: dispatch.family, reason });
      directorState().activeDispatch = null;
      return true;
    }

    return Object.freeze({
      recordHistory,
      reset,
      snapshot,
      drawWeightedCandidate,
      drawUniformMechanic,
      sceneWeight,
      familyCooldownFor,
      sceneEligible,
      candidates,
      advanceProgression,
      coverageCandidates,
      maybeRun,
      finalizeDispatch,
      abandonDispatch
    });
  }

  return Object.freeze({
    createEventDirector,
    DEFAULT_CONFIG,
    DEFAULT_MECHANICS,
    DEFAULT_FAMILY_COOLDOWN_TURNS,
    DEFAULT_PROGRESSION_TRIGGERS,
    DEFAULT_SCENE_RULES
  });
});
