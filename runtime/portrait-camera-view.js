(function attachPortraitCameraView(root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessPortraitCameraView = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createPortraitCameraView() {
  "use strict";

  function createController(options = {}) {
    const doc = options.document;
    const win = doc && doc.defaultView;
    const model = options.model || win?.ChessPortraitCamera;
    if (!doc || !win || !model) throw new TypeError("portrait camera requires document and camera geometry");
    const stage = doc.querySelector('[data-testid="hostess-stage"]');
    const portrait = doc.querySelector('[data-testid="hostess"]');
    if (!stage || !portrait) throw new TypeError("portrait camera requires the portrait stage");
    const isEnabled = typeof options.isEnabled === "function" ? options.isEnabled : () => true;
    const canPan = typeof options.canPan === "function" ? options.canPan : () => true;
    const getCinematicFocus = options.getCinematicFocus || (() => null);
    const listeners = [];
    const originalChildren = Array.from(stage.children);
    const world = doc.createElement("div");
    world.className = "portrait-camera-world";
    world.setAttribute("data-testid", "portrait-camera-world");
    for (const side of ["left", "right"]) {
      const wing = doc.createElement("div");
      wing.className = `portrait-table-wing portrait-table-wing-${side}`;
      wing.dataset.cameraWing = side;
      wing.setAttribute("aria-hidden", "true");
      world.appendChild(wing);
    }
    stage.insertBefore(world, stage.firstChild);
    originalChildren.forEach((child) => world.appendChild(child));

    let enabled = false;
    let destroyed = false;
    let layout = model.geometry({ viewportWidth: 0, viewportHeight: 0, compact: win.innerWidth <= 520 });
    let offset = 0;
    let intent = 0;
    let velocity = 0;
    let raf = null;
    let lastTime = null;
    let tween = null;
    let requestedView = "center";
    let tableEdge = 0;
    let tableDrop = 0;
    let gesture = null;
    let suppressClickUntil = 0;
    let suppressedPointerId = null;
    let pointerFocus = false;
    let cinematic = null;
    let focusTimer = null;
    let verticalOffset = 0;
    const motion = win.matchMedia("(prefers-reduced-motion: reduce)");

    function listen(target, event, callback, config) {
      target.addEventListener(event, callback, config);
      listeners.push(() => target.removeEventListener(event, callback, config));
    }

    function available() {
      return enabled && !destroyed && doc.visibilityState !== "hidden" && canPan() === true && !cinematic;
    }
    function motionAvailable(){return enabled&&!destroyed&&doc.visibilityState!=="hidden"&&(canPan()===true||Boolean(cinematic));}
    function clearFocusTimer(){if(focusTimer!==null)win.clearTimeout(focusTimer);focusTimer=null;}
    function clearCinematic(){clearFocusTimer();cinematic=null;verticalOffset=0;delete stage.dataset.cameraCinematic;}
    function cinematicTarget(focus) {
      const scale = layout.artWidth / 1000;
      if (focus.rightInset !== undefined) {
        const target = (focus.x - 500) * scale - layout.viewportWidth / 2 + focus.rightInset;
        const artLimit = Math.max(0, (layout.artWidth - layout.viewportWidth) / 2);
        return Math.min(artLimit, Math.max(0, target));
      }
      const artLimit = Math.max(0, 864 * scale - layout.viewportWidth / 2);
      return model.clampPan((focus.x - 500) * scale - layout.viewportWidth * .12,
        { maxOffset: Math.min(layout.maxOffset, layout.worldMaxOffset, artLimit) });
    }
    // The shared background/table layers are unscaled, so their cover-crop is
    // the strict bound for every cinematic layer. With the authored 40% Y
    // anchor, 60% of the vertical overscan is available below that anchor.
    function verticalLimit(){return Math.max(0,(layout.artWidth*.832-layout.viewportHeight)*.6);}
    function clampVertical(value){const number=Number(value);return Math.max(0,Math.min(verticalLimit(),Number.isFinite(number)?number:0));}
    function cinematicVertical(focus){return clampVertical((layout.viewportHeight-layout.artWidth*.832)*.4+(focus.y||701)*layout.artWidth/1000-layout.viewportHeight+24);}
    function tweenOffset(to,duration,wide=false,toY=0){stop();to=model.clampPan(to,{maxOffset:wide?layout.worldMaxOffset:layout.maxOffset});toY=clampVertical(toY);if(motion.matches||(Math.abs(offset-to)<.5&&Math.abs(verticalOffset-toY)<.5)){offset=to;verticalOffset=toY;renderOffset();return;}tween={from:offset,to,fromY:verticalOffset,toY,elapsed:0,duration,wide};schedule();}
    function beginCinematic(focus){
      clearCinematic();stop();if(focus.rightInset===undefined)offset=0;renderOffset();cinematic={id:focus.id,focus:{...focus},phase:'waiting'};
      focusTimer=win.setTimeout(()=>{focusTimer=null;if(!cinematic||cinematic.id!==focus.id||destroyed)return;cinematic.phase='press';stage.dataset.cameraCinematic='press';tweenOffset(cinematicTarget(focus),focus.durationMs||560,true,cinematicVertical(focus));},focus.delayMs||0);
    }
    function returnFromCinematic(){clearFocusTimer();if(!cinematic||cinematic.phase==='return')return;cinematic.phase='return';stage.dataset.cameraCinematic='return';tweenOffset(0,cinematic.focus.returnMs||1100,true);if(!tween)clearCinematic();}

    function editorFocused() {
      const active = doc.activeElement;
      if (!active || typeof active.closest !== "function") return false;
      if (active.closest(".wager-dock, .wager-portrait-controls")) return true;
      return Boolean(world.contains(active) && active.closest("input, textarea, select, [contenteditable=true]"));
    }

    function renderOffset() {
      offset=model.clampPan(offset,{maxOffset:cinematic?layout.worldMaxOffset:layout.maxOffset});
      verticalOffset=clampVertical(verticalOffset);
      stage.style.setProperty("--portrait-camera-offset", `${offset}px`);
      stage.style.setProperty("--portrait-camera-vertical-offset", `${verticalOffset}px`);
      // Camera movement is intentionally horizontal so every side nudge keeps
      // the same character and tabletop framing as the center view.
      tableDrop = 0;
      stage.style.setProperty("--portrait-table-drop", `${tableDrop}px`);
      const tolerance = 0.5;
      stage.dataset.cameraView = Math.abs(offset) < tolerance ? "center"
        : Math.abs(offset + layout.maxOffset) < tolerance ? "left"
          : Math.abs(offset - layout.maxOffset) < tolerance ? "right" : "pan";
    }

    function cancelFrame() {
      if (raf !== null) win.cancelAnimationFrame(raf);
      raf = null;
      lastTime = null;
    }

    function stop(all = true) {
      intent = 0;
      velocity = 0;
      if (all) tween = null;
      if (!tween) cancelFrame();
      delete stage.dataset.cameraEdge;
    }

    function releaseHover() {
      intent = 0;
      delete stage.dataset.cameraEdge;
      if (tween || velocity) schedule();
      else cancelFrame();
    }

    function schedule() {
      if (raf === null && motionAvailable()) raf = win.requestAnimationFrame(tick);
    }

    function tick(time) {
      raf = null;
      if (!motionAvailable()) { stop(); return; }
      const elapsed = lastTime === null ? 0 : Math.max(0, time - lastTime);
      lastTime = time;
      if (tween) {
        tween.elapsed += Math.min(50, elapsed);
        const progress = Math.min(1, tween.elapsed / (tween.duration || 1000));
        const eased = tween.easeOut ? 1 - (1 - progress) ** 3 : progress ** 3 * (progress * (progress * 6 - 15) + 10);
        offset = model.clampPan(tween.from + (tween.to - tween.from) * eased, tween.wide ? {maxOffset:layout.worldMaxOffset} : layout);
        verticalOffset=clampVertical((tween.fromY||0)+((tween.toY||0)-(tween.fromY||0))*eased);
        if (progress === 1) {tween = null;if(cinematic?.phase==='return')clearCinematic();}
      } else if ((intent || velocity) && !editorFocused()) {
        const previous = offset;
        const next = model.stepMotion({ offset, velocity, intent, elapsedMs: elapsed, geometry: layout });
        offset = next.offset;
        velocity = next.velocity;
        if (previous === offset && elapsed > 0 && !velocity) intent = 0;
      } else { intent = 0; velocity = 0; }
      renderOffset();
      if (tween || intent || velocity) schedule();
      else lastTime = null;
    }

    function requestView(view, requestOptions = {}) {
      if (!["left", "center", "right"].includes(view) || destroyed) return false;
      if(cinematic)return false;
      if (enabled && view !== "center" && canPan() !== true) return false;
      if (tween && requestedView === view && !requestOptions.immediate && !motion.matches) return true;
      requestedView = view;
      stop();
      const target = model.targetOffset(view, layout);
      if (!enabled) return false;
      if (requestOptions.immediate || motion.matches || Math.abs(offset - target) < 0.5) {
        offset = target;
        renderOffset();
      } else {
        tween = { from: offset, to: target, elapsed: 0, duration: requestOptions.durationMs || 1000, easeOut: requestOptions.easeOut === true };
        schedule();
      }
      return true;
    }

    function measure() {
      if (!enabled || destroyed) return;
      const bounds = stage.getBoundingClientRect();
      if (!(bounds.width > 0 && bounds.height > 0)) return;
      const before = layout;
      layout = model.geometry({
        viewportWidth: parseFloat(win.getComputedStyle(stage).width) || bounds.width,
        viewportHeight: parseFloat(win.getComputedStyle(stage).height) || bounds.height,
        compact: win.innerWidth <= 520
      });
      // Central table crop first opaque edge y=662/832, object-position y=40%.
      tableEdge = 0.3292 * layout.artWidth + 0.4 * layout.viewportHeight;
      stage.style.setProperty("--portrait-viewport-width", `${layout.viewportWidth}px`);
      stage.style.setProperty("--portrait-viewport-height", `${layout.viewportHeight}px`);
      stage.style.setProperty("--portrait-art-width", `${layout.artWidth}px`);
      stage.style.setProperty("--portrait-source-scale", String(layout.artWidth / 1000));
      stage.style.setProperty("--portrait-wing-width", `${layout.wingWidth}px`);
      stage.style.setProperty("--portrait-world-width", `${layout.worldWidth}px`);
      stage.style.setProperty("--portrait-table-edge", `${tableEdge}px`);
      if(cinematic){offset=model.clampPan(offset,{maxOffset:layout.worldMaxOffset});verticalOffset=clampVertical(verticalOffset);if(tween){tween.to=cinematic.phase==='return'?0:cinematicTarget(cinematic.focus);tween.toY=cinematic.phase==='return'?0:cinematicVertical(cinematic.focus);}else if(cinematic.phase==='press'){offset=cinematicTarget(cinematic.focus);verticalOffset=cinematicVertical(cinematic.focus);}renderOffset();return;}
      if (before.maxOffset > 0 && stage.dataset.cameraView === "pan") {
        offset = model.clampPan(offset / before.maxOffset * layout.maxOffset, layout);
      } else offset = model.targetOffset(requestedView, layout);
      stop();
      renderOffset();
    }

    function sync() {
      if (destroyed) return false;
      const next = isEnabled() === true;
      if (next !== enabled) {
        enabled = next;
        stop();
        stage.dataset.cameraEnabled = enabled ? "1" : "0";
        if (enabled) {
          doc.body.dataset.portraitCamera = "1";
          measure();
        } else {
          clearCinematic();
          delete doc.body.dataset.portraitCamera;
          offset = 0;
          requestedView = "center";
          renderOffset();
        }
      }
      const wasLocked = stage.dataset.cameraLocked === "1";
      const framingLocked = enabled && canPan() !== true;
      stage.dataset.cameraLocked = framingLocked ? "1" : "0";
      const focus=enabled&&doc.visibilityState!=='hidden'?getCinematicFocus():null;
      if(focus){if(!cinematic||cinematic.id!==focus.id)beginCinematic(focus);return enabled;}
      if(cinematic){
        if(framingLocked){clearCinematic();stop();offset=0;renderOffset();}
        else{returnFromCinematic();return enabled;}
      }
      if (framingLocked) requestView("center", { immediate: true });
      // An active-match wallet stays visible; only wager/settlement phases own the left view.
      else if (wasLocked && enabled) {
        const entry = doc.querySelector('.wager-dock:not([hidden]):not([data-phase="idle"])');
        if (entry) requestView(entry.dataset.cameraView || "left");
      }
      if (!available()) stop();
      return enabled;
    }

    function pointerMove(event) {
      if (!available()) {if(!cinematic)stop();return;}
      if (gesture && event.pointerId === gesture.id) {
        const deltaX = event.clientX - gesture.x;
        const deltaY = event.clientY - gesture.y;
        if (!gesture.dragging && Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 8) { gesture = null; return; }
        if (!gesture.dragging && Math.abs(deltaX) > 8 && Math.abs(deltaX) > Math.abs(deltaY)) gesture.dragging = true;
        if (gesture.dragging) {
          event.preventDefault();
          stop();
          offset = model.clampPan(gesture.offset - deltaX / (win.ChessLayout ? win.ChessLayout.scale : 1), layout);
          requestedView = "center";
          suppressClickUntil = win.performance.now() + 400;
          suppressedPointerId = gesture.id;
          renderOffset();
        }
        return;
      }
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      if (event.buttons || editorFocused() || event.target.closest(".wager-dock, .wager-portrait-controls")) return stop();
      const rect = stage.getBoundingClientRect();
      const nextIntent = model.edgeIntent({ localX: event.clientX - rect.left, portraitWidth: rect.width });
      if (!nextIntent) { releaseHover(); return; }
      requestedView = nextIntent < 0 ? "left" : "right";
      stage.dataset.cameraEdge = requestedView;
      if (motion.matches) { requestView(requestedView, { immediate: true }); return; }
      tween = null;
      intent = nextIntent;
      schedule();
    }

    listen(doc, "pointerdown", () => { pointerFocus = true; }, true);
    listen(stage, "pointermove", pointerMove, { passive: false });
    listen(stage, "pointerleave", (event) => { if (event.pointerType!=='touch'&&!gesture&&!cinematic&&available()) requestView('center'); });
    listen(stage, "pointerdown", (event) => {
      pointerFocus = true;
      if(cinematic)return;
      // A fresh press is a new gameplay action, never the previous drag's
      // compatibility click. Freeze hover pan before its hit test can drift.
      suppressClickUntil = 0;
      suppressedPointerId = null;
      stop();
      if (!available() || event.pointerType === "mouse" || event.target.closest("input, button:not(.hostess-portrait), textarea, select, .wager-dock")) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, offset, dragging: false };
      stage.setPointerCapture?.(event.pointerId);
    });
    function endGesture(event) {
      if (!gesture || event.pointerId !== gesture.id) return;
      if (gesture.dragging) {
        suppressClickUntil = win.performance.now() + 400;
        suppressedPointerId = gesture.id;
      }
      if (stage.hasPointerCapture?.(event.pointerId)) stage.releasePointerCapture(event.pointerId);
      gesture = null;
      stop();
    }
    listen(stage, "pointerup", endGesture);
    listen(stage, "pointercancel", endGesture);
    listen(stage, "lostpointercapture", () => { gesture = null; stop(); });
    listen(stage, "click", (event) => {
      if (event.target.closest(".wager-dock, input, textarea, select, button:not(.hostess-portrait)")) return;
      const fromDraggedPointer = !Number.isFinite(event.pointerId) || event.pointerId === suppressedPointerId;
      if (fromDraggedPointer && win.performance.now() < suppressClickUntil) {
        suppressClickUntil = 0;
        suppressedPointerId = null;
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    listen(doc, "focusin", (event) => {
      if (!enabled) return;
      if (event.target.closest(".wager-dock, .wager-portrait-controls")) {
        // A pointer already hit this control. Reframing between down and up
        // moves it away and can retarget the click (notably native recovery).
        // Stop hover inertia, but let an already requested view finish.
        if (pointerFocus) stop(false);
        else requestView("left", { immediate: true });
      }
      else if (event.target === portrait && !pointerFocus) requestView("center", { immediate: true });
    });
    listen(doc, "keydown", () => { pointerFocus = false; suppressClickUntil = 0; suppressedPointerId = null; }, true);
    listen(stage, "keydown", (event) => {
      if (event.target !== portrait || !available() || event.altKey || event.ctrlKey || event.metaKey) return;
      const view = { ArrowLeft: "left", ArrowRight: "right", Home: "center", Escape: "center" }[event.key];
      if (!view) return;
      event.preventDefault();
      event.stopPropagation();
      requestView(view);
    });
    function suspend(){gesture=null;if(cinematic){clearCinematic();offset=0;renderOffset();}stop();}
    listen(win, "blur", suspend);
    listen(win, "pagehide", suspend);
    listen(doc, "visibilitychange", () => { if (doc.visibilityState === "hidden") suspend(); });
    listen(win, "resize", measure);
    listen(win, "pageshow", () => { sync(); measure(); });
    const resizeObserver = typeof win.ResizeObserver === "function" ? new win.ResizeObserver(measure) : null;
    resizeObserver?.observe(stage);
    const onMotionChange = () => {
      if(cinematic&&motion.matches){if(cinematic.phase==='waiting'){clearFocusTimer();cinematic.phase='press';stage.dataset.cameraCinematic='press';}offset=cinematic.phase==='return'?0:cinematicTarget(cinematic.focus);verticalOffset=clampVertical(cinematic.phase==='return'?0:cinematicVertical(cinematic.focus));stop();if(cinematic.phase==='return')clearCinematic();renderOffset();return;}
      if (motion.matches && tween) requestView(requestedView, { immediate: true });
      else stop();
    };
    if (motion.addEventListener) listen(motion, "change", onMotionChange);
    sync();

    function destroy() {
      if (destroyed) return false;
      stop();
      clearCinematic();
      resizeObserver?.disconnect();
      listeners.splice(0).forEach((remove) => remove());
      // Later-created wager controls are siblings of the portrait, too. Keep
      // them alive if the camera is removed while the wager controller remains.
      Array.from(world.children).forEach((child) => {
        if (!child.hasAttribute("data-camera-wing")) stage.insertBefore(child, world);
      });
      world.remove();
      delete stage.dataset.cameraEnabled;
      delete stage.dataset.cameraView;
      delete stage.dataset.cameraEdge;
      delete stage.dataset.cameraLocked;
      delete doc.body.dataset.portraitCamera;
      for (const property of ["--portrait-camera-offset", "--portrait-camera-vertical-offset", "--portrait-viewport-width", "--portrait-viewport-height", "--portrait-art-width", "--portrait-source-scale", "--portrait-wing-width", "--portrait-world-width", "--portrait-table-edge", "--portrait-table-drop"]) stage.style.removeProperty(property);
      destroyed = true;
      enabled = false;
      return true;
    }

    function snapshot() {
      return { enabled, destroyed, offset, verticalOffset, intent, framePending: raf !== null, animating: Boolean(tween || velocity), velocity, requestedView, cinematic:cinematic?{id:cinematic.id,phase:cinematic.phase,target:cinematicTarget(cinematic.focus)}:null,
        view: stage.dataset.cameraView || "center", reducedMotion: motion.matches, geometry: { ...layout }, tableEdge, tableDrop, dragging: Boolean(gesture?.dragging), framingLocked: stage.dataset.cameraLocked === "1" };
    }
    return Object.freeze({ sync, measure, requestView, stop, destroy, snapshot });
  }
  return Object.freeze({ createController });
});
