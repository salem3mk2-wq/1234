(function (root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessCharacterPresentation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function finiteNumber(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function boundedSample(rng) {
    const raw = Number(typeof rng === "function" ? rng() : Math.random());
    return Number.isFinite(raw) ? Math.max(0, Math.min(0.999999, raw)) : 0;
  }

  function createController(options) {
    const getState = options.getState;
    const elements = options.elements || {};
    const dom = options.dom || {};
    const environment = options.environment || {};
    const config = options.config || {};
    const analysis = options.analysis || {};
    const losing = options.losingPressure || {};
    const portraitHost = options.portrait || {};
    const onPresentationChange = typeof options.onPresentationChange === "function"
      ? options.onPresentationChange : function () {};
    const onPortraitAttention = typeof options.onPortraitAttention === "function"
      ? options.onPortraitAttention : function () {};
    const onTimerPress = typeof options.onTimerPress === "function" ? options.onTimerPress : function () {};
    const canShowAIPortrait = typeof options.canShowAIPortrait === "function"
      ? options.canShowAIPortrait : () => true;
    let pressSoundTimer = null;
    let soundedPressSequence = null;

    if (typeof getState !== "function") throw new TypeError("getState must be a function");
    ["requestFrame", "cancelFrame", "setTimeout", "clearTimeout", "now", "visibilityState"]
      .forEach(function (name) {
        if (typeof environment[name] !== "function") {
          throw new TypeError("environment." + name + " must be a function");
        }
      });
    ["toggleClass", "setAttribute", "removeAttribute", "setStyleProperty", "removeStyleProperty"]
      .forEach(function (name) {
        if (typeof dom[name] !== "function") throw new TypeError("dom." + name + " must be a function");
      });

    const requestFrame = environment.requestFrame;
    const cancelFrame = environment.cancelFrame;
    const setTimer = environment.setTimeout;
    const clearTimer = environment.clearTimeout;
    const now = environment.now;
    const visibilityState = environment.visibilityState;
    const toggleClass = dom.toggleClass;
    const setAttribute = dom.setAttribute;
    const removeAttribute = dom.removeAttribute;
    const setStyleProperty = dom.setStyleProperty;
    const removeStyleProperty = dom.removeStyleProperty;

    const thinkingVisuals = Array.isArray(config.thinkingVisuals) ? config.thinkingVisuals : [];
    const portraitVariants = Array.isArray(config.portraitVariants) ? config.portraitVariants : [];
    const chestTauntVariants = Array.isArray(config.chestTauntVariants) ? config.chestTauntVariants : [];
    const durations = config.durations || {};
    const thinkingMinMs = finiteNumber(durations.thinkingMin, 0);
    const thinkingMaxMs = finiteNumber(durations.thinkingMax, 0);
    const aiMoveBodyHoldMs = finiteNumber(durations.aiMoveBodyHold, 0);
    const aiMovePressHoldMs = finiteNumber(durations.aiMovePressHold, 0);
    const portraitDurationMs = finiteNumber(durations.portrait, 0);
    const portraitChestDurationMs = finiteNumber(durations.portraitChest, 0);
    const portraitChestTauntDurationMs = finiteNumber(durations.portraitChestTaunt, portraitDurationMs);
    const portraitFadeMs = finiteNumber(durations.portraitFade, 0);
    const portraitChestFlareMs = finiteNumber(durations.portraitChestFlare, 0);
    const losingEntryMs = finiteNumber(durations.losingEntry, 0);
    const losingFadeMs = finiteNumber(durations.losingFade, 0);
    const losingCooldownTurns = finiteNumber(config.losingCooldownTurns, 0);

    function state() {
      return getState();
    }

    function aiThinkingActive() {
      return Boolean(state().aiThinkingCG.active);
    }

    function aiMoveActive() {
      return Boolean(state().aiMoveCG.active);
    }

    function cancelAIThinkingFrame() {
      const presentation = state().aiThinkingCG;
      if (presentation.frame === null) return;
      cancelFrame(presentation.frame);
      presentation.frame = null;
    }

    function availableAIThinkingVisuals() {
      const presentation = state().aiThinkingCG;
      return thinkingVisuals.filter(function (visual) {
        return presentation.availability[visual.id] !== false;
      });
    }

    function chooseAIThinkingVisual(rng) {
      const visuals = availableAIThinkingVisuals();
      if (!visuals.length) return null;
      return visuals[Math.floor(boundedSample(rng) * visuals.length)];
    }

    function aiThinkingCGSnapshot() {
      const presentation = state().aiThinkingCG;
      const disadvantage = typeof analysis.snapshot === "function" ? analysis.snapshot() : {};
      return {
        active: presentation.active,
        sequence: presentation.sequence,
        triggerCount: presentation.triggerCount,
        variantId: presentation.variantId,
        imageSrc: presentation.imageSrc,
        durationMs: presentation.durationMs,
        startedAt: presentation.startedAt,
        availability: { ...presentation.availability },
        visible: Boolean(elements.hostessThinkingImage && !elements.hostessThinkingImage.hidden
          && elements.hostess && elements.hostess.classList.contains("ai-thinking-active")),
        framePending: presentation.frame !== null,
        eligible: Boolean(disadvantage.playerWinning),
        blackScore: disadvantage.blackScore,
        materialLead: disadvantage.materialLead,
        minDurationMs: thinkingMinMs,
        maxDurationMs: thinkingMaxMs
      };
    }

    function clearAIThinkingPresentation(reason) {
      const resolvedReason = reason || "complete";
      const presentation = state().aiThinkingCG;
      const wasActive = presentation.active;
      cancelAIThinkingFrame();
      presentation.active = false;
      presentation.variantId = "";
      presentation.imageSrc = "";
      presentation.durationMs = 0;
      presentation.startedAt = 0;
      toggleClass(elements.hostess, "ai-thinking-active", false);
      removeAttribute(elements.hostess, "data-ai-thinking-variant");
      if (elements.hostessThinkingImage) elements.hostessThinkingImage.hidden = true;
      if (wasActive) onPresentationChange("aiThinking", false, resolvedReason);
      return Boolean(wasActive || resolvedReason === "restart");
    }

    function startAIThinkingPresentation(durationMs, rng) {
      clearAIThinkingPresentation("replace");
      const visual = chooseAIThinkingVisual(rng);
      if (!visual || !elements.hostessThinkingImage || visibilityState() === "hidden" || !canShowAIPortrait()) return false;
      if (typeof portraitHost.clear === "function") portraitHost.clear("aiThinking", { immediate: true });
      const presentation = state().aiThinkingCG;
      presentation.active = true;
      presentation.sequence += 1;
      presentation.triggerCount += 1;
      presentation.variantId = visual.id;
      presentation.imageSrc = visual.src;
      presentation.durationMs = Math.max(0, finiteNumber(durationMs, 0));
      presentation.startedAt = now();
      const token = presentation.sequence;
      if (!String(elements.hostessThinkingImage.src || "").endsWith(visual.src)) {
        elements.hostessThinkingImage.src = visual.src;
      }
      elements.hostessThinkingImage.hidden = false;
      setAttribute(elements.hostessThinkingImage, "data-fit", "neutral");
      setAttribute(elements.hostess, "data-ai-thinking-variant", visual.id);
      const frame = requestFrame(function () {
        const current = state().aiThinkingCG;
        if (current.frame !== frame) return;
        current.frame = null;
        if (!current.active || current.sequence !== token) return;
        toggleClass(elements.hostess, "ai-thinking-active", true);
      });
      presentation.frame = frame;
      onPresentationChange("aiThinking", true, "start");
      return true;
    }

    function resetAIThinkingPresentation() {
      clearAIThinkingPresentation("restart");
      const presentation = state().aiThinkingCG;
      presentation.sequence += 1;
      presentation.triggerCount = 0;
      const availability = {};
      thinkingVisuals.forEach(function (visual) {
        availability[visual.id] = true;
      });
      presentation.availability = availability;
    }

    function handleAIThinkingImageError() {
      const presentation = state().aiThinkingCG;
      if (presentation.variantId) presentation.availability[presentation.variantId] = false;
      clearAIThinkingPresentation("imageError");
      return false;
    }

    function cancelAIMoveCGFrame() {
      const sequence = state().aiMoveCG;
      if (sequence.frame === null) return;
      cancelFrame(sequence.frame);
      sequence.frame = null;
    }

    function aiMoveCGSnapshot() {
      const sequence = state().aiMoveCG;
      return {
        active: sequence.active,
        phase: sequence.phase,
        sequence: sequence.sequence,
        triggerCount: sequence.triggerCount,
        bodyAvailable: sequence.bodyAvailable,
        handAvailable: sequence.handAvailable,
        pressAvailable: sequence.pressAvailable,
        bodyVisible: Boolean(elements.hostessAIMoveBodyImage && !elements.hostessAIMoveBodyImage.hidden),
        handVisible: Boolean(elements.hostessAIMoveHandImage && !elements.hostessAIMoveHandImage.hidden),
        pressVisible: Boolean(elements.hostessAIMovePressImage && !elements.hostessAIMovePressImage.hidden),
        framePending: sequence.frame !== null,
        timerPending: Boolean(sequence.phaseTimer),
        moveHoldMs: aiMoveBodyHoldMs,
        pressHoldMs: aiMovePressHoldMs
      };
    }

    function clearAIMoveCGSequence(reason) {
      if (pressSoundTimer !== null) clearTimer(pressSoundTimer);
      pressSoundTimer = null;
      const resolvedReason = reason || "complete";
      const sequence = state().aiMoveCG;
      const wasActive = sequence.active;
      cancelAIMoveCGFrame();
      if (sequence.phaseTimer) clearTimer(sequence.phaseTimer);
      sequence.phaseTimer = null;
      sequence.active = false;
      sequence.phase = "";
      toggleClass(elements.hostess, "ai-move-cg-active", false);
      toggleClass(elements.hostess, "ai-move-cg-moving", false);
      toggleClass(elements.hostess, "ai-move-cg-pressing", false);
      removeAttribute(elements.hostess, "data-ai-move-cg-phase");
      [elements.hostessAIMoveBodyImage, elements.hostessAIMoveHandImage, elements.hostessAIMovePressImage]
        .forEach(function (image) { if (image) image.hidden = true; });
      if (wasActive) onPresentationChange("aiMove", false, resolvedReason);
      return Boolean(wasActive || resolvedReason === "restart");
    }

    function resetAIMoveCGSequence() {
      clearAIMoveCGSequence("restart");
      const sequence = state().aiMoveCG;
      sequence.sequence += 1;
      sequence.triggerCount = 0;
      sequence.bodyAvailable = Boolean(elements.hostessAIMoveBodyImage
        && (!elements.hostessAIMoveBodyImage.complete || elements.hostessAIMoveBodyImage.naturalWidth > 0));
      sequence.handAvailable = Boolean(elements.hostessAIMoveHandImage
        && (!elements.hostessAIMoveHandImage.complete || elements.hostessAIMoveHandImage.naturalWidth > 0));
      sequence.pressAvailable = Boolean(elements.hostessAIMovePressImage
        && (!elements.hostessAIMovePressImage.complete || elements.hostessAIMovePressImage.naturalWidth > 0));
    }

    function scheduleAIMoveCGClass(phase, token) {
      cancelAIMoveCGFrame();
      const sequence = state().aiMoveCG;
      const frame = requestFrame(function () {
        if (state().aiMoveCG.frame !== frame) return;
        state().aiMoveCG.frame = null;
        const current = state().aiMoveCG;
        if (!current.active || current.sequence !== token || current.phase !== phase) return;
        toggleClass(elements.hostess, phase === "move" ? "ai-move-cg-moving" : "ai-move-cg-pressing", true);
        if (phase === "press" && typeof options.onTimerPress === "function" && soundedPressSequence !== token) {
          if (pressSoundTimer !== null) clearTimer(pressSoundTimer);
          const soundTimer = setTimer(function () {
            if (pressSoundTimer !== soundTimer) return;
            pressSoundTimer = null;
            const live = state().aiMoveCG;
            if (!live.active || live.phase !== "press" || live.sequence !== token || visibilityState() === "hidden" || soundedPressSequence === token) return;
            soundedPressSequence = token;
            try { onTimerPress(token); } catch (_error) { /* Sound must not interrupt the match. */ }
          }, 150);
          pressSoundTimer = soundTimer;
        }
      });
      sequence.frame = frame;
    }

    function showAIMoveCGPressPhase(token) {
      const sequence = state().aiMoveCG;
      const resolvedToken = token === undefined ? sequence.sequence : token;
      if (!sequence.active || sequence.sequence !== resolvedToken) return false;
      cancelAIMoveCGFrame();
      if (sequence.phaseTimer) clearTimer(sequence.phaseTimer);
      sequence.phaseTimer = null;
      toggleClass(elements.hostess, "ai-move-cg-moving", false);
      toggleClass(elements.hostess, "ai-move-cg-pressing", false);
      if (elements.hostessAIMoveBodyImage) elements.hostessAIMoveBodyImage.hidden = true;
      if (elements.hostessAIMoveHandImage) elements.hostessAIMoveHandImage.hidden = true;
      if (!sequence.pressAvailable || !elements.hostessAIMovePressImage) {
        clearAIMoveCGSequence("missingPress");
        return false;
      }
      sequence.phase = "press";
      elements.hostessAIMovePressImage.hidden = false;
      setAttribute(elements.hostess, "data-ai-move-cg-phase", "press");
      scheduleAIMoveCGClass("press", resolvedToken);
      const timer = setTimer(function () {
        const current = state().aiMoveCG;
        if (current.phaseTimer !== timer || current.sequence !== resolvedToken) return;
        current.phaseTimer = null;
        clearAIMoveCGSequence("complete");
      }, aiMovePressHoldMs);
      sequence.phaseTimer = timer;
      return true;
    }

    function startAIMoveCGSequence(startOptions) {
      const sequence = state().aiMoveCG;
      const opts = startOptions || {};
      const moveAvailable = sequence.bodyAvailable && sequence.handAvailable
        && elements.hostessAIMoveBodyImage && elements.hostessAIMoveHandImage;
      const pressAvailable = sequence.pressAvailable && elements.hostessAIMovePressImage;
      if ((!moveAvailable && !pressAvailable)
        || (!opts.force && (visibilityState() === "hidden" || !canShowAIPortrait()))) return false;
      clearAIMoveCGSequence("replace");
      if (typeof portraitHost.clear === "function") portraitHost.clear("aiMoveSequence", { immediate: true });
      sequence.active = true;
      sequence.sequence += 1;
      sequence.triggerCount += 1;
      const token = sequence.sequence;
      toggleClass(elements.hostess, "ai-move-cg-active", true);
      onPresentationChange("aiMove", true, "start");
      if (!moveAvailable) return showAIMoveCGPressPhase(token);
      sequence.phase = "move";
      elements.hostessAIMoveBodyImage.hidden = false;
      elements.hostessAIMoveHandImage.hidden = false;
      if (elements.hostessAIMovePressImage) elements.hostessAIMovePressImage.hidden = true;
      setAttribute(elements.hostess, "data-ai-move-cg-phase", "move");
      scheduleAIMoveCGClass("move", token);
      const timer = setTimer(function () {
        const current = state().aiMoveCG;
        if (current.phaseTimer !== timer || current.sequence !== token || current.phase !== "move") return;
        current.phaseTimer = null;
        showAIMoveCGPressPhase(token);
      }, aiMoveBodyHoldMs);
      sequence.phaseTimer = timer;
      return true;
    }

    function handleAIMoveCGImageError(kind) {
      const sequence = state().aiMoveCG;
      if (kind === "body") sequence.bodyAvailable = false;
      if (kind === "hand") sequence.handAvailable = false;
      if (kind === "press") sequence.pressAvailable = false;
      const image = kind === "body" ? elements.hostessAIMoveBodyImage
        : kind === "hand" ? elements.hostessAIMoveHandImage : elements.hostessAIMovePressImage;
      if (image) image.hidden = true;
      if (sequence.active && sequence.phase === "move" && (kind === "body" || kind === "hand")) {
        return showAIMoveCGPressPhase(sequence.sequence);
      }
      if (sequence.active && sequence.phase === "press" && kind === "press") {
        clearAIMoveCGSequence("missingPress");
      }
      return false;
    }

    function cancelPortraitInteractionReactionFrame() {
      const presentation = state().portraitReaction;
      if (presentation.frame === null) return;
      cancelFrame(presentation.frame);
      presentation.frame = null;
    }

    function availablePortraitReactionVariants() {
      const presentation = state().portraitReaction;
      return portraitVariants.filter(function (variant) {
        return presentation.standardVariantAvailability[variant.id] !== false;
      });
    }

    function choosePortraitReactionVariant(rng) {
      const variants = availablePortraitReactionVariants();
      if (!variants.length) return null;
      return variants[Math.floor(boundedSample(rng) * variants.length)];
    }

    function chooseChestTauntVariant(peekCount) {
      const presentation = state().portraitReaction;
      const availability = presentation.chestTauntAvailability || {};
      return chestTauntVariants.reduce(function (selected, variant) {
        const threshold = Math.max(1, Math.floor(finiteNumber(variant.threshold, 1)));
        if (threshold > peekCount || availability[variant.id] === false) return selected;
        if (!selected) return variant;
        return threshold >= Math.max(1, Math.floor(finiteNumber(selected.threshold, 1))) ? variant : selected;
      }, null);
    }

    function chestTauntImageElement(variantId) {
      if (variantId === "boob-lend") return elements.hostessBoobLendTauntImage;
      if (variantId === "boob-taunt") return elements.hostessBoobTauntImage;
      return null;
    }

    function hideChestTauntImages() {
      if (elements.hostessBoobLendTauntImage) elements.hostessBoobLendTauntImage.hidden = true;
      if (elements.hostessBoobTauntImage) elements.hostessBoobTauntImage.hidden = true;
    }

    function portraitReactionSnapshot() {
      const presentation = state().portraitReaction;
      return {
        active: presentation.active,
        eventId: presentation.eventId,
        zone: presentation.zone,
        variant: presentation.variant,
        standardVariantId: presentation.standardVariantId,
        standardVariantSrc: presentation.imageSrc,
        standardVariantAvailability: { ...presentation.standardVariantAvailability },
        chestSceneAvailable: presentation.chestSceneAvailable,
        chestPeekCount: Math.max(0, Math.floor(finiteNumber(presentation.chestPeekCount, 0))),
        chestTauntLevel: Math.max(0, Math.floor(finiteNumber(presentation.chestTauntLevel, 0))),
        chestTauntId: presentation.chestTauntId || "",
        chestTauntAvailability: { ...(presentation.chestTauntAvailability || {}) },
        chestTauntThresholds: chestTauntVariants.map(function (variant) {
          return { id: variant.id, threshold: Math.max(1, Math.floor(finiteNumber(variant.threshold, 1))) };
        }),
        standardVisible: Boolean(elements.hostessReactionImage && !elements.hostessReactionImage.hidden),
        chestSceneVisible: Boolean(elements.hostessBoobReactionScene && !elements.hostessBoobReactionScene.hidden),
        chestTauntVisible: Boolean(
          elements.hostessBoobLendTauntImage && !elements.hostessBoobLendTauntImage.hidden
          || elements.hostessBoobTauntImage && !elements.hostessBoobTauntImage.hidden
        ),
        timerPending: Boolean(presentation.timer),
        framePending: presentation.frame !== null,
        chestFlareMs: portraitChestFlareMs,
        chestReactionDurationMs: portraitChestDurationMs,
        chestTauntDurationMs: portraitChestTauntDurationMs,
        chestLayers: {
          background: elements.hostessBoobBackgroundImage ? elements.hostessBoobBackgroundImage.getAttribute("src") : "",
          character: elements.hostessBoobCharacterImage ? elements.hostessBoobCharacterImage.getAttribute("src") : "",
          foreground: elements.hostessBoobBoardImage ? elements.hostessBoobBoardImage.getAttribute("src") : ""
        }
      };
    }

    function schedulePortraitInteractionReactionFrame(variant) {
      cancelPortraitInteractionReactionFrame();
      const presentation = state().portraitReaction;
      const frame = requestFrame(function () {
        const current = state().portraitReaction;
        if (current.frame !== frame) return;
        current.frame = null;
        if (!current.active || current.variant !== variant) return;
        if (variant === "chest") {
          toggleClass(elements.hostess, "portrait-chest-reaction-active", true);
          toggleClass(elements.hostess, "portrait-chest-reaction-entering", true);
          return;
        }
        toggleClass(elements.hostess, "portrait-reaction-active", true);
        toggleClass(elements.hostess, "portrait-reaction-entering", true);
      });
      presentation.frame = frame;
    }

    function showStandardPortraitInteractionLayer() {
      const presentation = state().portraitReaction;
      if (!elements.hostessReactionImage) return false;
      if (elements.hostessBoobReactionScene) elements.hostessBoobReactionScene.hidden = true;
      hideChestTauntImages();
      elements.hostessReactionImage.hidden = false;
      if (elements.hostessReactionImage.getAttribute("src") !== presentation.imageSrc) {
        elements.hostessReactionImage.src = presentation.imageSrc;
      }
      setAttribute(elements.hostessReactionImage, "data-fit", "neutral");
      setStyleProperty(elements.hostessReactionImage, "--reaction-object-position", presentation.focalPoint);
      schedulePortraitInteractionReactionFrame("standard");
      return true;
    }

    function showChestPortraitInteractionLayer() {
      const presentation = state().portraitReaction;
      const hasCompleteScene = Boolean(presentation.chestSceneAvailable
        && elements.hostessBoobReactionScene && elements.hostessBoobBackgroundImage
        && elements.hostessBoobCharacterImage && elements.hostessBoobBoardImage);
      if (!hasCompleteScene) return false;
      if (elements.hostessReactionImage) elements.hostessReactionImage.hidden = true;
      hideChestTauntImages();
      elements.hostessBoobReactionScene.hidden = false;
      schedulePortraitInteractionReactionFrame("chest");
      return true;
    }

    function showChestTauntPortraitInteractionLayer(variant) {
      const presentation = state().portraitReaction;
      const image = variant && chestTauntImageElement(variant.id);
      if (!variant || !image || presentation.chestTauntAvailability?.[variant.id] === false) return false;
      if (elements.hostessReactionImage) elements.hostessReactionImage.hidden = true;
      if (elements.hostessBoobReactionScene) elements.hostessBoobReactionScene.hidden = true;
      hideChestTauntImages();
      image.hidden = false;
      presentation.chestTauntId = variant.id;
      presentation.imageSrc = variant.src;
      presentation.focalPoint = variant.focalPoint || "50% 40%";
      setStyleProperty(image, "--reaction-object-position", presentation.focalPoint);
      schedulePortraitInteractionReactionFrame("chestTaunt");
      return true;
    }

    function finalizePortraitInteractionReactionLayer(expectedTimer) {
      const presentation = state().portraitReaction;
      if (expectedTimer !== undefined && presentation.cleanupTimer !== expectedTimer) return false;
      if (presentation.cleanupTimer) clearTimer(presentation.cleanupTimer);
      presentation.cleanupTimer = null;
      if (elements.hostessReactionImage) {
        elements.hostessReactionImage.hidden = true;
        removeStyleProperty(elements.hostessReactionImage, "--reaction-object-position");
      }
      if (elements.hostessBoobReactionScene) elements.hostessBoobReactionScene.hidden = true;
      hideChestTauntImages();
      [elements.hostessBoobLendTauntImage, elements.hostessBoobTauntImage].forEach(function (image) {
        if (image) removeStyleProperty(image, "--reaction-object-position");
      });
      if (typeof portraitHost.onStateChange === "function") portraitHost.onStateChange();
      return true;
    }

    function clearPortraitInteractionReaction(reason, clearOptions) {
      const resolvedReason = reason || "complete";
      const opts = clearOptions || {};
      const presentation = state().portraitReaction;
      const wasActive = presentation.active;
      if (presentation.timer) clearTimer(presentation.timer);
      presentation.timer = null;
      cancelPortraitInteractionReactionFrame();
      presentation.active = false;
      presentation.eventId = "";
      presentation.imageSrc = "";
      presentation.focalPoint = "50% 40%";
      presentation.zone = "";
      presentation.variant = "";
      presentation.standardVariantId = "";
      presentation.chestTauntId = "";
      removeAttribute(elements.hostess, "data-portrait-reaction");
      removeAttribute(elements.hostess, "data-portrait-reaction-variant");
      toggleClass(elements.hostess, "portrait-reaction-entering", false);
      toggleClass(elements.hostess, "portrait-reaction-active", false);
      toggleClass(elements.hostess, "portrait-chest-reaction-entering", false);
      toggleClass(elements.hostess, "portrait-chest-reaction-active", false);
      if (typeof portraitHost.restoreEmotion === "function") portraitHost.restoreEmotion();
      if (opts.immediate) {
        finalizePortraitInteractionReactionLayer();
      } else if (elements.hostessReactionImage && elements.hostessReactionImage.getAttribute("src")) {
        if (presentation.cleanupTimer) clearTimer(presentation.cleanupTimer);
        const cleanupTimer = setTimer(function () {
          finalizePortraitInteractionReactionLayer(cleanupTimer);
        }, portraitFadeMs);
        presentation.cleanupTimer = cleanupTimer;
      }
      if (wasActive && typeof portraitHost.recordHistory === "function") {
        portraitHost.recordHistory({
          type: "portraitReactionEnd",
          eventId: config.portraitEventId,
          reason: resolvedReason
        });
      }
      if (typeof portraitHost.onStateChange === "function") portraitHost.onStateChange();
      return wasActive;
    }

    function handlePortraitInteractionImageError() {
      const presentation = state().portraitReaction;
      const failedVariant = portraitVariants.find(function (variant) {
        return variant.id === presentation.standardVariantId
          || Boolean(elements.hostessReactionImage
            && String(elements.hostessReactionImage.src || "").endsWith(variant.src));
      });
      if (!failedVariant) return false;
      presentation.standardVariantAvailability[failedVariant.id] = false;
      if (!presentation.active || presentation.variant !== "standard"
        || presentation.standardVariantId !== failedVariant.id) return false;
      const fallback = choosePortraitReactionVariant(function () { return 0; });
      if (!fallback) return clearPortraitInteractionReaction("missingAsset", { immediate: true });
      cancelPortraitInteractionReactionFrame();
      toggleClass(elements.hostess, "portrait-reaction-entering", false);
      toggleClass(elements.hostess, "portrait-reaction-active", false);
      presentation.standardVariantId = fallback.id;
      presentation.imageSrc = fallback.src;
      presentation.focalPoint = fallback.focalPoint;
      return showStandardPortraitInteractionLayer();
    }

    function handlePortraitChestReactionImageError() {
      const presentation = state().portraitReaction;
      presentation.chestSceneAvailable = false;
      if (!presentation.active || presentation.variant !== "chest") return false;
      cancelPortraitInteractionReactionFrame();
      toggleClass(elements.hostess, "portrait-chest-reaction-entering", false);
      toggleClass(elements.hostess, "portrait-chest-reaction-active", false);
      if (elements.hostessBoobReactionScene) elements.hostessBoobReactionScene.hidden = true;
      presentation.variant = "standard";
      setAttribute(elements.hostess, "data-portrait-reaction-variant", "standard");
      if (showStandardPortraitInteractionLayer()) return true;
      return clearPortraitInteractionReaction("missingChestScene", { immediate: true });
    }

    function handlePortraitChestTauntImageError(variantId) {
      const presentation = state().portraitReaction;
      if (!presentation.chestTauntAvailability) presentation.chestTauntAvailability = {};
      presentation.chestTauntAvailability[variantId] = false;
      const failedImage = chestTauntImageElement(variantId);
      if (failedImage) failedImage.hidden = true;
      if (!presentation.active || presentation.variant !== "chestTaunt"
        || presentation.chestTauntId !== variantId) return false;
      cancelPortraitInteractionReactionFrame();
      toggleClass(elements.hostess, "portrait-reaction-entering", false);
      toggleClass(elements.hostess, "portrait-reaction-active", false);
      const fallbackTaunt = chooseChestTauntVariant(presentation.chestPeekCount);
      if (fallbackTaunt) {
        setAttribute(elements.hostess, "data-portrait-reaction-variant", "chestTaunt");
        return showChestTauntPortraitInteractionLayer(fallbackTaunt);
      }
      presentation.chestTauntId = "";
      presentation.variant = presentation.chestSceneAvailable ? "chest" : "standard";
      setAttribute(elements.hostess, "data-portrait-reaction-variant", presentation.variant);
      if (presentation.variant === "chest" && showChestPortraitInteractionLayer()) return true;
      presentation.variant = "standard";
      setAttribute(elements.hostess, "data-portrait-reaction-variant", "standard");
      if (showStandardPortraitInteractionLayer()) return true;
      return clearPortraitInteractionReaction("missingChestTaunt", { immediate: true });
    }

    function startPortraitInteractionReaction(zone, startOptions) {
      const resolvedZone = zone || "portrait-edge";
      const opts = startOptions || {};
      const currentState = state();
      if (typeof portraitHost.canStart === "function" && !portraitHost.canStart(opts)) return false;
      if (currentState.aiThinkingCG.active || currentState.aiMoveCG.active || currentState.footrubParallel?.active) return false;
      const event = typeof portraitHost.getEvent === "function" ? portraitHost.getEvent(config.portraitEventId) : null;
      const imageBeat = event && event.beats.find(function (beat) { return beat.type === "image"; });
      const dialogueBeat = event && event.beats.find(function (beat) { return beat.type === "dialogue"; });
      if (!event || !imageBeat || !dialogueBeat) return false;
      const standardVariant = choosePortraitReactionVariant(opts.rng);
      if (!standardVariant) return false;
      const realChestPeek = resolvedZone === "portrait-chest" && !opts.visualOnly;
      const nextChestPeekCount = Math.max(0, Math.floor(finiteNumber(currentState.portraitReaction.chestPeekCount, 0)))
        + Number(realChestPeek);
      const chestTaunt = realChestPeek ? chooseChestTauntVariant(nextChestPeekCount) : null;

      clearPortraitInteractionReaction("replace", { immediate: true });
      const presentation = state().portraitReaction;
      presentation.active = true;
      presentation.eventId = event.id;
      if (typeof portraitHost.onStateChange === "function") portraitHost.onStateChange();
      presentation.standardVariantId = standardVariant.id;
      presentation.imageSrc = standardVariant.src;
      presentation.focalPoint = standardVariant.focalPoint || imageBeat.focalPoint || "50% 40%";
      presentation.zone = resolvedZone;
      presentation.variant = chestTaunt ? "chestTaunt"
        : resolvedZone === "portrait-chest" && presentation.chestSceneAvailable ? "chest" : "standard";
      setAttribute(elements.hostess, "data-portrait-reaction", event.id);
      setAttribute(elements.hostess, "data-portrait-reaction-variant", presentation.variant);
      let started = presentation.variant === "chestTaunt"
        ? showChestTauntPortraitInteractionLayer(chestTaunt)
        : presentation.variant === "chest" ? showChestPortraitInteractionLayer() : showStandardPortraitInteractionLayer();
      if (!started && presentation.variant === "chestTaunt") {
        presentation.chestTauntAvailability[chestTaunt.id] = false;
        presentation.chestTauntId = "";
        presentation.variant = presentation.chestSceneAvailable ? "chest" : "standard";
        setAttribute(elements.hostess, "data-portrait-reaction-variant", presentation.variant);
        started = presentation.variant === "chest"
          ? showChestPortraitInteractionLayer() : showStandardPortraitInteractionLayer();
      }
      if (!started && presentation.variant === "chest") {
        presentation.chestSceneAvailable = false;
        presentation.variant = "standard";
        setAttribute(elements.hostess, "data-portrait-reaction-variant", "standard");
        started = showStandardPortraitInteractionLayer();
      }
      if (!started) {
        clearPortraitInteractionReaction("missingPresentation", { immediate: true });
        return false;
      }

      if (realChestPeek) {
        presentation.chestPeekCount = nextChestPeekCount;
        if (presentation.variant === "chestTaunt" && chestTaunt) {
          presentation.chestTauntLevel = Math.max(
            Math.max(0, Math.floor(finiteNumber(presentation.chestTauntLevel, 0))),
            Math.max(1, Math.floor(finiteNumber(chestTaunt.level, 1)))
          );
        }
      }

      if (!opts.visualOnly) {
        const activeChestTaunt = presentation.variant === "chestTaunt" ? chestTaunt : null;
        const activeDialogueBeat = activeChestTaunt
          ? { type: "dialogue", text: activeChestTaunt.dialogue } : dialogueBeat;
        if (activeChestTaunt && typeof portraitHost.setChestTauntDialogue === "function") {
          portraitHost.setChestTauntDialogue(activeDialogueBeat, event);
        } else if (typeof portraitHost.setDialogue === "function") {
          portraitHost.setDialogue(activeDialogueBeat, event);
        }
        if (typeof portraitHost.setLastEvent === "function") {
          portraitHost.setLastEvent("portraitReaction:" + resolvedZone + (activeChestTaunt ? ":" + activeChestTaunt.id : ""));
        }
        if (typeof portraitHost.renderDialogue === "function") portraitHost.renderDialogue();
        const appliedResults = (event.results || []).map(function (result) {
          return typeof portraitHost.applyResult === "function"
            ? portraitHost.applyResult(result, resolvedZone, event.id) : { applied: false, type: result && result.type || "" };
        });
        if (resolvedZone === "portrait-chest"
          && appliedResults.some(function (result) { return result.type === "arousalGain" && result.applied; })
          && typeof portraitHost.triggerFeedback === "function") {
          portraitHost.triggerFeedback();
        }
      }
      if (typeof portraitHost.recordHistory === "function") {
        portraitHost.recordHistory({
          type: "portraitReactionStart",
          eventId: event.id,
          trigger: opts.visualOnly ? "wagerSeduction" : "onPortraitClick",
          zone: resolvedZone,
          chestPeekCount: realChestPeek ? nextChestPeekCount : undefined,
          chestTauntId: presentation.variant === "chestTaunt" ? presentation.chestTauntId : ""
        });
      }
      const duration = presentation.variant === "chest" ? portraitChestDurationMs
        : presentation.variant === "chestTaunt" ? portraitChestTauntDurationMs : portraitDurationMs;
      const timer = setTimer(function () {
        const current = state().portraitReaction;
        if (current.timer !== timer) return;
        current.timer = null;
        clearPortraitInteractionReaction("timeout");
      }, duration);
      presentation.timer = timer;
      return true;
    }

    function cancelLosingPressurePresentationFrame() {
      const presentation = state().losingPressurePresentation;
      if (presentation.frame === null) return;
      cancelFrame(presentation.frame);
      presentation.frame = null;
    }

    function losingPressurePresentationSnapshot() {
      const presentation = state().losingPressurePresentation;
      return {
        active: presentation.active,
        level: presentation.level,
        imageAvailable: presentation.imageAvailable,
        imageVisible: Boolean(elements.hostessLosingPressureImage && !elements.hostessLosingPressureImage.hidden
          && elements.hostess && elements.hostess.classList.contains("losing-pressure-cg-active")),
        imageSrc: elements.hostessLosingPressureImage
          ? (elements.hostessLosingPressureImage.getAttribute("src") || "") : "",
        lastTriggeredTurn: presentation.lastTriggeredTurn,
        lastExitTurn: presentation.lastExitTurn,
        triggerCount: presentation.triggerCount,
        lastTriggerReason: presentation.lastTriggerReason,
        cooldownTurns: losingCooldownTurns,
        pulsePending: presentation.frame !== null || Boolean(presentation.pulseTimer),
        hidePending: Boolean(presentation.hideTimer)
      };
    }

    function clearLosingPressurePresentationTimers() {
      const presentation = state().losingPressurePresentation;
      cancelLosingPressurePresentationFrame();
      if (presentation.pulseTimer) clearTimer(presentation.pulseTimer);
      if (presentation.hideTimer) clearTimer(presentation.hideTimer);
      presentation.pulseTimer = null;
      presentation.hideTimer = null;
    }

    function finishLosingPressureCGEntryPulse(expectedTimer) {
      const presentation = state().losingPressurePresentation;
      if (expectedTimer !== undefined && presentation.pulseTimer !== expectedTimer) return false;
      presentation.pulseTimer = null;
      toggleClass(elements.hostess, "losing-pressure-cg-entering", false);
      return true;
    }

    function resetLosingPressurePresentation() {
      const presentation = state().losingPressurePresentation;
      clearLosingPressurePresentationTimers();
      presentation.active = false;
      presentation.level = 0;
      presentation.lastTriggeredTurn = -99;
      presentation.lastExitTurn = -99;
      presentation.triggerCount = 0;
      presentation.lastTriggerReason = "";
      presentation.imageAvailable = Boolean(elements.hostessLosingPressureImage
        && (!elements.hostessLosingPressureImage.complete || elements.hostessLosingPressureImage.naturalWidth > 0));
      toggleClass(elements.hostess, "losing-pressure-cg-active", false);
      toggleClass(elements.hostess, "losing-pressure-cg-entering", false);
      removeAttribute(elements.hostess, "data-losing-pressure-cg-level");
      if (elements.hostessLosingPressureImage) elements.hostessLosingPressureImage.hidden = true;
      if (typeof losing.invalidateCache === "function") losing.invalidateCache();
    }

    function currentTurnIndex() {
      return typeof losing.currentTurnIndex === "function" ? losing.currentTurnIndex() : 0;
    }

    function canTriggerLosingPressureCG(turnIndex) {
      const presentation = state().losingPressurePresentation;
      const resolvedTurn = turnIndex === undefined ? currentTurnIndex() : turnIndex;
      return presentation.triggerCount === 0
        || resolvedTurn - presentation.lastTriggeredTurn >= losingCooldownTurns;
    }

    function triggerLosingPressureCGEntry(level, reason) {
      const presentation = state().losingPressurePresentation;
      if (!presentation.imageAvailable || !canTriggerLosingPressureCG()) return false;
      cancelLosingPressurePresentationFrame();
      if (presentation.pulseTimer) clearTimer(presentation.pulseTimer);
      presentation.pulseTimer = null;
      toggleClass(elements.hostess, "losing-pressure-cg-entering", false);
      presentation.lastTriggeredTurn = currentTurnIndex();
      presentation.triggerCount += 1;
      presentation.lastTriggerReason = reason || "entry";
      const frame = requestFrame(function () {
        const current = state().losingPressurePresentation;
        if (current.frame !== frame) return;
        current.frame = null;
        if (!current.active || !current.imageAvailable) return;
        toggleClass(elements.hostess, "losing-pressure-cg-entering", true);
        const pulseTimer = setTimer(function () {
          finishLosingPressureCGEntryPulse(pulseTimer);
        }, losingEntryMs);
        current.pulseTimer = pulseTimer;
      });
      presentation.frame = frame;
      return true;
    }

    function scheduleLosingPressureCGHide() {
      const presentation = state().losingPressurePresentation;
      if (!elements.hostessLosingPressureImage) return;
      if (presentation.hideTimer) clearTimer(presentation.hideTimer);
      const hideTimer = setTimer(function () {
        const current = state().losingPressurePresentation;
        if (current.hideTimer !== hideTimer) return;
        current.hideTimer = null;
        if (!current.active) elements.hostessLosingPressureImage.hidden = true;
      }, losingFadeMs);
      presentation.hideTimer = hideTimer;
    }

    function syncLosingPressurePresentation(pressure) {
      const presentation = state().losingPressurePresentation;
      const wasActive = presentation.active;
      const previousLevel = presentation.level;
      const enabled = typeof losing.isEnabled === "function" ? losing.isEnabled() : true;
      const gameOver = typeof losing.isGameOver === "function" ? losing.isGameOver() : false;
      const nextActive = Boolean(pressure && pressure.active && !gameOver && enabled);
      const nextLevel = nextActive ? Math.max(1, Math.min(3, Number(pressure.level) || 1)) : 0;
      presentation.active = nextActive;
      presentation.level = nextLevel;
      if (nextActive && presentation.hideTimer) {
        clearTimer(presentation.hideTimer);
        presentation.hideTimer = null;
      }
      const canShowImage = Boolean(nextActive && presentation.imageAvailable && elements.hostessLosingPressureImage);
      if (canShowImage) {
        elements.hostessLosingPressureImage.hidden = false;
        if (elements.hostessLosingPressureImage.getAttribute("src") !== config.losingAsset) {
          elements.hostessLosingPressureImage.src = config.losingAsset;
        }
        setAttribute(elements.hostess, "data-losing-pressure-cg-level", String(nextLevel));
      } else {
        removeAttribute(elements.hostess, "data-losing-pressure-cg-level");
      }
      toggleClass(elements.hostess, "losing-pressure-cg-active", canShowImage);
      const entered = nextActive && !wasActive;
      const escalated = nextActive && wasActive && nextLevel > previousLevel;
      if (canShowImage && (entered || escalated)) {
        const reason = entered ? "entry" : "levelUp";
        if (triggerLosingPressureCGEntry(nextLevel, reason)) {
          onPortraitAttention("losingPressure", reason, nextLevel);
        }
      }
      if (!nextActive && wasActive) {
        presentation.lastExitTurn = currentTurnIndex();
        cancelLosingPressurePresentationFrame();
        if (presentation.pulseTimer) clearTimer(presentation.pulseTimer);
        presentation.pulseTimer = null;
        toggleClass(elements.hostess, "losing-pressure-cg-entering", false);
        scheduleLosingPressureCGHide();
      }
      return losingPressurePresentationSnapshot();
    }

    function handleLosingPressureImageError() {
      const presentation = state().losingPressurePresentation;
      presentation.imageAvailable = false;
      clearLosingPressurePresentationTimers();
      toggleClass(elements.hostess, "losing-pressure-cg-active", false);
      toggleClass(elements.hostess, "losing-pressure-cg-entering", false);
      removeAttribute(elements.hostess, "data-losing-pressure-cg-level");
      if (elements.hostessLosingPressureImage) elements.hostessLosingPressureImage.hidden = true;
      return false;
    }

    return Object.freeze({
      aiThinking: Object.freeze({
        isActive: aiThinkingActive,
        available: availableAIThinkingVisuals,
        choose: chooseAIThinkingVisual,
        snapshot: aiThinkingCGSnapshot,
        cancelFrame: cancelAIThinkingFrame,
        clear: clearAIThinkingPresentation,
        start: startAIThinkingPresentation,
        reset: resetAIThinkingPresentation,
        handleImageError: handleAIThinkingImageError
      }),
      aiMove: Object.freeze({
        isActive: aiMoveActive,
        snapshot: aiMoveCGSnapshot,
        cancelFrame: cancelAIMoveCGFrame,
        clear: clearAIMoveCGSequence,
        reset: resetAIMoveCGSequence,
        scheduleClass: scheduleAIMoveCGClass,
        showPress: showAIMoveCGPressPhase,
        start: startAIMoveCGSequence,
        handleImageError: handleAIMoveCGImageError
      }),
      portrait: Object.freeze({
        cancelFrame: cancelPortraitInteractionReactionFrame,
        available: availablePortraitReactionVariants,
        choose: choosePortraitReactionVariant,
        snapshot: portraitReactionSnapshot,
        scheduleFrame: schedulePortraitInteractionReactionFrame,
        showStandard: showStandardPortraitInteractionLayer,
        showChest: showChestPortraitInteractionLayer,
        showChestTaunt: showChestTauntPortraitInteractionLayer,
        finalize: finalizePortraitInteractionReactionLayer,
        clear: clearPortraitInteractionReaction,
        handleImageError: handlePortraitInteractionImageError,
        handleChestImageError: handlePortraitChestReactionImageError,
        handleChestTauntImageError: handlePortraitChestTauntImageError,
        start: startPortraitInteractionReaction
      }),
      losingPressure: Object.freeze({
        snapshot: losingPressurePresentationSnapshot,
        cancelFrame: cancelLosingPressurePresentationFrame,
        clearTimers: clearLosingPressurePresentationTimers,
        finishPulse: finishLosingPressureCGEntryPulse,
        reset: resetLosingPressurePresentation,
        canTrigger: canTriggerLosingPressureCG,
        trigger: triggerLosingPressureCGEntry,
        scheduleHide: scheduleLosingPressureCGHide,
        sync: syncLosingPressurePresentation,
        handleImageError: handleLosingPressureImageError
      })
    });
  }

  return Object.freeze({ createController: createController });
});
