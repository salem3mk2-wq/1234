(function (root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessGameInput = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function requireFunction(value, name) {
    if (typeof value !== "function") throw new TypeError(name + " must be a function");
    return value;
  }

  function requireGroup(group, name, methods) {
    methods.forEach(function (method) {
      requireFunction(group[method], name + "." + method);
    });
  }

  function createController(options) {
    const settings = options || {};
    const getState = requireFunction(settings.getState, "getState");
    const elements = settings.elements || {};
    const environment = settings.environment || {};
    const gameplay = settings.gameplay || {};
    const audio = settings.audio || {};
    const presentation = settings.presentation || {};
    const surrender = settings.surrender || {};
    const qa = settings.qa || {};
    const choice = settings.choice || {};
    const content = settings.content || {};
    const lifecycle = settings.lifecycle || {};
    const storage = settings.storage || {};
    const assetBindings = settings.assetBindings || {};
    const boardConfig = settings.board || {};
    const redSide = boardConfig.redSide;
    const columns = Math.max(1, Number(boardConfig.columns) || 1);
    const now = requireFunction(environment.now, "environment.now");
    const windowTarget = environment.window;
    const body = environment.body;
    const disposers = [];
    let bound = false;
    let binding = false;
    let qaActionRunning = false;

    requireGroup(gameplay, "gameplay", [
      "setKeyboardFocus", "interactionBlocked", "rememberClickZone", "detectClickZone",
      "getPieceAt", "selectPiece", "rejectMove", "findLegalTarget", "makePlayerMove", "setAIPressure"
    ]);
    requireGroup(audio, "audio", ["unlock", "playChessSound"]);
    requireGroup(presentation, "presentation", ["handleSceneClick", "finishDialogueAnimation"]);
    requireGroup(surrender, "surrender", ["pointerDown", "pointerRelease", "keyDown", "keyUp"]);
/* release:debug-requirements-0 */
    requireGroup(choice, "choice", ["trapFocus", "resolve"]);
    requireGroup(content, "content", ["trapFocus", "skip", "advance", "resolveChoice", "releaseImage"]);
    requireGroup(lifecycle, "lifecycle", ["bind", "unbind"]);
    requireGroup(storage, "storage", ["handle"]);

    function state() {
      return getState();
    }

    function listen(target, type, handler, optionsValue) {
      if (!target || typeof target.addEventListener !== "function" || typeof handler !== "function") return false;
      target.addEventListener(type, handler, optionsValue);
      disposers.push(function () { target.removeEventListener(type, handler, optionsValue); });
      return true;
    }

    function closestCell(event) {
      return event.target && typeof event.target.closest === "function"
        ? event.target.closest(".cell") : null;
    }

    function setBoardKeyboardFocus(x, y, focus) {
      return gameplay.setKeyboardFocus(x, y, focus === true, state().gameOver);
    }

    function handleBoardFocusIn(event) {
      const cell = closestCell(event);
      if (!cell) return;
      setBoardKeyboardFocus(Number(cell.dataset.x), Number(cell.dataset.y));
    }

    function handleBoardKeyDown(event) {
      const cell = closestCell(event);
      const current = state();
      if (!cell || current.gameOver || gameplay.interactionBlocked()) return;
      const keyDeltas = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1]
      };
      let x = Number(cell.dataset.x);
      let y = Number(cell.dataset.y);
      if (keyDeltas[event.key]) {
        x += keyDeltas[event.key][0];
        y += keyDeltas[event.key][1];
      } else if (event.key === "Home") {
        x = 0;
      } else if (event.key === "End") {
        x = columns - 1;
      } else {
        return;
      }
      event.preventDefault();
      setBoardKeyboardFocus(x, y, true);
    }

    function handleCellClick(event) {
      gameplay.rememberClickZone(gameplay.detectClickZone(event, elements.board));
      const cell = closestCell(event);
      const current = state();
      if (!cell || current.gameOver || current.turn !== redSide || gameplay.interactionBlocked()) return;
      const x = Number(cell.dataset.x);
      const y = Number(cell.dataset.y);
      const piece = gameplay.getPieceAt(x, y);
      if (!current.selectedId) {
        if (piece && piece.side === redSide) gameplay.selectPiece(piece);
        else gameplay.rejectMove("selectRedPiece");
        return;
      }
      if (piece && piece.side === redSide) {
        gameplay.selectPiece(piece);
        return;
      }
      const move = gameplay.findLegalTarget(x, y);
      if (!move) {
        gameplay.rejectMove("illegalTarget");
        return;
      }
      gameplay.makePlayerMove(move);
    }

    function handleBoardPointerOver(event) {
      const current = state();
      if (!current.soundEffect.enabled) return;
      const cell = closestCell(event);
      if (!cell || current.gameOver || current.turn !== redSide || gameplay.interactionBlocked()) return;
      const x = Number(cell.dataset.x);
      const y = Number(cell.dataset.y);
      const key = x + "," + y;
      const currentTime = now();
      if (current.soundEffect.hoverKey === key && currentTime - current.soundEffect.hoverAt < 180) return;
      current.soundEffect.hoverKey = key;
      current.soundEffect.hoverAt = currentTime;
      if (gameplay.getPieceAt(x, y) || current.selectedId) audio.playChessSound("hover");
    }

/* release:debug-shortcut-0 */    function handleGlobalKeyDown(event) {
      if (choice.trapFocus(event)) return;
      if (content.trapFocus(event)) return;
      if (event.key === "Escape" && state().contentEvents.active) {
        content.skip("escape");
        return;
      }
/* release:debug-escape-0 */
      if (event.key === "Escape" && !event.defaultPrevented && typeof gameplay.cancelSelection === "function" && gameplay.cancelSelection()) {
        event.preventDefault();
      }
    }

/* release:debug-handlers-0 */    function bindConfiguredEvents() {
      (assetBindings.error || []).forEach(function (binding) {
        listen(binding.image, "error", binding.onError);
      });
      (assetBindings.state || []).forEach(function (binding) {
        listen(binding.image, "load", function () {
          binding.onState(true, binding.getSource ? binding.getSource(binding.image) : undefined);
        });
        listen(binding.image, "error", function () {
          binding.onState(false, binding.getSource ? binding.getSource(binding.image) : undefined);
        });
      });
      (assetBindings.errorContainers || []).forEach(function (binding) {
        if (!binding.container || typeof binding.container.querySelectorAll !== "function") return;
        binding.container.querySelectorAll("img").forEach(function (image) {
          listen(image, "error", binding.onError);
        });
      });
    }

    function bind() {
      if (bound || binding) return false;
      binding = true;
      let lifecycleAttempted = false;
      try {
/* release:debug-mount-0 */
        listen(body, "pointerdown", audio.unlock, { once: true });
        listen(elements.board, "click", handleCellClick);
        listen(elements.board, "focusin", handleBoardFocusIn);
        listen(elements.board, "keydown", handleBoardKeyDown);
        listen(elements.board, "pointerover", handleBoardPointerOver);
        listen(elements.hostess, "click", presentation.handleSceneClick);
        listen(elements.dialogue, "click", presentation.finishDialogueAnimation);
        listen(elements.clockRed, "pointerdown", surrender.pointerDown);
        listen(elements.clockRed, "pointerup", surrender.pointerRelease);
        listen(elements.clockRed, "pointercancel", surrender.pointerRelease);
        listen(elements.clockRed, "lostpointercapture", surrender.pointerRelease);
        listen(elements.clockRed, "keydown", surrender.keyDown);
        listen(elements.clockRed, "keyup", surrender.keyUp);
        listen(elements.clockRed, "contextmenu", function (event) { event.preventDefault(); });
/* release:debug-events-0 */
        listen(elements.choiceOverlay, "click", function (event) {
          const button = event.target.closest("[data-choice-option]");
          if (button) choice.resolve(button.dataset.choiceOption);
        });
        listen(elements.aiPressure, "input", function () {
          gameplay.setAIPressure(elements.aiPressure.value, { manual: true });
        });
        listen(elements.contentEventNext, "click", content.advance);
        listen(elements.contentEventSkip, "click", function () { content.skip("skip"); });
        listen(elements.contentEventChoices, "click", function (event) {
          const button = event.target.closest("[data-content-choice]");
          if (button) content.resolveChoice(button.dataset.contentChoice);
        });
        listen(elements.contentEventImage, "error", content.releaseImage);
        bindConfiguredEvents();
        listen(windowTarget, "keydown", handleGlobalKeyDown);
        listen(windowTarget, "storage", storage.handle);
        lifecycleAttempted = true;
        lifecycle.bind();
        bound = true;
        return true;
      } catch (error) {
        while (disposers.length) {
          try { disposers.pop()(); } catch (cleanupError) {}
        }
        if (lifecycleAttempted) {
          try { lifecycle.unbind(); } catch (cleanupError) {}
        }
        bound = false;
        throw error;
      } finally {
        binding = false;
      }
    }

    function dispose() {
      if (!bound) return false;
      while (disposers.length) disposers.pop()();
      lifecycle.unbind();
      bound = false;
      return true;
    }

    function snapshot() {
      return Object.freeze({ bound, binding, listenerCount: disposers.length });
    }

    return Object.freeze({
      bind,
      board: Object.freeze({
        handleCellClick,
        handleFocusIn: handleBoardFocusIn,
        handleKeyDown: handleBoardKeyDown,
        handlePointerOver: handleBoardPointerOver,
        setKeyboardFocus: setBoardKeyboardFocus
      }),
      dispose,
/* release:debug-export-0 */      snapshot
    });
  }

  return Object.freeze({ createController });
});
