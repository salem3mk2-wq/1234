(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessWagerPressure = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const MAX_HEARTS = 28;
  const MAX_OVERLAY_PIXELS = 3840 * 2160;
  const clamp = value => Math.max(0, Math.min(1, value));
  function profile({ units, balance, step, peakUnits }) {
    if (!Number.isSafeInteger(units) || units < 1 || !Number.isSafeInteger(balance) || units > balance
      || !Number.isInteger(step) || step < 1 || step > 10) return { units: 0, step: 0, strength: 0, bpm: 0, hearts: 0 };
    const peak = Number.isSafeInteger(peakUnits) && peakUnits > 1 ? peakUnits : 500,
      absolute = clamp(Math.log2(units) / Math.log2(peak)), risk = clamp(units / balance),
      strength = clamp(.72 * Math.pow(absolute, .8) + .28 * Math.pow(risk, 1.7));
    return { units, step, strength, bpm: 64 + 54 * strength, hearts: strength >= .1 ? Math.min(MAX_HEARTS, Math.round(3 + 25 * strength)) : 0 };
  }
  function heartbeat(phase) {
    const attack = clamp(phase / .035);
    const peaks = Math.exp(-Math.pow((phase - .035) / .055, 2)) + .58 * Math.exp(-Math.pow((phase - .195) / .055, 2));
    return attack * attack * (3 - 2 * attack) * peaks;
  }
  function stream(seed = 2193) {
    let value = seed >>> 0;
    return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
  }
  function createController({ document: doc, nodes, onSound }) {
    const win = doc.defaultView;
    if (!win.requestAnimationFrame) return null;
    const canvas = doc.createElement('canvas'), ctx = canvas.getContext('2d');
    if (!ctx) return null;
    canvas.className = 'wager-mind-overlay'; canvas.dataset.testid = 'wager-mind-overlay'; canvas.hidden = true;
    canvas.setAttribute('aria-hidden', 'true'); doc.body.appendChild(canvas);
    const reduced = win.matchMedia('(prefers-reduced-motion: reduce)'), random = stream();
    const particles = Array.from({ length: MAX_HEARTS }, () => ({}));
    let eligible = false, focused = true, dead = false, target = profile({}), strength = 0,
      phase = .22, age = 0, last = null, painted = 0, frame = null, w = 0, h = 0,
      beatCount = 0, paintElapsed = 0;
    function resetParticle(particle, prewarm) {
      const bucket = random(), side = random() < .5 ? -1 : 1;
      particle.size = bucket < .35 ? 9 + random() * 9 : bucket < .78 ? 22 + random() * 18 : 54 + random() * 32;
      particle.outline = bucket > .78 || random() > .65;
      particle.life = 8 + random() * 6;
      particle.age = prewarm ? random() * particle.life : 0;
      particle.x0 = side < 0 ? .03 + random() * .18 : .79 + random() * .18;
      particle.x1 = particle.x0 + side * (.04 + random() * .06);
      particle.x2 = particle.x0 - side * (.08 + random() * .08);
      particle.x3 = clamp(particle.x0 + side * (.02 + random() * .06));
      particle.tilt = (random() - .5) * .4;
      particle.alpha = .34 + random() * .28;
    }
    particles.forEach(particle => resetParticle(particle, true));
    function running() { return eligible && focused && !dead && doc.visibilityState !== 'hidden'; }
    function stopFrame() { if (frame !== null) win.cancelAnimationFrame(frame); frame = null; last = null; }
    function size() {
      w = doc.body.dataset.layoutDesktop === "1" ? 1440 : win.innerWidth; h = doc.body.dataset.layoutDesktop === "1" ? 900 : win.innerHeight;
      const ratio = Math.min((win.devicePixelRatio || 1) * (win.ChessLayout ? win.ChessLayout.scale : 1), Math.sqrt(MAX_OVERLAY_PIXELS / Math.max(1, w * h)));
      canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (running() && reduced.matches) paint(0, 0);
    }
    function heart(x, y, size, tilt, alpha, outline) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(size / 100, size / 100);
      ctx.beginPath(); ctx.moveTo(0, 34);
      ctx.bezierCurveTo(-76, -10, -43, -66, 0, -30);
      ctx.bezierCurveTo(43, -66, 76, -10, 0, 34);
      ctx.globalAlpha = alpha;
      if (outline) { ctx.strokeStyle = '#f5a0ce'; ctx.lineWidth = 2; ctx.stroke(); }
      else { ctx.fillStyle = '#ef6baa'; ctx.fill(); }
      ctx.restore();
    }
    function paint(pulse, dt) {
      ctx.clearRect(0, 0, w, h);
      // Endings retain FX within the scaled portrait stage.
      let bounds = { left: 0, top: 0, width: w, height: h };
      const endingStage = doc.body.dataset.endingScene && nodes.stage;
      ctx.save();
      if (endingStage) {
        bounds = win.ChessLayout ? win.ChessLayout.rect(endingStage) : endingStage.getBoundingClientRect();
        ctx.beginPath(); ctx.rect(bounds.left, bounds.top, bounds.width, bounds.height); ctx.clip();
      }
      const reducedMode = reduced.matches, visual = reducedMode ? Math.min(.22, target.strength) : strength,
        gradient = ctx.createRadialGradient(w * .5, h * .45, Math.min(w, h) * .18, w * .5, h * .45, Math.hypot(w, h) * .55);
      gradient.addColorStop(0, 'rgba(72,8,45,0)');
      gradient.addColorStop(.58, `rgba(139,26,88,${visual * .035})`);
      gradient.addColorStop(.83, `rgba(139,26,88,${visual * (.10 + pulse * .06)})`);
      gradient.addColorStop(1, `rgba(148,27,80,${visual * (.19 + pulse * .13)})`);
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
      if (!reducedMode) {
        const count = Math.min(MAX_HEARTS, Math.round(target.hearts * clamp(strength / Math.max(.01, target.strength))));
        for (let index = 0; index < count; index++) {
          const p = particles[index]; p.age += dt;
          if (p.age >= p.life) resetParticle(p, false);
          const t = clamp(p.age / p.life), u = 1 - t,
            x = (u * u * u * p.x0 + 3 * u * u * t * p.x1 + 3 * u * t * t * p.x2 + t * t * t * p.x3) * bounds.width + bounds.left,
            y = bounds.top + bounds.height * (1.06 - t * 1.2), fade = Math.min(1, t / .12, (1 - t) / .16),
            size = p.size * Math.max(.55, Math.min(1, w / 1280, h / 800)) * (1 + pulse * .13);
          heart(x, y, size, p.tilt + Math.sin(age + index) * .08, fade * p.alpha * strength * (.62 + pulse * .38), p.outline);
        }
      }
      ctx.restore();
      // Keep the stable amount and confirm button readable through FX.
      const controls = (nodes.inputRow || nodes.form)?.getBoundingClientRect();
      if (controls) { const r = win.ChessLayout ? win.ChessLayout.rect(nodes.inputRow || nodes.form) : controls; ctx.clearRect(r.left - 5, r.top - 4, r.width + 10, r.height + 8); }
    }
    function schedule() { if (frame === null && running() && !reduced.matches) frame = win.requestAnimationFrame(tick); }
    function tick(time) {
      frame = null;
      if (!running() || reduced.matches) return;
      const dt = last === null ? 0 : Math.min(.05, Math.max(0, (time - last) / 1000)); last = time;
      strength += (target.strength - strength) * (1 - Math.exp(-dt / .26));
      age += dt; paintElapsed += dt;
      const before = phase; phase = (phase + dt * target.bpm / 60) % 1;
      if (phase < before && strength > .14) {
        beatCount++;
        try { if (typeof onSound === 'function') onSound('wagerHeartbeat', { intensity: strength, bpm: target.bpm }); } catch (_error) { /* Cosmetic only. */ }
      }
      if (time - painted >= 32 || painted === 0) {
        painted = time;
        paint(heartbeat(phase), paintElapsed); paintElapsed = 0;
      }
      schedule();
    }
    function present() {
      stopFrame();
      paintElapsed = 0;
      canvas.hidden = !running();
      canvas.dataset.motion = reduced.matches ? 'reduced' : 'full';
      if (!running()) ctx.clearRect(0, 0, w, h);
      else if (reduced.matches) paint(0, 0);
      else schedule();
    }
    function sync(config) {
      if (dead) return;
      target = config.active ? profile(config) : profile({});
      const next = Boolean(config.active && target.strength > .025);
      if (next === eligible) { if (running() && reduced.matches) paint(0, 0); return; }
      eligible = next;
      if (!eligible) { strength = 0; phase = .22; }
      present();
    }
    function visibility() { present(); }
    function blur() { focused = false; present(); }
    function focus() { focused = true; present(); }
    doc.addEventListener('visibilitychange', visibility); win.addEventListener('blur', blur); win.addEventListener('focus', focus); win.addEventListener('resize', size);
    reduced.addEventListener?.('change', present); size();
    return Object.freeze({ sync,
      snapshot: () => ({ active: running(), eligible, units: target.units, step: target.step, intensity: strength, target: target.strength,
        bpm: target.bpm, hearts: reduced.matches ? 0 : target.hearts, maxHearts: MAX_HEARTS, beats: beatCount, reducedMotion: reduced.matches, framePending: frame !== null }),
      destroy() {
        if (dead) return;
        dead = true; eligible = false; stopFrame(); canvas.remove();
        doc.removeEventListener('visibilitychange', visibility); win.removeEventListener('blur', blur); win.removeEventListener('focus', focus); win.removeEventListener('resize', size);
        reduced.removeEventListener?.('change', present);
      }
    });
  }
  return Object.freeze({ MAX_HEARTS, profile, heartbeat, stream, createController });
});
