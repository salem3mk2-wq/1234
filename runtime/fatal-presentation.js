(function attachFatalPresentation(root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessFatalPresentation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createFatalPresentationModule() {
  "use strict";

  // Owns only fatalBlunder presentation state. Rules, board commits and the clock
  // stay with the host; all state and generation reads follow the current match.
  function createController({ getState, environment, view, flow, game, config }) {
    const { elements, dom } = view;
    const required = [
      ["getState", getState],
      ...["now", "setTimeout", "clearTimeout", "visibilityState"].map((name) => [`environment.${name}`, environment[name]]),
      ...["beforeStart", "pauseClock", "resumeClock", "renderGame", "canRender", "canScheduleAI", "scheduleAI"].map((name) => [`flow.${name}`, flow[name]]),
      ...["canStart", "getGeneration", "resolveKiller", "commitKiller", "invalidateBoard", "setLastEvent", "showDialogue", "playSound", "clockPausedReason"].map((name) => [`game.${name}`, game[name]])
    ];
    required.forEach(([name, value]) => {
      if (typeof value !== "function") throw new TypeError(`Fatal presentation requires ${name}()`);
    });

    function imageElements() {
      return [elements.baseImage, elements.pointImage].filter(Boolean);
    }

    function imagesReady() {
      const images = imageElements();
      return images.length === 2 && images.every((image) => !image.complete || image.naturalWidth > 0);
    }

    function boardLocked() {
      return Boolean(getState().active);
    }

    function snapshot() {
      const presentation = getState();
      return {
        active: presentation.active,
        phase: presentation.phase,
        sequence: presentation.sequence,
        triggerCount: presentation.triggerCount,
        playerMove: presentation.playerMove ? JSON.parse(JSON.stringify(presentation.playerMove)) : null,
        killer: presentation.killer ? JSON.parse(JSON.stringify(presentation.killer)) : null,
        timerActive: presentation.timer !== null,
        nextStep: presentation.nextStep,
        remainingMs: presentation.timer !== null
          ? Math.max(0, presentation.dueAt - environment.now())
          : presentation.remainingMs,
        suspendedForVisibility: presentation.suspendedForVisibility,
        boardLocked: boardLocked(),
        boardInert: Boolean(elements.board && elements.board.hasAttribute("inert")),
        clockPausedReason: game.clockPausedReason(),
        imageAvailable: presentation.imageAvailable,
        imageVisible: Boolean(elements.baseImage && !elements.baseImage.hidden && elements.hostess.classList.contains("fatal-blunder-active")),
        pointFingerAboveBoard: Boolean(elements.hostessBoard && elements.pointImage
          && elements.hostessBoard.compareDocumentPosition(elements.pointImage) & view.documentPositionFollowing),
        lastCleanupReason: presentation.lastCleanupReason
      };
    }

    function render() {
      const presentation = getState();
      const images = imageElements();
      const visible = Boolean(presentation.active && presentation.imageAvailable && images.length === 2);
      images.forEach((image) => { image.hidden = !visible; });
      dom.toggleClass(elements.hostess, "fatal-blunder-active", visible);
      dom.toggleClass(elements.hostess, "fatal-blunder-killer-preview", visible && presentation.phase === "killerPreview");
      if (presentation.active) dom.setAttribute(elements.hostess, "data-fatal-blunder-phase", presentation.phase);
      else dom.removeAttribute(elements.hostess, "data-fatal-blunder-phase");
    }

    function imageError() {
      getState().imageAvailable = false;
      render();
      return false;
    }

    function clearTimer() {
      const presentation = getState();
      if (presentation.timer === null) return false;
      environment.clearTimeout(presentation.timer);
      presentation.timer = null;
      return true;
    }

    function runStep(step) {
      if (step === "killerPreview") return enterPreview();
      if (step === "killerMove") return execute();
      return false;
    }

    function schedule(step, delayMs) {
      clearTimer();
      const presentation = getState();
      const sequence = presentation.sequence;
      const generation = game.getGeneration();
      const delay = Math.max(0, Number(delayMs) || 0);
      presentation.nextStep = step;
      presentation.remainingMs = delay;
      presentation.dueAt = environment.now() + delay;
      presentation.suspendedForVisibility = false;
      const handle = environment.setTimeout(() => {
        const current = getState();
        // A cancelled callback may arrive after resume or replacement. Check
        // ownership before clearing any metadata belonging to the new timer.
        if (current !== presentation || current.timer !== handle || !current.active
          || current.sequence !== sequence || game.getGeneration() !== generation) return;
        current.timer = null;
        current.nextStep = "";
        current.remainingMs = 0;
        current.dueAt = 0;
        runStep(step);
      }, delay);
      presentation.timer = handle;
    }

    function suspend() {
      const presentation = getState();
      if (!presentation.active || presentation.suspendedForVisibility || presentation.timer === null) return false;
      presentation.remainingMs = Math.max(0, presentation.dueAt - environment.now());
      clearTimer();
      presentation.dueAt = 0;
      presentation.suspendedForVisibility = true;
      return true;
    }

    function resume() {
      const presentation = getState();
      if (!presentation.active || !presentation.suspendedForVisibility || environment.visibilityState() === "hidden") return false;
      const step = presentation.nextStep;
      const remainingMs = presentation.remainingMs;
      presentation.suspendedForVisibility = false;
      if (!step) return false;
      schedule(step, remainingMs);
      return true;
    }

    function enterPreview() {
      if (!getState().active || !game.resolveKiller()) {
        finish("killer-invalid", { resumeClock: true, scheduleAI: true });
        return false;
      }
      getState().phase = "killerPreview";
      game.setLastEvent("fatalBlunderKillerPreview");
      game.invalidateBoard();
      game.playSound("check");
      flow.renderGame();
      schedule("killerMove", config.previewHoldMs);
      return true;
    }

    function reset(reason) {
      const presentation = getState();
      const wasActive = presentation.active;
      clearTimer();
      presentation.active = false;
      presentation.phase = "idle";
      presentation.nextStep = "";
      presentation.dueAt = 0;
      presentation.remainingMs = 0;
      presentation.suspendedForVisibility = false;
      presentation.playerMove = null;
      presentation.killer = null;
      presentation.lastCleanupReason = String(reason);
      game.invalidateBoard();
      render();
      return wasActive;
    }

    function finish(reason = "finish", options = {}) {
      const wasActive = reset(reason);
      if (options.resumeClock !== false) flow.resumeClock();
      if (options.render !== false && flow.canRender()) flow.renderGame();
      if (options.scheduleAI && flow.canScheduleAI()) flow.scheduleAI();
      return wasActive;
    }

    function execute() {
      if (!getState().active) return false;
      const killer = game.resolveKiller();
      if (!killer) {
        finish("killer-invalid", { resumeClock: true, scheduleAI: true });
        return false;
      }
      reset("executed");
      return game.commitKiller(killer);
    }

    function start(killer, playerMove) {
      if (!killer || !game.canStart()) return false;
      flow.beforeStart();
      const presentation = getState();
      clearTimer();
      presentation.active = true;
      presentation.phase = "mistake";
      presentation.sequence += 1;
      presentation.triggerCount += 1;
      presentation.playerMove = playerMove ? JSON.parse(JSON.stringify(playerMove)) : null;
      presentation.killer = killer;
      presentation.lastCleanupReason = "";
      game.setLastEvent("fatalBlunderMistake");
      game.invalidateBoard();
      flow.pauseClock();
      game.showDialogue();
      game.playSound("cheat");
      flow.renderGame();
      schedule("killerPreview", config.pointHoldMs);
      return true;
    }

    return Object.freeze({ imageElements, imagesReady, boardLocked, snapshot, render, imageError,
      clearTimer, runStep, schedule, suspend, resume, enterPreview, finish, execute, start });
  }

  return Object.freeze({ createController });
});
