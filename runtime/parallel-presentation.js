(function attachChessParallelPresentation(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessParallelPresentation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createChessParallelPresentationModule() {
  "use strict";

  function requireFunction(value, label) {
    if (typeof value !== "function") throw new TypeError(label + " must be a function");
    return value;
  }

  function createController(options) {
    const settings = options || {};
    const getState = requireFunction(settings.getState, "getState");
    const elements = settings.elements || {};
    const dom = settings.dom || {};
    const config = settings.config || {};
    const environment = settings.environment || {};
    const rules = settings.rules || {};
    const mechanics = settings.mechanics || {};
    const feedback = settings.feedback || {};
    const content = settings.content || {};

    const setText = requireFunction(dom.setText, "dom.setText");
    const setAttribute = requireFunction(dom.setAttribute, "dom.setAttribute");
    const removeAttribute = requireFunction(dom.removeAttribute, "dom.removeAttribute");
    const toggleClass = requireFunction(dom.toggleClass, "dom.toggleClass");
    const now = requireFunction(environment.now, "environment.now");
    const random = requireFunction(environment.random, "environment.random");
    const visibilityState = requireFunction(environment.visibilityState, "environment.visibilityState");
    const setTimeoutFn = requireFunction(environment.setTimeout, "environment.setTimeout");
    const clearTimeoutFn = requireFunction(environment.clearTimeout, "environment.clearTimeout");
    const setIntervalFn = requireFunction(environment.setInterval, "environment.setInterval");
    const clearIntervalFn = requireFunction(environment.clearInterval, "environment.clearInterval");
    const currentTurnIndex = requireFunction(rules.currentTurnIndex, "rules.currentTurnIndex");
    const featureEnabled = requireFunction(rules.featureEnabled, "rules.featureEnabled");
    const interactionBlocked = requireFunction(rules.interactionBlocked, "rules.interactionBlocked");
    const translate = requireFunction(feedback.translate, "feedback.translate");
    const localize = requireFunction(content.localize, "content.localize");
    const scenes = config.scenes || {};
    const sceneIds = Array.isArray(config.sceneIds) ? config.sceneIds.slice() : [];
    const mechanicIds = Array.isArray(config.mechanicIds) ? config.mechanicIds.slice() : [];
    const red = config.red;
    const onceKey = String(config.onceKey || "under-table-peek");
    const historyLimit = Math.max(1, Number(config.historyLimit) || 24);
    const pulseMs = Math.max(0, Number(config.pulseMs) || 0);
    const motionIntervalMs = Math.max(1, Number(config.motionIntervalMs) || 2400);
    const tabletopBusy = typeof options.tabletopBusy === "function" ? options.tabletopBusy : () => false;

    function rootState() {
      return getState();
    }

    function presentationState() {
      return rootState().footrubParallel;
    }

    function underTableState() {
      return rootState().underTableView;
    }

    function peekScene(sceneId) {
      const id = sceneId === undefined ? underTableState().sceneId : sceneId;
      return scenes[id] || scenes.shoe;
    }

    function eventRunning() {
      const state = rootState();
      const presentation = state.footrubParallel;
      const visionRunning = state.visionDebuffLevel > 0 && state.visionDebuffTurns > 0;
      const corruptionRunning = state.pieceNameCorruption.remainingTurns > 0
        && state.pieceNameCorruption.entries.length > 0;
      const effectRunning = presentation.effectType === "dualDebuff"
        ? visionRunning && corruptionRunning
        : presentation.effectType === "pieceNameCorruption" ? corruptionRunning : visionRunning;
      return Boolean(presentation.active && presentation.eventId && presentation.imageSrc && effectRunning);
    }

    function sceneAssetAvailable(sceneId) {
      const view = underTableState();
      if (sceneId === "stockingFeet") return Boolean(view.shoeOffAvailable && view.feetOffAvailable);
      if (sceneId === "feetUp") return Boolean(view.shoeOffAvailable && view.feetUpAvailable);
      return Boolean(view.shoeAvailable);
    }

    function eligibleSceneIds(value) {
      const arousalValue = value === undefined ? rootState().arousal.value : value;
      return sceneIds.filter((sceneId) => {
        const scene = peekScene(sceneId);
        return arousalValue >= scene.minArousal && sceneAssetAvailable(sceneId);
      });
    }

    function shuffleSceneBag(ids, rng) {
      const bag = ids.slice();
      const sampleRandom = typeof rng === "function" ? rng : random;
      for (let index = bag.length - 1; index > 0; index -= 1) {
        const sample = Math.max(0, Math.min(0.999999, Number(sampleRandom()) || 0));
        const swapIndex = Math.floor(sample * (index + 1));
        const current = bag[index];
        bag[index] = bag[swapIndex];
        bag[swapIndex] = current;
      }
      const view = underTableState();
      if (bag.length > 1 && bag[bag.length - 1] === view.sceneId) {
        const swap = bag[0];
        bag[0] = bag[bag.length - 1];
        bag[bag.length - 1] = swap;
      }
      return bag;
    }

    function recordSceneHistory(sceneId, reason) {
      const state = rootState();
      const view = state.underTableView;
      view.sceneHistory.push({
        sceneId,
        reason: String(reason || "roll"),
        turn: currentTurnIndex(),
        arousal: state.arousal.value,
        at: now()
      });
      if (view.sceneHistory.length > historyLimit) {
        view.sceneHistory.splice(0, view.sceneHistory.length - historyLimit);
      }
    }

    function clearShoePeekPulse() {
      const view = underTableState();
      const handle = view.shoePeekPulseTimer;
      if (handle) {
        view.shoePeekPulseTimer = null;
        clearTimeoutFn(handle);
      }
      if (elements.hostessUnderTableView) {
        elements.hostessUnderTableView.classList.remove(
          "shoe-peek-pulse",
          "shoe-peek-pulse-a",
          "shoe-peek-pulse-b"
        );
      }
      return Boolean(handle);
    }

    function setPeekScene(sceneId, setOptions) {
      const opts = setOptions || {};
      const scene = peekScene(sceneId);
      if (!opts.force && !sceneAssetAvailable(scene.id)) return peekScene();
      clearShoePeekPulse();
      underTableState().sceneId = scene.id;
      if (opts.record !== false) recordSceneHistory(scene.id, opts.reason);
      if (opts.render !== false) render();
      return scene;
    }

    function rollSceneForTurn(rollOptions) {
      const opts = rollOptions || {};
      const state = rootState();
      const force = Boolean(opts.force);
      if (!force && (
        !featureEnabled("underTablePeek")
        || state.gameOver
        || state.turn !== red
        || interactionBlocked()
        || visibilityState() === "hidden"
      )) return peekScene();
      const turn = currentTurnIndex();
      if (!force && state.underTableView.sceneRolledTurn === turn) return peekScene();
      const eligible = eligibleSceneIds();
      if (!eligible.length) {
        return setPeekScene("shoe", {
          force: true,
          reason: "asset-fallback",
          render: opts.render !== false
        });
      }
      const signature = eligible.join("|");
      const view = underTableState();
      if (signature !== view.sceneBagSignature) {
        view.sceneBag = [];
        view.sceneBagSignature = signature;
      }
      view.sceneBag = view.sceneBag.filter((sceneId) => eligible.indexOf(sceneId) !== -1);
      if (!view.sceneBag.length) view.sceneBag = shuffleSceneBag(eligible, opts.rng);
      const selectedId = view.sceneBag.pop() || eligible[0];
      view.sceneRolledTurn = turn;
      return setPeekScene(selectedId, {
        force: true,
        reason: opts.reason || "player-turn",
        render: opts.render !== false
      });
    }

    function peekSpentThisTurn() {
      return Boolean(rootState().arousal.gainedThisTurn[currentTurnIndex() + ":" + onceKey]);
    }

    function mechanicRoutingEnabled(routeOptions) {
      const opts = routeOptions || {};
      if (opts.routeMechanic === true) return true;
      if (opts.routeMechanic === false) return false;
      return Boolean(
        featureEnabled("eventDirector")
        && mechanicIds.some((mechanicId) => featureEnabled(mechanicId))
      );
    }

    function mechanicPlans(planOptions) {
      return mechanics.plans(planOptions || {});
    }

    function snapshotUnderTable() {
      const state = rootState();
      const view = state.underTableView;
      const scene = peekScene();
      return {
        open: view.open,
        toggleCount: view.toggleCount,
        lastToggleReason: view.lastToggleReason,
        backgroundAvailable: view.backgroundAvailable,
        shoeAvailable: view.shoeAvailable,
        shoeOffAvailable: view.shoeOffAvailable,
        feetOffAvailable: view.feetOffAvailable,
        feetUpAvailable: view.feetUpAvailable,
        steamAvailable: view.steamAvailable,
        sceneId: scene.id,
        sceneArousalGain: scene.arousalGain,
        sceneMinArousal: scene.minArousal,
        sceneBag: view.sceneBag.slice(),
        sceneRolledTurn: view.sceneRolledTurn,
        sceneHistory: view.sceneHistory.map((entry) => ({ ...entry })),
        peekCount: view.peekCount,
        lastPeekTurn: view.lastPeekTurn,
        lastPeekApplied: view.lastPeekApplied,
        mechanicCount: view.mechanicCount,
        lastMechanicId: view.lastMechanicId,
        lastMechanicApplied: view.lastMechanicApplied,
        lastMechanicReason: view.lastMechanicReason,
        mechanicRoutingEnabled: mechanicRoutingEnabled(),
        eligibleMechanics: mechanicPlans().map((plan) => plan.mechanicId),
        peekSpentThisTurn: peekSpentThisTurn(),
        shoePeekPulseActive: Boolean(
          elements.hostessUnderTableView
          && elements.hostessUnderTableView.classList.contains("shoe-peek-pulse")
        ),
        shoePeekPulseTimerPending: Boolean(view.shoePeekPulseTimer),
        visible: Boolean(elements.hostessUnderTableView && !elements.hostessUnderTableView.hidden),
        backgroundVisible: Boolean(elements.hostessUnderTableBackgroundImage && !elements.hostessUnderTableBackgroundImage.hidden),
        shoeVisible: Boolean(elements.hostessUnderTableShoeImage && !elements.hostessUnderTableShoeImage.hidden),
        shoeOffVisible: Boolean(elements.hostessUnderTableShoeOffImage && !elements.hostessUnderTableShoeOffImage.hidden),
        feetOffVisible: Boolean(elements.hostessUnderTableFeetOffImage && !elements.hostessUnderTableFeetOffImage.hidden),
        feetUpVisible: Boolean(elements.hostessUnderTableFeetUpImage && !elements.hostessUnderTableFeetUpImage.hidden),
        steamVisible: Boolean(elements.underTableSteamParticles && !elements.underTableSteamParticles.hidden),
        shoeHotspotVisible: Boolean(elements.underTableShoeHotspot && !elements.underTableShoeHotspot.hidden),
        hint: elements.underTablePeekHint ? elements.underTablePeekHint.textContent : ""
      };
    }

    function snapshot() {
      const state = rootState();
      const getComputedStyleFn = environment.getComputedStyle;
      return {
        ...state.footrubParallel,
        eventRunning: eventRunning(),
        underTable: snapshotUnderTable(),
        visible: Boolean(elements.hostessFootrubParallel && !elements.hostessFootrubParallel.hidden),
        artStageFit: elements.hostessFootrubImage && getComputedStyleFn
          ? getComputedStyleFn(elements.hostessFootrubImage).objectFit
          : "",
        imageVisible: Boolean(elements.hostessFootrubImage && !elements.hostessFootrubImage.hidden),
        feetImageVisible: Boolean(elements.hostessFootrubFeetImage && !elements.hostessFootrubFeetImage.hidden),
        footjobBodyVisible: Boolean(elements.hostessFootjobBodyImage && !elements.hostessFootjobBodyImage.hidden),
        footjobLegLeftVisible: Boolean(elements.hostessFootjobLegLeftImage && !elements.hostessFootjobLegLeftImage.hidden),
        footjobLegRightVisible: Boolean(elements.hostessFootjobLegRightImage && !elements.hostessFootjobLegRightImage.hidden),
        footjobPenisVisible: Boolean(elements.hostessFootjobPenisImage && !elements.hostessFootjobPenisImage.hidden),
        footjobSteamVisible: Boolean(elements.footjobSteamParticles && !elements.footjobSteamParticles.hidden),
        tabletopImageVisible: Boolean(elements.hostessFootrubTabletopImage && !elements.hostessFootrubTabletopImage.hidden),
        shoesniffBaseVisible: Boolean(elements.hostessShoesniffTabletopBaseImage && !elements.hostessShoesniffTabletopBaseImage.hidden),
        shoesniffShoeVisible: Boolean(elements.hostessShoesniffTabletopShoeImage && !elements.hostessShoesniffTabletopShoeImage.hidden),
        shoesniffSteamVisible: Boolean(elements.shoesniffTabletopSteam && !elements.shoesniffTabletopSteam.hidden),
        alertVisible: Boolean(
          elements.underTablePeekHint
          && elements.hostess
          && elements.hostess.classList.contains("footrub-under-table-alert")
        ),
        particleCount: elements.footrubParallelParticles ? elements.footrubParallelParticles.children.length : 0,
        boardBlocked: Boolean(elements.boardPanel && elements.boardPanel.hasAttribute("inert")),
        clockPausedReason: state.clock.pausedReason
      };
    }

    function triggerShoePeekPulse() {
      if (!elements.hostessUnderTableView || visibilityState() === "hidden") return false;
      clearShoePeekPulse();
      const view = underTableState();
      view.shoePeekPulseSequence += 1;
      const variantClass = view.shoePeekPulseSequence % 2 === 0
        ? "shoe-peek-pulse-b"
        : "shoe-peek-pulse-a";
      elements.hostessUnderTableView.classList.add("shoe-peek-pulse", variantClass);
      const handle = setTimeoutFn(() => {
        const currentView = underTableState();
        if (currentView.shoePeekPulseTimer !== handle) return;
        currentView.shoePeekPulseTimer = null;
        if (elements.hostessUnderTableView) {
          elements.hostessUnderTableView.classList.remove(
            "shoe-peek-pulse",
            "shoe-peek-pulse-a",
            "shoe-peek-pulse-b"
          );
        }
      }, pulseMs);
      view.shoePeekPulseTimer = handle;
      return true;
    }

    function showPeekDialogue(key, lastEvent) {
      const state = rootState();
      feedback.setDialogueLine(translate(key));
      state.lastEvent = lastEvent;
      feedback.renderDialogue();
      feedback.renderStatus();
    }

    function triggerPeekFeedback(feedbackOptions) {
      const opts = feedbackOptions || {};
      feedback.playSound("heartbeat");
      feedback.triggerScreenFeedback("peek", pulseMs);
      if (typeof opts.localPulse === "function") opts.localPulse();
    }

    function peek(peekOptions) {
      const opts = peekOptions || {};
      const state = rootState();
      const force = Boolean(opts.force);
      const scene = peekScene();
      const baseResult = {
        applied: false,
        amount: 0,
        value: state.arousal.value,
        source: scene.source,
        sceneId: scene.id,
        turn: currentTurnIndex()
      };
      if (!force && !featureEnabled("underTablePeek")) return { ...baseResult, reason: "feature-disabled" };
      if (state.gameOver || !state.underTableView.open) {
        return { ...baseResult, reason: state.gameOver ? "game-over" : "view-closed" };
      }
      if (!force && state.turn !== red) {
        showPeekDialogue("underTable.shoePeek.waitTurn", "underTableShoePeekWaitTurn");
        feedback.playSound("ui");
        return { ...baseResult, reason: "not-player-turn" };
      }
      if (!force && visibilityState() === "hidden") return { ...baseResult, reason: "page-hidden" };
      if (!force && interactionBlocked()) return { ...baseResult, reason: "interaction-blocked" };
      if (!sceneAssetAvailable(scene.id) || eventRunning()) {
        showPeekDialogue("underTable.shoePeek.unavailable", "underTableShoePeekUnavailable");
        feedback.playSound("ui");
        return { ...baseResult, reason: "scene-unavailable" };
      }
      if (peekSpentThisTurn()) {
        const cooldownResult = { ...baseResult, reason: "once-per-turn" };
        const view = underTableState();
        view.lastPeekTurn = cooldownResult.turn;
        view.lastPeekApplied = false;
        view.lastMechanicApplied = false;
        view.lastMechanicReason = "once-per-turn";
        showPeekDialogue("underTable.shoePeek.cooldown", "underTableShoePeekCooldown");
        feedback.playSound("ui");
        render();
        return cooldownResult;
      }

      const routeMechanic = mechanicRoutingEnabled(opts);
      let mechanicPlan = null;
      if (routeMechanic) {
        const plans = mechanicPlans({ bypassFeatureGate: Boolean(opts.bypassFeatureGate) });
        const forcedMechanicId = mechanicIds.indexOf(opts.forceMechanicId) !== -1
          ? opts.forceMechanicId
          : "";
        mechanicPlan = forcedMechanicId
          ? plans.find((plan) => plan.mechanicId === forcedMechanicId) || null
          : null;
        if (!mechanicPlan && !forcedMechanicId) {
          const mechanicId = mechanics.draw(
            plans.map((plan) => plan.mechanicId),
            typeof opts.rng === "function" ? opts.rng : random,
            "underTable"
          );
          mechanicPlan = plans.find((plan) => plan.mechanicId === mechanicId) || null;
        }
        if (!mechanicPlan) {
          const view = underTableState();
          view.lastMechanicId = forcedMechanicId;
          view.lastMechanicApplied = false;
          view.lastMechanicReason = "no-valid-mechanic";
          showPeekDialogue("underTable.mechanic.none", "underTableMechanicUnavailable");
          feedback.playSound("ui");
          return {
            ...baseResult,
            mechanicId: forcedMechanicId,
            mechanicApplied: false,
            reason: "no-valid-mechanic"
          };
        }
      }

      const mechanicResult = mechanicPlan
        ? mechanics.commit(mechanicPlan, scene.id)
        : { applied: false, mechanicId: "", reason: "routing-disabled" };
      if (mechanicPlan && !mechanicResult.applied) {
        const view = underTableState();
        view.lastMechanicId = mechanicResult.mechanicId;
        view.lastMechanicApplied = false;
        view.lastMechanicReason = mechanicResult.reason;
        showPeekDialogue("underTable.mechanic.none", "underTableMechanicCancelled");
        feedback.playSound("ui");
        return {
          ...baseResult,
          mechanicId: mechanicResult.mechanicId,
          mechanicApplied: false,
          reason: mechanicResult.reason
        };
      }

      const gainResult = feedback.gainArousal(scene.arousalGain, scene.source, { oncePerTurnKey: onceKey });
      const result = {
        ...gainResult,
        sceneId: scene.id,
        mechanicId: mechanicResult.mechanicId,
        mechanicApplied: mechanicResult.applied,
        mechanicReason: mechanicResult.reason
      };
      const view = underTableState();
      view.lastPeekTurn = result.turn;
      view.lastPeekApplied = Boolean(result.applied);
      view.lastMechanicId = mechanicResult.mechanicId;
      view.lastMechanicApplied = Boolean(mechanicResult.applied);
      view.lastMechanicReason = mechanicResult.reason;
      if (mechanicResult.applied) view.mechanicCount += 1;
      view.peekCount += 1;
      showPeekDialogue(
        mechanicResult.applied
          ? "underTable.mechanic." + mechanicResult.mechanicId
          : result.applied ? scene.dialogueKey : "underTable.shoePeek.max",
        mechanicResult.applied
          ? "underTableMechanic:" + mechanicResult.mechanicId
          : "underTablePeek:" + scene.id
      );
      triggerPeekFeedback({ localPulse: triggerShoePeekPulse });
      render();
      return result;
    }

    function setView(open, viewOptions) {
      const opts = viewOptions || {};
      const state = rootState();
      const next = Boolean(open) && (!state.gameOver || opts.force);
      const changed = state.underTableView.open !== next;
      if (typeof options.onViewChanging === "function") options.onViewChanging(next, opts, changed);
      if (!next) clearShoePeekPulse();
      if (next) feedback.clearPortraitReaction("under-table-view", { immediate: true });
      state.underTableView.open = next;
      if (changed && next && typeof options.onViewOpened === "function") options.onViewOpened();
      if (changed) state.underTableView.toggleCount += 1;
      state.underTableView.lastToggleReason = String(opts.reason || (next ? "open" : "close"));
      if (next && !opts.preserveScene) {
        rollSceneForTurn({ reason: opts.reason || "view-open", render: false });
      }
      render();
      if (changed && !next && typeof options.onViewClosed === "function") options.onViewClosed();
      return snapshotUnderTable();
    }

    function toggleView(toggleOptions) {
      const opts = toggleOptions || {};
      return setView(!underTableState().open, { ...opts, reason: opts.reason || "bottom-click" });
    }

    let lastSoundScene = "";
    function render() {
      if (typeof options.onPresentationChange === "function") options.onPresentationChange();
      const state = rootState();
      const presentation = state.footrubParallel;
      const running = eventRunning();
      const fatalBlunderActive = Boolean(state.fatalBlunder.active);
      const underTableOpen = Boolean(state.underTableView.open && !state.gameOver && !fatalBlunderActive);
      const isStroke = presentation.sceneKind === "stroke";
      const shouldShowParallel = Boolean(running && underTableOpen && !fatalBlunderActive && !isStroke);
      const showTabletop = running && !fatalBlunderActive && !underTableOpen && !tabletopBusy();
      const shouldShowRub = Boolean(
        shouldShowParallel && presentation.sceneKind === "footrub" && presentation.imageAvailable
      );
      const isShoesniff = presentation.sceneKind === "shoesniff";
      const footjobLayersAvailable = isShoesniff
        ? presentation.footjobBodyAvailable
          && presentation.shoesniffFrontLowerAvailable
          && presentation.shoesniffFrontUpperAvailable
          && presentation.shoesniffFrontPenisAvailable
        : presentation.footjobBodyAvailable
          && presentation.footjobLegLeftAvailable
          && presentation.footjobLegRightAvailable
          && presentation.footjobPenisAvailable;
      const shouldShowFootjob = Boolean(
        shouldShowParallel
        && (presentation.sceneKind === "footjob" || isShoesniff)
        && footjobLayersAvailable
      );
      const shouldShowStandardTabletop = Boolean(
        showTabletop && !isShoesniff && !isStroke && presentation.tabletopImageAvailable
      );
      const shouldShowShoesniffTabletop = Boolean(
        showTabletop
        && isShoesniff
        && presentation.shoesniffBaseAvailable
        && presentation.shoesniffShoeAvailable
      );
      const shouldShowStroke = Boolean(showTabletop && isStroke && presentation.strokeStillAvailable);
      const shouldShowTabletopCue = shouldShowStandardTabletop || shouldShowShoesniffTabletop || shouldShowStroke;
      const shouldAlert = Boolean(showTabletop && !isStroke);
      const scene = peekScene();
      const sceneAvailable = sceneAssetAvailable(scene.id);
      const showShoeScene = Boolean(underTableOpen && !shouldShowParallel && scene.id === "shoe");
      const showStockingFeetScene = Boolean(
        underTableOpen && !shouldShowParallel && scene.id === "stockingFeet"
      );
      const showFeetUpScene = Boolean(underTableOpen && !shouldShowParallel && scene.id === "feetUp");
      const showShoeOffLayer = Boolean(showStockingFeetScene || showFeetUpScene);
      const showSteam = Boolean(showShoeOffLayer && state.underTableView.steamAvailable);
      const shoePeekVisible = Boolean(
        underTableOpen && sceneAvailable && !shouldShowParallel && featureEnabled("underTablePeek")
      );
      // Stable keys avoid retriggering on ordinary renders and dialogue updates.
      if (typeof feedback.syncUnderTableSound === "function") {
        let cue = null;
        if (shouldShowRub || shouldShowFootjob) {
          cue = { key: "parallel:" + presentation.triggerCount + ":" + presentation.sceneKind,
            kind: shouldShowRub ? "cloth" : "rub",
            interval: shouldShowRub ? 960 : isShoesniff ? 960 : 1200 };
        } else if (showTabletop && !state.gameOver && (presentation.sceneKind === "footjob" || isShoesniff)) {
          // Back above the table the soles keep working on him: same wet strokes, quieter (owner 2026-11-27).
          cue = { key: "parallel-above:" + presentation.triggerCount + ":" + presentation.sceneKind,
            kind: "rub", interval: isShoesniff ? 960 : 1200, gainScale: 0.6 };
        } else if (underTableOpen && sceneAvailable && !running && showShoeOffLayer) {
          cue = { key: "scene:" + scene.id + ":" + state.underTableView.toggleCount, kind: "cloth" };
        }
        // Returning from bare stockings to the shoe includes the soft slip-on rustle.
        if (!cue && underTableOpen && sceneAvailable && !running && showShoeScene
          && (lastSoundScene === "stockingFeet" || lastSoundScene === "feetUp")) {
          cue = { key: "shoe-on:" + state.underTableView.sceneHistory.length + ":" + state.underTableView.toggleCount, kind: "cloth" };
        }
        // Hold the completed one-shot key across renders until the visible beat changes.
        if (cue || !underTableOpen || running || lastSoundScene !== "shoe" || state.gameOver || state.clock.pausedReason) feedback.syncUnderTableSound(cue);
        lastSoundScene = underTableOpen && !running ? scene.id : "";
      }
      const shoePeekSpent = peekSpentThisTurn();
      const shoePeekBlocked = Boolean(state.turn !== red || interactionBlocked());
      presentation.remainingTurns = running
        ? presentation.effectType === "dualDebuff"
          ? Math.min(state.visionDebuffTurns, state.pieceNameCorruption.remainingTurns)
          : presentation.effectType === "pieceNameCorruption"
            ? state.pieceNameCorruption.remainingTurns
            : state.visionDebuffTurns
        : 0;

      toggleClass(elements.hostess, "under-table-view-open", underTableOpen);
      toggleClass(elements.hostess, "under-table-peek-available", !fatalBlunderActive && !underTableOpen && !state.gameOver);
      toggleClass(elements.hostess, "footrub-tabletop-active", shouldShowTabletopCue);
      toggleClass(elements.hostess, "shoesniff-tabletop-active", shouldShowShoesniffTabletop);
      toggleClass(elements.hostess, "stroke-tabletop-active", shouldShowStroke);
      toggleClass(elements.hostess, "footrub-under-table-alert", shouldAlert);

      if (elements.hostessUnderTableView) {
        toggleClass(elements.hostessUnderTableView, "is-open", underTableOpen);
        elements.hostessUnderTableView.hidden = !underTableOpen;
        setAttribute(elements.hostessUnderTableView, "aria-hidden", underTableOpen ? "false" : "true");
        setAttribute(elements.hostessUnderTableView, "data-under-table-scene", scene.id);
      }
      if (elements.hostessUnderTableBackgroundImage) {
        elements.hostessUnderTableBackgroundImage.hidden = !state.underTableView.backgroundAvailable;
      }
      if (elements.hostessUnderTableShoeImage) {
        elements.hostessUnderTableShoeImage.hidden = !showShoeScene || !state.underTableView.shoeAvailable;
      }
      if (elements.hostessUnderTableShoeOffImage) {
        elements.hostessUnderTableShoeOffImage.hidden = !showShoeOffLayer || !state.underTableView.shoeOffAvailable;
      }
      if (elements.hostessUnderTableFeetOffImage) {
        elements.hostessUnderTableFeetOffImage.hidden = !showStockingFeetScene || !state.underTableView.feetOffAvailable;
      }
      if (elements.hostessUnderTableFeetUpImage) {
        elements.hostessUnderTableFeetUpImage.hidden = !showFeetUpScene || !state.underTableView.feetUpAvailable;
      }
      if (elements.underTableSteamParticles) elements.underTableSteamParticles.hidden = !showSteam;
      if (elements.underTableShoeHotspot) {
        elements.underTableShoeHotspot.hidden = !shoePeekVisible;
        toggleClass(elements.underTableShoeHotspot, "is-spent", shoePeekVisible && shoePeekSpent);
        toggleClass(elements.underTableShoeHotspot, "is-blocked", shoePeekVisible && shoePeekBlocked);
        toggleClass(
          elements.underTableShoeHotspot,
          "is-ready",
          shoePeekVisible && !shoePeekSpent && !shoePeekBlocked
        );
      }
      if (elements.hostess) {
        const portraitLabelKey = state.gameOver
          ? "portrait.restart"
          : underTableOpen ? scene.ariaKey : "portrait.button";
        setAttribute(elements.hostess, "data-i18n-aria-label", portraitLabelKey);
        setAttribute(elements.hostess, "aria-label", translate(portraitLabelKey));
        if (state.gameOver) setAttribute(elements.hostess, "title", translate("portrait.restart"));
        else removeAttribute(elements.hostess, "title");
      }
      if (elements.hostessFootrubTabletopImage) {
        elements.hostessFootrubTabletopImage.hidden = !shouldShowStandardTabletop;
      }
      if (elements.hostessStrokeTabletopImage) {
        elements.hostessStrokeTabletopImage.hidden = !shouldShowStroke || !presentation.strokeTabletopAvailable;
      }
      if (elements.hostessStrokeTabletopStill) {
        elements.hostessStrokeTabletopStill.hidden = !shouldShowStroke;
      }
      if (elements.hostessShoesniffTabletopBaseImage) {
        elements.hostessShoesniffTabletopBaseImage.hidden = !shouldShowShoesniffTabletop;
      }
      if (elements.hostessShoesniffTabletopShoeImage) {
        elements.hostessShoesniffTabletopShoeImage.hidden = !shouldShowShoesniffTabletop;
      }
      if (elements.shoesniffTabletopSteam) {
        elements.shoesniffTabletopSteam.hidden = !(
          shouldShowShoesniffTabletop && presentation.shoesniffSteamAvailable
        );
      }
      if (elements.underTablePeekHint) {
        setText(elements.underTablePeekHint, "");
        setAttribute(elements.underTablePeekHint, "data-cue", underTableOpen ? "up" : "down");
        setAttribute(elements.underTablePeekHint, "aria-hidden", "true");
      }

      if (!elements.hostessFootrubParallel) return running;
      toggleClass(elements.hostessFootrubParallel, "is-active", shouldShowParallel);
      elements.hostessFootrubParallel.hidden = !shouldShowParallel;
      setAttribute(elements.hostessFootrubParallel, "aria-hidden", shouldShowParallel ? "false" : "true");
      setAttribute(elements.hostessFootrubParallel, "data-parallel-scene", presentation.sceneKind);
      setAttribute(elements.hostessFootrubParallel, "data-footjob-motion", presentation.motionPattern);
      if (shouldShowRub && elements.hostessFootrubImage) {
        if (elements.hostessFootrubImage.getAttribute("src") !== presentation.imageSrc) {
          elements.hostessFootrubImage.src = presentation.imageSrc;
        }
        elements.hostessFootrubImage.alt = localize(presentation.imageAltSource);
        elements.hostessFootrubImage.hidden = false;
      } else if (elements.hostessFootrubImage) {
        elements.hostessFootrubImage.hidden = true;
      }
      if (shouldShowRub && presentation.feetImageAvailable && elements.hostessFootrubFeetImage) {
        if (elements.hostessFootrubFeetImage.getAttribute("src") !== presentation.feetImageSrc) {
          elements.hostessFootrubFeetImage.src = presentation.feetImageSrc;
        }
        elements.hostessFootrubFeetImage.alt = localize(presentation.imageAltSource);
        elements.hostessFootrubFeetImage.hidden = false;
      } else if (elements.hostessFootrubFeetImage) {
        elements.hostessFootrubFeetImage.hidden = true;
      }
      const footjobLayers = [
        [elements.hostessFootjobBodyImage, presentation.footjobBodySrc],
        [
          elements.hostessFootjobLegLeftImage,
          isShoesniff ? presentation.shoesniffFrontLowerSrc : presentation.footjobLegLeftSrc
        ],
        [
          elements.hostessFootjobLegRightImage,
          isShoesniff ? presentation.shoesniffFrontUpperSrc : presentation.footjobLegRightSrc
        ],
        [
          elements.hostessFootjobPenisImage,
          isShoesniff ? presentation.shoesniffFrontPenisSrc : presentation.footjobPenisSrc
        ]
      ];
      footjobLayers.forEach(([image, src]) => {
        if (!image) return;
        if (shouldShowFootjob && image.getAttribute("src") !== src) image.src = src;
        image.alt = shouldShowFootjob ? localize(presentation.imageAltSource) : "";
        image.hidden = !shouldShowFootjob;
      });
      if (elements.footjobSteamParticles) {
        elements.footjobSteamParticles.hidden = !(shouldShowFootjob && presentation.footjobSteamAvailable);
      }
      return running;
    }

    function handleLayerImageState(layer, available, requestedSrc) {
      const presentation = presentationState();
      const src = String(requestedSrc || "");
      let field = "";
      if (layer === "body") field = "footjobBodyAvailable";
      if (layer === "legLeft") {
        field = src === presentation.shoesniffFrontLowerSrc
          ? "shoesniffFrontLowerAvailable"
          : "footjobLegLeftAvailable";
      }
      if (layer === "legRight") {
        field = src === presentation.shoesniffFrontUpperSrc
          ? "shoesniffFrontUpperAvailable"
          : "footjobLegRightAvailable";
      }
      if (layer === "penis") {
        field = src === presentation.shoesniffFrontPenisSrc
          ? "shoesniffFrontPenisAvailable"
          : "footjobPenisAvailable";
      }
      if (!field) return false;
      presentation[field] = Boolean(available);
      render();
      return field;
    }

    function handleImageError(kind) {
      const availabilityField = {
        shoe: "shoeAvailable",
        shoeOff: "shoeOffAvailable",
        feetOff: "feetOffAvailable",
        feetUp: "feetUpAvailable",
        steam: "steamAvailable"
      }[kind];
      if (!availabilityField) return false;
      const view = underTableState();
      view[availabilityField] = false;
      view.sceneBag = [];
      view.sceneBagSignature = "";
      if (!sceneAssetAvailable(view.sceneId)) view.sceneId = view.shoeAvailable ? "shoe" : view.sceneId;
      render();
      return true;
    }

    function clearMotionTimer() {
      const presentation = presentationState();
      const handle = presentation.motionTimer;
      if (handle === null) return false;
      presentation.motionTimer = null;
      clearIntervalFn(handle);
      return true;
    }

    function advanceMotionPattern() {
      const presentation = presentationState();
      if (!presentation.active || presentation.sceneKind !== "footjob") return false;
      presentation.motionPattern = presentation.motionPattern === "alternate" ? "together" : "alternate";
      render();
      return true;
    }

    function startMotionTimer() {
      clearMotionTimer();
      const presentation = presentationState();
      presentation.motionSuspendedForVisibility = false;
      if (!presentation.active || presentation.sceneKind !== "footjob" || visibilityState() === "hidden") {
        return false;
      }
      const handle = setIntervalFn(() => {
        const currentPresentation = presentationState();
        if (currentPresentation.motionTimer !== handle) return;
        if (!advanceMotionPattern()) clearMotionTimer();
      }, motionIntervalMs);
      presentation.motionTimer = handle;
      return true;
    }

    function suspendMotionForVisibility() {
      const presentation = presentationState();
      const shouldResume = Boolean(
        presentation.active
        && presentation.sceneKind === "footjob"
        && (presentation.motionSuspendedForVisibility || presentation.motionTimer !== null)
      );
      clearMotionTimer();
      presentationState().motionSuspendedForVisibility = shouldResume;
      return shouldResume;
    }

    function resumeMotionAfterVisibility() {
      const presentation = presentationState();
      if (!presentation.motionSuspendedForVisibility || visibilityState() === "hidden") return false;
      presentation.motionSuspendedForVisibility = false;
      return startMotionTimer();
    }

    function clear(reason) {
      const presentation = presentationState();
      const wasActive = presentation.active;
      clearMotionTimer();
      const current = presentationState();
      current.motionSuspendedForVisibility = false;
      current.active = false;
      current.eventId = "";
      current.sceneKind = "footrub";
      current.motionPattern = "alternate";
      current.effectType = "visionDebuff";
      current.imageAltSource = "";
      current.startedTurn = 0;
      current.remainingTurns = 0;
      current.lastCleanupReason = reason || "complete";
      render();
      return wasActive;
    }

    function start(event, context) {
      const eventContext = context || {};
      const imageBeat = event && event.beats.find((beat) => beat.type === "image");
      const dialogueBeats = event ? event.beats.filter((beat) => beat.type === "dialogue") : [];
      const mechanicResults = event ? (event.results || []).filter((result) => (
        result.type === "visionDebuff" || result.type === "pieceNameCorruption"
      )) : [];
      const mechanicTypes = new Set(mechanicResults.map((result) => result.type));
      const isDualDebuff = mechanicTypes.has("visionDebuff") && mechanicTypes.has("pieceNameCorruption");
      const resolversEligible = mechanicResults.length > 0 && mechanicResults.every((result) => (
        result.type === "pieceNameCorruption"
          ? content.pieceNameCorruptionResolverEligible(eventContext)
          : content.visionDebuffResolverEligible(eventContext)
      ));
      if (!event || !imageBeat || !resolversEligible || presentationState().active) return false;
      const isStroke = event.id === "seduction.stroke-corruption";
      if (isStroke && !presentationState().strokeStillAvailable) return false;

      feedback.clearPortraitReaction("seduction", { immediate: true });
      const presentation = presentationState();
      presentation.active = true;
      presentation.eventId = event.id;
      presentation.sceneKind = isStroke ? "stroke" : isDualDebuff
        ? "shoesniff"
        : mechanicTypes.has("pieceNameCorruption") ? "footjob" : "footrub";
      presentation.effectType = isDualDebuff ? "dualDebuff" : mechanicResults[0].type;
      presentation.imageSrc = imageBeat.src;
      presentation.imageAltSource = imageBeat.alt || "";
      presentation.imageAvailable = true;
      presentation.startedTurn = currentTurnIndex();
      presentation.remainingTurns = Math.min(...mechanicResults.map((result) => (
        result.type === "pieceNameCorruption" ? content.corruptionDurationTurns(result.level) : result.turns
      )));
      presentation.triggerCount += 1;
      presentation.motionPattern = presentation.sceneKind === "shoesniff"
        ? "sandwich"
        : presentation.sceneKind === "footjob" && presentation.triggerCount % 2 !== 0
          ? "together"
          : "alternate";
      presentation.lastCleanupReason = "";
      content.recordHistory({
        type: "start",
        eventId: event.id,
        trigger: String(eventContext.trigger || "manual"),
        presentation: "parallel"
      });

      const appliedResults = (event.results || []).reduce((applied, result) => {
        if (content.applyResult(result, { eventId: event.id, context: eventContext })) applied.push(result.type);
        return applied;
      }, []);
      if (mechanicResults.some((result) => appliedResults.indexOf(result.type) === -1)) {
        clear("resolver-failed");
        content.abandonDispatch(event.id, "resolver-failed");
        return false;
      }
      startMotionTimer();

      const state = rootState();
      presentationState().remainingTurns = isDualDebuff
        ? Math.min(state.visionDebuffTurns, state.pieceNameCorruption.remainingTurns)
        : mechanicTypes.has("pieceNameCorruption")
          ? state.pieceNameCorruption.remainingTurns
          : state.visionDebuffTurns;
      const currentPresentation = presentationState();
      const dialogueBeat = dialogueBeats.length
        ? dialogueBeats[(currentPresentation.triggerCount - 1) % dialogueBeats.length]
        : null;
      if (dialogueBeat) feedback.setDialogueLine(localize(dialogueBeat.text), "seductionParallel");
      const contentEvents = rootState().contentEvents;
      contentEvents.completed[event.id] = (Number(contentEvents.completed[event.id]) || 0) + 1;
      contentEvents.cooldowns[event.id] = currentTurnIndex() + Math.max(1, Number(event.cooldownTurns) || 0);
      content.finalizeDispatch(event, "parallel-start", appliedResults);
      content.recordHistory({
        type: "complete",
        eventId: event.id,
        reason: "parallel-start",
        presentation: "parallel",
        committedResults: appliedResults.slice()
      });
      feedback.renderGame();
      return true;
    }

    return Object.freeze({
      advanceMotionPattern,
      clear,
      clearMotionTimer,
      clearShoePeekPulse,
      eligibleSceneIds,
      eventRunning,
      handleLayerImageState,
      handleImageError,
      mechanicPlans,
      mechanicRoutingEnabled,
      peek,
      peekScene,
      peekSpentThisTurn,
      recordSceneHistory,
      render,
      resumeMotionAfterVisibility,
      rollSceneForTurn,
      sceneAssetAvailable,
      setPeekScene,
      setView,
      shuffleSceneBag,
      snapshot,
      snapshotUnderTable,
      start,
      startMotionTimer,
      suspendMotionForVisibility,
      toggleView,
      triggerPeekFeedback,
      triggerShoePeekPulse
    });
  }

  return Object.freeze({ createController });
});
