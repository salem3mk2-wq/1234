(function attachAdvantagePresentation(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessAdvantagePresentation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createAdvantagePresentationModule() {
  "use strict";

  function requiredFunction(owner, name, group) {
    const value = owner && owner[name];
    if (typeof value !== "function") throw new TypeError(`${group} requires ${name}()`);
    return value;
  }

  function optionalFunction(owner, name, fallback) {
    const value = owner && owner[name];
    return typeof value === "function" ? value : fallback;
  }

  function hintKey(phase) {
    if (phase === "waiting") return "advantageReversal.waiting";
    if (phase === "floorBait") return "advantageReversal.floor";
    if (phase === "feetApproach") return "advantageReversal.approach";
    if (phase === "sniffing") return "advantageReversal.sniff";
    return "advantageReversal.placing";
  }

  function hintCue(phase) {
    if (phase === "waiting") return "down";
    if (phase === "floorBait" || phase === "sniffing") return "up";
    return "";
  }

  function createController(options) {
    const source = options || {};
    const cutin = source.cutin || null;
    const getState = requiredFunction(source, "getState", "advantage presentation");
    const environment = source.environment || {};
    const setTimeoutFn = requiredFunction(environment, "setTimeout", "advantage presentation environment");
    const clearTimeoutFn = requiredFunction(environment, "clearTimeout", "advantage presentation environment");
    const setIntervalFn = requiredFunction(environment, "setInterval", "advantage presentation environment");
    const clearIntervalFn = requiredFunction(environment, "clearInterval", "advantage presentation environment");
    const visibilityState = requiredFunction(environment, "visibilityState", "advantage presentation environment");

    const timings = source.timings || {};
    const placeMs = Math.max(0, Number(timings.placeMs) || 0);
    const dropMs = Math.max(0, Number(timings.dropMs) || 0);
    const approachMs = Math.max(0, Number(timings.approachMs) || 0);
    const revealHoldMs = Math.max(0, Number(timings.revealHoldMs) || 0);
    const sniffSoundMs = Math.max(1, Number(timings.sniffSoundMs) || 1);

    const rules = source.rules || {};
    const black = rules.black;
    const currentTurnIndex = requiredFunction(rules, "currentTurnIndex", "advantage presentation rules");
    const featureGateBypassed = requiredFunction(rules, "featureGateBypassed", "advantage presentation rules");
    const interactionBlocked = requiredFunction(rules, "interactionBlocked", "advantage presentation rules");

    const planPort = source.plan || {};
    const preparePlan = requiredFunction(planPort, "prepare", "advantage presentation plan");
    const validatePlan = requiredFunction(planPort, "validate", "advantage presentation plan");
    const planValid = requiredFunction(planPort, "valid", "advantage presentation plan");

    const content = source.content || {};
    const contentById = requiredFunction(content, "byId", "advantage presentation content");
    const localizedText = requiredFunction(content, "localizedText", "advantage presentation content");
    const applyResult = requiredFunction(content, "applyResult", "advantage presentation content");
    const startContent = requiredFunction(content, "start", "advantage presentation content");
    const markCompleted = requiredFunction(content, "markCompleted", "advantage presentation content");
    const recordContentHistory = requiredFunction(content, "recordHistory", "advantage presentation content");

    const director = source.director || {};
    const finalizeDispatch = requiredFunction(director, "finalize", "advantage presentation director");
    const abandonDispatch = requiredFunction(director, "abandon", "advantage presentation director");
    const dispatchActive = requiredFunction(director, "active", "advantage presentation director");
    const beginForcedDispatch = requiredFunction(director, "beginForced", "advantage presentation director");

    const flow = source.flow || {};
    const restartGame = requiredFunction(flow, "restartGame", "advantage presentation flow");
    const clearPortraitReaction = requiredFunction(flow, "clearPortraitReaction", "advantage presentation flow");
    const clearAIMoveCG = requiredFunction(flow, "clearAIMoveCG", "advantage presentation flow");
    const closeUnderTable = requiredFunction(flow, "closeUnderTable", "advantage presentation flow");
    const cancelAI = requiredFunction(flow, "cancelAI", "advantage presentation flow");
    const scheduleAI = requiredFunction(flow, "scheduleAI", "advantage presentation flow");
    const clearSelection = requiredFunction(flow, "clearSelection", "advantage presentation flow");
    const pauseClock = requiredFunction(flow, "pauseClock", "advantage presentation flow");
    const resumeClock = requiredFunction(flow, "resumeClock", "advantage presentation flow");
    const onFinish = optionalFunction(flow, "onFinish", () => {});
    const onClimaxCommitted = optionalFunction(flow, "onClimaxCommitted", () => {});

    const feedback = source.feedback || {};
    const playSound = requiredFunction(feedback, "playSound", "advantage presentation feedback");
    const setDialogueLine = requiredFunction(feedback, "setDialogueLine", "advantage presentation feedback");

    const view = source.view || {};
    const elements = view.elements || {};
    const dom = view.dom || {};
    const toggleClass = requiredFunction(dom, "toggleClass", "advantage presentation DOM");
    const setAttribute = requiredFunction(dom, "setAttribute", "advantage presentation DOM");
    const setText = requiredFunction(dom, "setText", "advantage presentation DOM");
    const boardLockLayer = requiredFunction(view, "boardLockLayer", "advantage presentation view");
    const syncInert = requiredFunction(view, "syncInert", "advantage presentation view");
    const requestRender = requiredFunction(view, "requestRender", "advantage presentation view");
    const translate = requiredFunction(view, "translate", "advantage presentation view");

    function gameState() {
      const state = getState();
      if (!state || !state.advantageReversalScene) {
        throw new TypeError("advantage presentation requires state.advantageReversalScene");
      }
      return state;
    }

    function sceneState() {
      return gameState().advantageReversalScene;
    }

    function requiredAssetsAvailable() {
      return Object.values(sceneState().assetAvailable).every((available) => available !== false);
    }

    function clearTimers() {
      const presentation = sceneState();
      if (presentation.timer !== null) {
        clearTimeoutFn(presentation.timer);
        presentation.timer = null;
      }
      if (presentation.soundTimer !== null) {
        clearIntervalFn(presentation.soundTimer);
        presentation.soundTimer = null;
      }
    }

    function boardLocked() {
      const presentation = sceneState();
      return Boolean(
        presentation.active
        && (presentation.plan?.finalEndgame || presentation.phase === "sniffing" || presentation.phase === "climax" || presentation.phase === "revealing")
      );
    }

    function snapshot() {
      const state = gameState();
      const presentation = state.advantageReversalScene;
      const validation = validatePlan(presentation.plan, {
        force: presentation.forceResolver,
        allowAnyTurn: presentation.active
      });
      const layer = boardLockLayer();
      return {
        active: presentation.active,
        eventId: presentation.eventId,
        phase: presentation.phase,
        committed: presentation.committed,
        planId: presentation.plan ? presentation.plan.planId : "",
        planValid: Boolean(presentation.plan && validation.valid),
        planValidationReason: presentation.plan ? validation.reason : "",
        appliedResults: presentation.appliedResults.slice(),
        timerActive: presentation.timer !== null,
        soundTimerActive: presentation.soundTimer !== null,
        triggerCount: presentation.triggerCount,
        startedTurn: presentation.startedTurn,
        forceResolver: presentation.forceResolver,
        source: presentation.source,
        lastCleanupReason: presentation.lastCleanupReason,
        assetAvailable: { ...presentation.assetAvailable },
        sceneVisible: Boolean(elements.advantageReversalScene && !elements.advantageReversalScene.hidden),
        boardLocked: boardLocked(),
        boardInert: Boolean(
          (elements.boardPanel && elements.boardPanel.hasAttribute("inert"))
          || (elements.board && elements.board.hasAttribute("inert"))
        ),
        lockOverlayVisible: Boolean(layer && !layer.hidden),
        clockPausedReason: state.clock.pausedReason
      };
    }

    function dialogueText(index, fallback) {
      const event = contentById("slice8.advantage-reversal");
      const dialogueBeats = event ? event.beats.filter((beat) => beat.type === "dialogue") : [];
      const beat = dialogueBeats[Number(index) || 0];
      return beat ? localizedText(beat.text) : fallback;
    }

    function renderBoardLock() {
      const locked = boardLocked();
      const layer = boardLockLayer();
      toggleClass(elements.board, "advantage-reversal-board-locked", locked);
      if (!layer) return locked;
      layer.hidden = !locked;
      setAttribute(layer, "data-lock-phase", locked ? sceneState().phase : "");
      setAttribute(layer, "aria-hidden", "true");
      return locked;
    }

    function renderPresentation() {
      const state = gameState();
      const presentation = state.advantageReversalScene;
      const active = Boolean(presentation.active && !state.gameOver);
      const sceneVisible = Boolean(active && presentation.phase !== "revealing");
      toggleClass(elements.hostess, "advantage-reversal-scene-active", sceneVisible);
      toggleClass(elements.hostess, "advantage-reversal-sniffing", sceneVisible && presentation.phase === "sniffing");
      if (elements.advantageReversalScene) {
        elements.advantageReversalScene.hidden = !sceneVisible;
        toggleClass(elements.advantageReversalScene, "is-active", sceneVisible);
        setAttribute(elements.advantageReversalScene, "data-phase", sceneVisible ? presentation.phase : "idle");
        setAttribute(elements.advantageReversalScene, "aria-hidden", sceneVisible ? "false" : "true");
      }
      if (elements.advantageReversalHint) {
        setText(elements.advantageReversalHint, "");
        setAttribute(elements.advantageReversalHint, "data-cue", sceneVisible ? hintCue(presentation.phase) : "");
        setAttribute(elements.advantageReversalHint, "aria-hidden", "true");
      }
      if (sceneVisible) {
        const key = hintKey(presentation.phase);
        setAttribute(elements.hostess, "data-i18n-aria-label", key);
        setAttribute(elements.hostess, "aria-label", translate(key));
      }
      renderBoardLock();
      syncInert();
      return snapshot();
    }

    function schedulePhase(nextPhase, delayMs) {
      const presentation = sceneState();
      if (!presentation.active) return false;
      if (presentation.timer !== null) clearTimeoutFn(presentation.timer);
      const sequence = presentation.sequence;
      const handle = setTimeoutFn(() => {
        const current = sceneState();
        if (current.timer !== handle) return;
        current.timer = null;
        if (!current.active || current.sequence !== sequence) return;
        enterPhase(nextPhase);
      }, Math.max(0, Number(delayMs) || 0));
      presentation.timer = handle;
      return true;
    }

    function commitResults() {
      const presentation = sceneState();
      if (!presentation.active || presentation.committed) return presentation.committed;
      const event = contentById(presentation.eventId);
      const mechanicResult = event && (event.results || []).find((result) => result.type === "advantageReversal");
      if (!event || !mechanicResult) return false;
      const planOptions = {
        force: presentation.forceResolver,
        allowAnyTurn: true
      };
      const finalEndgame = presentation.plan?.finalEndgame;
      if (!finalEndgame && !planValid(presentation.plan, planOptions)) {
        presentation.plan = preparePlan({ force: true, allowAnyTurn: true, allowActiveScene: true });
      }
      if (!presentation.plan || !planValid(presentation.plan, planOptions)) return false;
      const context = {
        force: presentation.forceResolver,
        allowAnyTurn: true,
        source: presentation.source || "advantageReversalScene"
      };
      if (!applyResult(mechanicResult, { eventId: event.id, context })) return false;
      const appliedResults = [mechanicResult.type];
      if (!finalEndgame) {
        for (const result of event.results) {
          if (result !== mechanicResult && applyResult(result, { eventId: event.id, context })) appliedResults.push(result.type);
        }
      }
      setDialogueLine(
        dialogueText(1, "在女人的腳下待得很舒服吧？等你抬頭，局勢早已被翻盤了。"),
        "advantageReversal"
      );
      presentation.committed = true;
      presentation.appliedResults = appliedResults;
      markCompleted(event);
      finalizeDispatch(event, "player-returned", appliedResults);
      recordContentHistory({
        type: "complete",
        eventId: event.id,
        reason: "player-returned",
        presentation: "advantageReversalInteractive",
        committedResults: appliedResults.slice()
      });
      return true;
    }

    function startSniffSoundTimer(presentation) {
      const handle = setIntervalFn(() => {
        const current = sceneState();
        if (current.soundTimer !== handle) return;
        if (!current.active || current.phase !== "sniffing" || visibilityState() === "hidden") return;
        playSound(current.sequence % 2 === 0 ? "sniff" : "breath");
        current.sequence += 1;
      }, sniffSoundMs);
      presentation.soundTimer = handle;
    }

    function enterPhase(phase) {
      const state = gameState();
      const presentation = state.advantageReversalScene;
      if (!presentation.active) return false;
      presentation.phase = phase;
      if (phase === "placing") {
        playSound("move");
        schedulePhase("dropping", placeMs);
      } else if (phase === "dropping") {
        playSound("capture");
        schedulePhase("waiting", dropMs);
      } else if (phase === "waiting") {
        setDialogueLine(
          dialogueText(0, "哎呀，棋子掉到我腳邊了。……趴下去撿啊，順便聞一下也沒關係喔，Ｍ男。"),
          "advantageReversal"
        );
        playSound("ui");
      } else if (phase === "feetApproach") {
        playSound("heartbeat");
        schedulePhase("sniffing", approachMs);
      } else if (phase === "sniffing") {
        if (state.turn === black) cancelAI();
        clearSelection();
        if (!state.clock.pausedReason) pauseClock("advantageReversalScene");
        playSound("sniff");
        startSniffSoundTimer(presentation);
      }
      requestRender();
      return true;
    }

    function start(event, context) {
      const details = context || {};
      const state = gameState();
      const force = featureGateBypassed(details) || Boolean(details.force) || details.source === "qa";
      if (!event || state.advantageReversalScene.active || state.footrubParallel.active || !requiredAssetsAvailable()) return false;
      const prepared = details.preparedPlan || preparePlan({ force });
      if (!prepared || !planValid(prepared, { force, allowAnyTurn: Boolean(prepared.finalEndgame) })) return false;
      clearPortraitReaction("advantageReversal", { immediate: true });
      clearAIMoveCG("advantageReversal");
      if (state.underTableView.open) closeUnderTable();
      const presentation = sceneState();
      clearTimers();
      presentation.active = true;
      presentation.eventId = event.id;
      presentation.phase = "idle";
      presentation.plan = prepared;
      presentation.committed = false;
      presentation.appliedResults = [];
      presentation.sequence += 1;
      presentation.startedTurn = currentTurnIndex();
      presentation.triggerCount += 1;
      presentation.forceResolver = force;
      presentation.source = String(details.source || "eventDirector");
      presentation.lastCleanupReason = "";
      recordContentHistory({
        type: "start",
        eventId: event.id,
        trigger: String(details.trigger || "manual"),
        presentation: "advantageReversalInteractive"
      });
      if (prepared.finalEndgame) {
        cancelAI();
        clearSelection();
        if (!state.clock.pausedReason) pauseClock("advantageReversalScene");
      }
      return enterPhase("placing");
    }

    function openFloor() {
      const presentation = sceneState();
      if (!presentation.active || presentation.phase !== "waiting") return false;
      presentation.phase = "floorBait";
      playSound("ui");
      requestRender();
      return true;
    }

    function closeFloor() {
      const presentation = sceneState();
      if (!presentation.active || presentation.phase !== "floorBait") return false;
      presentation.phase = "waiting";
      playSound("ui");
      requestRender();
      return true;
    }

    function triggerTrap() {
      const state = gameState();
      const presentation = state.advantageReversalScene;
      if (!presentation.active || presentation.phase !== "floorBait") return false;
      if (state.turn === black) cancelAI();
      presentation.sequence += 1;
      return enterPhase("feetApproach");
    }

    function returnFromSniff() {
      const presentation = sceneState();
      if (!presentation.active || presentation.phase !== "sniffing") return false;
      clearTimers();
      presentation.sequence += 1;
      if (cutin && cutin.available()) {
        const sequence = presentation.sequence;
        presentation.phase = "climax";
        requestRender();
        const done = () => {
          const current = sceneState();
          if (!current.active || current.sequence !== sequence || current.phase !== "climax") return;
          revealResults({ fromClimax: true });
        };
        const failed = () => {
          const current = sceneState();
          if (!current.active || current.sequence !== sequence || current.phase !== "climax") return;
          finish("asset-error:cutin", { abort: true });
        };
        if (!cutin.play(done, failed)) done();
        return true;
      }
      return revealResults();
    }

    function revealResults(options) {
      const presentation = sceneState();
      presentation.phase = "revealing";
      if (!commitResults()) {
        finish("resolver-failed", { abort: true });
        return false;
      }
      // The cut back from the cum shot leaves its mark on the board for the rest of the match.
      if (options && options.fromClimax) onClimaxCommitted();
      const sequence = presentation.sequence;
      const handle = setTimeoutFn(() => {
        const current = sceneState();
        if (current.timer !== handle) return;
        current.timer = null;
        if (!current.active || current.sequence !== sequence || current.phase !== "revealing") return;
        finish("reveal-complete");
      }, revealHoldMs);
      presentation.timer = handle;
      requestRender();
      return true;
    }

    function finish(reason, options) {
      const details = options || {};
      const state = gameState();
      const presentation = state.advantageReversalScene;
      if (!presentation.active) return false;
      const eventId = presentation.eventId;
      const committed = presentation.committed;
      const plan = presentation.plan;
      clearTimers();
      presentation.sequence += 1;
      presentation.active = false;
      if (cutin && presentation.phase === "climax") cutin.stop();
      presentation.eventId = "";
      presentation.phase = "idle";
      presentation.plan = null;
      presentation.committed = false;
      presentation.appliedResults = [];
      presentation.startedTurn = 0;
      presentation.forceResolver = false;
      presentation.source = "";
      presentation.lastCleanupReason = reason;
      if (!committed || details.abort) {
        abandonDispatch(eventId, reason);
        recordContentHistory({ type: "abort", eventId, reason, presentation: "advantageReversalInteractive" });
      }
      onFinish(plan, reason, committed);
      if (state.clock.pausedReason === "advantageReversalScene" && details.resumeClock !== false) {
        resumeClock("advantageReversalScene");
      }
      if (details.render !== false) requestRender();
      const current = gameState();
      if (details.render !== false && !current.gameOver && current.turn === black && !interactionBlocked() && !current.clock.pausedReason) scheduleAI();
      return true;
    }

    function assetError(assetKey) {
      const presentation = sceneState();
      if (!Object.prototype.hasOwnProperty.call(presentation.assetAvailable, assetKey)) return false;
      presentation.assetAvailable[assetKey] = false;
      if (presentation.active) {
        finish(`asset-error:${assetKey}`, { abort: !presentation.committed });
      }
      return true;
    }

    function force() {
      const state = gameState();
      if (state.gameOver) restartGame();
      if (sceneState().active) finish("qa-restart");
      if (dispatchActive()) return false;
      const event = contentById("slice8.advantage-reversal");
      if (!event) return false;
      if (!beginForcedDispatch(event)) return false;
      const started = startContent(event, {
        trigger: "eventDirector",
        source: "qa",
        force: true
      }, {
        force: true,
        forceWindow: true
      });
      if (started) return true;
      abandonDispatch(event.id, "qa-start-failed");
      return false;
    }

    return Object.freeze({
      requiredAssetsAvailable,
      clearTimers,
      snapshot,
      hintKey: (phase) => hintKey(phase === undefined ? sceneState().phase : phase),
      hintCue: (phase) => hintCue(phase === undefined ? sceneState().phase : phase),
      dialogueText,
      renderBoardLock,
      render: renderPresentation,
      schedulePhase,
      commitResults,
      enterPhase,
      start,
      openFloor,
      closeFloor,
      triggerTrap,
      returnFromSniff,
      finish,
      assetError,
      force,
      boardLocked
    });
  }

  return Object.freeze({ createController, hintKey, hintCue });
});
