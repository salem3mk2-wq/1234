(function (root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessGameClock = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function requireFunction(value, name) {
    if (typeof value !== "function") throw new TypeError(name + " must be a function");
    return value;
  }

  function formatClockMs(ms) {
    const clamped = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(clamped / 60);
    const seconds = clamped % 60;
    return minutes + ":" + String(seconds).padStart(2, "0");
  }

  function clockStatusClass(ms) {
    if (ms <= 10000) return "is-critical";
    if (ms <= 30000) return "is-low";
    return "";
  }

  function createController(options) {
    const settings = options || {};
    const getState = requireFunction(settings.getState, "getState");
    const elements = settings.elements || {};
    const environment = settings.environment || {};
    const config = settings.config || {};
    const lifecycle = settings.lifecycle || {};
    const effects = settings.effects || {};
    const dom = settings.dom || {};

    const now = requireFunction(environment.now, "environment.now");
    const wallNow = requireFunction(environment.wallNow, "environment.wallNow");
    const setIntervalFn = requireFunction(environment.setInterval, "environment.setInterval");
    const clearIntervalFn = requireFunction(environment.clearInterval, "environment.clearInterval");
    const setTimeoutFn = requireFunction(environment.setTimeout, "environment.setTimeout");
    const clearTimeoutFn = requireFunction(environment.clearTimeout, "environment.clearTimeout");
    const visibilityState = requireFunction(environment.visibilityState, "environment.visibilityState");
    const interactionBlocked = requireFunction(lifecycle.interactionBlocked, "lifecycle.interactionBlocked");
    const idleActive = requireFunction(lifecycle.idleActive, "lifecycle.idleActive");
    const stopIdle = requireFunction(lifecycle.stopIdle, "lifecycle.stopIdle");
    const startIdle = requireFunction(lifecycle.startIdle, "lifecycle.startIdle");
    const cancelAIWarmup = requireFunction(lifecycle.cancelAIWarmup, "lifecycle.cancelAIWarmup");
    const clearFalseOpeningTimer = requireFunction(lifecycle.clearFalseOpeningTimer, "lifecycle.clearFalseOpeningTimer");
    const featureEnabled = requireFunction(effects.featureEnabled, "effects.featureEnabled");
    const translate = requireFunction(effects.translate, "effects.translate");
    const onPlayerLowTime = requireFunction(effects.onPlayerLowTime, "effects.onPlayerLowTime");
    const onAILowTime = requireFunction(effects.onAILowTime, "effects.onAILowTime");
    const onClockTimeout = requireFunction(effects.onClockTimeout, "effects.onClockTimeout");
    const onSurrender = requireFunction(effects.onSurrender, "effects.onSurrender");
    const currentTurnIndex = requireFunction(effects.currentTurnIndex, "effects.currentTurnIndex");
    const recordTimeCheat = requireFunction(effects.recordTimeCheat, "effects.recordTimeCheat");
    const announceTimeCheat = requireFunction(effects.announceTimeCheat, "effects.announceTimeCheat");
    const presentTimeCheat = requireFunction(effects.presentTimeCheat, "effects.presentTimeCheat");
    const renderAll = requireFunction(effects.renderAll, "effects.renderAll");
    const toggleClass = requireFunction(dom.toggleClass, "dom.toggleClass");
    const setAttribute = requireFunction(dom.setAttribute, "dom.setAttribute");
    const removeAttribute = requireFunction(dom.removeAttribute, "dom.removeAttribute");
    const setText = requireFunction(dom.setText, "dom.setText");

    const redSide = config.redSide;
    const blackSide = config.blackSide;
    const tickIntervalMs = Number.isFinite(config.tickIntervalMs) ? config.tickIntervalMs : 250;
    const surrenderHoldMs = Number.isFinite(config.surrenderHoldMs) ? config.surrenderHoldMs : 1400;
    const timeCheatAnimationMs = Number.isFinite(config.timeCheatAnimationMs) ? config.timeCheatAnimationMs : 1400;
    const aiTimeCheatRestoreMs = Number.isFinite(config.aiTimeCheatRestoreMs) ? config.aiTimeCheatRestoreMs : 12000;
    const unfairExchangeCompensationMs = Number.isFinite(config.unfairExchangeCompensationMs)
      ? config.unfairExchangeCompensationMs : 2000;
    const lowTimeMs = Number.isFinite(config.lowTimeMs) ? config.lowTimeMs : 30000;
    const criticalTimeMs = Number.isFinite(config.criticalTimeMs) ? config.criticalTimeMs : 10000;

    function state() {
      return getState();
    }

    function snapshot() {
      const current = state();
      return {
        enabled: current.clock.enabled,
        redMs: Math.round(current.clock.redMs),
        blackMs: Math.round(current.clock.blackMs),
        redText: formatClockMs(current.clock.redMs),
        blackText: formatClockMs(current.clock.blackMs),
        activeSide: current.clock.activeSide,
        pausedReason: current.clock.pausedReason,
        playerPaused: Boolean(current.clock.playerPaused),
        incrementSeconds: current.clock.incrementSeconds,
        playerLowTimeWarned: current.clock.playerLowTimeWarned,
        aiLowTimeWarned: current.clock.aiLowTimeWarned,
        aiSaveUsed: current.timeCheat.aiSaveUsed,
        timeCheatLog: current.timeCheat.log.slice(),
        pendingAnimation: current.timeCheat.pendingAnimation ? { ...current.timeCheat.pendingAnimation } : null,
        timeCheatTimerActive: Boolean(current.timeCheat.timer),
        timerActive: Boolean(current.clock.timer),
        idleTimerActive: idleActive()
      };
    }

    function pressureAtmosphereActive() {
      const current = state();
      return Boolean(
        current.clock.enabled &&
        !current.gameOver &&
        !current.clock.pausedReason &&
        current.clock.activeSide === redSide &&
        current.clock.redMs > 0 &&
        current.clock.redMs <= lowTimeMs
      );
    }

    function applyPressureAtmosphere() {
      const current = state();
      const active = pressureAtmosphereActive();
      if (current.renderCache.clockPressureActive === active) return;
      current.renderCache.clockPressureActive = active;
      [elements.hostPanel, elements.boardPanel].forEach(function (node) {
        if (node) toggleClass(node, "clock-pressure-active", active);
      });
      if (elements.clockStrip) toggleClass(elements.clockStrip, "clock-strip-pressure", active);
    }

    function isPaused() {
      const current = state();
      return !current.clock.enabled || current.gameOver || Boolean(current.clock.pausedReason) || !current.clock.activeSide;
    }

    function render() {
      const current = state();
      if (!elements.clockRed || !elements.clockBlack || !elements.clockRedTime || !elements.clockBlackTime) return;
      const baseMs = Math.max(1, current.clock.baseSeconds * 1000);
      [[elements.clockRed, current.clock.redMs], [elements.clockBlack, current.clock.blackMs]].forEach(function (entry) {
        const node = entry[0];
        const fraction = Math.max(0, Math.min(1, entry[1] / baseMs)).toFixed(5);
        if (node.style.getPropertyValue("--clock-fraction") !== fraction) node.style.setProperty("--clock-fraction", fraction);
      });
      const redText = formatClockMs(current.clock.redMs);
      const blackText = formatClockMs(current.clock.blackMs);
      const timeCheatActive = Boolean(current.timeCheat.pendingAnimation);
      const restoredSeconds = current.timeCheat.pendingAnimation && Number.isFinite(current.timeCheat.pendingAnimation.restoredMs)
        ? Math.max(1, Math.round(current.timeCheat.pendingAnimation.restoredMs / 1000))
        : Math.max(1, Math.round(aiTimeCheatRestoreMs / 1000));
      const redStatus = current.clock.redMs <= criticalTimeMs ? "is-critical"
        : current.clock.redMs <= lowTimeMs ? "is-low" : "";
      const blackStatus = current.clock.blackMs <= criticalTimeMs ? "is-critical"
        : current.clock.blackMs <= lowTimeMs ? "is-low" : "";
      const pressureActive = pressureAtmosphereActive();
      const renderKey = [
        current.clock.enabled ? 1 : 0,
        current.gameOver ? 1 : 0,
        current.clock.pausedReason || "",
        current.clock.activeSide || "",
        redText,
        blackText,
        redStatus,
        blackStatus,
        timeCheatActive ? 1 : 0,
        restoredSeconds,
        pressureActive ? 1 : 0
      ].join("|");
      if (current.renderCache.clockRenderKey === renderKey) return;
      current.renderCache.clockRenderKey = renderKey;

      setText(elements.clockRedTime, redText);
      setText(elements.clockBlackTime, blackText);
      toggleClass(elements.clockStrip, "is-time-cheating", timeCheatActive);
      [[elements.clockRed, redSide, redStatus], [elements.clockBlack, blackSide, blackStatus]].forEach(function (entry) {
        const node = entry[0];
        const side = entry[1];
        const status = entry[2];
        const timeCheatTarget = timeCheatActive && side === blackSide;
        toggleClass(node, "is-active", current.clock.enabled && !current.gameOver && !current.clock.pausedReason && current.clock.activeSide === side);
        toggleClass(node, "is-low", status === "is-low");
        toggleClass(node, "is-critical", status === "is-critical");
        toggleClass(node, "is-time-cheat-target", timeCheatTarget);
        if (timeCheatTarget) setAttribute(node, "data-time-cheat-delta", "+" + restoredSeconds + "s");
        else removeAttribute(node, "data-time-cheat-delta");
      });

      if (elements.timeCheatMarker) {
        elements.timeCheatMarker.hidden = !timeCheatActive || !featureEnabled("aiTimeCheat");
        toggleClass(elements.timeCheatMarker, "is-active", timeCheatActive);
        setText(elements.timeCheatMarker, timeCheatActive
          ? translate("timeCheat.active", { seconds: restoredSeconds })
          : translate("timeCheat.ready"));
      }
      applyPressureAtmosphere();
      if (typeof effects.onClockRender === "function") effects.onClockRender({ redText, blackText, redMs:current.clock.redMs, blackMs:current.clock.blackMs, activeSide:current.clock.activeSide, pausedReason:current.clock.pausedReason, enabled:current.clock.enabled });
    }

    function tick(at) {
      const current = state();
      const tickAt = at === undefined ? now() : at;
      if (!current.gameOver && current.clock.enabled) {
        if (interactionBlocked() && !current.clock.pausedReason) pause("inputLock");
        else if (!interactionBlocked() && current.clock.pausedReason === "inputLock") resume("inputLock");
      }
      if (!current.clock.lastTickAt) current.clock.lastTickAt = tickAt;
      if (isPaused() || (current.clock.activeSide === redSide && (current.clock.playerPaused || (typeof window !== "undefined" && window.ChessCheatState && window.ChessCheatState.unlimitedTime)))) { /* cheat: unlimited time */
        current.clock.lastTickAt = tickAt;
        return false;
      }
      const elapsed = Math.max(0, tickAt - current.clock.lastTickAt);
      current.clock.lastTickAt = tickAt;
      if (elapsed <= 0) return false;
      const key = current.clock.activeSide === redSide ? "redMs" : "blackMs";
      current.clock[key] = Math.max(0, current.clock[key] - elapsed);
      if (current.clock.activeSide === redSide && current.clock.redMs <= lowTimeMs && !current.clock.playerLowTimeWarned && !current.gameOver) {
        current.clock.playerLowTimeWarned = true;
        current.lastEvent = "playerLowTime";
        onPlayerLowTime();
      }
      if (current.clock.activeSide === blackSide && current.clock.blackMs <= lowTimeMs && !current.clock.aiLowTimeWarned && !current.gameOver) {
        current.clock.aiLowTimeWarned = true;
        current.lastEvent = "aiLowTime";
        onAILowTime();
      }
      if (current.clock[key] <= 0) {
        onClockTimeout(current.clock.activeSide);
        return true;
      }
      return false;
    }

    // A side-specific hold shares tick accounting without stopping AI or replacing modal pauses.
    function setPlayerPaused(enabled) {
      const current = state();
      const next = Boolean(enabled) && !current.gameOver;
      if (Boolean(current.clock.playerPaused) === next) return false;
      tick();
      current.clock.playerPaused = next && !current.gameOver;
      current.clock.lastTickAt = now();
      render();
      return true;
    }

    function stop() {
      const domain = state().clock;
      const handle = domain.timer;
      domain.timer = null;
      if (handle === null || handle === undefined) return false;
      clearIntervalFn(handle);
      return true;
    }

    function start() {
      stop();
      const domain = state().clock;
      domain.lastTickAt = now();
      if (!domain.enabled) return false;
      let handle = null;
      handle = setIntervalFn(function () {
        const current = state();
        if (current.clock !== domain || domain.timer !== handle) return;
        tick();
        render();
      }, tickIntervalMs);
      domain.timer = handle;
      return true;
    }

    function pause(reason) {
      if (reason !== "inputLock") tick();
      const current = state();
      if (current.gameOver && reason !== "gameOver") return false;
      current.clock.pausedReason = reason || "paused";
      current.clock.lastTickAt = now();
      if (reason !== "inputLock") stop();
      stopIdle();
      if (reason === "gameOver") {
        current.clock.playerPaused = false;
        cancelAIWarmup();
        clearFalseOpeningTimer();
        current.falseOpeningDeferred = false;
      }
      render();
      return true;
    }

    function resume(reason) {
      const current = state();
      if (current.gameOver) return false;
      if (current.clock.pausedReason && (!reason || current.clock.pausedReason === reason)) {
        current.clock.pausedReason = null;
        current.clock.lastTickAt = now();
        if (current.clock.enabled && visibilityState() !== "hidden") start();
        if (visibilityState() !== "hidden" && !interactionBlocked()) startIdle();
        render();
        return true;
      }
      return false;
    }

    function addIncrement(side) {
      const current = state();
      if (!current.clock.enabled || current.gameOver) return;
      const bonus = current.clock.incrementSeconds * 1000;
      if (side === redSide) current.clock.redMs += bonus;
      if (side === blackSide) current.clock.blackMs += bonus;
      render();
    }

    function switchTo(side) {
      const current = state();
      if (!current.clock.enabled || current.gameOver) {
        render();
        return false;
      }
      current.clock.activeSide = side;
      current.clock.pausedReason = null;
      current.clock.lastTickAt = now();
      current.clock.moveStartedAt = current.clock.lastTickAt;
      render();
      return true;
    }

    function clearTimeCheatAnimationTimer() {
      const domain = state().timeCheat;
      const handle = domain.timer;
      domain.timer = null;
      if (handle === null || handle === undefined) return false;
      clearTimeoutFn(handle);
      return true;
    }

    function reset() {
      stop();
      const current = state();
      const baseMs = current.clock.baseSeconds * 1000;
      current.clock.playerPaused = false;
      current.clock.redMs = baseMs;
      current.clock.blackMs = baseMs;
      current.clock.activeSide = redSide;
      current.clock.pausedReason = null;
      current.clock.lastTickAt = now();
      current.clock.moveStartedAt = current.clock.lastTickAt;
      current.clock.playerLowTimeWarned = false;
      current.clock.aiLowTimeWarned = false;
      current.timeCheat.log = [];
      current.timeCheat.aiSaveUsed = false;
      clearTimeCheatAnimationTimer();
      current.timeCheat.pendingAnimation = null;
      start();
      render();
    }

    function setEnabled(enabled) {
      const current = state();
      current.clock.enabled = Boolean(enabled);
      if (current.clock.enabled) {
        current.clock.lastTickAt = now();
        start();
      } else {
        stop();
      }
      render();
      return snapshot();
    }

    function setTime(side, seconds) {
      const current = state();
      const ms = Math.max(0, Number(seconds) * 1000);
      if (side === redSide || side === "red") current.clock.redMs = ms;
      if (side === blackSide || side === "black") current.clock.blackMs = ms;
      render();
      return snapshot();
    }

/* release:test-mutators-0 */
    function applyUnfairExchangeCompensation() {
      const current = state();
      const beforeRedMs = current.clock.redMs;
      current.clock.redMs += unfairExchangeCompensationMs;
      render();
      return {
        type: "playerTime",
        beforeRedMs,
        afterRedMs: current.clock.redMs,
        amountMs: unfairExchangeCompensationMs
      };
    }

    function showTimeCheatAnimation(source, detail) {
      const animationSource = source === undefined ? "timeout" : source;
      const values = detail || {};
      clearTimeCheatAnimationTimer();
      const domain = state().timeCheat;
      const animation = {
        source: animationSource,
        startedAt: wallNow(),
        beforeBlackMs: values.beforeBlackMs,
        afterBlackMs: values.afterBlackMs,
        restoredMs: values.restoredMs
      };
      domain.pendingAnimation = animation;
      let handle = null;
      handle = setTimeoutFn(function () {
        const current = state();
        if (current.timeCheat !== domain || domain.timer !== handle || domain.pendingAnimation !== animation) return;
        domain.pendingAnimation = null;
        domain.timer = null;
        render();
      }, timeCheatAnimationMs);
      domain.timer = handle;
      return animation;
    }

    function aiTimeCheatTargetMs(source) {
      const animationSource = source === undefined ? "timeout" : source;
      const blackMs = state().clock.blackMs;
      if (animationSource === "timeout") return Math.max(blackMs, aiTimeCheatRestoreMs);
      return blackMs + aiTimeCheatRestoreMs;
    }

    function performAITimeCheatSave(source) {
      const animationSource = source === undefined ? "timeout" : source;
      const current = state();
      const beforeBlackMs = current.clock.blackMs;
      const afterBlackMs = aiTimeCheatTargetMs(animationSource);
      const event = {
        turn: currentTurnIndex(),
        type: "aiTimeCheat",
        source: animationSource,
        beforeBlackMs,
        afterBlackMs,
        restoredMs: afterBlackMs - beforeBlackMs
      };
      current.timeCheat.aiSaveUsed = true;
      recordTimeCheat(event);
      current.clock.blackMs = afterBlackMs;
      current.clock.activeSide = blackSide;
      current.clock.pausedReason = null;
      current.clock.lastTickAt = now();
      current.lastEvent = "aiTimeCheat";
      announceTimeCheat(event);
      showTimeCheatAnimation(animationSource, event);
      presentTimeCheat(event);
      return true;
    }

    function surrenderEligible() {
      const current = state();
      return Boolean(!current.gameOver && !interactionBlocked() && visibilityState() !== "hidden");
    }

    function surrenderSnapshot() {
      const hold = state().surrenderHold;
      return {
        active: hold.active,
        durationMs: surrenderHoldMs,
        startedAt: hold.startedAt,
        pointerId: hold.pointerId,
        source: hold.source,
        visualActive: Boolean(elements.clockRed && elements.clockRed.classList.contains("is-surrender-holding"))
      };
    }

    function clearSurrenderVisual() {
      if (!elements.clockRed) return;
      toggleClass(elements.clockRed, "is-surrender-holding", false);
      setAttribute(elements.clockRed, "aria-pressed", "false");
    }

    function cancelSurrender(reason) {
      const hold = state().surrenderHold;
      const wasActive = hold.active || Boolean(hold.timer);
      const handle = hold.timer;
      hold.timer = null;
      if (handle !== null && handle !== undefined) clearTimeoutFn(handle);
      hold.active = false;
      hold.startedAt = 0;
      hold.pointerId = null;
      hold.source = reason === undefined ? "cancel" : reason;
      clearSurrenderVisual();
      return wasActive;
    }

    function completeSurrender(source) {
      const hold = state().surrenderHold;
      const completionSource = source === undefined ? (hold.source || "clockHold") : source;
      if (!hold.active || !surrenderEligible()) {
        cancelSurrender("ineligible");
        return false;
      }
      hold.timer = null;
      hold.active = false;
      hold.startedAt = 0;
      hold.pointerId = null;
      hold.source = completionSource;
      clearSurrenderVisual();
      const surrendered = onSurrender("clockHold:" + completionSource);
      if (surrendered) renderAll();
      return surrendered;
    }

    function beginSurrender(source, pointerId) {
      const holdSource = source === undefined ? "pointer" : source;
      if (!surrenderEligible()) return false;
      cancelSurrender("replace");
      const hold = state().surrenderHold;
      hold.active = true;
      hold.startedAt = wallNow();
      hold.pointerId = Number.isInteger(pointerId) ? pointerId : null;
      hold.source = holdSource;
      if (elements.clockRed) {
        toggleClass(elements.clockRed, "is-surrender-holding", true);
        setAttribute(elements.clockRed, "aria-pressed", "true");
      }
      let handle = null;
      handle = setTimeoutFn(function () {
        const current = state();
        if (current.surrenderHold !== hold || hold.timer !== handle || !hold.active) return;
        completeSurrender(holdSource);
      }, surrenderHoldMs);
      hold.timer = handle;
      return true;
    }

    function handleSurrenderPointerDown(event) {
      if (event.button !== undefined && event.button !== 0) return;
      if (!beginSurrender("pointer", event.pointerId)) return;
      event.preventDefault();
      if (elements.clockRed && elements.clockRed.setPointerCapture && Number.isInteger(event.pointerId)) {
        try { elements.clockRed.setPointerCapture(event.pointerId); } catch (error) {}
      }
    }

    function handleSurrenderPointerRelease(event) {
      const hold = state().surrenderHold;
      if (hold.pointerId !== null && Number.isInteger(event.pointerId) && event.pointerId !== hold.pointerId) return;
      cancelSurrender(event.type || "pointer-release");
    }

    function handleSurrenderKeyDown(event) {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault();
      if (!event.repeat) beginSurrender("keyboard");
    }

    function handleSurrenderKeyUp(event) {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault();
      cancelSurrender("keyboard-release");
    }

    return Object.freeze({
      clock: Object.freeze({
        addIncrement,
        applyPressureAtmosphere,
        applyUnfairExchangeCompensation,
        /* release:test-exports-0 */
        isPaused,
        now,
        pause,
        pressureAtmosphereActive,
        render,
        reset,
        resume,
        setEnabled,
        setPlayerPaused,
        setTime,
        snapshot,
        start,
        stop,
        switchTo,
        tick,
        tickIntervalMs: function () { return tickIntervalMs; }
      }),
      surrender: Object.freeze({
        begin: beginSurrender,
        cancel: cancelSurrender,
        complete: completeSurrender,
        eligible: surrenderEligible,
        handleKeyDown: handleSurrenderKeyDown,
        handleKeyUp: handleSurrenderKeyUp,
        handlePointerDown: handleSurrenderPointerDown,
        handlePointerRelease: handleSurrenderPointerRelease,
        snapshot: surrenderSnapshot
      }),
      timeCheat: Object.freeze({
        clearAnimationTimer: clearTimeCheatAnimationTimer,
        performSave: performAITimeCheatSave,
        showAnimation: showTimeCheatAnimation,
        targetMs: aiTimeCheatTargetMs
      })
    });
  }

  return Object.freeze({
    clockStatusClass,
    createController,
    formatClockMs
  });
});
