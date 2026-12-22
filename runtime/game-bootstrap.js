(function (root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessGameBootstrap = api;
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
    const config = settings.config || {};
    const environment = settings.environment || {};
    const elements = settings.elements || {};
    const view = settings.view || {};
    const startup = settings.startup || {};
    const manifest = Object.freeze(Array.from(config.assetManifest || []));
    const preloadTimeoutMs = Math.max(0, Number(config.preloadTimeoutMs) || 0);
    const hydrateTimeoutMs = Math.max(0, Number(config.hydrateTimeoutMs) || 0);
    const revealDelayMs = Math.max(0, Number(config.revealDelayMs) || 0);
    const workerLimit = Math.max(1, Number(config.workerLimit) || 1);
    const ImageCtor = requireFunction(environment.Image, "environment.Image");
    const now = requireFunction(environment.now, "environment.now");
    const performanceNow = requireFunction(environment.performanceNow, "environment.performanceNow");
    const setTimeoutFn = requireFunction(environment.setTimeout, "environment.setTimeout");
    const clearTimeoutFn = requireFunction(environment.clearTimeout, "environment.clearTimeout");
    const queueMicrotaskFn = requireFunction(environment.queueMicrotask, "environment.queueMicrotask");
    const queryCGImages = requireFunction(view.queryCGImages, "view.queryCGImages");
    const firstFrameImages = requireFunction(view.firstFrameImages, "view.firstFrameImages");
    const getLocale = requireFunction(view.getLocale, "view.getLocale");
    const syncAppInert = requireFunction(view.syncAppInert, "view.syncAppInert");
    const isQAIsolated = typeof environment.isQAIsolated === "function"
      ? environment.isQAIsolated : function () { return false; };
    const warn = typeof environment.warn === "function" ? environment.warn : function () {};
    const decodeSupported = typeof config.decodeSupported === "boolean"
      ? config.decodeSupported
      : Boolean(ImageCtor.prototype && typeof ImageCtor.prototype.decode === "function");

    requireGroup(startup, "startup", [
      "initializeContentEvents", "applyInitialLocale", "bindInput", "applyBoardSkin",
      "applyAIPressure", "restartGame", "isHidden", "handleVisibilityChange", "startBGM", "startIdleTimer"
    ]);

    const imageCache = new Map();
    const preloadListeners = new Set();
    let preloadPromise = null;
    let startupPromise = null;
    let runtimeStarted = false;
    let revealTimer = null;
    let disposed = false;
    let generation = 0;
    const preloadStatus = {
      total: manifest.length,
      settled: 0,
      loaded: 0,
      decoded: 0,
      failed: 0,
      timedOut: 0,
      complete: false,
      bypassed: false,
      decodeSupported,
      domBacked: 0,
      durationMs: 0,
      failures: []
    };

    function snapshot() {
      return {
        ...preloadStatus,
        failures: preloadStatus.failures.map(function (failure) { return { ...failure }; }),
        cached: imageCache.size,
        retained: Array.from(imageCache.values()).filter(function (entry) { return entry.image; }).length,
        ready: preloadStatus.complete
          && preloadStatus.failed === 0
          && (!preloadStatus.decodeSupported || preloadStatus.decoded === preloadStatus.loaded),
        runtimeStarted
      };
    }

    function notify() {
      const current = snapshot();
      preloadListeners.forEach(function (listener) { listener(current); });
      return current;
    }

    function renderProgress(current) {
      if (!elements.loadingProgress || !elements.loadingStatus || !elements.loadingBar) return;
      const isEnglish = getLocale() === "en";
      const progress = current.total > 0 ? Math.round((current.settled / current.total) * 100) : 100;
      if (elements.loadingTitle) {
        elements.loadingTitle.textContent = isEnglish ? "Preparing the game" : "準備棋局";
      }
      elements.loadingStatus.textContent = isEnglish
        ? "Loading all CG artwork… " + current.settled + "/" + current.total
        : "正在載入所有 CG…… " + current.settled + "/" + current.total;
      elements.loadingProgress.setAttribute("aria-label", isEnglish ? "CG loading progress" : "CG 載入進度");
      elements.loadingProgress.setAttribute("aria-valuemax", String(current.total));
      elements.loadingProgress.setAttribute("aria-valuenow", String(current.settled));
      elements.loadingBar.style.width = progress + "%";
    }

    function observe(listener) {
      requireFunction(listener, "listener");
      preloadListeners.add(listener);
      try {
        listener(snapshot());
      } catch (error) {
        preloadListeners.delete(listener);
        throw error;
      }
      let active = true;
      return function stopObserving() {
        if (!active) return false;
        active = false;
        return preloadListeners.delete(listener);
      };
    }

    function bindImageEvents(image, handlers) {
      const onLoad = handlers.load || function () {};
      const onError = handlers.error || function () {};
      image.addEventListener("load", onLoad);
      image.addEventListener("error", onError);
      let active = true;
      return function unbindImageEvents() {
        if (!active) return false;
        active = false;
        image.removeEventListener("load", onLoad);
        image.removeEventListener("error", onError);
        return true;
      };
    }

    function waitForDecode(image, maxWaitMs) {
      if (typeof image.decode !== "function" || maxWaitMs <= 0) {
        return Promise.resolve({ decoded: false, timedOut: maxWaitMs <= 0 });
      }
      return new Promise(function (resolve) {
        let settled = false;
        let timer = null;
        function finish(decoded, timedOut) {
          if (settled) return;
          settled = true;
          if (timer !== null) clearTimeoutFn(timer);
          resolve({ decoded, timedOut });
        }
        timer = setTimeoutFn(function () { finish(false, true); }, maxWaitMs);
        try {
          image.decode().then(function () { finish(true, false); }).catch(function () { finish(false, false); });
        } catch (error) {
          finish(false, false);
        }
      });
    }

    function loadAsset(src, deadlineAt) {
      if (now() >= deadlineAt) {
        return Promise.resolve({ src, image: null, ok: false, decoded: false, reason: "timeout" });
      }
      return new Promise(function (resolve) {
        const image = new ImageCtor();
        let settled = false;
        let timer = null;
        let unbind = function () {};
        function cleanup() {
          unbind();
          if (timer !== null) clearTimeoutFn(timer);
        }
        function finish(result) {
          if (settled) return;
          settled = true;
          cleanup();
          if (result.reason === "timeout") image.removeAttribute("src");
          resolve({ src, image, ...result });
        }
        async function onLoad() {
          if (settled) return;
          settled = true;
          cleanup();
          if (!(image.naturalWidth > 0 && image.naturalHeight > 0)) {
            resolve({ src, image, ok: false, decoded: false, reason: "empty" });
            return;
          }
          if (!preloadStatus.decodeSupported) {
            resolve({ src, image, ok: true, decoded: false, reason: "loaded" });
            return;
          }
          const decodeWaitMs = Math.max(0, deadlineAt - now());
          const decodeResult = await waitForDecode(image, decodeWaitMs);
          resolve({
            src,
            image,
            ok: decodeResult.decoded,
            decoded: decodeResult.decoded,
            reason: decodeResult.decoded ? "decoded" : (decodeResult.timedOut ? "timeout" : "decode")
          });
        }
        function onError() {
          finish({ ok: false, decoded: false, reason: "error" });
        }
        image.decoding = "async";
        unbind = bindImageEvents(image, { load: onLoad, error: onError });
        image.src = src;
        timer = setTimeoutFn(function () {
          finish({ ok: false, decoded: false, reason: "timeout" });
        }, Math.max(0, deadlineAt - now()));
        if (image.complete) {
          queueMicrotaskFn(function () {
            if (image.naturalWidth > 0) onLoad();
            else onError();
          });
        }
      });
    }

    function preload() {
      if (preloadPromise) return preloadPromise;
      if (isQAIsolated()) {
        preloadStatus.settled = manifest.length;
        preloadStatus.loaded = manifest.length;
        preloadStatus.complete = true;
        preloadStatus.bypassed = true;
        preloadPromise = Promise.resolve(notify());
        return preloadPromise;
      }
      const startedAt = performanceNow();
      const deadlineAt = now() + preloadTimeoutMs;
      const domCGAssetSources = new Set(queryCGImages().map(function (image) {
        return image.dataset.cgSrc;
      }));
      preloadStatus.domBacked = domCGAssetSources.size;
      let nextAssetIndex = 0;
      async function worker() {
        while (nextAssetIndex < manifest.length) {
          const src = manifest[nextAssetIndex];
          nextAssetIndex += 1;
          let result = await loadAsset(src, deadlineAt);
          if (!result.ok && result.reason !== "timeout" && now() < deadlineAt) {
            result = await loadAsset(src, deadlineAt);
          }
          preloadStatus.settled += 1;
          if (result.ok) {
            preloadStatus.loaded += 1;
            if (result.decoded) preloadStatus.decoded += 1;
            const cacheEntry = {
              src,
              decoded: result.decoded,
              width: result.image.naturalWidth,
              height: result.image.naturalHeight
            };
            if (!domCGAssetSources.has(src)) cacheEntry.image = result.image;
            imageCache.set(src, cacheEntry);
          } else {
            preloadStatus.failed += 1;
            if (result.reason === "timeout") preloadStatus.timedOut += 1;
            preloadStatus.failures.push({ src, reason: result.reason });
          }
          notify();
        }
      }
      const workerCount = Math.min(workerLimit, manifest.length);
      preloadPromise = Promise.all(Array.from({ length: workerCount }, worker)).then(function () {
        preloadStatus.complete = true;
        preloadStatus.durationMs = Math.max(0, Math.round(performanceNow() - startedAt));
        return notify();
      });
      return preloadPromise;
    }

    function waitForHydratedImage(image) {
      if (!image) return Promise.resolve("missing");
      return new Promise(function (resolve) {
        let settled = false;
        let timer = null;
        let unbind = function () {};
        function finish(reason) {
          if (settled) return;
          settled = true;
          if (timer !== null) clearTimeoutFn(timer);
          unbind();
          resolve(reason);
        }
        unbind = bindImageEvents(image, {
          load: function () { finish("loaded"); },
          error: function () { finish("error"); }
        });
        timer = setTimeoutFn(function () { finish("timeout"); }, hydrateTimeoutMs);
        if (image.complete) {
          queueMicrotaskFn(function () {
            finish(image.naturalWidth > 0 ? "loaded" : "error");
          });
        }
        if (typeof image.decode === "function") {
          try {
            image.decode().then(function () { finish("decoded"); }).catch(function () {});
          } catch (error) {}
        }
      });
    }

    function hydrate() {
      queryCGImages().forEach(function (image) {
        const src = image.dataset.cgSrc;
        if (src && image.getAttribute("src") !== src) image.setAttribute("src", src);
      });
      return Promise.all(firstFrameImages().map(waitForHydratedImage));
    }

    function reveal(summary) {
      if (disposed) return false;
      runtimeStarted = true;
      elements.body.classList.remove("cg-preloading");
      elements.body.classList.add("cg-cache-ready");
      elements.body.setAttribute("aria-busy", "false");
      elements.app.removeAttribute("aria-hidden");
      syncAppInert();
      if (summary.failed > 0) {
        warn("CG preload completed with " + summary.failed + " unavailable asset(s).", summary.failures);
      }
      if (revealTimer !== null) clearTimeoutFn(revealTimer);
      const timer = setTimeoutFn(function () {
        if (revealTimer !== timer || disposed) return;
        revealTimer = null;
        if (elements.loadingScreen) elements.loadingScreen.hidden = true;
      }, revealDelayMs);
      revealTimer = timer;
      return true;
    }

    function start() {
      if (disposed) return Promise.reject(new Error("game bootstrap is disposed"));
      if (startupPromise) return startupPromise;
      elements.body.dataset.buildId = config.releaseBuildId || "";
      const stopProgress = observe(renderProgress);
      const startGeneration = generation;
      function ensureActive() {
        if (disposed || generation !== startGeneration) throw new Error("game bootstrap was disposed during startup");
      }
      startupPromise = preload().then(async function (summary) {
        ensureActive();
        renderProgress(summary);
        startup.initializeContentEvents();
        ensureActive();
        startup.applyInitialLocale();
        ensureActive();
        startup.bindInput();
        ensureActive();
        await hydrate();
        ensureActive();
        startup.applyBoardSkin();
        startup.applyAIPressure();
        startup.restartGame();
        ensureActive();
        if (startup.isHidden()) {
          startup.handleVisibilityChange();
        } else {
          startup.startBGM();
          startup.startIdleTimer();
        }
        ensureActive();
        reveal(summary);
        return summary;
      }).finally(stopProgress);
      return startupPromise;
    }

    function dispose() {
      if (disposed) return false;
      disposed = true;
      generation += 1;
      if (revealTimer !== null) {
        clearTimeoutFn(revealTimer);
        revealTimer = null;
      }
      preloadListeners.clear();
      return true;
    }

    function lifecycleSnapshot() {
      return Object.freeze({
        disposed,
        generation,
        observerCount: preloadListeners.size,
        startupCreated: startupPromise !== null,
        revealPending: revealTimer !== null
      });
    }

    return Object.freeze({
      dispose,
      hydrate,
      lifecycleSnapshot,
      observe,
      preload,
      reveal,
      renderProgress,
      snapshot,
      start
    });
  }

  return Object.freeze({ createController });
});
