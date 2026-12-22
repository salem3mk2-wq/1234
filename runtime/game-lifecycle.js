(function attachGameLifecycle(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessGameLifecycle = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createGameLifecycleModule() {
  "use strict";

  function requiredFunction(owner, name) {
    const value = owner && owner[name];
    if (typeof value !== "function") throw new TypeError(`game lifecycle requires ${name}()`);
    return value;
  }

  function optionalFunction(owner, name, fallback = () => {}) {
    const value = owner && owner[name];
    return typeof value === "function" ? value : fallback;
  }

  function createGameLifecycle(options = {}) {
    const clock = options.clock || {};
    const events = options.events || {};
    const idle = options.idle || {};
    const page = options.page || {};

    const setIntervalFn = requiredFunction(clock, "setInterval");
    const clearIntervalFn = requiredFunction(clock, "clearInterval");
    const windowTarget = events.windowTarget;
    const documentTarget = events.documentTarget;
    const getVisibilityState = requiredFunction(events, "getVisibilityState");
    const intervalMs = requiredFunction(idle, "intervalMs");
    const canStartIdle = requiredFunction(idle, "canStart");
    const canTickIdle = requiredFunction(idle, "canTick");
    const onIdleTick = requiredFunction(idle, "onTick");
    const onPageHide = optionalFunction(page, "onPageHide");
    const onHidden = optionalFunction(page, "onHidden");
    const onVisible = optionalFunction(page, "onVisible");

    if (!windowTarget || typeof windowTarget.addEventListener !== "function" || typeof windowTarget.removeEventListener !== "function") {
      throw new TypeError("game lifecycle requires a window-like event target");
    }
    if (!documentTarget || typeof documentTarget.addEventListener !== "function" || typeof documentTarget.removeEventListener !== "function") {
      throw new TypeError("game lifecycle requires a document-like event target");
    }

    let idleHandle = null;
    let idleGeneration = 0;
    let bound = false;
    let disposed = false;

    function isHidden() {
      return getVisibilityState() === "hidden";
    }

    function isIdleActive() {
      return idleHandle !== null;
    }

    function stopIdle() {
      const handle = idleHandle;
      idleGeneration += 1;
      idleHandle = null;
      if (handle === null) return false;
      clearIntervalFn(handle);
      return true;
    }

    function startIdle() {
      stopIdle();
      if (disposed || isHidden() || !canStartIdle()) return false;

      const delay = Math.max(1, Number(intervalMs()) || 0);
      const generation = idleGeneration;
      const handle = setIntervalFn(() => {
        if (disposed || idleHandle !== handle || generation !== idleGeneration) return;
        if (isHidden() || !canTickIdle()) return;
        onIdleTick();
      }, delay);
      idleHandle = handle;
      return true;
    }

    function ensureIdle() {
      if (isIdleActive()) return true;
      return startIdle();
    }

    function resetIdle(options = {}) {
      stopIdle();
      return options.start === true ? startIdle() : false;
    }

    function handlePageHide(event) {
      try {
        onPageHide(event);
      } finally {
        stopIdle();
      }
    }

    function handleVisibilityChange(event) {
      if (isHidden()) {
        try {
          onHidden(event);
        } finally {
          stopIdle();
        }
        return "hidden";
      }
      onVisible(event);
      ensureIdle();
      return "visible";
    }

    function handlePageShow(event) {
      return handleVisibilityChange(event);
    }

    function bind() {
      if (bound || disposed) return false;
      windowTarget.addEventListener("pagehide", handlePageHide);
      windowTarget.addEventListener("pageshow", handlePageShow);
      documentTarget.addEventListener("visibilitychange", handleVisibilityChange);
      bound = true;
      return true;
    }

    function unbind() {
      if (!bound) return false;
      windowTarget.removeEventListener("pagehide", handlePageHide);
      windowTarget.removeEventListener("pageshow", handlePageShow);
      documentTarget.removeEventListener("visibilitychange", handleVisibilityChange);
      bound = false;
      return true;
    }

    function dispose() {
      if (disposed) return false;
      unbind();
      stopIdle();
      disposed = true;
      return true;
    }

    function snapshot() {
      return Object.freeze({
        bound,
        disposed,
        idleActive: isIdleActive(),
        idleGeneration,
        visibilityState: String(getVisibilityState() || "")
      });
    }

    return Object.freeze({
      bind,
      dispose,
      handlePageHide,
      handlePageShow,
      handleVisibilityChange,
      isIdleActive,
      resetIdle,
      snapshot,
      startIdle,
      stopIdle
    });
  }

  function createAIScheduler(options = {}) {
    const timers = options.timers || {};
    const move = options.move || {};
    const warmup = options.warmup || {};
    const now = requiredFunction(timers, "now");
    const setTimeoutFn = requiredFunction(timers, "setTimeout");
    const clearTimeoutFn = requiredFunction(timers, "clearTimeout");
    const requestIdleCallbackFn = typeof timers.requestIdleCallback === "function"
      ? timers.requestIdleCallback
      : null;
    const cancelIdleCallbackFn = typeof timers.cancelIdleCallback === "function"
      ? timers.cancelIdleCallback
      : null;
    const getMoveGeneration = requiredFunction(move, "getGeneration");
    const canScheduleMove = requiredFunction(move, "canSchedule");
    const onMoveScheduled = optionalFunction(move, "onScheduled");
    const onMoveClear = optionalFunction(move, "onClear");
    const onMoveRun = requiredFunction(move, "onRun");
    const warmupTimeoutMs = requiredFunction(warmup, "timeoutMs");
    const canScheduleWarmup = requiredFunction(warmup, "canSchedule");
    const onWarmupRun = requiredFunction(warmup, "onRun");

    let moveHandle = null;
    let moveDueAt = 0;
    let moveGeneration = 0;
    let warmupHandle = null;
    let warmupHandleType = "";
    let warmupGeneration = 0;
    let disposed = false;

    function cancelMove() {
      const handle = moveHandle;
      moveGeneration += 1;
      moveHandle = null;
      moveDueAt = 0;
      if (handle !== null) clearTimeoutFn(handle);
      onMoveClear("cancel");
      return handle !== null;
    }

    function scheduleMove(delayMs) {
      cancelMove();
      if (disposed || !canScheduleMove()) return false;

      const delay = Math.max(0, Number(delayMs) || 0);
      const schedulerGeneration = moveGeneration;
      const matchGeneration = getMoveGeneration();
      const dueAt = now() + delay;
      const handle = setTimeoutFn(() => {
        if (disposed || moveHandle !== handle || schedulerGeneration !== moveGeneration) return;
        moveHandle = null;
        moveDueAt = 0;
        const canRun = matchGeneration === getMoveGeneration() && canScheduleMove();
        onMoveClear(canRun ? "elapsed" : "invalidated");
        if (!canRun) return;
        onMoveRun();
      }, delay);
      moveHandle = handle;
      moveDueAt = dueAt;
      onMoveScheduled(Object.freeze({ delayMs: delay, dueAt }));
      return true;
    }

    function cancelWarmup() {
      const handle = warmupHandle;
      const handleType = warmupHandleType;
      warmupGeneration += 1;
      warmupHandle = null;
      warmupHandleType = "";
      if (handle === null) return false;
      if (handleType === "idle" && cancelIdleCallbackFn) {
        cancelIdleCallbackFn(handle);
      } else {
        clearTimeoutFn(handle);
      }
      return true;
    }

    function scheduleWarmup() {
      if (disposed || warmupHandle !== null || !canScheduleWarmup()) return false;
      const schedulerGeneration = warmupGeneration;
      let handle = null;
      const run = () => {
        if (disposed || warmupHandle !== handle || schedulerGeneration !== warmupGeneration) return;
        warmupHandle = null;
        warmupHandleType = "";
        if (!canScheduleWarmup()) return;
        onWarmupRun();
      };
      if (requestIdleCallbackFn) {
        handle = requestIdleCallbackFn(run, { timeout: Math.max(0, Number(warmupTimeoutMs()) || 0) });
        warmupHandleType = "idle";
      } else {
        handle = setTimeoutFn(run, Math.max(0, Number(warmupTimeoutMs()) || 0));
        warmupHandleType = "timeout";
      }
      warmupHandle = handle;
      return true;
    }

    function snapshot() {
      return Object.freeze({
        disposed,
        moveScheduled: moveHandle !== null,
        moveDueAt,
        moveRemainingMs: moveHandle === null ? 0 : Math.max(0, moveDueAt - now()),
        moveGeneration,
        warmupScheduled: warmupHandle !== null,
        warmupHandleType,
        warmupGeneration
      });
    }

    function dispose() {
      if (disposed) return false;
      cancelMove();
      cancelWarmup();
      disposed = true;
      return true;
    }

    return Object.freeze({
      cancelMove,
      cancelWarmup,
      dispose,
      scheduleMove,
      scheduleWarmup,
      snapshot
    });
  }

  return Object.freeze({ createAIScheduler, createGameLifecycle });
});
