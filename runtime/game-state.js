(function attachGameState(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessGameState = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createGameStateModule() {
  "use strict";

  const RESET_HANDLE_PATHS = Object.freeze([
    "falseOpeningTimer",
    "boardMoveFX.animation",
    "boardMoveFX.timer",
    "fatalBlunder.timer",
    "dialogueAnimation.timer",
    "dialogueAnimation.expireTimer",
    "dialogueAnimation.fadeTimer",
    "portraitReaction.timer",
    "portraitReaction.cleanupTimer",
    "portraitReaction.frame",
    "aiMoveCG.frame",
    "aiMoveCG.phaseTimer",
    "aiThinkingCG.frame",
    "losingPressurePresentation.frame",
    "losingPressurePresentation.pulseTimer",
    "losingPressurePresentation.hideTimer",
    "hostessPulse.frame",
    "hostessPulse.timer",
    "damageEffect.timer",
    "playerDamageEffect.timer",
    "screenFeedback.frame",
    "screenFeedback.timer",
    "bgm.duckTimer",
    "bgm.duckFrame",
    "contentEvents.timer",
    "footrubParallel.motionTimer",
    "advantageReversalScene.timer",
    "advantageReversalScene.soundTimer",
    "underTableView.shoePeekPulseTimer",
    "cheat.switchChessTimer",
    "cheat.reviveCheatTimer",
    "cheat.advantageReversalTimer",
    "cheatDeclaration.timer",
    "contractResult.timer",
    "clock.timer",
    "surrenderHold.timer",
    "timeCheat.timer",
    "innerVoice.fadeTimer"
  ]);

  const RESET_ACTIVE_PATHS = Object.freeze([
    "choice.open",
    "contentEvents.active",
    "contentEvents.focusRestore"
  ]);

  function isRecord(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value) && !(value instanceof Set);
  }

  function requireRecord(value, name) {
    if (!isRecord(value)) throw new TypeError(`${name} must be an object`);
    return value;
  }

  function finiteNumber(value, fallback) {
    return Number.isFinite(Number(value)) ? Number(value) : fallback;
  }

  function booleanPreference(value, fallback) {
    return typeof value === "boolean" ? value : fallback;
  }

  function cloneValue(value) {
    if (Array.isArray(value)) return value.map(cloneValue);
    if (value instanceof Set) return new Set(Array.from(value, cloneValue));
    if (isRecord(value)) {
      return Object.keys(value).reduce((copy, key) => {
        copy[key] = cloneValue(value[key]);
        return copy;
      }, {});
    }
    return value;
  }

  function valueAtPath(target, path) {
    return path.split(".").reduce((value, key) => value == null ? null : value[key], target);
  }

  function resetMutableValue(current, fresh) {
    if (Array.isArray(fresh)) {
      if (!Array.isArray(current)) return cloneValue(fresh);
      current.splice(0, current.length, ...fresh.map(cloneValue));
      return current;
    }
    if (fresh instanceof Set) {
      if (!(current instanceof Set)) return cloneValue(fresh);
      current.clear();
      fresh.forEach((entry) => current.add(cloneValue(entry)));
      return current;
    }
    if (isRecord(fresh)) {
      if (!isRecord(current)) return cloneValue(fresh);
      Object.keys(current).forEach((key) => {
        if (!Object.prototype.hasOwnProperty.call(fresh, key)) delete current[key];
      });
      Object.keys(fresh).forEach((key) => {
        current[key] = resetMutableValue(current[key], fresh[key]);
      });
      return current;
    }
    return fresh;
  }

  function resetDomain(state, key, fresh) {
    state[key] = resetMutableValue(state[key], fresh);
    return state[key];
  }

  function assetAvailable(config, key, fallback = true) {
    const availability = isRecord(config.presentationAvailability) ? config.presentationAvailability : {};
    return booleanPreference(availability[key], fallback);
  }

  function createArousalState() {
    return { value: 0, gainedThisTurn: {}, history: [] };
  }

  function createEventDirectorState() {
    return {
      bags: {},
      mechanicBags: {},
      cooldowns: {},
      familyCooldowns: {},
      committedScenes: {},
      history: [],
      activeDispatch: null
    };
  }

  function createDynamicAIIntelligenceState(config = {}) {
    const openingLevel = finiteNumber(config.openingLevel, 2);
    const downgradeInterval = finiteNumber(config.downgradeInterval, 2);
    return {
      phase: "opening",
      phaseLevel: openingLevel,
      position: "balanced",
      positionModifier: 0,
      targetLevel: openingLevel,
      appliedLevel: 1,
      priority: "adaptive",
      reason: "opening-balanced",
      emergency: false,
      lastChangeAIMove: -downgradeInterval,
      lastEvaluationToken: "",
      history: []
    };
  }

  function createFrontlinePressureState() {
    return {
      warned: false,
      baselineTriggered: false,
      maxLevelReached: 1,
      lastTriggeredTurn: -99,
      score: 0,
      advancedCount: 0,
      deepCount: 0,
      lastReason: ""
    };
  }

  function resetAIMetrics(metrics, nextMetrics) {
    return resetMutableValue(metrics, requireRecord(nextMetrics, "nextMetrics"));
  }

  function createAIState(options) {
    const source = requireRecord(options, "AI options");
    const profile = requireRecord(source.profile, "AI profile");
    if (typeof source.createMetrics !== "function") throw new TypeError("AI options.createMetrics is required");
    const baseLevel = finiteNumber(source.baseLevel, 1);
    return {
      aiPressureLevel: baseLevel,
      aiPressureProgress: baseLevel,
      aiDifficulty: {
        baseLevel,
        effectiveLevel: baseLevel,
        directorOverride: null
      },
      aiMovesCompleted: 0,
      aiIntelligenceCurve: createDynamicAIIntelligenceState(source.dynamicAI),
      autoAIPressure: Boolean(source.adaptivePressure),
      aiWarmup: {
        warmed: false,
        profileKey: ""
      },
      aiMetrics: cloneValue(source.createMetrics(profile)),
      frontlinePressure: createFrontlinePressureState()
    };
  }

  function createClockSessionState(preferences, redSide, now = 0) {
    const source = requireRecord(preferences, "clock preferences");
    const baseSeconds = finiteNumber(source.baseSeconds, 180);
    return {
      enabled: booleanPreference(source.enabled, true),
      baseSeconds,
      incrementSeconds: finiteNumber(source.incrementSeconds, 2),
      redMs: baseSeconds * 1000,
      blackMs: baseSeconds * 1000,
      activeSide: redSide,
      lastTickAt: finiteNumber(now, 0),
      pausedReason: null,
      moveStartedAt: finiteNumber(now, 0),
      playerLowTimeWarned: false,
      aiLowTimeWarned: false,
      timer: null,
      visibilityPaused: false
    };
  }

  function createPresentationState(config = {}) {
    return {
      boardMoveFX: { animation: null, timer: null, sequence: 0 },
      fatalBlunder: {
        active: false,
        phase: "idle",
        sequence: 0,
        triggerCount: 0,
        timer: null,
        nextStep: "",
        dueAt: 0,
        remainingMs: 0,
        suspendedForVisibility: false,
        playerMove: null,
        killer: null,
        imageAvailable: assetAvailable(config, "fatalBlunder"),
        lastCleanupReason: ""
      },
      dialogueAnimation: {
        fullText: "",
        visibleText: "",
        calloutSplit: { left: "", right: "" },
        index: 0,
        timer: null,
        expireTimer: null,
        fadeTimer: null,
        fadingText: "",
        isFadingOut: false,
        isAnimating: false,
        tickMs: 24
      },
      dialoguePosition: { x: 0, y: 0, rotate: 0, index: 0 },
      portraitReaction: {
        active: false,
        eventId: "",
        imageSrc: "",
        focalPoint: "50% 40%",
        zone: "",
        variant: "",
        standardVariantId: "",
        chestPeekCount: 0,
        chestTauntLevel: 0,
        chestTauntId: "",
        standardVariantAvailability: {
          lend: assetAvailable(config, "portraitLend"),
          cross: assetAvailable(config, "portraitCross")
        },
        chestTauntAvailability: {
          "boob-lend": assetAvailable(config, "portraitBoobLend"),
          "boob-taunt": assetAvailable(config, "portraitBoobTaunt")
        },
        chestSceneAvailable: assetAvailable(config, "portraitChest"),
        timer: null,
        cleanupTimer: null,
        frame: null
      },
      aiMoveCG: {
        active: false,
        phase: "",
        sequence: 0,
        triggerCount: 0,
        frame: null,
        phaseTimer: null,
        bodyAvailable: assetAvailable(config, "aiMoveBody"),
        handAvailable: assetAvailable(config, "aiMoveHand"),
        pressAvailable: assetAvailable(config, "aiMovePress")
      },
      aiThinkingCG: {
        active: false,
        sequence: 0,
        triggerCount: 0,
        variantId: "",
        imageSrc: "",
        durationMs: 0,
        startedAt: 0,
        frame: null,
        availability: {
          stuck: assetAvailable(config, "aiThinkingStuck"),
          mind: assetAvailable(config, "aiThinkingMind")
        }
      },
      losingPressurePresentation: {
        active: false,
        level: 0,
        imageAvailable: assetAvailable(config, "losingPressure"),
        lastTriggeredTurn: -99,
        lastExitTurn: -99,
        triggerCount: 0,
        lastTriggerReason: "",
        frame: null,
        pulseTimer: null,
        hideTimer: null
      },
      hostessPulse: { frame: null, timer: null, durationMs: finiteNumber(config.hostessPulseMs, 500) },
      damageEffect: {
        active: false,
        hitCount: 0,
        timer: null,
        durationMs: 820,
        imageAvailable: assetAvailable(config, "damage"),
        shockedImageAvailable: assetAvailable(config, "shocked"),
        visualKey: ""
      },
      playerDamageEffect: { active: false, hitCount: 0, timer: null, durationMs: 860 },
      screenFeedback: { cue: "", sequence: 0, frame: null, timer: null }
    };
  }

  function createRenderCache() {
    return {
      boardHTML: "",
      boardStaticHTML: "",
      boardCellHTML: [],
      boardCellClass: [],
      boardAtmosphereHTML: "",
      boardDynamicHTML: "",
      boardPopupHTML: "",
      boardRenderKey: "",
      capturedRedHTML: "",
      capturedBlackHTML: "",
      cheatDirectorDebugHTML: "",
      losingPressureBubblesHTML: "",
      moveLogHTML: "",
      portraitEffectBadgesHTML: "",
      choiceOverlayHTML: "",
      dialogueFrameKey: "",
      qaControlsTemplateHTML: "",
      qaControlsMountedHTML: null,
      soundControlsKey: "",
      clockRenderKey: "",
      clockPressureActive: null,
      losingPressureKey: "",
      losingPressureState: null
    };
  }

  function createNarrativeState(config = {}) {
    return {
      falseHope: 0,
      reversalStage: 0,
      cheatUnlocked: false,
      falseOpening: null,
      falseOpeningTimer: null,
      falseOpeningDeferred: false,
      choice: { open: null, history: [], completed: {}, cooldowns: {}, flags: {}, nextId: 1 },
      contentEvents: {
        registry: [],
        packs: {},
        active: null,
        timer: null,
        focusRestore: null,
        completed: {},
        cooldowns: {},
        flags: {},
        history: [],
        allowedRating: config.allowedRating || "adult",
        validationErrors: []
      },
      arousal: createArousalState(),
      eventDirector: createEventDirectorState(),
      cheat: {
        log: [],
        switchChessUsed: false,
        switchChessCount: 0,
        switchChessAnimation: null,
        switchChessTimer: null,
        reviveCheatCount: 0,
        reviveCheatAnimation: null,
        reviveCheatTimer: null,
        advantageReversalCount: 0,
        advantageReversal: null,
        advantageReversalTimer: null
      },
      cheatDeclaration: { active: false, kind: "", label: "", line: "", lineOverride: "", detail: "", startedAt: 0, timer: null },
      pieceNameCorruption: { level: 0, remainingTurns: 0, entries: [], source: null, startedTurn: 0 },
      temptationTarget: {
        active: false,
        x: null,
        y: null,
        whisper: "",
        remainingTurns: 0,
        source: null,
        startedTurn: 0,
        accepted: false,
        fulfilled: false
      },
      contractResult: { active: false, label: "", detail: "", labelKey: "", detailKey: "", kind: "", startedAt: 0, timer: null },
      timeCheat: { log: [], aiSaveUsed: false, pendingAnimation: null, timer: null }
    };
  }

  function createSceneState(config = {}) {
    return {
      footrubParallel: {
        active: false,
        eventId: "",
        sceneKind: "footrub",
        motionPattern: "alternate",
        motionTimer: null,
        motionSuspendedForVisibility: false,
        effectType: "visionDebuff",
        imageSrc: "generated-assets/under_table/rub.png",
        feetImageSrc: "generated-assets/under_table/rub_feet.png",
        footjobBodySrc: "generated-assets/under_table/footjob_body.png",
        footjobLegLeftSrc: "generated-assets/under_table/footjob_leg_left.png",
        footjobLegRightSrc: "generated-assets/under_table/footjob_leg_right.png",
        footjobPenisSrc: "generated-assets/under_table/penis.png",
        shoesniffFrontLowerSrc: "generated-assets/under_table/footjob_leg_left_front.png",
        shoesniffFrontUpperSrc: "generated-assets/under_table/footjob_leg_left_right.png",
        shoesniffFrontPenisSrc: "generated-assets/under_table/penis_front.png",
        imageAltSource: "",
        imageAvailable: assetAvailable(config, "footrub"),
        feetImageAvailable: assetAvailable(config, "footrubFeet"),
        footjobBodyAvailable: assetAvailable(config, "footjobBody"),
        footjobLegLeftAvailable: assetAvailable(config, "footjobLegLeft"),
        footjobLegRightAvailable: assetAvailable(config, "footjobLegRight"),
        footjobPenisAvailable: assetAvailable(config, "footjobPenis"),
        shoesniffFrontLowerAvailable: assetAvailable(config, "shoesniffFrontLower"),
        shoesniffFrontUpperAvailable: assetAvailable(config, "shoesniffFrontUpper"),
        shoesniffFrontPenisAvailable: assetAvailable(config, "shoesniffFrontPenis"),
        footjobSteamAvailable: assetAvailable(config, "footjobSteam"),
        tabletopImageAvailable: assetAvailable(config, "tabletop"),
        strokeTabletopAvailable: assetAvailable(config, "strokeTabletop"),
        strokeStillAvailable: assetAvailable(config, "strokeStill"),
        shoesniffBaseAvailable: assetAvailable(config, "shoesniffBase"),
        shoesniffShoeAvailable: assetAvailable(config, "shoesniffShoe"),
        shoesniffSteamAvailable: assetAvailable(config, "shoesniffSteam"),
        startedTurn: 0,
        remainingTurns: 0,
        triggerCount: 0,
        lastCleanupReason: ""
      },
      advantageReversalScene: {
        active: false,
        eventId: "",
        phase: "idle",
        plan: null,
        committed: false,
        appliedResults: [],
        timer: null,
        soundTimer: null,
        sequence: 0,
        startedTurn: 0,
        triggerCount: 0,
        forceResolver: false,
        source: "",
        lastCleanupReason: "",
        assetAvailable: {
          tableBackground: assetAvailable(config, "reversalTableBackground"),
          tableSurface: assetAvailable(config, "reversalTableSurface"),
          moveBody: assetAvailable(config, "reversalMoveBody"),
          moveHand: assetAvailable(config, "reversalMoveHand"),
          board: assetAvailable(config, "reversalBoard"),
          chessBig: assetAvailable(config, "reversalChessBig"),
          taunt: assetAvailable(config, "reversalTaunt"),
          background: assetAvailable(config, "reversalBackground"),
          shoes: assetAvailable(config, "reversalShoes"),
          feetUp: assetAvailable(config, "reversalFeetUp"),
          chessFloor: assetAvailable(config, "reversalChessFloor"),
          feetClose: assetAvailable(config, "reversalFeetClose"),
          steam: assetAvailable(config, "reversalSteam"),
          sniffSide: assetAvailable(config, "reversalSniffSide"),
          sniffFeet: assetAvailable(config, "reversalSniffFeet"),
          sniffBoy: assetAvailable(config, "reversalSniffBoy")
        }
      },
      underTableView: {
        open: false,
        toggleCount: 0,
        lastToggleReason: "",
        backgroundAvailable: assetAvailable(config, "underTableBackground"),
        shoeAvailable: assetAvailable(config, "underTableShoe"),
        shoeOffAvailable: assetAvailable(config, "underTableShoeOff"),
        feetOffAvailable: assetAvailable(config, "underTableFeetOff"),
        feetUpAvailable: assetAvailable(config, "underTableFeetUp"),
        steamAvailable: assetAvailable(config, "underTableSteam"),
        sceneId: "shoe",
        sceneBag: [],
        sceneBagSignature: "",
        sceneRolledTurn: -1,
        sceneHistory: [],
        peekCount: 0,
        lastPeekTurn: -1,
        lastPeekApplied: false,
        mechanicCount: 0,
        lastMechanicId: "",
        lastMechanicApplied: false,
        lastMechanicReason: "",
        shoePeekPulseSequence: 0,
        shoePeekPulseTimer: null
      }
    };
  }

  function normalizePreferences(initialPreferences) {
    const source = requireRecord(initialPreferences, "initialPreferences");
    const audio = requireRecord(source.audio, "initialPreferences.audio");
    const clock = requireRecord(source.clock, "initialPreferences.clock");
    const ai = requireRecord(source.ai, "initialPreferences.ai");
    return {
      locale: String(source.locale || "zh-TW"),
      gameplayFeatures: cloneValue(requireRecord(source.gameplayFeatures, "initialPreferences.gameplayFeatures")),
      boardSkin: source.boardSkin || "queen",
      audio: {
        soundEnabled: booleanPreference(audio.soundEnabled, true),
        bgmEnabled: booleanPreference(audio.bgmEnabled, true),
        volume: finiteNumber(audio.volume, 0.65)
      },
      clock: {
        enabled: booleanPreference(clock.enabled, true),
        baseSeconds: finiteNumber(clock.baseSeconds, 180),
        incrementSeconds: finiteNumber(clock.incrementSeconds, 2)
      },
      ai: {
        baseLevel: finiteNumber(ai.baseLevel, 1),
        adaptivePressure: booleanPreference(ai.adaptivePressure, true)
      }
    };
  }

  function normalizeConfig(config) {
    const source = requireRecord(config, "config");
    if (!source.redSide) throw new TypeError("config.redSide is required");
    requireRecord(source.initialAIProfile, "config.initialAIProfile");
    if (typeof source.createAIMetrics !== "function") throw new TypeError("config.createAIMetrics is required");
    return source;
  }

  function createGameState(options) {
    const source = requireRecord(options, "game state options");
    const preferences = normalizePreferences(source.initialPreferences);
    const defeatRecord = requireRecord(source.defeatRecord, "defeatRecord");
    const config = normalizeConfig(source.config);
    const ai = createAIState({
      profile: config.initialAIProfile,
      baseLevel: preferences.ai.baseLevel,
      adaptivePressure: preferences.ai.adaptivePressure,
      dynamicAI: config.dynamicAI,
      createMetrics: config.createAIMetrics
    });
    const presentation = createPresentationState(config);
    const narrative = createNarrativeState(config);
    const scenes = createSceneState(config);
    const forcedVisionLevel = finiteNumber(config.forcedVisionDebuffLevel, 0);
    const clock = createClockSessionState(preferences.clock, config.redSide);

    return {
      locale: preferences.locale,
      gameplayFeatures: preferences.gameplayFeatures,
      pieces: [],
      turn: config.redSide,
      selectedId: null,
      legalTargets: [],
      gameOver: false,
      winner: null,
      settlementWinningVisualId: "",
      phase: "dominant_taunt",
      emotion: "confident",
      dialogue: "",
      lastEvent: "start",
      lastMove: null,
      moveLog: [],
      moveSequence: 0,
      ...presentation,
      qa: { dialogueEventsTested: false, emotionStatesTested: false },
      soundEffect: {
        enabled: preferences.audio.soundEnabled,
        available: Boolean(config.audioAvailable),
        context: null,
        unlocked: false,
        volume: preferences.audio.volume,
        volumeMultiplier: finiteNumber(config.soundVolumeMultiplier, 1),
        playCount: 0,
        lastKind: null,
        history: [],
        assetCache: {},
        assetPools: {},
        failedAssetKinds: new Set(),
        contextResumeAfterVisibility: false,
        hoverKey: null,
        hoverAt: 0,
        audibleCount: 0,
        suppressedCount: 0,
        lastAudibleKind: null,
        activePriority: 0,
        priorityUntil: 0
      },
      bgm: {
        enabled: preferences.audio.bgmEnabled,
        audio: null,
        track: "main",
        src: config.mainBgmSrc || "",
        started: false,
        resumeAfterVisibility: false,
        playCount: 0,
        requestId: 0,
        volumeRatio: finiteNumber(config.bgmVolumeRatio, 1),
        duckMultiplier: 1,
        duckTarget: 1,
        duckUntil: 0,
        duckTimer: null,
        duckFrame: null,
        accusationMultiplier: 1,
        accusationRate: 1
      },
      boardSkin: preferences.boardSkin,
      ...ai,
      gameGeneration: 0,
      ...narrative,
      ...scenes,
      serviceMatch: {
        active: false, sceneId: null, matchId: null, cursor: 0, moveSequence: 0, suggestion: null,
        whisper: "", lastDialogueKind: "", profileApplied: false, completed: false,
        mediaMode: "hidden", mediaError: false, outcome: null, finishing: false, profile: null
      },
      cheatDirector: {
        stage: 0,
        enabled: Boolean(preferences.gameplayFeatures.cheatDirector),
        lastCorruptionTurn: -99,
        lastTriggeredTurn: -99,
        pressure: 0,
        cooldowns: {},
        pendingPrelude: null,
        history: []
      },
      defeatRecord,
      defeatRecordPersist: {
        handle: null,
        handleType: "",
        probeHandle: null,
        pending: false,
        pendingEvents: [],
        retryCount: 0,
        lastError: ""
      },
      clock,
      surrenderHold: { active: false, timer: null, startedAt: 0, pointerId: null, source: "" },
      visionDebuffLevel: forcedVisionLevel,
      visionDebuffTurns: forcedVisionLevel > 0 ? finiteNumber(config.forcedVisionDebuffTurns, 999) : 0,
      defeatReplayOpen: false,
      innerVoice: { key: "", seed: 0, fadeTimer: null },
      renderCache: createRenderCache(),
      actionClock: 0,
      lastClickZone: ""
    };
  }

  function pendingResetResources(state) {
    requireRecord(state, "state");
    return RESET_HANDLE_PATHS.concat(RESET_ACTIVE_PATHS).filter((path) => valueAtPath(state, path) != null);
  }

  function assertGameResetReady(state) {
    const pending = pendingResetResources(state);
    if (pending.length) {
      throw new Error(`Lifecycle cleanup must finish before state reset: ${pending.join(", ")}`);
    }
    return true;
  }

  function resetGameSessionState(state, options) {
    requireRecord(state, "state");
    const source = requireRecord(options, "reset options");
    const config = normalizeConfig(source.config);
    if (!Array.isArray(source.pieces)) throw new TypeError("reset options.pieces must be an array");
    if (source.requireClean) assertGameResetReady(state);

    const generation = Math.max(0, Math.floor(finiteNumber(state.gameGeneration, 0))) + 1;
    const baseLevel = finiteNumber(state.aiDifficulty && state.aiDifficulty.baseLevel, 1);
    const adaptivePressure = Boolean(state.gameplayFeatures && state.gameplayFeatures.adaptivePressure);
    const freshNarrative = createNarrativeState(config);
    const forcedVisionLevel = finiteNumber(config.forcedVisionDebuffLevel, 0);

    // A board is a rules-engine cache key. Always replace it so no occupancy or
    // threat cache attached to the previous array can survive a new match.
    state.pieces = cloneValue(source.pieces);
    state.turn = config.redSide;
    state.selectedId = null;
    resetDomain(state, "legalTargets", []);
    state.gameOver = false;
    state.winner = null;
    state.settlementWinningVisualId = "";
    state.phase = "dominant_taunt";
    state.emotion = "confident";
    state.dialogue = String(source.dialogue || "");
    state.lastEvent = "start";
    state.lastMove = null;
    resetDomain(state, "moveLog", []);
    state.moveSequence = 0;
    state.gameGeneration = generation;

    resetDomain(state, "qa", { dialogueEventsTested: false, emotionStatesTested: false });
    state.fatalBlunder.triggerCount = 0;
    state.fatalBlunder.imageAvailable = assetAvailable(config, "fatalBlunder", state.fatalBlunder.imageAvailable);
    state.fatalBlunder.lastCleanupReason = "restart";
    state.portraitReaction.chestPeekCount = 0;
    state.portraitReaction.chestTauntLevel = 0;
    state.portraitReaction.chestTauntId = "";

    state.boardSkin = source.boardSkin || "queen";
    state.aiPressureLevel = baseLevel;
    state.aiDifficulty.effectiveLevel = baseLevel;
    state.aiDifficulty.directorOverride = null;
    state.aiMovesCompleted = 0;
    resetDomain(state, "aiIntelligenceCurve", createDynamicAIIntelligenceState(config.dynamicAI));
    state.autoAIPressure = adaptivePressure;
    resetDomain(state, "frontlinePressure", createFrontlinePressureState());
    resetDomain(state, "aiMetrics", config.createAIMetrics(source.initialAIProfile || config.initialAIProfile));

    resetDomain(state, "choice", freshNarrative.choice);
    state.contentEvents.active = null;
    state.contentEvents.timer = null;
    state.contentEvents.focusRestore = null;
    state.contentEvents.completed = resetMutableValue(state.contentEvents.completed, {});
    state.contentEvents.cooldowns = resetMutableValue(state.contentEvents.cooldowns, {});
    state.contentEvents.flags = resetMutableValue(state.contentEvents.flags, {});

    resetDomain(state, "arousal", freshNarrative.arousal);
    resetDomain(state, "eventDirector", freshNarrative.eventDirector);
    resetDomain(state, "cheat", freshNarrative.cheat);
    resetDomain(state, "cheatDeclaration", freshNarrative.cheatDeclaration);
    resetDomain(state, "pieceNameCorruption", freshNarrative.pieceNameCorruption);
    resetDomain(state, "temptationTarget", freshNarrative.temptationTarget);
    resetDomain(state, "contractResult", freshNarrative.contractResult);
    resetDomain(state, "timeCheat", freshNarrative.timeCheat);
    state.falseHope = 0;
    state.reversalStage = 0;
    state.cheatUnlocked = false;
    state.falseOpening = null;
    state.falseOpeningTimer = null;
    state.falseOpeningDeferred = false;
    resetDomain(state, "serviceMatch", {
      active: false, sceneId: null, matchId: null, cursor: 0, moveSequence: 0, suggestion: null,
      whisper: "", lastDialogueKind: "", profileApplied: false, completed: false,
      mediaMode: "hidden", mediaError: false, outcome: null, finishing: false, profile: null
    });

    state.footrubParallel.triggerCount = 0;
    state.advantageReversalScene.triggerCount = 0;
    state.advantageReversalScene.lastCleanupReason = "restart";
    state.underTableView.toggleCount = 0;
    state.underTableView.lastToggleReason = "restart";
    state.underTableView.sceneId = "shoe";
    state.underTableView.sceneBag = resetMutableValue(state.underTableView.sceneBag, []);
    state.underTableView.sceneBagSignature = "";
    state.underTableView.sceneRolledTurn = -1;
    state.underTableView.sceneHistory = resetMutableValue(state.underTableView.sceneHistory, []);
    state.underTableView.peekCount = 0;
    state.underTableView.lastPeekTurn = -1;
    state.underTableView.lastPeekApplied = false;
    state.underTableView.mechanicCount = 0;
    state.underTableView.lastMechanicId = "";
    state.underTableView.lastMechanicApplied = false;
    state.underTableView.lastMechanicReason = "";
    state.underTableView.shoePeekPulseSequence = 0;
    resetDomain(state, "cheatDirector", {
      stage: 0,
      enabled: Boolean(state.gameplayFeatures.cheatDirector),
      lastCorruptionTurn: -99,
      lastTriggeredTurn: -99,
      pressure: 0,
      cooldowns: {},
      pendingPrelude: null,
      history: []
    });

    if (state.defeatRecord) state.defeatRecord.countedThisGame = false;
    const clockPreferences = {
      enabled: state.clock.enabled,
      baseSeconds: state.clock.baseSeconds,
      incrementSeconds: state.clock.incrementSeconds
    };
    resetDomain(state, "clock", createClockSessionState(clockPreferences, config.redSide, source.now));
    state.visionDebuffLevel = forcedVisionLevel;
    state.visionDebuffTurns = forcedVisionLevel > 0 ? finiteNumber(config.forcedVisionDebuffTurns, 999) : 0;
    state.defeatReplayOpen = false;

    return state;
  }

  return Object.freeze({
    createGameState,
    resetGameSessionState,
    resetAIMetrics,
    createDynamicAIIntelligenceState,
    createFrontlinePressureState,
    assertGameResetReady,
    pendingResetResources
  });
});
