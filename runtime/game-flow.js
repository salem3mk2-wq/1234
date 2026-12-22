(function attachGameFlow(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessGameFlow = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createGameFlowModule() {
  "use strict";

  const SHIFTED_MOVE_ANIMATION_MS = 740;

  function requiredFunction(owner, name, group) {
    const value = owner && owner[name];
    if (typeof value !== "function") throw new TypeError(`game flow requires ${group}.${name}()`);
    return value;
  }

  function finiteDuration(value, fallback = 0) {
    return Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : fallback;
  }

  function createController(options = {}) {
    const getState = requiredFunction(options, "getState", "options");
    const config = options.config || {};
    const environment = options.environment || {};
    const rules = options.rules || {};
    const clock = options.clock || {};
    const ai = options.ai || {};
    const bridge = options.bridge || {};
    const feedback = options.feedback || {};
    const narrative = options.narrative || {};
    const progression = options.progression || {};
    const mechanics = options.mechanics || {};
    const outcome = options.outcome || {};

    const red = String(config.red || "red");
    const black = String(config.black || "black");
    const boardMoveAnimationMs = finiteDuration(config.boardMoveAnimationMs);
    const boardCaptureAnimationMs = finiteDuration(config.boardCaptureAnimationMs);
    const boardMoveAnimationClearBufferMs = finiteDuration(config.boardMoveAnimationClearBufferMs);
    const falseOpeningDelayMs = finiteDuration(config.falseOpeningDelayMs, 260);
    const falseHopeTakeoverStage = Number.isFinite(Number(config.falseHopeTakeoverStage))
      ? Number(config.falseHopeTakeoverStage)
      : 5;
    const reversalDialogue = config.reversalDialogue || {};

    const now = requiredFunction(environment, "now", "environment");
    const setTimeoutFn = requiredFunction(environment, "setTimeout", "environment");
    const clearTimeoutFn = requiredFunction(environment, "clearTimeout", "environment");
    const visibilityState = requiredFunction(environment, "visibilityState", "environment");

    const getPieceById = requiredFunction(rules, "getPieceById", "rules");
    const getPieceAt = requiredFunction(rules, "getPieceAt", "rules");
    const getPlayerMoves = requiredFunction(rules, "getPlayerMoves", "rules");
    const hasLegalMoveForSide = requiredFunction(rules, "hasLegalMoveForSide", "rules");
    const opponent = requiredFunction(rules, "opponent", "rules");
    const isGeneralThreatened = requiredFunction(rules, "isGeneralThreatened", "rules");
    const legalMovesForSide = requiredFunction(rules, "legalMovesForSide", "rules");

    const tickClock = requiredFunction(clock, "tick", "clock");
    const addClockIncrement = requiredFunction(clock, "addIncrement", "clock");
    const switchClockTo = requiredFunction(clock, "switchTo", "clock");
    const pauseClock = requiredFunction(clock, "pause", "clock");
    const saveAIFromTimeout = requiredFunction(clock, "saveAIFromTimeout", "clock");

    const cancelScheduledAI = requiredFunction(ai, "cancelScheduledMove", "ai");
    const scheduleAI = requiredFunction(ai, "scheduleMove", "ai");
    const scheduleAIWarmup = requiredFunction(ai, "scheduleWarmup", "ai");
    const levelConfig = requiredFunction(ai, "levelConfig", "ai");
    const createMetrics = requiredFunction(ai, "createMetrics", "ai");
    const cheapSoftMoveOrderScore = requiredFunction(ai, "cheapSoftMoveOrderScore", "ai");
    const cheapMoveOrderScore = requiredFunction(ai, "cheapMoveOrderScore", "ai");
    const rankMoves = requiredFunction(ai, "rankMoves", "ai");
    const selectMoveScorer = requiredFunction(ai, "selectMoveScorer", "ai");
    const markWarmupComplete = requiredFunction(ai, "markWarmupComplete", "ai");

    const getBridge = requiredFunction(bridge, "get", "bridge");
    const rollbackPlan = requiredFunction(bridge, "rollbackPlan", "bridge");

    const displayLabel = requiredFunction(feedback, "displayLabel", "feedback");
    const formatCoord = requiredFunction(feedback, "formatCoord", "feedback");
    const logMove = requiredFunction(feedback, "logMove", "feedback");
    const playSound = requiredFunction(feedback, "playSound", "feedback");
    const triggerHostessDamage = requiredFunction(feedback, "triggerHostessDamage", "feedback");
    const triggerPlayerDamage = requiredFunction(feedback, "triggerPlayerDamage", "feedback");
    const startAIMovePresentation = requiredFunction(feedback, "startAIMovePresentation", "feedback");
    const render = requiredFunction(feedback, "render", "feedback");

    const analyzePhase = requiredFunction(narrative, "analyzePhase", "narrative");
    const setPhase = requiredFunction(narrative, "setPhase", "narrative");
    const setDialogueFromEvent = requiredFunction(narrative, "setDialogueFromEvent", "narrative");
    const switchBGM = requiredFunction(narrative, "switchBGM", "narrative");
    const triggerScreenFeedback = requiredFunction(narrative, "triggerScreenFeedback", "narrative");

    const maybeRunEventDirector = requiredFunction(progression, "maybeRunEventDirector", "progression");
    const maybeOpenChoiceEvent = requiredFunction(progression, "maybeOpenChoiceEvent", "progression");
    const maybeRunAutomaticSwitchChess = requiredFunction(progression, "maybeRunAutomaticSwitchChess", "progression");
    const maybeTriggerContentEvent = requiredFunction(progression, "maybeTriggerContentEvent", "progression");
    const maybeRunCheatDirector = requiredFunction(progression, "maybeRunCheatDirector", "progression");
    const adjustAIPressureAfterPlayerMove = requiredFunction(progression, "adjustAIPressureAfterPlayerMove", "progression");
    const interactionBlocked = requiredFunction(progression, "interactionBlocked", "progression");
    const gameplayFeatureEnabled = requiredFunction(progression, "gameplayFeatureEnabled", "progression");

    const clearFalseOpening = requiredFunction(mechanics, "clearFalseOpening", "mechanics");
    const createFalseOpening = requiredFunction(mechanics, "createFalseOpening", "mechanics");
    const resolveTemptationMoveResult = requiredFunction(mechanics, "resolveTemptationMoveResult", "mechanics");
    const considerFalseHopeAfterPlayerMove = requiredFunction(mechanics, "considerFalseHopeAfterPlayerMove", "mechanics");
    const tickVisionDebuffAfterPlayerMove = requiredFunction(mechanics, "tickVisionDebuffAfterPlayerMove", "mechanics");
    const tickPieceNameCorruptionAfterPlayerMove = requiredFunction(mechanics, "tickPieceNameCorruptionAfterPlayerMove", "mechanics");
    const tickTemptationTargetAfterPlayerMove = requiredFunction(mechanics, "tickTemptationTargetAfterPlayerMove", "mechanics");
    const maybeReactToPlayerFrontlinePressure = requiredFunction(mechanics, "maybeReactToPlayerFrontlinePressure", "mechanics");
    const setAIPressure = requiredFunction(mechanics, "setAIPressure", "mechanics");
    const setDialogueLine = requiredFunction(mechanics, "setDialogueLine", "mechanics");
    const findFatalBlunderKillerMove = requiredFunction(mechanics, "findFatalBlunderKillerMove", "mechanics");
    const startFatalBlunderSequence = requiredFunction(mechanics, "startFatalBlunderSequence", "mechanics");
    const rollUnderTablePeekSceneForTurn = requiredFunction(mechanics, "rollUnderTablePeekSceneForTurn", "mechanics");
    const getShiftedPlayerMove = typeof mechanics.getShiftedPlayerMove === "function"
      ? mechanics.getShiftedPlayerMove : () => null;
    const serviceAfterPlayerMove = typeof mechanics.serviceAfterPlayerMove === "function"
      ? mechanics.serviceAfterPlayerMove : () => null;
    const refreshServiceSuggestion = typeof mechanics.refreshServiceSuggestion === "function"
      ? mechanics.refreshServiceSuggestion : () => null;
    const serviceAfterHerMove = typeof mechanics.serviceAfterHerMove === "function"
      ? mechanics.serviceAfterHerMove : () => null;
    const finishServiceMatch = typeof outcome.finishServiceMatch === "function"
      ? outcome.finishServiceMatch : () => false;

    const cleanupPortNames = [
      "finishAdvantageReversal", "clearPortraitReaction", "clearUnderTableShoePeekPulse",
      "clearFootrubParallel", "clearPieceNameCorruption", "clearTemptationTarget",
      "clearTimeCheatAnimationTimer", "clearCheatDeclaration", "clearContractResult",
      "setVisionDebuffDataset"
    ];
    const cleanupPorts = {};
    cleanupPortNames.forEach((name) => {
      cleanupPorts[name] = requiredFunction(outcome, name, "outcome");
    });
    const recordPlayerDefeat = requiredFunction(outcome, "recordPlayerDefeat", "outcome");
    const resetDefeatStreakOnPlayerWin = requiredFunction(outcome, "resetDefeatStreakOnPlayerWin", "outcome");
    const clearHostessDamage = requiredFunction(outcome, "clearHostessDamage", "outcome");
    const interceptTerminal = typeof outcome.interceptTerminal === "function" ? outcome.interceptTerminal : () => false;
    const isTrueEndUnwinnable = typeof outcome.isTrueEndUnwinnable === "function" ? outcome.isTrueEndUnwinnable : () => false;
    const beforePlayerMove = typeof outcome.beforePlayerMove === "function" ? outcome.beforePlayerMove : () => false;
    const chooseForcedMove = typeof ai.chooseForcedMove === "function" ? ai.chooseForcedMove : () => null;

    function clearSelection() {
      const state = getState();
      state.selectedId = null;
      state.legalTargets = [];
    }

    function selectPiece(piece) {
      const state = getState();
      if (!piece || piece.side !== red || state.turn !== red || state.gameOver || interactionBlocked()) return false;
      if (options.onPlayerActivity) options.onPlayerActivity();
      state.selectedId = piece.id;
      state.legalTargets = getPlayerMoves(piece);
      scheduleAIWarmup();
      playSound("pieceSelect");
      emitEvent("onSelectPiece", { lastEvent: "select" });
      return true;
    }

    function findLegalTarget(x, y) {
      return getState().legalTargets.find((move) => move.x === x && move.y === y) || null;
    }

    function captureImpactProfile(captured, actor, moveDurationMs, captureDurationMs) {
      if (!captured) return null;
      const weight = captured.type === "chariot" ? "heavy"
        : captured.type === "cannon" || captured.type === "horse" ? "medium" : "light";
      const profiles = {
        light: { hitStopMs: 60, shakePx: 1.5, shakeMs: 120 },
        medium: { hitStopMs: 75, shakePx: 2.5, shakeMs: 160 },
        heavy: { hitStopMs: 90, shakePx: 3.5, shakeMs: 200 }
      };
      const profile = profiles[weight];
      const opponentCapture = actor === "ai";
      return {
        weight,
        hitStopMs: Math.min(90, profile.hitStopMs + (opponentCapture ? 7 : 0)),
        shakePx: Math.min(4, profile.shakePx + (opponentCapture ? 0.5 : 0)),
        shakeMs: Math.min(220, profile.shakeMs + (opponentCapture ? 20 : 0)),
        delayMs: Math.max(0, moveDurationMs),
        exitDurationMs: Math.max(1, Math.min(260, captureDurationMs || 260))
      };
    }

    function rejectMove(reason) {
      const eventName = reason === "mustResolveCheck" ? "onMustResolveCheck" : "onBadMove";
      playSound("badMove");
      emitEvent(eventName, { lastEvent: "badMove", reason });
    }

    function emitEvent(eventName, context = {}) {
      const state = getState();
      setPhase(analyzePhase(context));
      // An ordinary AI move preserves the line already on screen.
      if (eventName !== "onMovePiece" || context.lastEvent !== "aiMove") {
        setDialogueFromEvent(eventName);
      }
      state.lastEvent = context.lastEvent || eventName;
      state.actionClock += 1;

      if (eventName === "onCheckEnemyGeneral") setPhase("nervous");
      if (eventName === "onPlayerInDanger") setPhase("dominant_check");
      if (eventName === "onPlayerWin") {
        clearHostessDamage(false);
        setPhase("flustered_defeated");
      }
      if (eventName === "onPlayerLose") {
        recordPlayerDefeat(context.lastEvent || state.lastEvent);
        setPhase("smug_victory");
        switchBGM("victory");
        playSound(context.lastEvent === "playerLose" ? "checkmate" : "lose");
        triggerScreenFeedback("lose", 1040);
      } else if (eventName === "onPlayerWin") {
        resetDefeatStreakOnPlayerWin(context.lastEvent || state.lastEvent);
        playSound("win");
        triggerScreenFeedback("win", 980);
      } else if (eventName === "onPlayerInDanger") {
        playSound("check");
        triggerScreenFeedback("check", 820);
      } else if (eventName === "onCheckEnemyGeneral") {
        playSound("checkGiven");
        triggerScreenFeedback("check-given", 620);
      } else if (eventName === "onPlayerPieceCaptured") {
        triggerScreenFeedback("impact", 760);
      } else if (eventName === "onCaptureEnemy") {
        triggerScreenFeedback("capture", 620);
      }

      if (maybeRunEventDirector(eventName, context)) {
        render();
        return true;
      }
      const choiceSource = eventName === "onPlayerInDanger" || eventName === "onPlayerPieceCaptured" ? "pressure" : null;
      if (choiceSource && maybeOpenChoiceEvent({ source: choiceSource, eventName, ...context })) return true;
      if (maybeRunAutomaticSwitchChess(eventName, context)) return true;
      if (maybeTriggerContentEvent(eventName, context)) {
        render();
        return true;
      }
      render();
      return false;
    }

    function clearSettlementEffects(reason = "settlement", options = {}) {
      const state = getState();
      if (state.advantageReversalScene.active) cleanupPorts.finishAdvantageReversal(reason, { resumeClock: false });
      clearSelection();
      cleanupPorts.clearPortraitReaction(reason, { immediate: true });
      cleanupPorts.clearUnderTableShoePeekPulse();
      state.choice.open = null;
      if (options.clearDefeatReplay) state.defeatReplayOpen = false;
      state.falseOpening = null;
      state.visionDebuffLevel = 0;
      state.visionDebuffTurns = 0;
      cleanupPorts.setVisionDebuffDataset("0");
      state.underTableView.open = false;
      cleanupPorts.clearFootrubParallel(reason);
      cleanupPorts.clearPieceNameCorruption("silent");
      cleanupPorts.clearTemptationTarget("silent");
      state.cheat.switchChessAnimation = null;
      state.cheat.reviveCheatAnimation = null;
      state.cheat.advantageReversal = null;
      state.cheatDirector.pendingPrelude = null;
      cleanupPorts.clearTimeCheatAnimationTimer();
      state.timeCheat.pendingAnimation = null;
      cleanupPorts.clearCheatDeclaration(false);
      cleanupPorts.clearContractResult();
      state.lastCleanupReason = reason;
    }

    function clearPlayerLossDebuffs(reason = "loss") {
      clearSettlementEffects(reason, { clearDefeatReplay: true });
    }

    function clearPlayerWinEffects(reason = "win") {
      clearSettlementEffects(reason, { clearDefeatReplay: false });
    }

    function settleBoardWinner(winner, reason) {
      const state = getState();
      if (interceptTerminal(winner, reason)) return true;
      cancelScheduledAI();
      state.gameOver = true;
      state.winner = winner;
      const finalize = () => {
        outcome.resetStrokeMode?.();
        if (winner === black) clearPlayerLossDebuffs(reason);
        else clearPlayerWinEffects(reason);
        pauseClock("gameOver");
        emitEvent(winner === red ? "onPlayerWin" : "onPlayerLose", {
          lastEvent: reason === "wagerFinalDefeat" ? reason : winner === red ? "playerWin" : "playerLose"
        });
        finishServiceMatch(winner, reason);
      };
      if (winner === black && outcome.deferLossForStrokeClimax?.(reason, finalize)) {
        pauseClock("gameOver");
        return true;
      }
      finalize();
      return true;
    }

    function checkTerminalAfterMove(captured) {
      if (!captured || captured.type !== "general") return false;
      const winner = captured.side === black ? red : black;
      return settleBoardWinner(winner, winner === red ? "generalCaptured" : "checkmate");
    }

    function settleSideWithoutLegalMove(side) {
      if (hasLegalMoveForSide(side)) return false;
      const winner = opponent(side);
      return settleBoardWinner(winner, winner === red ? "noLegalMoves" : "checkmate");
    }

    function clearBoardMoveAnimation(renderAfter = false) {
      const state = getState();
      const domain = state.boardMoveFX;
      if (domain.timer !== null) {
        clearTimeoutFn(domain.timer);
        domain.timer = null;
      }
      const hadAnimation = Boolean(domain.animation);
      domain.animation = null;
      if (hadAnimation) state.renderCache.boardRenderKey = "";
      if (renderAfter && hadAnimation && state.pieces.length) render();
      return hadAnimation;
    }

    function startBoardMoveAnimation(piece, from, to, captured, actor, opponentCheatTell = false, moveShift) {
      const state = getState();
      clearBoardMoveAnimation(false);
      const domain = state.boardMoveFX;
      const sequence = domain.sequence + 1;
      domain.sequence = sequence;
      const durationMs = moveShift ? SHIFTED_MOVE_ANIMATION_MS : boardMoveAnimationMs;
      const captureDurationMs = boardCaptureAnimationMs;
      const animation = {
        sequence,
        pieceId: piece.id,
        side: piece.side,
        type: piece.type,
        label: displayLabel(piece),
        from: { ...from },
        to: { ...to },
        ...(moveShift && { moveShift }),
        actor,
        opponentCheatTell: actor === "ai" && opponentCheatTell === true,
        durationMs,
        captureDurationMs,
        captured: captured ? {
          pieceId: captured.id,
          side: captured.side,
          type: captured.type,
          label: displayLabel(captured)
        } : null,
        impact: captureImpactProfile(captured, actor, durationMs, captureDurationMs)
      };
      domain.animation = animation;
      state.renderCache.boardRenderKey = "";
      const impactEndMs = animation.impact
        ? animation.impact.delayMs + animation.impact.hitStopMs + animation.impact.exitDurationMs
        : 0;
      const clearDelay = Math.max(animation.durationMs, animation.captureDurationMs, impactEndMs)
        + boardMoveAnimationClearBufferMs;
      let handle = null;
      handle = setTimeoutFn(() => {
        const current = getState();
        if (current !== state || current.boardMoveFX !== domain || domain.timer !== handle) return;
        if (!domain.animation || domain.animation.sequence !== sequence) return;
        domain.timer = null;
        domain.animation = null;
        current.renderCache.boardRenderKey = "";
        if (current.pieces.length) render();
      }, clearDelay);
      domain.timer = handle;
      return animation;
    }

    function applyLiveMove(piece, move, actor, intended) {
      const state = getState();
      const activeBridge = getBridge();
      const bridgeEvidence = activeBridge ? activeBridge.beforeMove(piece, move, actor) : null;
      const from = { x: piece.x, y: piece.y };
      const captured = getPieceAt(move.x, move.y);
      if (captured) captured.alive = false;
      piece.x = move.x;
      piece.y = move.y;
      const to = { x: piece.x, y: piece.y };
      const moveShift = intended ? { from, intended, actual: to } : null;
      state.lastMove = {
        from, to, actor, pieceId: piece.id, capturedId: captured ? captured.id : null,
        ...(moveShift && { moveShift })
      };
      startBoardMoveAnimation(piece, from, to, captured, actor, bridgeEvidence?.opponentCheatTell, moveShift);
      logMove(actor, piece, formatCoord(from.x, from.y), formatCoord(to.x, to.y), captured);
      if (activeBridge) activeBridge.afterMove(bridgeEvidence);
      if (actor === "ai") {
        state.aiMovesCompleted += 1;
        playSound(captured ? "aiCapture" : "aiMove");
        startAIMovePresentation();
      } else {
        playSound(captured ? "playerCapture" : "playerMove");
      }
      if (actor === "ai" && captured && captured.side === red) triggerPlayerDamage();
      return captured;
    }

    function canRollbackAccusedMove(action) {
      const state = getState();
      return !state.gameOver && state.turn === red && action && action.generation === state.gameGeneration
        && Boolean(rollbackPlan(action, state.pieces));
    }

    function rollbackAccusedMove(action) {
      const state = getState();
      if (!canRollbackAccusedMove(action)) return false;
      const restored = rollbackPlan(action, state.pieces);
      cancelScheduledAI();
      clearBoardMoveAnimation(false);
      clearFalseOpening();
      state.pieces = restored;
      state.lastMove = action.restore && action.restore.lastMove ? JSON.parse(JSON.stringify(action.restore.lastMove)) : null;
      if (action.restore && Array.isArray(action.restore.moveLog)) state.moveLog = action.restore.moveLog.map((entry) => ({ ...entry }));
      if (state.clock.enabled && action.restore && action.restore.incrementMs) {
        state.clock.blackMs = Math.max(0, state.clock.blackMs - action.restore.incrementMs);
      }
      if (state.selectedId && !state.pieces.some((piece) => piece.id === state.selectedId && piece.alive && piece.side === red)) clearSelection();
      state.lastEvent = "accusationRollback";
      state.renderCache.boardRenderKey = "";
      state.renderCache.moveLogHTML = "";
      const moving = state.pieces.find((piece) => piece.id === action.pieceId);
      const animation = startBoardMoveAnimation(moving, action.to, action.from, null, "rollback");
      if (animation) animation.isRollback = true;
      return true;
    }

    function clearFalseOpeningTimer() {
      const state = getState();
      if (state.falseOpeningTimer !== null) {
        clearTimeoutFn(state.falseOpeningTimer);
        state.falseOpeningTimer = null;
        return true;
      }
      return false;
    }

    function deferFalseOpeningTimer() {
      const state = getState();
      if (state.falseOpeningTimer !== null) {
        clearFalseOpeningTimer();
        state.falseOpeningDeferred = true;
        return true;
      }
      return false;
    }

    function resumeDeferredFalseOpening() {
      const state = getState();
      if (!state.falseOpeningDeferred) return false;
      if (!gameplayFeatureEnabled("falseOpening")) {
        state.falseOpeningDeferred = false;
        return false;
      }
      if (!state.cheatUnlocked || state.gameOver || state.turn !== red) {
        state.falseOpeningDeferred = false;
        return false;
      }
      if (interactionBlocked() || visibilityState() === "hidden") return false;
      scheduleFalseOpening();
      return true;
    }

    function scheduleFalseOpening() {
      const state = getState();
      clearFalseOpeningTimer();
      state.falseOpeningDeferred = false;
      if (!gameplayFeatureEnabled("falseOpening")) return false;
      if (!state.cheatUnlocked || state.gameOver || state.turn !== red) return false;
      if (interactionBlocked() || visibilityState() === "hidden") {
        state.falseOpeningDeferred = true;
        return false;
      }
      const generation = state.gameGeneration;
      let handle = null;
      handle = setTimeoutFn(() => {
        const current = getState();
        if (current !== state || current.falseOpeningTimer !== handle || current.gameGeneration !== generation) return;
        current.falseOpeningTimer = null;
        createFalseOpening();
      }, falseOpeningDelayMs);
      state.falseOpeningTimer = handle;
      return true;
    }

    function makePlayerMove(move, { shiftFetishItem = true } = {}) {
      const state = getState();
      tickClock();
      if (state.gameOver) return false;
      const piece = getPieceById(state.selectedId);
      if (!piece) return false;
      const validatedMove = getPlayerMoves(piece).find((candidate) => (
        candidate.x === move.x && candidate.y === move.y
        && (candidate.captureId || null) === (move.captureId || null)
      ));
      if (!validatedMove) {
        clearSelection();
        rejectMove("illegalTarget");
        return false;
      }
      move = validatedMove;
      const activeBridge = getBridge();
      if (activeBridge && !activeBridge.allowPlayerMove()) return false;
      let intended;
      if (shiftFetishItem && state.turn === red && piece.side === red) {
        const shifted = getShiftedPlayerMove(piece, move, state.pieces);
        if (shifted) {
          intended = { x: move.x, y: move.y };
          move = shifted;
        }
      }
      if (options.onPlayerActivity) options.onPlayerActivity();
      if (beforePlayerMove(piece, move)) return true;
      const falseOpeningBeforeMove = state.falseOpening ? { ...state.falseOpening } : null;
      const tookFalseOpening = Boolean(falseOpeningBeforeMove && falseOpeningBeforeMove.pieceId === piece.id
        && falseOpeningBeforeMove.x === move.x && falseOpeningBeforeMove.y === move.y);
      const resistedFalseOpening = Boolean(falseOpeningBeforeMove && !tookFalseOpening);
      const captured = applyLiveMove(piece, move, "player", intended);
      if (captured) triggerHostessDamage(captured);
      const temptationResolved = resolveTemptationMoveResult(move);
      clearSelection();
      clearFalseOpening();
      const blackHasLegalMove = captured?.type === "general" ? true : hasLegalMoveForSide(black);
      const blackThreat = captured?.type === "general" || !blackHasLegalMove ? false : isGeneralThreatened(black);
      const unwinnable = isTrueEndUnwinnable();
      const serviceTerminal = !unwinnable && (captured?.type === "general" || !blackHasLegalMove);
      if (serviceTerminal) serviceAfterPlayerMove({
        pieceId: piece.id,
        intendedTo: intended || { x: move.x, y: move.y },
        actualTo: { x: piece.x, y: piece.y },
        captured,
        check: blackThreat,
        gameEnd: true
      });
      if (!unwinnable && checkTerminalAfterMove(captured)) return true;
      if (!unwinnable && settleSideWithoutLegalMove(black)) return true;
      const fatalKiller = findFatalBlunderKillerMove();
      if (temptationResolved) {
        state.falseHope = Math.min(falseHopeTakeoverStage, state.falseHope + 1);
      } else if (tookFalseOpening) {
        state.falseHope = Math.min(falseHopeTakeoverStage, state.falseHope + 1);
        setAIPressure(Math.max(state.aiPressureLevel, state.cheatUnlocked ? 5 : 3));
        state.lastEvent = "baitTaken";
      } else if (resistedFalseOpening && (captured || blackThreat)) {
        state.falseHope = Math.max(0, state.falseHope - 1);
        state.lastEvent = "baitResisted";
      } else {
        considerFalseHopeAfterPlayerMove({ captured, blackThreat });
      }
      tickVisionDebuffAfterPlayerMove();
      tickPieceNameCorruptionAfterPlayerMove();
      tickTemptationTargetAfterPlayerMove();
      const frontlineReacted = maybeReactToPlayerFrontlinePressure({ source: "playerMove", captured, blackThreat, temptationResolved });
      addClockIncrement(red);
      state.turn = black;
      switchClockTo(black);
      if (fatalKiller && startFatalBlunderSequence(fatalKiller, state.lastMove)) return true;
      if (frontlineReacted || temptationResolved || tookFalseOpening || resistedFalseOpening && (captured || blackThreat)) {
        render();
      } else {
        emitEvent(captured ? "onCaptureEnemy" : blackThreat ? "onCheckEnemyGeneral" : "onMovePiece", {
          lastEvent: captured ? "capture" : "move",
          capturedBy: captured ? red : null,
          capturedValue: captured ? captured.value : 0,
          capturedType: captured ? captured.type : null,
          capturedSide: captured ? captured.side : null
        });
      }
      serviceAfterPlayerMove({
        pieceId: piece.id,
        intendedTo: intended || { x: move.x, y: move.y },
        actualTo: { x: piece.x, y: piece.y },
        captured,
        check: blackThreat
      });
      maybeRunCheatDirector({ source: "playerMove", captured, blackThreat });
      adjustAIPressureAfterPlayerMove({ source: "playerMove", captured, blackThreat });
      scheduleAI();
      return true;
    }

    function handlePlayerTimeout() {
      const state = getState();
      state.clock.redMs = 0;
      state.gameOver = true;
      state.winner = black;
      state.turn = black;
      pauseClock("gameOver");
      const finalize = () => {
        outcome.resetStrokeMode?.();
        clearPlayerLossDebuffs("timeout");
        state.lastEvent = "playerTimeout";
        recordPlayerDefeat("playerTimeout");
        setDialogueFromEvent("onPlayerTimeout");
        setPhase("smug_victory");
        switchBGM("victory");
        playSound("lose");
        triggerScreenFeedback("lose", 1040);
        render();
      };
      if (outcome.deferLossForStrokeClimax?.("timeout", finalize)) return true;
      finalize();
      return true;
    }

    function handleAITimeout() {
      const state = getState();
      if (isTrueEndUnwinnable()) { state.clock.blackMs = 60000; return false; }
      if (interceptTerminal(red, "aiTimeout")) return true;
      state.clock.blackMs = 0;
      if (gameplayFeatureEnabled("aiTimeCheat") && state.cheatUnlocked && !state.timeCheat.aiSaveUsed) {
        const saved = saveAIFromTimeout("timeout");
        if (saved) return saved;
      }
      state.gameOver = true;
      outcome.resetStrokeMode?.();
      state.winner = red;
      state.turn = red;
      clearPlayerWinEffects("aiTimeout");
      pauseClock("gameOver");
      state.lastEvent = "aiTimeout";
      resetDefeatStreakOnPlayerWin("aiTimeout");
      setDialogueFromEvent("onAITimeout");
      setPhase("flustered_defeated");
      playSound("win");
      triggerScreenFeedback("win", 980);
      render();
      return true;
    }

    function makeAIMove() {
      const state = getState();
      if (state.gameOver || state.turn !== black || interactionBlocked() || state.clock.pausedReason) return false;
      cancelScheduledAI();
      tickClock();
      if (state.gameOver) return false;
      const profile = levelConfig();
      const thinkStartedAt = now();
      const metrics = createMetrics(profile);
      state.aiMetrics = metrics;
      const moves = legalMovesForSide(black, state.pieces, {
        prelimit: profile.legalLimit,
        orderScore: profile.scorer === "soft" && !state.cheatUnlocked ? cheapSoftMoveOrderScore : cheapMoveOrderScore
      });
      metrics.rootLegalMoves = moves.length;
      const activeBridge = getBridge();
      if (moves.length === 0) {
        const cheatEscape = isTrueEndUnwinnable() && activeBridge ? activeBridge.chooseAIMove(moves, null) : null;
        if (!cheatEscape) {
          metrics.thinkMs = Number((now() - thinkStartedAt).toFixed(3));
          state.aiMetrics = metrics;
          settleSideWithoutLegalMove(black);
          return false;
        }
        metrics.thinkMs = Number((now() - thinkStartedAt).toFixed(3));
        state.aiMetrics = metrics;
        tickClock();
        if (state.gameOver) return false;
        const captured = applyLiveMove(cheatEscape.piece, cheatEscape.move, "ai");
        if (checkTerminalAfterMove(captured)) return true;
        if (settleSideWithoutLegalMove(red)) return true;
        const redThreat = isGeneralThreatened(red);
        addClockIncrement(black);
        state.turn = red;
        switchClockTo(red);
        emitEvent(captured ? "onPlayerPieceCaptured" : redThreat ? "onPlayerInDanger" : "onMovePiece", {
          lastEvent: captured ? "aiCapture" : "aiMove",
          completedAIReply: true,
          capturedBy: captured ? black : null,
          capturedValue: captured ? captured.value : 0,
          capturedType: captured ? captured.type : null,
          capturedSide: captured ? captured.side : null
        });
        serviceAfterHerMove({ captured, check: redThreat });
        refreshServiceSuggestion();
        return true;
      }
      const forced = chooseForcedMove(state.pieces);
      // A scripted policy supplies a preference, never permission for an illegal
      // move. Revalidate against the complete legal set (not the AI prelimit).
      const forcedMove = forced && legalMovesForSide(black, state.pieces).find(({ piece, move }) => (
        piece.id === forced.piece.id && move.x === forced.move.x && move.y === forced.move.y
        && (move.captureId || null) === (forced.move.captureId || null)
      ));
      const rankedMoves = forcedMove ? [forcedMove] : rankMoves(moves, selectMoveScorer(metrics), state.pieces, metrics);
      markWarmupComplete();
      const choice = forcedMove || (activeBridge ? activeBridge.chooseAIMove(moves, rankedMoves[0]) : rankedMoves[0]);
      metrics.thinkMs = Number((now() - thinkStartedAt).toFixed(3));
      state.aiMetrics = metrics;
      tickClock();
      if (state.gameOver) return false;
      const captured = applyLiveMove(choice.piece, choice.move, "ai");
      if (checkTerminalAfterMove(captured)) return true;
      if (settleSideWithoutLegalMove(red)) return true;
      const redThreat = isGeneralThreatened(red);
      addClockIncrement(black);
      state.turn = red;
      switchClockTo(red);
      if (state.underTableView.open) rollUnderTablePeekSceneForTurn({ reason: "new-player-turn", render: false });
      emitEvent(captured ? "onPlayerPieceCaptured" : redThreat ? "onPlayerInDanger" : "onMovePiece", {
        lastEvent: captured ? "aiCapture" : "aiMove",
        completedAIReply: true,
        capturedBy: captured ? black : null,
        capturedValue: captured ? captured.value : 0,
        capturedType: captured ? captured.type : null,
        capturedSide: captured ? captured.side : null
      });
      serviceAfterHerMove({ captured, check: redThreat });
      refreshServiceSuggestion();
      if (state.cheatUnlocked && !state.gameOver && state.turn === red) scheduleFalseOpening();
      return true;
    }

    function commitFatalBlunderKillerMove(killer) {
      const state = getState();
      const captured = applyLiveMove(killer.piece, killer.move, "ai");
      if (checkTerminalAfterMove(captured)) return true;
      if (settleSideWithoutLegalMove(red)) return true;
      addClockIncrement(black);
      state.turn = red;
      switchClockTo(red);
      emitEvent("onPlayerInDanger", { lastEvent: "fatalBlunderEscaped" });
      return true;
    }

    return Object.freeze({
      applyLiveMove,
      canRollbackAccusedMove,
      checkTerminalAfterMove,
      clearBoardMoveAnimation,
      clearFalseOpeningTimer,
      clearPlayerLossDebuffs,
      clearPlayerWinEffects,
      clearSelection,
      commitFatalBlunderKillerMove,
      deferFalseOpeningTimer,
      emitEvent,
      findLegalTarget,
      handleAITimeout,
      handlePlayerTimeout,
      makeAIMove,
      makePlayerMove,
      rejectMove,
      resumeDeferredFalseOpening,
      rollbackAccusedMove,
      scheduleFalseOpening,
      selectPiece,
      settleBoardWinner,
      settleSideWithoutLegalMove,
      startBoardMoveAnimation
    });
  }

  return Object.freeze({ createController });
});
