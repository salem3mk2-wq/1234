(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessFetishItemFX = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const FLAT = "translate3d(0, 0, 0) rotate(0deg) scale(1)";
  const CLOTH_POSITIONS = {
    stockings: "translate3d(-26%, -108%, 0) rotate(-13deg) scale(1.18, .68)",
    panties: "translate3d(0, -125%, 0) rotate(0deg) scale(.85, 1.2)",
    bra: "translate3d(-15%, 111%, 0) rotate(-11deg) scale(1.18, .7)"
  };

  function sameItem(a, b) {
    return a?.id === b?.id && a?.maskSrc === b?.maskSrc;
  }

  function createController({ document: doc, mount, onCovered, onBeat, isLowTime = () => false }) {
    function append(parent, tag, className) {
      const element = doc.createElement(tag);
      element.className = className;
      parent.appendChild(element);
      return element;
    }

    const layer = append(mount, "div", "fetish-item-fx");
    layer.hidden = true;
    layer.dataset.phase = "hidden";
    layer.dataset.testid = "fetish-item-fx";
    layer.setAttribute("aria-hidden", "true");
    const curtain = append(layer, "div", "fetish-item-fx-curtain");
    const mask = append(curtain, "img", "fetish-item-fx-mask");
    mask.alt = "";
    mask.draggable = false;
    mask.decoding = "async";
    // Full garment is a transition-only surface. The held image never changes source.
    const full = append(curtain, "img", "fetish-item-fx-full");
    full.alt = ""; full.draggable = false;
    full.src = "generated-assets/fetish-item/panties_full.png";
    const atmosphere = append(layer, "div", "fetish-item-fx-atmosphere");
    const pantiesMist = append(atmosphere, "div", "fetish-item-fx-panties-mist");
    append(pantiesMist, "span", "fetish-item-fx-panties-cloud");
    append(pantiesMist, "span", "fetish-item-fx-panties-cloud");
    append(pantiesMist, "span", "fetish-item-fx-panties-cloud");
    const innerVoice = append(layer, "div", "fetish-item-inner-voice");
    const voiceSigils = [append(innerVoice, "span", "losing-pressure-sigil"), append(innerVoice, "span", "losing-pressure-sigil")];

    const view = doc.defaultView;
    const preference = view.matchMedia?.("(prefers-reduced-motion: reduce)");
    let item = null;
    let visible = false;
    let animate = true;
    let pendingWrap = false;
    let transition = null;
    let boardObserver = null;
    let destroyed = false;

    let board = null, boardLayer = null, frame = null, clock = 0, lastTime = null;
    let listening = false, sniffUntil = 0;
    let markerSignature = "";
    let boardCloth = null, boardFull = null;
    let boardEffectActive = false;
    let boardFolds = [];
    // Template match: crop x=212.866, y=287.146 in wheel_17; scale X=1.213228, Y=1.212832.
    // Keep the same object-fit:cover (portrait) and height-fit (board) crop geometry.
    function alignFull() {
      for (const [host, image, portrait] of [[curtain, full, true], [boardLayer, boardFull, false]]) {
        if (!host || !image || !host.getBoundingClientRect) continue;
        const metrics = view.getComputedStyle(host);
        const width = parseFloat(metrics.width) || host.clientWidth, height = parseFloat(metrics.height) || host.clientHeight;
        if (!width || !height) continue;
        const scale = portrait ? Math.max(width / 1000, height / 832) : height * 1.04 / 832;
        const sourceScale = scale * 1.213228;
        const sourceScaleY = scale * 1.212832;
        image.style.width = (1254 * sourceScale) + "px";
        image.style.height = (1254 * sourceScaleY) + "px";
        image.style.left = ((width - 1000 * scale) / 2 - 212.866 * sourceScale) + "px";
        image.style.top = ((height - 832 * scale) / 2 - 287.146 * sourceScaleY) + "px";
      }
    }
    const resizeObserver = view.ResizeObserver ? new view.ResizeObserver(alignFull) : null;
    resizeObserver?.observe(curtain);
    const pickupAnimations = new Set();
    const variables = ["--fx-breath", "--fx-heart", "--fx-sway", "--fx-rise"];

    function haptic(ms) {
      if (preference?.matches || doc.visibilityState === "hidden") return;
      try { view.navigator?.vibrate?.(Math.min(20, ms)); } catch (_) { /* Optional hardware. */ }
    }
    // Markers share the fabric root, but sit above its cloth without lifting pieces.
    function syncBoardMarkers() {
      if (item?.id !== "panties" || !boardLayer) return;
      const cells = [...board.querySelectorAll(".cell.selected, .cell.last-from, .cell.last-to, .cell.ai-last-from, .cell.ai-last-to, .cell.switch-cheat-source, .cell.switch-cheat-target, .cell.revive-cheat-target")];
      const signature = cells.map(c => `${c.dataset.x},${c.dataset.y}:${c.className}`).join("|");
      if (signature === markerSignature) return;
      markerSignature = signature;
      for (const marker of boardLayer.querySelectorAll(".fetish-board-marker")) marker.remove();
      for (const cell of cells) {
        const marker = append(boardLayer, "span", "fetish-board-marker");
        marker.dataset.selected = String(cell.matches(".selected"));
        marker.style.left = (Number(cell.dataset.x) * 100 / 9) + "%";
        marker.style.top = (Number(cell.dataset.y) * 10) + "%";
      }
    }
    function pickup(event) {
      const cell = event.target.closest?.(".cell");
      if (!cell?.matches(".selected") || !cell.querySelector(".piece")) return;
      syncBoardMarkers();
      if (item?.id === "stockings" && !preference?.matches) {
        sniffUntil = clock + 850;
        for (const [node, scale] of [[boardLayer, 1.02], [board, 1.003]]) {
          const animation = node.animate?.([{transform:"scale(1)"},{transform:`scale(${scale})`,offset:.4},{transform:"scale(1)"}],{duration:250});
          if (animation) {
            pickupAnimations.add(animation);
            animation.finished.then(() => pickupAnimations.delete(animation), () => pickupAnimations.delete(animation));
          }
        }
      }
      if (item?.id === "panties") haptic(12);
    }
    function stopFrame() {
      if (frame !== null) view.cancelAnimationFrame(frame);
      frame = null; lastTime = null;
    }
    function tick(now) {
      frame = null;
      if (!item || (item.id === "panties" && !animate) || destroyed || preference?.matches || doc.visibilityState === "hidden") return;
      if (lastTime !== null) clock += Math.min(50, now-lastTime);
      lastTime = now;
      const breath = (1-Math.cos(clock/4000*Math.PI*2))/2;
      const phase = (clock % (isLowTime() ? 920 : 1100)) / (isLowTime() ? 920 : 1100);
      const heart = Math.exp(-Math.pow((phase-.09)/.045,2)) + .55*Math.exp(-Math.pow((phase-.23)/.045,2));
      for (const node of [layer, board]) if (node) {
        node.style.setProperty("--fx-breath", breath.toFixed(4));
        node.style.setProperty("--fx-heart", heart.toFixed(4));
        node.style.setProperty("--fx-sway", Math.sin(clock/4000*Math.PI*2).toFixed(4));
        node.style.setProperty("--fx-rise", ((clock%12000)/12000).toFixed(4));
      }
      const sniffing = String(clock < sniffUntil);
      if (boardLayer && boardLayer.dataset.sniff !== sniffing) boardLayer.dataset.sniff = sniffing;
      frame = view.requestAnimationFrame(tick);
    }
    function visibility() {
      stopFrame();
      if (preference?.matches) for (const animation of pickupAnimations) animation.cancel();
      const paused = doc.visibilityState === "hidden";
      for (const animation of pickupAnimations) {
        if (paused) animation.pause(); else animation.play();
      }
      layer.dataset.paused = String(paused);
      if (boardLayer) boardLayer.dataset.paused = String(paused);
      if (board) board.dataset.fxPaused = String(paused);
      for (const node of [layer, boardLayer]) for (const animation of node?.getAnimations?.({subtree:true}) || []) {
        if (paused) animation.pause(); else animation.play();
      }
      if (item && (animate || item.id !== "panties") && !paused && !preference?.matches) frame = view.requestAnimationFrame(tick);
      if ((item?.id === "panties" && !animate) || preference?.matches) for (const node of [layer, board]) for (const name of variables) node?.style.removeProperty(name);
    }
    function detachBoardEffect() {
      for (const animation of pickupAnimations) animation.cancel();
      pickupAnimations.clear();
      boardObserver?.disconnect(); boardObserver = null;
      board?.removeEventListener("click", pickup);
      for (const name of variables) board?.style.removeProperty(name);
      if (board) { delete board.dataset.fabricItem; delete board.dataset.fxPaused; }
      if (boardLayer) resizeObserver?.unobserve(boardLayer);
      boardLayer?.remove(); boardLayer = null; board = null;
      boardFolds = []; markerSignature = ""; boardCloth = null; boardFull = null;
    }
    function syncBoardEffect(active) {
      boardEffectActive = active && Boolean(item);
      const nextBoard = item ? doc.querySelector?.(".board") : null;
      if (nextBoard !== board || boardLayer?.dataset.item !== item?.id) {
        detachBoardEffect(); board = nextBoard;
        if (board) {
          boardLayer = append(board, "div", "fetish-board-fabric");
          boardLayer.dataset.item = item.id;
          boardLayer.setAttribute("aria-hidden", "true");
          boardFolds = item.id === "panties" ? [] : [append(boardLayer, "span", "fetish-board-fold"), append(boardLayer, "span", "fetish-board-fold")];
          if (item.id === "panties") {
            boardCloth = append(boardLayer, "div", "fetish-board-cloth");
            boardFull = append(boardCloth, "img", "fetish-board-full");
            boardFull.alt = ""; boardFull.src = full.src;
            resizeObserver?.observe(boardLayer);
            alignFull();
          }
          if (item.id === "panties" && canAnimate()) boardLayer.dataset.motion = "pending";
          board.addEventListener("click", pickup);
          if (item.id === "panties" && view.MutationObserver) {
            boardObserver = new view.MutationObserver(syncBoardMarkers);
            boardObserver.observe(board,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
          }
          syncBoardMarkers();
        }
      }
      if (board) {
        boardLayer.dataset.active = String(boardEffectActive);
        if (boardEffectActive) board.dataset.fabricItem = item.id;
        else delete board.dataset.fabricItem;
      }
      if (boardLayer) boardLayer.dataset.static = String(!animate || Boolean(preference?.matches));
      if (item && !listening) { doc.addEventListener("visibilitychange", visibility); listening = true; visibility(); }
      if (!item) {
        stopFrame();
        doc.removeEventListener("visibilitychange", visibility); listening = false;
        for (const name of variables) layer.style.removeProperty(name);
      }
    }

    function stopMotion() {
      if (!transition) return;
      const current = transition;
      transition = null;
      current.cloth.cancel();
      current.fade.cancel();
      for (const fold of current.folds) fold.cancel();
    }

    function syncThoughts(thoughts = [], completedRounds = 0) {
      const offset = completedRounds * voiceSigils.length;
      voiceSigils.forEach((sigil, index) => {
        const thought = thoughts.length ? thoughts[(offset + index) % thoughts.length] : "";
        if (sigil.textContent !== thought) sigil.textContent = thought;
      });
    }

    function hide() {
      stopMotion();
      if (!layer.hidden) {
        layer.hidden = true;
        layer.dataset.phase = "hidden";
      }
      if (!item) syncBoardEffect(false);
      if (!item && layer.dataset.item) {
        delete layer.dataset.item;
        mask.removeAttribute("src");
        syncThoughts();
      }
    }

    function play(phase, folds, opacity, duration, finish, boardStart) {
      stopMotion();
      layer.dataset.phase = phase;
      alignFull();
      const options = { duration, fill: "both" };
      const cloth = curtain.animate(folds, options);
      const fade = layer.animate(opacity, options);
      const foldsMotion = boardFolds.map((fold, index) => fold.animate([
        { transform: `translateX(${index ? 102 : -102}%)`, opacity: .9 },
        { transform: "translateX(0)", opacity: .9, offset: .75 },
        { transform: "translateX(0)", opacity: 0 }
      ], { ...options, easing: "cubic-bezier(.22,.61,.36,1)" }));
      if (boardLayer?.dataset.item === "panties") {
        boardLayer.dataset.motion = phase;
        const boardFrames = folds.map((keyframe, index) => index === 0 && boardStart ? { ...keyframe, transform: boardStart } : keyframe);
        foldsMotion.push(boardLayer.animate(boardFrames, options));
      }
      if (layer.dataset.item === "panties") {
        const approach = "translateY(-18%) scale(.43)";
        const landing = "translateY(0) scale(1)";
        const garmentFrames = phase === "wrapping"
          ? [{transform:approach}, {transform:landing,offset:.86}, {transform:landing}]
          : [{transform:landing}, {transform:landing,offset:.16}, {transform:approach}];
        for (const image of [full, boardFull]) if (image) foldsMotion.push(image.animate(garmentFrames, {...options,easing:"ease-in-out"}));
      }
      const current = { cloth, fade, folds: foldsMotion };
      transition = current;
      visibility();
      Promise.all([cloth.finished, fade.finished, ...foldsMotion.map(fold => fold.finished)]).then(() => {
        if (transition !== current) return;
        stopMotion();
        finish();
      }, () => {});
    }

    function canAnimate() {
      return animate && !preference?.matches && typeof curtain.animate === "function";
    }

    function foldedPosition() {
      return CLOTH_POSITIONS[layer.dataset.item] || CLOTH_POSITIONS.stockings;
    }

    function hold() {
      layer.dataset.phase = "held";
      if (boardLayer) delete boardLayer.dataset.motion;
      onCovered?.(item.id);
    }

    function reveal() {
      if (!visible || !item || !layer.hidden || !mask.complete || !mask.naturalWidth) return;
      layer.hidden = false;
      const shouldWrap = pendingWrap && canAnimate();
      pendingWrap = false;
      if (!shouldWrap) {
        hold();
        return;
      }
      onBeat?.("wagerHeartbeat");
      if (item.id === "panties") {
        play("wrapping", [
          { transform: foldedPosition(), maskPosition: "0 100%", webkitMaskPosition: "0 100%", easing: "cubic-bezier(.42,0,.3,1)" },
          { transform: "translate3d(0, 3%, 0) rotate(0deg) scale(1.04, .96)", maskPosition: "0 0", webkitMaskPosition: "0 0", offset: .68, easing: "ease-out" },
          { transform: "translate3d(0, -.8%, 0) rotate(0deg) scale(.995, 1.01)", maskPosition: "0 0", webkitMaskPosition: "0 0", offset: .86, easing: "ease-in-out" },
          { transform: FLAT, maskPosition: "0 0", webkitMaskPosition: "0 0" }
        ], [{ opacity: .85 }, { opacity: 1, offset: .24 }, { opacity: 1 }], 1000, hold);
        return;
      }
      play("wrapping", [
        { transform: foldedPosition(), easing: "cubic-bezier(.24,.61,.29,1)" },
        { transform: "translate3d(1.7%, 1%, 0) rotate(1.4deg) scale(1.035, .995)", offset: .75, easing: "ease-out" },
        { transform: FLAT }
      ], [{ opacity: 0 }, { opacity: .46, offset: .38 }, { opacity: 1 }], 620, hold);
    }

    function remove() {
      if (!canAnimate()) {
        hide();
        return;
      }
      if (layer.dataset.phase === "removing") return;
      const transform = view.getComputedStyle(curtain).transform;
      const opacity = view.getComputedStyle(layer).opacity;
      if (layer.dataset.item === "panties") {
        const boardStart = boardLayer && view.getComputedStyle(boardLayer).transform;
        play("removing", [
          { transform, maskPosition: "0 0", webkitMaskPosition: "0 0", easing: "ease-out" },
          { transform: "translate3d(0, 2%, 0) rotate(0deg) scale(1.03, .97)", maskPosition: "0 0", webkitMaskPosition: "0 0", offset: .16, easing: "cubic-bezier(.55,.05,.75,.45)" },
          { transform: foldedPosition(), maskPosition: "0 100%", webkitMaskPosition: "0 100%" }
        ], [{ opacity }, { opacity, offset: .75 }, { opacity: 0 }], 560, hide, boardStart);
        return;
      }
      play("removing", [
        { transform, easing: "ease-out" },
        { transform: "translate3d(1.5%, 0, 0) rotate(2deg) scale(.99, 1.04)", offset: .18, easing: "cubic-bezier(.52,.05,.71,.45)" },
        { transform: foldedPosition() }
      ], [{ opacity }, { opacity, offset: .16 }, { opacity: 0 }], 460, hide);
    }

    function sync(nextItem, options = {}) {
      if (destroyed) return;
      visible = options.visible !== false;
      const animationChanged = animate !== (options.animate !== false);
      animate = options.animate !== false;
      const next = nextItem?.id && nextItem.maskSrc ? nextItem : null;
      const changed = !sameItem(item, next);
      item = next;
      if (item) syncThoughts(options.thoughts, options.completedRounds);
      // Keep the single panties surface until its upward removal finishes.
      if (item || layer.hidden || layer.dataset.item !== "panties" || !canAnimate()) {
        syncBoardEffect(options.boardEffectActive !== false);
      }
      if (animationChanged) {
        visibility();
        if (!animate && transition) { stopMotion(); if (item) hold(); else hide(); }
      }
      if (item && changed) {
        hide();
        layer.dataset.item = item.id;
        pendingWrap = animate;
        mask.src = item.maskSrc;
      }

      if (!visible) {
        // A terminal pose can replace the visible portrait in the same frame that the item expires.
        if (options.finishRemoval && !item && !layer.hidden) remove();
        else hide();
      } else if (item) {
        reveal();
      } else if (!layer.hidden) {
        remove();
      } else {
        hide();
      }
    }

    function settleReducedMotion() {
      visibility();
      if (boardLayer) boardLayer.dataset.static = String(!animate || Boolean(preference.matches));
      if (preference.matches && boardLayer) delete boardLayer.dataset.motion;
      if (!preference.matches || !transition) return;
      stopMotion();
      if (item) hold();
      else hide();
    }

    function setBraSlip(durationMs) {
      if (durationMs > 0) {
        haptic(18); onBeat?.("sniff");
        layer.style.setProperty("--bra-slip-duration", durationMs + "ms");
        layer.setAttribute("data-bra-slip", "");
      } else {
        layer.removeAttribute("data-bra-slip");
        layer.style.removeProperty("--bra-slip-duration");
      }
    }

    mask.addEventListener("load", reveal);
    preference?.addEventListener("change", settleReducedMotion);

    function destroy() {
      destroyed = true;
      stopFrame();
      doc.removeEventListener("visibilitychange", visibility);
      stopMotion();
      mask.removeEventListener("load", reveal);
      preference?.removeEventListener("change", settleReducedMotion);
      detachBoardEffect();
      resizeObserver?.disconnect();
      layer.remove();
    }

    return Object.freeze({ sync, setBraSlip, destroy });
  }

  return Object.freeze({ createController });
});
