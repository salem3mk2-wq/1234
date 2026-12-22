(function attachGameSession(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessGameSession = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createGameSessionModule() {
  "use strict";

  function requiredFunction(owner, name, group) {
    const value = owner && owner[name];
    if (typeof value !== "function") {
      throw new TypeError(`game session requires ${group}.${name}()`);
    }
    return value;
  }

  function createController(options = {}) {
    const getState = requiredFunction(options, "getState", "options");
    const restart = options.restart || {};
    const presentation = options.presentation || {};
    const dialogue = options.dialogue || {};
    const content = options.content || {};
    const ai = options.ai || {};
    const persistence = options.persistence || {};
    const clock = options.clock || {};
    const audio = options.audio || {};
    const idle = options.idle || {};
    const game = options.game || {};
    const pressure = options.pressure || {};
    const view = options.view || {};
    const environment = options.environment || {};

    const restartPortNames = [
      "resetSessionState", "setGameStartDialogue", "resetDirectorAI", "updateDynamicAI",
      "resetAIMetrics", "setBoardSkin", "setPhase", "notifyBridgeRestarted"
    ];
    const restartPorts = {};
    restartPortNames.forEach((name) => {
      restartPorts[name] = requiredFunction(restart, name, "restart");
    });

    const presentationPortNames = [
      "finishFatalBlunder", "finishAdvantageReversal",
      "clearUnderTableShoePeekPulse", "clearFootrubParallel", "clearBoardMoveAnimation",
      "clearScreenFeedback", "clearCheatAnimationTimers", "clearTimeCheatAnimationTimer",
      "clearHostessPulse", "clearPortraitReaction", "resetAIThinking", "resetAIMove",
      "resetLosingPressure", "clearCheatDeclaration", "clearContractResult",
      "clearHostessDamage", "clearPlayerDamage", "clearInnerVoiceFadeTimer",
      "fatalImagesReady", "clearAIThinking", "clearAIMove", "suspendFatalBlunder",
      "resumeFatalBlunder", "suspendFootjobMotion", "resumeFootjobMotion"
    ];
    const presentationPorts = {};
    presentationPortNames.forEach((name) => {
      presentationPorts[name] = requiredFunction(presentation, name, "presentation");
    });

    const dialoguePorts = {
      clearTypingTimer: requiredFunction(dialogue, "clearTypingTimer", "dialogue"),
      clearExpiryTimer: requiredFunction(dialogue, "clearExpiryTimer", "dialogue"),
      clearFadeTimer: requiredFunction(dialogue, "clearFadeTimer", "dialogue"),
      finishTypingVisual: requiredFunction(dialogue, "finishTypingVisual", "dialogue"),
      scheduleExpiry: requiredFunction(dialogue, "scheduleExpiry", "dialogue")
    };
    const contentPorts = {
      dispose: requiredFunction(content, "dispose", "content"),
      suspend: requiredFunction(content, "suspend", "content"),
      resume: requiredFunction(content, "resume", "content")
    };
    const aiPorts = {
      cancelMove: requiredFunction(ai, "cancelMove", "ai"),
      cancelWarmup: requiredFunction(ai, "cancelWarmup", "ai"),
      canResumeMove: requiredFunction(ai, "canResumeMove", "ai"),
      scheduleMove: requiredFunction(ai, "scheduleMove", "ai"),
      scheduleWarmup: requiredFunction(ai, "scheduleWarmup", "ai")
    };
    const persistencePorts = {
      clearFalseOpening: requiredFunction(persistence, "clearFalseOpening", "persistence"),
      deferFalseOpening: requiredFunction(persistence, "deferFalseOpening", "persistence"),
      resumeFalseOpening: requiredFunction(persistence, "resumeFalseOpening", "persistence"),
      suspendDefeatRecord: requiredFunction(persistence, "suspendDefeatRecord", "persistence"),
      resumeDefeatRecord: requiredFunction(persistence, "resumeDefeatRecord", "persistence")
    };
    const clockPorts = {
      stop: requiredFunction(clock, "stop", "clock"),
      start: requiredFunction(clock, "start", "clock"),
      pause: requiredFunction(clock, "pause", "clock"),
      resume: requiredFunction(clock, "resume", "clock")
    };
    const audioPorts = {
      clearMix: requiredFunction(audio, "clearMix", "audio"),
      leaveAccusation: requiredFunction(audio, "leaveAccusation", "audio"),
      releasePools: requiredFunction(audio, "releasePools", "audio"),
      suspendContext: requiredFunction(audio, "suspendContext", "audio"),
      resumeContext: requiredFunction(audio, "resumeContext", "audio"),
      pauseBGM: requiredFunction(audio, "pauseBGM", "audio"),
      startBGM: requiredFunction(audio, "startBGM", "audio"),
      switchBGM: requiredFunction(audio, "switchBGM", "audio"),
      refreshAccusation: requiredFunction(audio, "refreshAccusation", "audio")
    };
    const idlePorts = {
      start: requiredFunction(idle, "start", "idle"),
      isActive: requiredFunction(idle, "isActive", "idle")
    };
    const gamePorts = {
      cancelSurrenderHold: requiredFunction(game, "cancelSurrenderHold", "game"),
      dismissChoice: requiredFunction(game, "dismissChoice", "game"),
      interactionBlocked: requiredFunction(game, "interactionBlocked", "game")
    };
    const pressurePorts = {
      clearWindow: requiredFunction(pressure, "clearWindow", "pressure"),
      clearPose: requiredFunction(pressure, "clearPose", "pressure"),
      reset: requiredFunction(pressure, "reset", "pressure")
    };
    const viewPorts = {
      render: requiredFunction(view, "render", "view"),
      renderClock: requiredFunction(view, "renderClock", "view"),
      setVisionDataset: requiredFunction(view, "setVisionDataset", "view")
    };
    const isHidden = requiredFunction(environment, "isHidden", "environment");

    let dialogueExpiryDeferredForVisibility = false;

    function releaseMatchResources(reason) {
      const state = getState();
      const cleanupReason = String(reason || "release");
      pressurePorts.clearWindow();
      pressurePorts.clearPose();
      audioPorts.leaveAccusation({ immediate: true });
      gamePorts.cancelSurrenderHold(cleanupReason);
      presentationPorts.finishFatalBlunder(cleanupReason, { resumeClock: false, render: false });
      if (state.advantageReversalScene.active) {
        presentationPorts.finishAdvantageReversal(cleanupReason, { resumeClock: false, render: false });
      }
      contentPorts.dispose(cleanupReason);
      presentationPorts.clearUnderTableShoePeekPulse();
      state.underTableView.open = false;
      presentationPorts.clearFootrubParallel(cleanupReason);
      aiPorts.cancelMove();
      presentationPorts.clearBoardMoveAnimation(false);
      presentationPorts.clearScreenFeedback();
      audioPorts.clearMix();
      presentationPorts.clearCheatAnimationTimers();
      persistencePorts.clearFalseOpening();
      presentationPorts.clearTimeCheatAnimationTimer();
      presentationPorts.clearHostessPulse();
      presentationPorts.clearPortraitReaction(cleanupReason, { immediate: true });
      presentationPorts.resetAIThinking();
      presentationPorts.resetAIMove();
      presentationPorts.resetLosingPressure();
      presentationPorts.clearCheatDeclaration(false);
      presentationPorts.clearContractResult();
      dialoguePorts.clearTypingTimer();
      dialoguePorts.clearExpiryTimer();
      dialoguePorts.clearFadeTimer();
      presentationPorts.clearInnerVoiceFadeTimer();
      presentationPorts.clearHostessDamage(true);
      presentationPorts.clearPlayerDamage(true);
      clockPorts.stop();
      state.fatalBlunder.imageAvailable = presentationPorts.fatalImagesReady();
      gamePorts.dismissChoice();
      dialogueExpiryDeferredForVisibility = false;
      return true;
    }

    function prepareForWager(reason = "wager-forfeit") {
      const released = releaseMatchResources(reason);
      aiPorts.cancelWarmup();
      return released;
    }

    function restartGame() {
      releaseMatchResources("restart");

      restartPorts.resetSessionState();

      pressurePorts.reset();
      restartPorts.setGameStartDialogue();
      viewPorts.setVisionDataset(String(getState().visionDebuffLevel));
      audioPorts.switchBGM("main");
      restartPorts.resetDirectorAI();
      restartPorts.updateDynamicAI({ source: "restart" }, { force: true });
      restartPorts.resetAIMetrics();
      restartPorts.setBoardSkin("queen");
      restartPorts.setPhase("dominant_taunt");
      if (isHidden()) {
        clockPorts.pause("visibility");
        getState().clock.visibilityPaused = true;
      } else {
        clockPorts.start();
      }
      viewPorts.renderClock();
      restartPorts.notifyBridgeRestarted();
      if (!isHidden() && !getState().gameOver && !gamePorts.interactionBlocked()) idlePorts.start();
      viewPorts.render();
    }

    function suspendTransientEffectsForVisibility() {
      const state = getState();
      audioPorts.clearMix();
      presentationPorts.clearScreenFeedback();
      if (state.advantageReversalScene.active) {
        presentationPorts.finishAdvantageReversal("visibility", { resumeClock: false });
        if (state.clock.pausedReason === "advantageReversalScene") state.clock.pausedReason = null;
      }
      presentationPorts.clearHostessPulse();
      presentationPorts.clearUnderTableShoePeekPulse();
      presentationPorts.clearAIThinking("visibility");
      presentationPorts.clearAIMove("visibility");
      presentationPorts.suspendFatalBlunder();
      presentationPorts.suspendFootjobMotion();
      presentationPorts.clearHostessDamage(false);
      presentationPorts.clearPlayerDamage(false);
      presentationPorts.clearBoardMoveAnimation(false);
      presentationPorts.clearCheatAnimationTimers();
      state.cheat.switchChessAnimation = null;
      state.cheat.reviveCheatAnimation = null;
      state.cheat.advantageReversal = null;
      presentationPorts.clearTimeCheatAnimationTimer();
      state.timeCheat.pendingAnimation = null;
      presentationPorts.clearCheatDeclaration(false);
      presentationPorts.clearContractResult();
      presentationPorts.clearInnerVoiceFadeTimer();
      if (state.dialogueAnimation.isAnimating) {
        dialoguePorts.clearTypingTimer();
        state.dialogueAnimation.visibleText = state.dialogueAnimation.fullText;
        state.dialogueAnimation.index = state.dialogueAnimation.fullText.length;
        state.dialogueAnimation.isAnimating = false;
        dialoguePorts.finishTypingVisual();
      }
      dialogueExpiryDeferredForVisibility = Boolean(state.dialogueAnimation.visibleText);
      dialoguePorts.clearTypingTimer();
      dialoguePorts.clearExpiryTimer();
      dialoguePorts.clearFadeTimer();
      if (state.dialogueAnimation.isFadingOut) {
        state.dialogueAnimation.fadingText = "";
        state.dialogueAnimation.isFadingOut = false;
      }
      state.renderCache.boardRenderKey = "";
    }

    function resumeTransientEffectsAfterVisibility() {
      const state = getState();
      presentationPorts.resumeFatalBlunder();
      presentationPorts.resumeFootjobMotion();
      if (dialogueExpiryDeferredForVisibility && state.dialogueAnimation.visibleText) {
        dialoguePorts.scheduleExpiry();
      }
      dialogueExpiryDeferredForVisibility = false;
      if (state.pieces.length) viewPorts.render();
    }

    function prepareHiddenRuntime(reason) {
      gamePorts.cancelSurrenderHold(reason);
      contentPorts.suspend();
      suspendTransientEffectsForVisibility();
      aiPorts.cancelMove();
      aiPorts.cancelWarmup();
      persistencePorts.deferFalseOpening();
      persistencePorts.suspendDefeatRecord();
    }

    function finishHiddenRuntime(options = {}) {
      const state = getState();
      clockPorts.stop();
      audioPorts.releasePools();
      audioPorts.suspendContext();
      state.bgm.resumeAfterVisibility = state.bgm.resumeAfterVisibility || Boolean(state.bgm.started);
      if (options.pauseBGMAlways || state.bgm.resumeAfterVisibility) audioPorts.pauseBGM();
    }

    function handlePageHideLifecycle() {
      prepareHiddenRuntime("pagehide");
      finishHiddenRuntime({ pauseBGMAlways: true });
    }

    function suspendDocumentRuntimeForVisibility() {
      const state = getState();
      prepareHiddenRuntime("visibility");
      if (!state.clock.pausedReason && !state.gameOver && state.clock.enabled) {
        clockPorts.pause("visibility");
        state.clock.visibilityPaused = true;
      }
      finishHiddenRuntime();
      audioPorts.refreshAccusation();
    }

    function resumeDocumentRuntimeAfterVisibility() {
      const state = getState();
      persistencePorts.resumeDefeatRecord();
      resumeTransientEffectsAfterVisibility();
      if (state.clock.visibilityPaused) {
        state.clock.visibilityPaused = false;
        clockPorts.resume("visibility");
      }
      contentPorts.resume();
      if (state.clock.enabled && !state.gameOver && !state.clock.pausedReason && !state.clock.timer) clockPorts.start();
      if (!state.gameOver && !gamePorts.interactionBlocked() && !idlePorts.isActive()) idlePorts.start();
      audioPorts.refreshAccusation();
      audioPorts.resumeContext();
      if (state.bgm.resumeAfterVisibility && state.bgm.enabled && state.soundEffect.enabled) audioPorts.startBGM();
      state.bgm.resumeAfterVisibility = false;
      aiPorts.scheduleWarmup();
      persistencePorts.resumeFalseOpening();
      if (aiPorts.canResumeMove()) {
        aiPorts.scheduleMove();
      }
    }

    function snapshot() {
      return Object.freeze({
        dialogueExpiryDeferredForVisibility,
        visibilityPaused: Boolean(getState().clock.visibilityPaused),
        bgmResumeAfterVisibility: Boolean(getState().bgm.resumeAfterVisibility)
      });
    }

    return Object.freeze({
      handlePageHideLifecycle,
      prepareForWager,
      restartGame,
      resumeDocumentRuntimeAfterVisibility,
      resumeTransientEffectsAfterVisibility,
      snapshot,
      suspendDocumentRuntimeForVisibility,
      suspendTransientEffectsForVisibility
    });
  }

  return Object.freeze({ createController });
});
