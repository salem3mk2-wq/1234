(function (root, factory) {
  "use strict";
  const { visualBanknotes } = typeof module === "object" && module.exports
    ? require("./wager-presentation.js") : root.ChessWagerPresentation;
  const api = factory(visualBanknotes);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessWagerHandoff = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (visualBanknotes) {
  "use strict";
  const ASSETS = Object.freeze({
    base: "content-assets/wager-handoff-v1/base.png",
    money: "content-assets/wager-handoff-v1/money.png",
    finger: "content-assets/wager-handoff-v1/finger.png"
  });
  const LAYOUT = Object.freeze({ width: 1000, height: 832, x: 513, y: 589, billWidth: 268, billHeight: 295, fingerX: 550, fingerY: 548, stepY: 1 });
  const MAX_VISIBLE = 40, RELEASE_MS = 600;
  function visibleCount(units) { return Math.min(MAX_VISIBLE, visualBanknotes(units)); }
  function billPlacement(index) { return { x: LAYOUT.x, y: LAYOUT.y + Math.max(0, Math.min(MAX_VISIBLE - 1, Math.floor(Number(index) || 0))) * LAYOUT.stepY }; }
  function createRenderer({ document: doc }) {
    const canvas = doc.createElement('canvas'), context = canvas.getContext('2d'), images = {}, loaded = new Set(), errors = [];
    canvas.width = LAYOUT.width; canvas.height = LAYOUT.height;
    let units = 0, opacity = 1, renderedKey = '', destroyed = false;
    function render(amount, alpha = 1) {
      if (destroyed) return;
      units = Number.isSafeInteger(amount) && amount > 0 ? amount : 0;
      opacity = Math.max(0, Math.min(1, Number.isFinite(alpha) ? alpha : 1));
      const count = visibleCount(units), key = count + ':' + opacity;
      if (loaded.size !== 3 || key === renderedKey) return;
      renderedKey = key;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(images.base, 0, 0);
      context.globalAlpha = opacity;
      // Deepest duplicates go underneath; the authored money layer stays on top.
      for (let index = count - 1; index >= 0; index--) {
        const at = billPlacement(index);
        context.drawImage(images.money, at.x, at.y);
      }
      context.globalAlpha = 1;
      context.drawImage(images.finger, LAYOUT.fingerX, LAYOUT.fingerY);
      canvas.dataset.billCount = String(count);
    }
    const ready = Promise.all(Object.entries(ASSETS).map(([name, source]) => new Promise(resolve => {
      const image = doc.createElement('img'); images[name] = image;
      image.onload = () => { if (!destroyed) { loaded.add(name); render(units, opacity); } resolve(); };
      image.onerror = () => { if (!destroyed) errors.push(name); resolve(); };
      image.src = source;
    })));
    return Object.freeze({ canvas, ready, render,
      snapshot: () => ({ ready: !destroyed && loaded.size === 3, units, count: visibleCount(units), compressed: visualBanknotes(units) > MAX_VISIBLE, stepY: LAYOUT.stepY, errors: [...errors] }),
      destroy() {
        if (destroyed) return;
        destroyed = true;
        for (const image of Object.values(images)) image.onload = image.onerror = null;
        context.clearRect(0, 0, canvas.width, canvas.height);
      }
    });
  }
  function createController({ document: doc, nodes, onSound }) {
    const win = doc.defaultView;
    if (!win.requestAnimationFrame || !nodes.hostPanel || !nodes.scene) return null;
    const renderer = createRenderer({ document: doc }), pose = renderer.canvas,
      flight = doc.createElement('div'), reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
    pose.className = 'wager-handing-pose'; pose.dataset.testid = 'wager-handing-money';
    pose.setAttribute('aria-hidden', 'true'); pose.hidden = true; nodes.scene.appendChild(pose);
    flight.className = 'wager-handoff-flight'; flight.dataset.testid = 'wager-handoff-flight';
    flight.setAttribute('aria-hidden', 'true'); nodes.hostPanel.appendChild(flight);
    let active = null, sheets = [], frame = null, destroyed = false;
    function sound(kind) {
      if (doc.visibilityState === 'hidden') return;
      try { if (typeof onSound === 'function') onSound(kind); } catch (_error) { /* A visual cue cannot affect the payout. */ }
    }
    function clearFlight() {
      if (frame !== null) win.cancelAnimationFrame(frame);
      frame = null;
      for (const sheet of sheets) sheet.remove();
      sheets = [];
    }
    function show(opacity) {
      if (!renderer.snapshot().ready) opacity = 0;
      pose.hidden = opacity <= 0;
      pose.style.opacity = String(opacity);
      nodes.scene.classList.toggle('wager-handing', opacity > 0);
      nodes.scene.style.setProperty('--wager-handoff-body-opacity', String(1 - opacity));
    }
    function cancel() {
      clearFlight(); active = null;
      show(0); nodes.activePot.style.visibility = '';
      renderer.render(0);
      delete pose.dataset.phase;
    }
    function metrics() {
      const panel = (win.ChessLayout ? win.ChessLayout.rect(nodes.hostPanel) : nodes.hostPanel.getBoundingClientRect()), scene = (win.ChessLayout ? win.ChessLayout.rect(nodes.scene) : nodes.scene.getBoundingClientRect()), stage = (win.ChessLayout ? win.ChessLayout.rect(nodes.stage) : nodes.stage.getBoundingClientRect()),
        scale = Math.max(scene.width / 1000, scene.height / 832),
        vertical = parseFloat(win.getComputedStyle(nodes.stage).getPropertyValue('--portrait-camera-vertical-offset')) || 0;
      flight.style.height = Math.max(0, stage.bottom - panel.top) + 'px';
      return { scale, x: scene.left - panel.left + (scene.width - scale * 1000) / 2,
        y: scene.top - panel.top + (scene.height - scale * 832) * .4 - vertical,
        center: (stage.left + stage.right) / 2 - panel.left, travel: Math.max(220, stage.height * .9) };
    }
    function finishRelease() {
      clearFlight();
      if (active) { if (!active.released) sound('paperPlace'); active.released = true; renderer.render(0); }
      show(0);
    }
    function tick(time) {
      frame = null;
      if (destroyed || !active || active.phase !== 'stack') return;
      const t = reduced.matches || doc.visibilityState === 'hidden' ? 1 : Math.min(1, Math.max(0, (time - active.startedAt) / RELEASE_MS)),
        ease = t * t * (3 - 2 * t), m = metrics(), scale = m.scale * (1 + t * .12),
        originalCenter = m.x + (LAYOUT.x + LAYOUT.billWidth / 2) * m.scale;
      renderer.render(active.units, 1 - Math.min(1, t / .2));
      for (let index = sheets.length - 1; index >= 0; index--) {
        const at = billPlacement(index), x = m.x + at.x * m.scale + (m.center - originalCenter) * ease - LAYOUT.billWidth * (scale - m.scale) / 2,
          y = m.y + at.y * m.scale + m.travel * ease;
        sheets[index].style.transform = `matrix(${scale},0,0,${scale},${x},${y})`;
        sheets[index].style.opacity = String(Math.min(1, t / .2));
      }
      show(1 - Math.max(0, (t - .65) / .35));
      if (t === 1) { finishRelease(); return; }
      frame = win.requestAnimationFrame(tick);
    }
    function sync({ phase, id, units, playerWin }) {
      if (destroyed) return;
      if (!playerWin || !['count', 'show', 'stack'].includes(phase) || !visibleCount(units)) { if (active) cancel(); return; }
      const key = String(id || '');
      if (active && active.id === key && active.phase === phase && active.units === units) return;
      clearFlight();
      active = { id: key, phase, units, released: false, startedAt: win.performance.now() };
      pose.dataset.phase = phase;
      nodes.activePot.style.visibility = renderer.snapshot().ready ? 'hidden' : '';
      renderer.render(units); show(1);
      if (phase === 'count') sound('paperMove');
      if (phase === 'stack') {
        sound('paperMove');
        if (!renderer.snapshot().ready || reduced.matches || doc.visibilityState === 'hidden') { finishRelease(); return; }
        // Append deepest first, preserving the same y+1 stack and draw order.
        for (let index = visibleCount(units) - 1; index >= 0; index--) {
          const sheet = doc.createElement('img');
          sheet.className = 'wager-handoff-paper'; sheet.src = ASSETS.money;
          sheet.alt = ''; sheet.draggable = false; sheet.style.opacity = '0';
          flight.appendChild(sheet); sheets[index] = sheet;
        }
        tick(active.startedAt);
      }
    }
    function hidden() { if (doc.visibilityState === 'hidden' && active && active.phase === 'stack') finishRelease(); }
    function motionChanged() { if (reduced.matches && active && active.phase === 'stack') finishRelease(); }
    doc.addEventListener('visibilitychange', hidden);
    reduced.addEventListener?.('change', motionChanged);
    renderer.ready.then(() => {
      if (!destroyed && active && active.phase !== 'stack') {
        if (renderer.snapshot().ready) nodes.activePot.style.visibility = 'hidden';
        show(1);
      }
    });
    return Object.freeze({ sync, cancel,
      snapshot: () => ({ ...renderer.snapshot(), active: Boolean(active), payoutUnits: active?.units || 0, phase: active?.phase || '', id: active?.id || '', released: Boolean(active?.released), visibleSheets: sheets.length, framePending: frame !== null }),
      destroy() {
        if (destroyed) return;
        cancel(); destroyed = true; renderer.destroy();
        doc.removeEventListener('visibilitychange', hidden);
        reduced.removeEventListener?.('change', motionChanged);
        pose.remove(); flight.remove();
        nodes.scene.style.removeProperty('--wager-handoff-body-opacity');
      }
    });
  }
  return Object.freeze({ ASSETS, LAYOUT, MAX_VISIBLE, RELEASE_MS, visibleCount, billPlacement, createRenderer, createController });
});
