(function attachUICore(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessUICore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createUICoreModule() {
  "use strict";

  const ELEMENT_SELECTORS = Object.freeze({
    board: '[data-testid="board"]',
    app: '[data-testid="app"]',
    cgLoadingScreen: '[data-testid="cg-loading-screen"]',
    cgLoadingTitle: '[data-testid="cg-loading-title"]',
    cgLoadingStatus: '[data-testid="cg-loading-status"]',
    cgLoadingProgress: '[data-testid="cg-loading-progress"]',
    cgLoadingBar: '[data-testid="cg-loading-bar"]',
    hostessStage: '[data-testid="hostess-stage"]',
    hostess: '[data-testid="hostess"]',
    hostessScene: '[data-testid="hostess-scene"]',
    hostessCharacterSlot: '[data-testid="hostess-character-slot"]',
    hostessCharacterMotion: '[data-testid="hostess-character-motion"]',
    hostessBackground: '[data-testid="hostess-background-layer"]',
    hostessTable: '[data-testid="hostess-table-layer"]',
    hostessImage: '[data-testid="hostess-image"]',
    servicePortraitAnimated: '[data-testid="service-portrait-animated"]',
    servicePortraitStill: '[data-testid="service-portrait-still"]',
    serviceThought: '[data-testid="service-thought"]',
    hostessThinkingImage: '[data-testid="hostess-thinking-image"]',
    hostessLosingPressureImage: '[data-testid="hostess-losing-pressure-image"]',
    hostessFatalBlunderImage: '[data-testid="hostess-fatal-blunder-image"]',
    hostessFatalBlunderPointFingerImage: '[data-testid="hostess-fatal-blunder-point-finger-image"]',
    hostessReactionImage: '[data-testid="hostess-reaction-image"]',
    hostessDamageReactionImage: '[data-testid="hostess-damage-reaction-image"]',
    hostessBoard: '[data-testid="hostess-board-layer"]',
    hostessAIMoveBodyImage: '[data-testid="hostess-ai-move-body-image"]',
    hostessAIMoveHandImage: '[data-testid="hostess-ai-move-hand-image"]',
    hostessAIMovePressImage: '[data-testid="hostess-ai-move-press-image"]',
    hostessFootrubTabletopImage: '[data-testid="hostess-footrub-tabletop-image"]',
    hostessStrokeTabletopImage: '[data-testid="hostess-stroke-tabletop-image"]',
    hostessStrokeTabletopStill: '[data-testid="hostess-stroke-tabletop-still"]',
    hostessShoesniffTabletopBaseImage: '[data-testid="hostess-shoesniff-tabletop-base-image"]',
    hostessShoesniffTabletopShoeImage: '[data-testid="hostess-shoesniff-tabletop-shoe-image"]',
    shoesniffTabletopSteam: '[data-testid="shoesniff-tabletop-steam"]',
    hostessUnderTableView: '[data-testid="hostess-under-table-view"]',
    hostessUnderTableBackgroundImage: '[data-testid="hostess-under-table-background-image"]',
    hostessUnderTableShoeImage: '[data-testid="hostess-under-table-shoe-image"]',
    hostessUnderTableShoeOffImage: '[data-testid="hostess-under-table-shoe-off-image"]',
    hostessUnderTableFeetOffImage: '[data-testid="hostess-under-table-feet-off-image"]',
    hostessUnderTableFeetUpImage: '[data-testid="hostess-under-table-feet-up-image"]',
    underTableSteamParticles: '[data-testid="under-table-steam-particles"]',
    underTableShoeHotspot: '[data-testid="under-table-shoe-hotspot"]',
    underTableShoeParticles: '[data-testid="under-table-shoe-particles"]',
    underTablePeekHint: '[data-testid="under-table-peek-hint"]',
    hostessFootrubParallel: '[data-testid="hostess-footrub-parallel"]',
    hostessFootrubArtStage: '[data-testid="hostess-footrub-art-stage"]',
    hostessFootrubImage: '[data-testid="hostess-footrub-image"]',
    hostessFootrubFeetImage: '[data-testid="hostess-footrub-feet-image"]',
    hostessFootjobBodyImage: '[data-testid="hostess-footjob-body-image"]',
    hostessFootjobLegLeftImage: '[data-testid="hostess-footjob-leg-left-image"]',
    hostessFootjobLegRightImage: '[data-testid="hostess-footjob-leg-right-image"]',
    hostessFootjobPenisImage: '[data-testid="hostess-footjob-penis-image"]',
    footjobSteamParticles: '[data-testid="footjob-steam-particles"]',
    footrubParallelParticles: '[data-testid="footrub-parallel-particles"]',
    advantageReversalScene: '[data-testid="advantage-reversal-scene"]',
    advantageReversalTabletop: '[data-testid="advantage-reversal-tabletop"]',
    advantageReversalTableBackground: '[data-testid="advantage-reversal-table-background"]',
    advantageReversalTableSurface: '[data-testid="advantage-reversal-table-surface"]',
    advantageReversalMoveBody: '[data-testid="advantage-reversal-move-body"]',
    advantageReversalMoveHand: '[data-testid="advantage-reversal-move-hand"]',
    advantageReversalBoard: '[data-testid="advantage-reversal-board"]',
    advantageReversalChessBig: '[data-testid="advantage-reversal-chess-big"]',
    advantageReversalTaunt: '[data-testid="advantage-reversal-taunt"]',
    advantageReversalFloor: '[data-testid="advantage-reversal-floor"]',
    advantageReversalFloorBackground: '[data-testid="advantage-reversal-floor-background"]',
    advantageReversalFloorShoes: '[data-testid="advantage-reversal-floor-shoes"]',
    advantageReversalFeetUp: '[data-testid="advantage-reversal-feet-up"]',
    advantageReversalChessFloorArtwork: '[data-testid="advantage-reversal-chess-floor-artwork"]',
    advantageReversalChessFloor: '[data-testid="advantage-reversal-chess-floor"]',
    advantageReversalChessHotspotLayer: '[data-testid="advantage-reversal-chess-hotspot-layer"]',
    advantageReversalChessHotspot: '[data-testid="advantage-reversal-chess-hotspot"]',
    advantageReversalFeetClose: '[data-testid="advantage-reversal-feet-close"]',
    advantageReversalSteam: '[data-testid="advantage-reversal-steam"]',
    advantageReversalSniff: '[data-testid="advantage-reversal-sniff"]',
    advantageReversalSniffSideTrack: '[data-testid="advantage-reversal-sniff-side-track"]',
    advantageReversalSniffSide: '[data-testid="advantage-reversal-sniff-side"]',
    advantageReversalSniffLayered: '[data-testid="advantage-reversal-sniff-layered"]',
    advantageReversalSniffFeet: '[data-testid="advantage-reversal-sniff-feet"]',
    advantageReversalSniffBoy: '[data-testid="advantage-reversal-sniff-boy"]',
    advantageReversalSniffSteam: '[data-testid="advantage-reversal-sniff-steam"]',
    advantageReversalHint: '[data-testid="advantage-reversal-hint"]',
    hostessBoobReactionScene: '[data-testid="hostess-boob-reaction-scene"]',
    hostessBoobBackgroundImage: '[data-testid="hostess-boob-background-image"]',
    hostessBoobCharacterSlot: '[data-testid="hostess-boob-character-slot"]',
    hostessBoobCharacterImage: '[data-testid="hostess-boob-character-image"]',
    hostessBoobBoardImage: '[data-testid="hostess-boob-board-image"]',
    hostessBoobLendTauntImage: '[data-testid="hostess-boob-lend-taunt-image"]',
    hostessBoobTauntImage: '[data-testid="hostess-boob-taunt-image"]',
    heartParticles: '[data-testid="heart-particles"]',
    damageOverlay: '[data-testid="damage-overlay"]',
    playerDamageOverlay: '[data-testid="player-damage-overlay"]',
    screenFeedbackLayer: '[data-testid="screen-feedback-layer"]',
    contentEventOverlay: '[data-testid="content-event-overlay"]',
    contentEventFrame: '[data-testid="content-event-frame"]',
    contentEventImage: '[data-testid="content-event-image"]',
    contentEventSpeaker: '[data-testid="content-event-speaker"]',
    contentEventProgress: '[data-testid="content-event-progress"]',
    contentEventDialogue: '[data-testid="content-event-dialogue"]',
    contentEventChoices: '[data-testid="content-event-choices"]',
    contentEventNext: '[data-testid="content-event-next"]',
    contentEventSkip: '[data-testid="content-event-skip"]',
    portraitCallout: '[data-testid="portrait-callout"]',
    portraitCalloutRight: '[data-testid="portrait-callout-right"]',
    portraitEffectBadges: '[data-testid="portrait-effect-badges"]',
    portraitNegativeTint: '[data-testid="portrait-negative-tint"]',
    portraitLosingPressureBubbles: '[data-testid="portrait-losing-pressure-bubbles"]',
    hostPanel: ".host-panel",
    boardPanel: '[data-testid="board-panel"]',
    deadRedTray: '[data-testid="dead-red-tray"]',
    deadBlackTray: '[data-testid="dead-black-tray"]',
    dialogue: '[data-testid="dialogue"]',
    phase: '[data-testid="phase"]',
    material: '[data-testid="material"]',
    hint: '[data-testid="hint"]',
    result: '[data-testid="result"]',
    moveLog: '[data-testid="move-log"]',
    qaPanel: '[data-testid="qa-panel"]',
    qaScroll: '[data-testid="qa-scroll"]',
    cheatDirectorDebug: '[data-testid="cheat-director-debug"]',
    aiPressure: '[data-testid="ai-pressure"]',
    aiPressureValue: '[data-testid="ai-pressure-value"]',
    clockStrip: '[data-testid="clock-strip"]',
    clockRed: '[data-testid="clock-red"]',
    clockBlack: '[data-testid="clock-black"]',
    clockRedTime: '[data-testid="clock-red-time"]',
    clockBlackTime: '[data-testid="clock-black-time"]',
    timeCheatMarker: '[data-testid="time-cheat-marker"]',
    choiceOverlay: '[data-testid="choice-overlay"]'
  });

  function requiredFunction(owner, name) {
    const value = owner && owner[name];
    if (typeof value !== "function") throw new TypeError(`UI core requires ${name}()`);
    return value.bind(owner);
  }

  function queryElements(documentLike, selectors = ELEMENT_SELECTORS) {
    const querySelector = requiredFunction(documentLike, "querySelector");
    return Object.keys(selectors).reduce((elements, name) => {
      elements[name] = querySelector(selectors[name]);
      return elements;
    }, {});
  }

  function createDOMUpdater(options = {}) {
    const getRenderCache = typeof options.getCache === "function"
      ? options.getCache
      : typeof options === "function"
        ? options
        : () => options;

    function setText(node, text) {
      if (!node) return false;
      const nextText = String(text);
      if (node.textContent === nextText) return false;
      node.textContent = nextText;
      return true;
    }

    function setAttribute(node, name, value) {
      if (!node) return false;
      const nextValue = String(value);
      if (node.getAttribute(name) === nextValue) return false;
      node.setAttribute(name, nextValue);
      return true;
    }

    function removeAttribute(node, name) {
      if (!node || !node.hasAttribute(name)) return false;
      node.removeAttribute(name);
      return true;
    }

    function setStyleProperty(node, name, value) {
      if (!node) return false;
      const nextValue = String(value);
      if (node.style.getPropertyValue(name) === nextValue) return false;
      node.style.setProperty(name, nextValue);
      return true;
    }

    function removeStyleProperty(node, name) {
      if (!node || !node.style.getPropertyValue(name)) return false;
      node.style.removeProperty(name);
      return true;
    }

    function toggleClass(node, className, active) {
      if (!node) return false;
      const shouldHaveClass = Boolean(active);
      if (node.classList.contains(className) === shouldHaveClass) return false;
      node.classList.toggle(className, shouldHaveClass);
      return true;
    }

    function setHTML(node, html, cacheKey) {
      if (!node) return false;
      const nextHTML = String(html);
      const renderCache = getRenderCache();
      if (cacheKey && renderCache && renderCache[cacheKey] === nextHTML) return false;
      if (node.innerHTML === nextHTML) {
        if (cacheKey && renderCache) renderCache[cacheKey] = nextHTML;
        return false;
      }
      node.innerHTML = nextHTML;
      if (cacheKey && renderCache) renderCache[cacheKey] = nextHTML;
      return true;
    }

    return Object.freeze({
      setText,
      setAttribute,
      removeAttribute,
      setStyleProperty,
      removeStyleProperty,
      toggleClass,
      setHTML
    });
  }

  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function createChoiceOverlayController(options = {}) {
    const windowLike = options.window;
    const documentLike = options.document;
    const overlay = options.overlay || null;
    const fallbackFocus = options.fallbackFocus || null;
    const dom = options.dom || createDOMUpdater(options.renderCache || {});
    const requestFrame = requiredFunction(windowLike, "requestAnimationFrame");
    const cancelFrame = requiredFunction(windowLike, "cancelAnimationFrame");
    const isChoiceOpen = typeof options.isChoiceOpen === "function" ? options.isChoiceOpen : () => false;
    const isContentEventActive = typeof options.isContentEventActive === "function"
      ? options.isContentEventActive
      : () => false;
    const focusContentEventControl = typeof options.focusContentEventControl === "function"
      ? options.focusContentEventControl
      : () => false;
    const onModalStateChange = typeof options.onModalStateChange === "function"
      ? options.onModalStateChange
      : () => {};

    if (!documentLike) throw new TypeError("UI core requires a document");

    let returnFocusNode = null;
    let focusInstanceId = "";
    let focusFrame = null;

    function cancelFocusFrame() {
      if (focusFrame === null) return false;
      cancelFrame(focusFrame);
      focusFrame = null;
      return true;
    }

    function captureReturnFocus(node = documentLike.activeElement) {
      returnFocusNode = node && typeof node.focus === "function" ? node : null;
      return returnFocusNode;
    }

    function syncFocus(active) {
      onModalStateChange(Boolean(active));
      if (!active) {
        // Keep the first close's return-focus frame alive across repeated closed renders.
        if (!focusInstanceId) return false;
        cancelFocusFrame();
        const returnTarget = returnFocusNode && returnFocusNode.isConnected && !returnFocusNode.disabled
          ? returnFocusNode
          : fallbackFocus;
        focusInstanceId = "";
        returnFocusNode = null;
        const returnFrame = requestFrame(() => {
          if (focusFrame !== returnFrame) return;
          focusFrame = null;
          if (isChoiceOpen()) return;
          if (isContentEventActive()) {
            focusContentEventControl();
            return;
          }
          if (returnTarget && typeof returnTarget.focus === "function") {
            returnTarget.focus({ preventScroll: true });
          }
        });
        focusFrame = returnFrame;
        return true;
      }

      if (focusInstanceId === active.instanceId && overlay && overlay.contains(documentLike.activeElement)) {
        return false;
      }
      cancelFocusFrame();
      const expectedInstanceId = active.instanceId;
      focusInstanceId = expectedInstanceId;
      const optionFrame = requestFrame(() => {
        if (focusFrame !== optionFrame) return;
        focusFrame = null;
        if (!isChoiceOpen() || focusInstanceId !== expectedInstanceId) return;
        const firstOption = overlay && overlay.querySelector("[data-choice-option]");
        if (firstOption) firstOption.focus({ preventScroll: true });
      });
      focusFrame = optionFrame;
      return true;
    }

    function render({ active = null, dialogLabel = "", speakerLabel = "" } = {}) {
      if (!overlay) return false;
      dom.toggleClass(overlay, "is-open", Boolean(active));
      if (!active) {
        const changed = dom.setHTML(overlay, "", "choiceOverlayHTML");
        dom.removeAttribute(overlay, "data-choice-event");
        syncFocus(null);
        return changed;
      }

      dom.setAttribute(overlay, "data-choice-event", active.eventId);
      const choices = Array.isArray(active.choices) ? active.choices : [];
      const portrait = active.eventId === "baseline_surrender_confirm";
      const icons = { confirm: "content-assets/ui-icons-v1/flag.png", cancel: "content-assets/ui-icons-v1/xiangqi.png" };
      const html = `
          <div class="choice-panel" role="dialog" aria-modal="true" aria-label="${escapeHTML(dialogLabel)}">
            <div class="choice-speaker">${escapeHTML(speakerLabel)}</div>
            <div class="choice-line">${escapeHTML(active.line)}</div>
            <div class="choice-options">
              ${choices.map((choice, index) => portrait ? `
                <button class="choice-option fetish-shop-control" data-choice-option="${escapeHTML(choice.id)}" aria-label="${escapeHTML(choice.text)}" title="${escapeHTML(choice.text)}" type="button"><img class="foil-icon" src="${icons[choice.id] || icons.cancel}" width="192" height="192" alt="" aria-hidden="true" draggable="false"></button>
              ` : `
                <button class="choice-option" data-choice-option="${escapeHTML(choice.id)}" style="--choice-index:${index}" type="button">${escapeHTML(choice.text)}</button>
              `).join("")}
            </div>
          </div>`;
      const changed = dom.setHTML(overlay, html, "choiceOverlayHTML");
      syncFocus(active);
      return changed;
    }

    function trapFocus(event) {
      if (!isChoiceOpen() || !event || event.key !== "Tab" || !overlay) return false;
      const focusable = [...overlay.querySelectorAll("[data-choice-option]:not([disabled])")];
      if (!focusable.length) return false;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (documentLike.activeElement === first || !overlay.contains(documentLike.activeElement))) {
        event.preventDefault();
        last.focus();
        return true;
      }
      if (!event.shiftKey && (documentLike.activeElement === last || !overlay.contains(documentLike.activeElement))) {
        event.preventDefault();
        first.focus();
        return true;
      }
      return false;
    }

    function dispose() {
      cancelFocusFrame();
      focusInstanceId = "";
      returnFocusNode = null;
    }

    function snapshot() {
      return Object.freeze({
        focusInstanceId,
        focusScheduled: focusFrame !== null,
        hasReturnFocusNode: Boolean(returnFocusNode)
      });
    }

    return Object.freeze({
      captureReturnFocus,
      render,
      syncFocus,
      trapFocus,
      dispose,
      snapshot
    });
  }

  function createContentEventView(options = {}) {
    const documentLike = options.document;
    const elements = options.elements || {};
    const dom = options.dom || createDOMUpdater(options.renderCache || {});
    const fxPresets = new Set(options.fxPresets || []);
    const isActive = typeof options.isActive === "function" ? options.isActive : () => false;
    const isSuspended = typeof options.isSuspended === "function" ? options.isSuspended : () => false;
    const onModalStateChange = typeof options.onModalStateChange === "function"
      ? options.onModalStateChange
      : () => {};
    if (!documentLike || !documentLike.body) throw new TypeError("UI core requires a document with a body");

    const overlay = elements.contentEventOverlay || null;
    const frame = elements.contentEventFrame || null;
    const image = elements.contentEventImage || null;
    const speaker = elements.contentEventSpeaker || null;
    const progress = elements.contentEventProgress || null;
    const dialogue = elements.contentEventDialogue || null;
    const choices = elements.contentEventChoices || null;
    const next = elements.contentEventNext || null;
    let capturedFocus = null;

    function captureFocus(node = documentLike.activeElement) {
      capturedFocus = node && typeof node.focus === "function" ? node : null;
      return capturedFocus;
    }

    function restoreFocus(target = capturedFocus) {
      capturedFocus = null;
      if (
        documentLike.visibilityState === "hidden"
        || !target
        || target.isConnected === false
        || target.disabled
        || typeof target.focus !== "function"
      ) return false;
      target.focus({ preventScroll: true });
      return true;
    }

    function focusableControls() {
      if (!overlay || overlay.hidden) return [];
      return [...overlay.querySelectorAll("button:not([hidden]):not([disabled])")];
    }

    function focusPrimary() {
      const controls = focusableControls();
      const target = controls.find((control) => control.hasAttribute("data-content-choice"))
        || controls.find((control) => control === next)
        || controls[0];
      if (!target || typeof target.focus !== "function") return false;
      target.focus({ preventScroll: true });
      return true;
    }

    function trapFocus(event) {
      if (!event || event.key !== "Tab" || !isActive() || isSuspended()) return false;
      const controls = focusableControls();
      if (!controls.length) return false;
      const currentIndex = controls.indexOf(documentLike.activeElement);
      const nextIndex = event.shiftKey
        ? (currentIndex <= 0 ? controls.length - 1 : currentIndex - 1)
        : (currentIndex < 0 || currentIndex === controls.length - 1 ? 0 : currentIndex + 1);
      event.preventDefault();
      controls[nextIndex].focus({ preventScroll: true });
      return true;
    }

    function open() {
      documentLike.body.classList.add("content-event-active");
      if (overlay) {
        overlay.hidden = false;
        dom.setAttribute(overlay, "aria-hidden", "false");
      }
      onModalStateChange(true);
      return Boolean(overlay);
    }

    function releaseImage() {
      if (!image) return false;
      const changed = !image.hidden || image.hasAttribute("src") || image.alt !== ""
        || Boolean(image.style.getPropertyValue("--content-focal-point"));
      image.hidden = true;
      dom.removeAttribute(image, "src");
      if (image.alt !== "") image.alt = "";
      dom.removeStyleProperty(image, "--content-focal-point");
      return changed;
    }

    function resetFX() {
      if (!frame) return false;
      let changed = false;
      fxPresets.forEach((preset) => {
        const className = `fx-${preset}`;
        if (frame.classList.contains(className)) {
          frame.classList.remove(className);
          changed = true;
        }
      });
      changed = dom.removeStyleProperty(frame, "--content-intensity") || changed;
      changed = dom.removeStyleProperty(frame, "--content-fx-resume-offset") || changed;
      return changed;
    }

    function clearContent() {
      const dialogueChanged = dom.setText(dialogue, "");
      const choicesChanged = dom.setHTML(choices, "", "contentEventChoicesHTML");
      return dialogueChanged || choicesChanged;
    }

    function close({ restoreCapturedFocus = true } = {}) {
      clearContent();
      if (overlay) {
        overlay.hidden = true;
        dom.setAttribute(overlay, "aria-hidden", "true");
      }
      documentLike.body.classList.remove("content-event-active");
      onModalStateChange(false);
      if (restoreCapturedFocus) restoreFocus();
      else capturedFocus = null;
      return Boolean(overlay);
    }

    function setSuspended(suspended) {
      if (suspended) {
        if (overlay) {
          overlay.hidden = true;
          dom.setAttribute(overlay, "aria-hidden", "true");
        }
        documentLike.body.classList.remove("content-event-active");
        return true;
      }
      return open();
    }

    function suspend() {
      return setSuspended(true);
    }

    function resume() {
      return setSuspended(false);
    }

    function renderChoices(items) {
      if (!choices) return false;
      const normalized = Array.isArray(items) ? items : [];
      const html = normalized.map((choice) => (
        `<button type="button" class="content-event-choice" data-content-choice="${escapeHTML(choice.id)}">${escapeHTML(choice.text)}</button>`
      )).join("");
      return dom.setHTML(choices, html, "contentEventChoicesHTML");
    }

    function renderBeat(model = {}) {
      const imageModel = model.image;
      if (image && imageModel && imageModel.src) {
        dom.setAttribute(image, "src", imageModel.src);
        image.hidden = false;
        const nextAlt = String(imageModel.alt || "");
        if (image.alt !== nextAlt) image.alt = nextAlt;
        dom.setStyleProperty(image, "--content-focal-point", imageModel.focalPoint || "50% 40%");
      } else if (image && model.releaseImage) {
        releaseImage();
      }

      dom.setText(speaker, model.speaker || "");
      const current = Math.max(0, Number(model.index) || 0) + 1;
      const total = Math.max(current, Number(model.total) || current);
      dom.setText(progress, model.progressText === undefined ? `${current}/${total}` : model.progressText);
      dom.setText(dialogue, model.dialogue || "");
      const choicesChanged = renderChoices(model.choices);
      if (next) next.hidden = !model.canAdvance;

      const fx = model.fx;
      if (frame && fx && fxPresets.has(fx.preset)) {
        dom.toggleClass(frame, `fx-${fx.preset}`, true);
        const intensity = Math.max(0, Math.min(1, Number(fx.intensity) || 0.5));
        dom.setStyleProperty(frame, "--content-intensity", String(intensity));
        if (Number.isFinite(Number(fx.resumeOffsetMs)) && Number(fx.resumeOffsetMs) !== 0) {
          dom.setStyleProperty(frame, "--content-fx-resume-offset", `${Number(fx.resumeOffsetMs)}ms`);
        } else {
          dom.removeStyleProperty(frame, "--content-fx-resume-offset");
        }
      }
      return Object.freeze({ choicesChanged });
    }

    return Object.freeze({
      captureFocus,
      restoreFocus,
      focusableControls,
      focusPrimary,
      trapFocus,
      open,
      close,
      setSuspended,
      suspend,
      resume,
      releaseImage,
      resetFX,
      clearContent,
      renderChoices,
      renderBeat
    });
  }

  return Object.freeze({
    ELEMENT_SELECTORS,
    queryElements,
    createDOMUpdater,
    createChoiceOverlayController,
    createContentEventView,
    escapeHTML
  });
});
