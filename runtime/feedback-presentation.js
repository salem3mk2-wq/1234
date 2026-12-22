(function (root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessFeedbackPresentation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function requireFunction(value, name) {
    if (typeof value !== "function") throw new TypeError(name + " must be a function");
    return value;
  }

  function createController(options) {
    const settings = options || {};
    const getState = requireFunction(settings.getState, "getState");
    const elements = settings.elements || {};
    const environment = settings.environment || {};
    const config = settings.config || {};
    const onPresentationChange = typeof settings.onPresentationChange === "function"
      ? settings.onPresentationChange : function () {};
    const requestFrame = requireFunction(environment.requestFrame, "environment.requestFrame");
    const cancelFrame = requireFunction(environment.cancelFrame, "environment.cancelFrame");
    const setTimeoutFn = requireFunction(environment.setTimeout, "environment.setTimeout");
    const clearTimeoutFn = requireFunction(environment.clearTimeout, "environment.clearTimeout");
    const visibilityState = typeof environment.visibilityState === "function"
      ? environment.visibilityState : function () { return "visible"; };
    const screenCues = new Set(config.screenCues || []);
    screenCues.add("check-given");
    const defaultScreenDurationMs = Math.max(0, Number(config.defaultScreenDurationMs) || 0);
    const minimumScreenDurationMs = Math.max(0, Number(config.minimumScreenDurationMs) || 0);
    const captureVisuals = config.captureVisuals || {};
    const shockedCaptureTypes = config.shockedCaptureTypes instanceof Set
      ? config.shockedCaptureTypes : new Set(config.shockedCaptureTypes || []);

    function state() {
      return getState();
    }

    function hostessDamageActive() {
      return Boolean(state().damageEffect.active);
    }

    function removeScreenFeedbackClasses() {
      if (!elements.body || !elements.body.classList) return;
      screenCues.forEach(function (cue) {
        elements.body.classList.remove("screen-cue-" + cue);
      });
    }

    function clearScreenFeedback() {
      const feedback = state().screenFeedback;
      if (feedback.frame !== null) {
        const frame = feedback.frame;
        feedback.frame = null;
        cancelFrame(frame);
      }
      if (feedback.timer !== null) {
        const timer = feedback.timer;
        feedback.timer = null;
        clearTimeoutFn(timer);
      }
      removeScreenFeedbackClasses();
      if (elements.body && elements.body.style) {
        elements.body.style.removeProperty("--screen-feedback-duration");
      }
      feedback.cue = "";
    }

    function triggerScreenFeedback(cue, durationMs) {
      if (!screenCues.has(cue) || visibilityState() === "hidden") return false;
      clearScreenFeedback();
      const feedback = state().screenFeedback;
      feedback.cue = cue;
      feedback.sequence += 1;
      const sequence = feedback.sequence;
      const duration = Math.max(
        minimumScreenDurationMs,
        Number(durationMs) || defaultScreenDurationMs
      );
      const frame = requestFrame(function () {
        const current = state().screenFeedback;
        if (current.frame !== frame) return;
        current.frame = null;
        if (current.sequence !== sequence || current.cue !== cue) return;
        if (elements.body && elements.body.style) {
          elements.body.style.setProperty("--screen-feedback-duration", duration + "ms");
        }
        if (elements.body && elements.body.classList) {
          elements.body.classList.add("screen-cue-" + cue);
        }
        const timer = setTimeoutFn(function () {
          if (state().screenFeedback.timer !== timer) return;
          clearScreenFeedback();
        }, duration);
        current.timer = timer;
      });
      feedback.frame = frame;
      return true;
    }

    function clearHostessPulse() {
      const pulse = state().hostessPulse;
      if (pulse.frame !== null) {
        const frame = pulse.frame;
        pulse.frame = null;
        cancelFrame(frame);
      }
      if (pulse.timer !== null) {
        const timer = pulse.timer;
        pulse.timer = null;
        clearTimeoutFn(timer);
      }
      if (elements.hostess && elements.hostess.classList) elements.hostess.classList.remove("pulse");
    }

    function startHostessPulse(expectedFrame) {
      const pulse = state().hostessPulse;
      if (expectedFrame !== undefined && pulse.frame !== expectedFrame) return false;
      pulse.frame = null;
      if (elements.hostess && elements.hostess.classList) elements.hostess.classList.add("pulse");
      const timer = setTimeoutFn(function () {
        const current = state().hostessPulse;
        if (current.timer !== timer) return;
        current.timer = null;
        if (elements.hostess && elements.hostess.classList) elements.hostess.classList.remove("pulse");
      }, pulse.durationMs);
      pulse.timer = timer;
      return true;
    }

    function pulseHostess() {
      clearHostessPulse();
      const pulse = state().hostessPulse;
      const frame = requestFrame(function () {
        startHostessPulse(frame);
      });
      pulse.frame = frame;
      return true;
    }

    function clearHostessDamage(resetCount) {
      const effect = state().damageEffect;
      const wasActive = effect.active;
      if (effect.timer !== null) {
        const timer = effect.timer;
        effect.timer = null;
        clearTimeoutFn(timer);
      }
      effect.active = false;
      effect.visualKey = "";
      if (resetCount) effect.hitCount = 0;
      if (elements.hostess && elements.hostess.classList) {
        elements.hostess.classList.remove("damage-hit");
        elements.hostess.classList.remove("damage-cg-active");
      }
      if (elements.hostessDamageReactionImage) elements.hostessDamageReactionImage.hidden = true;
      if (wasActive) onPresentationChange("hostessDamage", false, "clear");
    }

    function captureReactionVisualKey(captured) {
      return captured && shockedCaptureTypes.has(captured.type) ? "shocked" : "stunned";
    }

    function captureReactionVisualAvailable(key) {
      const effect = state().damageEffect;
      return key === "shocked" ? effect.shockedImageAvailable : effect.imageAvailable;
    }

    function triggerHostessDamage(captured) {
      const effect = state().damageEffect;
      effect.hitCount += 1;
      effect.active = true;
      if (effect.timer !== null) clearTimeoutFn(effect.timer);

      const requestedVisualKey = captureReactionVisualKey(captured || null);
      const visualKey = captureReactionVisualAvailable(requestedVisualKey)
        ? requestedVisualKey
        : requestedVisualKey === "shocked" && captureReactionVisualAvailable("stunned")
          ? "stunned" : "";
      const visual = visualKey ? captureVisuals[visualKey] : null;
      effect.visualKey = visualKey;
      const image = elements.hostessDamageReactionImage;
      if (visual && image && !String(image.src || "").endsWith(visual.src)) image.src = visual.src;
      if (image && image.setAttribute) image.setAttribute("data-extra-pose", visual && visual.src.startsWith("content-assets/wager-extra-poses-v1/") ? "1" : "0");
      const showDamageCG = Boolean(visual && image);
      if (image) image.hidden = !showDamageCG;
      if (elements.hostess && elements.hostess.classList) {
        elements.hostess.classList.toggle("damage-cg-active", showDamageCG);
        elements.hostess.classList.add("damage-hit");
      }

      const timer = setTimeoutFn(function () {
        const current = state().damageEffect;
        if (current.timer !== timer) return;
        current.timer = null;
        current.active = false;
        current.visualKey = "";
        if (elements.hostess && elements.hostess.classList) {
          elements.hostess.classList.remove("damage-hit");
          elements.hostess.classList.remove("damage-cg-active");
        }
        if (image) image.hidden = true;
        onPresentationChange("hostessDamage", false, "timeout");
      }, effect.durationMs);
      effect.timer = timer;
      onPresentationChange("hostessDamage", true, "start");
      return true;
    }

    function handleHostessDamageImageError() {
      const image = elements.hostessDamageReactionImage;
      if (!image) return false;
      const shocked = captureVisuals.shocked;
      const failedVisualKey = shocked && String(image.src || "").endsWith(shocked.src) ? "shocked" : "stunned";
      const effect = state().damageEffect;
      if (failedVisualKey === "shocked") effect.shockedImageAvailable = false;
      else effect.imageAvailable = false;
      if (effect.active && failedVisualKey === "shocked" && effect.imageAvailable && captureVisuals.stunned) {
        effect.visualKey = "stunned";
        image.src = captureVisuals.stunned.src;
        if (image.setAttribute) image.setAttribute("data-extra-pose", captureVisuals.stunned.src.startsWith("content-assets/wager-extra-poses-v1/") ? "1" : "0");
        image.hidden = false;
        if (elements.hostess && elements.hostess.classList) elements.hostess.classList.add("damage-cg-active");
        onPresentationChange("hostessDamage", true, "assetErrorFallback");
        return true;
      }
      effect.visualKey = "";
      image.hidden = true;
      if (elements.hostess && elements.hostess.classList) elements.hostess.classList.remove("damage-cg-active");
      if (effect.active) onPresentationChange("hostessDamage", true, "assetError");
      return false;
    }

    function clearPlayerDamage(resetCount) {
      const effect = state().playerDamageEffect;
      if (effect.timer !== null) {
        const timer = effect.timer;
        effect.timer = null;
        clearTimeoutFn(timer);
      }
      effect.active = false;
      if (resetCount) effect.hitCount = 0;
      if (elements.body && elements.body.classList) elements.body.classList.remove("player-damage-hit");
    }

    function triggerPlayerDamage() {
      const effect = state().playerDamageEffect;
      effect.hitCount += 1;
      effect.active = true;
      if (effect.timer !== null) clearTimeoutFn(effect.timer);
      if (elements.body && elements.body.classList) elements.body.classList.add("player-damage-hit");
      const timer = setTimeoutFn(function () {
        const current = state().playerDamageEffect;
        if (current.timer !== timer) return;
        current.timer = null;
        current.active = false;
        if (elements.body && elements.body.classList) elements.body.classList.remove("player-damage-hit");
      }, effect.durationMs);
      effect.timer = timer;
      return true;
    }

    return Object.freeze({
      screen: Object.freeze({ clear: clearScreenFeedback, trigger: triggerScreenFeedback }),
      hostessPulse: Object.freeze({ clear: clearHostessPulse, start: startHostessPulse, trigger: pulseHostess }),
      hostessDamage: Object.freeze({
        isActive: hostessDamageActive,
        clear: clearHostessDamage,
        visualKey: captureReactionVisualKey,
        visualAvailable: captureReactionVisualAvailable,
        trigger: triggerHostessDamage,
        handleImageError: handleHostessDamageImageError
      }),
      playerDamage: Object.freeze({ clear: clearPlayerDamage, trigger: triggerPlayerDamage })
    });
  }

  return Object.freeze({ createController: createController });
});
