(function attachChessServiceSpinePortrait(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessServiceSpinePortrait = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createServiceSpinePortraitModule() {
  "use strict";

  // Service scenes that have an owner-made Spine animation. The PSD canvas rect (skeleton
  // units, origin at the bottom centre) is fitted to cover the portrait window.
  const SCENES = Object.freeze({
    "scene-1": Object.freeze({
      data: "content-assets/service-v1/scene-1/spine/footjob.spine.js",
      frame: Object.freeze({ x: -182.5, y: 0, width: 365, height: 660 }),
      // Steam puffs rising off the stocking soles (percent of the PSD frame).
      steam: Object.freeze([[40, 80], [61, 80], [51, 87], [33, 70], [68, 71]]),
      // [seconds into the loop, feet pressing down] for the stroke SE and impact hearts.
      // Ejaculation when she wins: from the glans, along the shaft.
      climax: Object.freeze({ bone: "penis", along: 1, spread: 16, seed: 0x5eed, pose: Object.freeze(["sync", 0.2667]) }),
      // "sync" = both feet together at the bottom; "unsync" = right foot, then left foot.
      strokes: Object.freeze({
        sync: Object.freeze([Object.freeze([0.2667, Object.freeze(["foot_L", "foot_R"])])]),
        unsync: Object.freeze([Object.freeze([0, Object.freeze(["foot_R"])]), Object.freeze([0.2667, Object.freeze(["foot_L"])])])
      }),
      // Impact point along each foot bone (0 = ankle, 1 = toes).
      impactAlong: 0.5,
      // Wet stroke sample pool (owner 2026-11-22).
      sound: "serviceWet"
    }),
    // Face trampling (owner animation on rig_test_2): she grinds her raised sole on his face.
    "scene-2": Object.freeze({
      data: "content-assets/service-v1/scene-2/spine/trample.spine.js",
      frame: Object.freeze({ x: -182.5, y: 0, width: 365, height: 660 }),
      // One looping animation; the moods only change its speed.
      tracks: Object.freeze({ sync: "idle", unsync: "idle" }),
      // Steam rising off the stocking sole pressed on his face.
      steam: Object.freeze([[19, 62], [12, 64], [24, 58], [15, 69]]),
      // The sole pushes into his face (and his head dips) at the loop start.
      strokes: Object.freeze({ idle: Object.freeze([Object.freeze([0, Object.freeze(["foot_L"])])]) }),
      climax: Object.freeze({ bone: "penis", along: 1, spread: 18, seed: 0x5eed, pose: Object.freeze(["idle", 0]) }),
      impactAlong: 0.6,
      // Her sole grinding on his face: the soft rub SE (owner 2026-11-22: the slap felt wrong), every second press.
      sound: "serviceRub",
      soundEvery: 2
    }),
    // Queen paizuri (owner animation on rig_test4): she squats side-on pressing her chest
    // together while he leans in and thrusts between her breasts.
    "scene-3": Object.freeze({
      data: "content-assets/service-v1/scene-3/spine/paizuri.spine.js",
      frame: Object.freeze({ x: -182.5, y: 0, width: 365, height: 660 }),
      tracks: Object.freeze({ sync: "idle", unsync: "idle" }),
      steam: Object.freeze([[50, 55], [54, 53], [47, 57]]),
      // His hips push in deepest at 0.4 s.
      strokes: Object.freeze({ idle: Object.freeze([Object.freeze([0.4, Object.freeze(["boy_hip"])])]) }),
      // Hidden between her breasts: it shoots up out of her cleavage.
      climax: Object.freeze({ point: Object.freeze([7, 290]), angle: 100, spread: 22, power: 0.8, seed: 0x5eed, pose: Object.freeze(["idle", 0.4]) }),
      impactAlong: 0,
      // His hip bone sits behind the contact; hearts burst between her breasts instead.
      impactOffset: Object.freeze([-55, 33]),
      sound: "serviceWet"
    }),
    // Face-sitting with a foot rub (owner animation on rig_test3): she sits on his face
    // and strokes him with her right sole.
    "scene-4": Object.freeze({
      data: "content-assets/service-v1/scene-4/spine/facesit.spine.js",
      frame: Object.freeze({ x: -182.5, y: 0, width: 365, height: 660 }),
      tracks: Object.freeze({ sync: "idle", unsync: "idle" }),
      // Steam off the sole on him and from under her skirt on his face.
      steam: Object.freeze([[49, 82], [46, 84], [52, 80], [47, 57], [52, 56]]),
      // The sole slides down to the base at the loop start.
      strokes: Object.freeze({ idle: Object.freeze([Object.freeze([0, Object.freeze(["foot_R_step"])])]) }),
      // Pinned under her shoe: it bursts up past the front of the sole.
      climax: Object.freeze({ point: Object.freeze([-2, 64]), angle: 94, spread: 20, seed: 0x5eed, pose: Object.freeze(["idle", 0]) }),
      impactAlong: 0.5,
      // Her sole stroking him: the wet stroke pool like every footjob/handjob/paizuri (owner 2026-11-22).
      sound: "serviceWet",
      // Every second rub only; the loop is short and the SE got grating.
      soundEvery: 2,
      // Owner insert (butt_pov.png): her seat seen from below, cut in now and then between the
      // table/chair backdrop and the main action.
      cutin: Object.freeze({ firstAt: 4, period: 11, fadeIn: 0.45, hold: 3.4, fadeOut: 0.8, opacity: 0.92, parallax: 0.6, overscan: 1.08 })
    }),
    // Stroke mode ("看著她") clips: played by runtime/stroke-mode.js in the normal portrait stage.
    "stroke-boob": Object.freeze({
      data: "content-assets/stroke-mode-v1/boob/boob.spine.js",
      frame: Object.freeze({ x: -500, y: 0, width: 1000, height: 832 }),
      strokes: Object.freeze({
        test_stroke: Object.freeze([
          Object.freeze([0.1667, Object.freeze(["forearm"])]),
          Object.freeze([0.5333, Object.freeze(["forearm"])])
        ])
      }),
      sound: "strokeMode"
    }),
    "stroke-feet": Object.freeze({
      data: "content-assets/stroke-mode-v1/feet/feet.spine.js",
      frame: Object.freeze({ x: -500, y: 0, width: 1000, height: 832 }),
      strokes: Object.freeze({
        test_stroke: Object.freeze([
          Object.freeze([0.2, Object.freeze(["ik_hand_target"])])
        ])
      }),
      sound: "strokeMode"
    }),
    "stroke-ass": Object.freeze({
      data: "content-assets/stroke-mode-v1/ass/ass.spine.js",
      frame: Object.freeze({ x: -500, y: 0, width: 1000, height: 832 }),
      strokes: Object.freeze({
        test_stroke: Object.freeze([
          Object.freeze([0.4333, Object.freeze(["ik_hand_target"])])
        ])
      }),
      sound: "strokeMode"
    })
  });

  // The Spine animation a scene plays for a mood ("sync" / "unsync").
  function trackFor(id, animation) {
    const tracks = SCENES[id] && SCENES[id].tracks;
    return (tracks && tracks[animation]) || animation;
  }
  const RUNTIME_SRC = "vendor/spine-webgl-3.8.js";
  const REACTION_MS = 4200;

  const HEART_LIFE_MS = 1300;
  const HEART_LIMIT = 48;
  // Handheld camera: a slow, non-repeating drift (world units of the PSD frame). The background
  // plane sits farther back, so it moves less than the characters and the scene gains depth.
  const SHAKE_AMPLITUDE = 4.5;
  const BACKGROUND_PARALLAX = 0.3;
  // Interval cut-in: a quick punch-in, a slow mild settle (she sinks a little, breathing), then a
  // fade out. Returns null while the insert is off screen. The insert is drawn overscanned
  // (cutin.overscan) so the sink, drift and camera shake never expose its edges.
  function cutinFrame(cutin, seconds) {
    if (!cutin || !(seconds >= cutin.firstAt)) return null;
    const t = (seconds - cutin.firstAt) % cutin.period, total = cutin.fadeIn + cutin.hold + cutin.fadeOut;
    if (t >= total) return null;
    const ease = (v) => v * v * (3 - 2 * v);
    const alpha = t < cutin.fadeIn ? ease(t / cutin.fadeIn)
      : t < cutin.fadeIn + cutin.hold ? 1 : 1 - ease((t - cutin.fadeIn - cutin.hold) / cutin.fadeOut);
    const settle = ease(Math.min(1, t / (cutin.fadeIn + 0.6)));
    const breath = Math.sin(t * Math.PI * 2 / 1.6);
    return {
      alpha: alpha * cutin.opacity,
      scale: (cutin.overscan || 1) * (1.07 - 0.07 * settle + 0.008 * breath),
      sink: 6 * settle - 2.5 * breath,
      drift: 2.5 * Math.sin(t * 0.9)
    };
  }

  // Procedural ejaculation (owner request 2026-11-19): three spurts like the 11F "Cum" animation
  // (SE at frames 0/10/21 = 0, 0.67, 1.4 s). Each spurt is a rope of particles launched from one
  // point, wobbling while it leaves so it curls, breaking into droplets, then landing and sticking.
  // Units are PSD frame units (y up). Pure state so it can be unit tested.
  const CUM_PULSES = Object.freeze([Object.freeze([0, 1]), Object.freeze([0.667, 0.78]), Object.freeze([1.4, 0.55])]);
  const CUM_TRIGGER = "climaxHerWin.1"; // Legacy public constant.
  const CUM_LINE_INDEX = Object.freeze({ "scene-1": 0, "scene-2": 0, "scene-3": 0, "scene-4": 1 });
  function cumTriggerFor(id, scene) {
    const lines = scene && scene.climaxHerWin;
    const count = Array.isArray(lines) ? lines.filter(line => typeof line === "string" && line).length : null;
    if (count === 0 || CUM_LINE_INDEX[id] === undefined) return "";
    return "climaxHerWin." + (count === null ? CUM_LINE_INDEX[id] : Math.min(CUM_LINE_INDEX[id], count - 1));
  }
  const CUM_GRAVITY = 820;
  const CUM_STEP = 1 / 120;
  const CUM_SLOT_DELAY = 0.45, CUM_SLOT_FADE = 0.5, CUM_HANDOVER = 4;
  // Reveal: the owner's drawing grows out from each landing point (wave speed in frame units/s,
  // reach of one landing), procedural liquid that landed on it soaks away, and whatever no
  // spurt touched fades in at the end through the duplicate *_fill slot.
  const CUM_REVEAL_SPEED = 70, CUM_REVEAL_REACH = 11, CUM_SOAK = 0.35, CUM_FILL_FROM = 2.4, CUM_FILL_SECONDS = 1.2;
  function cumFillAlpha(elapsed, reduced) {
    if (elapsed < 0) return 0;
    const from = reduced ? CUM_SLOT_DELAY : CUM_FILL_FROM;
    return Math.max(0, Math.min(1, (elapsed - from) / CUM_FILL_SECONDS));
  }
  // Owner-drawn residue slot cum_<spurt>_*: hidden, then fades in once that spurt has landed.
  // 11F's Cum animation (#156) flashes its target picture white on every spurt: colour 255/255/255/255,
  // 11 animation frames at 15 fps = 0.73 s, fading out linearly. Same here over the whole portrait.
  const CUM_FLASH_SECONDS = 11 / 15, CUM_FLASH_PEAK = 0.85;
  function cumFlashAlpha(elapsed) {
    let alpha = 0;
    for (const [at] of CUM_PULSES) {
      const t = elapsed - at;
      if (t >= 0 && t < CUM_FLASH_SECONDS) alpha = Math.max(alpha, CUM_FLASH_PEAK * (1 - t / CUM_FLASH_SECONDS));
    }
    return alpha;
  }
  function cumSlotAlpha(spurt, elapsed) {
    if (elapsed < 0) return 0;
    // cum_0_*: one drawing for the whole burst, building up while the three spurts land.
    if (spurt === 0) return Math.max(0, Math.min(1, (elapsed - CUM_SLOT_DELAY) / (CUM_PULSES[CUM_PULSES.length - 1][0] + CUM_SLOT_FADE)));
    const pulse = CUM_PULSES[Math.min(CUM_PULSES.length, spurt) - 1];
    if (!pulse) return 0;
    return Math.max(0, Math.min(1, (elapsed - pulse[0] - CUM_SLOT_DELAY) / CUM_SLOT_FADE));
  }
  const CUM_FLOOR = 4;
  // surface(x, y) -> null (empty air) or { locate() -> [x, y] } for the body part under the
  // point; landed residue then rides that part as it animates. Without surface, it sticks where it lands.
  function createCumBurst(climax, seedValue, surface) {
    let seed = (seedValue >>> 0) || 1;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const ropes = [], drops = [], drips = [];
    let time = 0, fired = 0, pending = 0;
    function emit(rope, origin, dt) {
      const age = rope.age;
      if (age > rope.duration) return;
      const count = Math.max(1, Math.round(dt / 0.004));
      for (let i = 0; i < count; i += 1) {
        const k = Math.min(1, (age + (i / count) * dt) / rope.duration);
        // The angle swings during the spurt, so later parts of the rope curl back over earlier ones.
        const angle = (rope.angle + rope.swing * Math.sin(k * Math.PI * 1.6 + rope.phase)) * Math.PI / 180;
        const speed = rope.speed * (1 - 0.45 * k);
        // Landing height varies smoothly along the rope so it lies down in one piece.
        const land = origin.y + rope.landBase + rope.landSpread * (0.5 + 0.5 * Math.sin(k * Math.PI * 1.3 + rope.phase));
        const point = { x: origin.x, y: origin.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          width: rope.width * (k < 0.15 ? 0.6 + 2.6 * k : 1 - 0.55 * k) * (0.72 + 0.56 * Math.pow(0.5 + 0.5 * Math.sin(k * Math.PI * 9 + rope.phase * 3), 2)), stuck: false, land, age: 0 };
        // Emitted part-way through this frame: catch up so the rope stays evenly spaced.
        move(point, dt * (1 - (i + 1) / count));
        rope.points.push(point);
        if (rand() < 0.05) {
          drops.push({ x: origin.x, y: origin.y, vx: Math.cos(angle) * speed * (0.6 + 0.5 * rand()) + (rand() - 0.5) * 60,
            vy: Math.sin(angle) * speed * (0.6 + 0.5 * rand()), r: 0.8 + rand() * 1.6, stuck: false, land: origin.y + rand() * rope.landSpread, age: 0 });
        }
      }
    }
    function move(p, dt) {
      p.age += dt;
      if (p.stuck) {
        const sliding = p.age < p.stuckAt + 1.6;
        if (p.anchor) {
          if (sliding) p.slide += 5 * dt;
          const at = p.anchor.locate();
          if (at) { p.x = at[0]; p.y = at[1] - p.slide; }
        } else if (sliding) p.y -= 5 * dt;
        return;
      }
      p.vy -= CUM_GRAVITY * dt; p.vx *= 1 - 0.35 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.vy < 0 && p.y <= p.land) {
        // Only land on her/him: over empty air it keeps falling until it hits a body or the floor.
        const anchor = surface ? surface(p.x, p.y) : null;
        if (surface && !anchor && p.y > CUM_FLOOR) return;
        if (!surface) p.y = p.land;
        p.y = Math.max(p.y, CUM_FLOOR);
        p.stuck = true; p.stuckAt = p.age; p.anchor = anchor; p.slide = 0;
        if (anchor) { const at = anchor.locate(); if (at) p.slide = at[1] - p.y; }
        // Residue stage: a few landed blobs hang a drip that stretches under gravity and lets go.
        if (p.width && p.width > 2.4 && rand() < 0.035) {
          drips.push({ host: p, x: p.x, y: p.y, len: 0, max: 5 + rand() * 11, rate: 9 + rand() * 9, r: p.width * 0.42, dropped: false });
        }
      }
    }
    function stepDrips(dt) {
      for (const d of drips) {
        if (d.dropped) { d.len = Math.max(0, d.len - 30 * dt); continue; }
        d.x = d.host.x; d.y = d.host.y; d.len += d.rate * dt * (0.4 + d.len / d.max);
        if (d.len >= d.max) {
          d.dropped = true;
          drops.push({ x: d.x, y: d.y - d.len, vx: 0, vy: -20, r: d.r * 0.9, stuck: false, land: d.y - d.len - 18 - rand() * 30, age: 0 });
        }
      }
    }
    // Liquid strands are viscous and ropy: neighbours share velocity (so the rope moves as one
    // smooth curve instead of zigzagging), and once part of it has landed the rest cannot stretch
    // much further, so it drapes and hangs from where it stuck instead of landing piece by piece.
    function viscous(rope, dt) {
      const points = rope.points;
      if (!rope.touched && points.some((p) => p.stuck)) rope.touched = true;
      for (let i = 1; i < points.length - 1; i += 1) {
        const p = points[i], a = points[i - 1], b = points[i + 1];
        if (p.stuck || a.stuck || b.stuck) continue;
        const mix = Math.min(1, 6 * dt);
        p.vx += ((a.vx + b.vx) / 2 - p.vx) * mix; p.vy += ((a.vy + b.vy) / 2 - p.vy) * mix;
      }
      if (!rope.touched) return;
      for (let i = 1; i < points.length; i += 1) {
        const p = points[i];
        if (p.rest === undefined) { const d = Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y); p.rest = d > 26 ? Infinity : Math.max(1.5, d) * 1.1; }
      }
      for (let pass = 0; pass < 3; pass += 1) {
        for (let i = 1; i < points.length; i += 1) {
          const a = points[i - 1], b = points[i];
          if (a.stuck && b.stuck) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d <= b.rest || !d) continue;
          const excess = (d - b.rest) / d;
          const wa = a.stuck ? 0 : b.stuck ? 1 : 0.5, wb = 1 - wa;
          a.x += dx * excess * wa; a.y += dy * excess * wa; b.x -= dx * excess * wb; b.y -= dy * excess * wb;
          if (!a.stuck) { a.vx *= 0.985; a.vy *= 0.985; }
          if (!b.stuck) { b.vx *= 0.985; b.vy *= 0.985; }
        }
      }
    }
    return {
      // Fixed sub-steps so the same seed draws the same trail whatever the frame rate.
      step(frameSeconds, origin) {
        pending += frameSeconds;
        while (pending >= CUM_STEP - 1e-9) { pending -= CUM_STEP; substep(CUM_STEP, origin); }
        return fired;
      },
      ropes, drops, drips,
      get time() { return time; },
      get fired() { return fired; }
    };
    function substep(dt, origin) {
      time += dt;
      while (fired < CUM_PULSES.length && time >= CUM_PULSES[fired][0]) {
        const power = CUM_PULSES[fired][1] * (climax.power || 1);
        ropes.push({ age: 0, duration: 0.16 + 0.06 * power, angle: origin.angle + (rand() - 0.5) * (climax.spread || 16),
          swing: 9 + rand() * 12, phase: rand() * Math.PI * 2, speed: 430 + 260 * power, width: 4.6 + 2.6 * power,
          landBase: 0 + 40 * power, landSpread: 60 + 140 * power, points: [] });
        fired += 1;
      }
      for (const rope of ropes) { rope.points.forEach((p) => move(p, dt)); emit(rope, origin, dt); rope.age += dt; viscous(rope, dt); }
      drops.forEach((d) => move(d, dt));
      stepDrips(dt);
    }
  }

  // Liquid look (2D "metaball" technique): every rope segment, drop and drip adds a soft dome to
  // a height field; a threshold gives one smooth merged body, and the field's slope gives a
  // surface normal for milky diffuse shading, a wet specular streak, thin translucent edges and a
  // small contact shadow. Pure function -> RGBA bytes (not premultiplied), testable without a DOM.
  const CUM_LIGHT = (() => { const l = [-0.45, -0.7, 0.55], n = Math.hypot(...l); return l.map((v) => v / n); })();
  const CUM_HALF = (() => { const h = [CUM_LIGHT[0], CUM_LIGHT[1], CUM_LIGHT[2] + 1], n = Math.hypot(...h); return h.map((v) => v / n); })();
  function renderCumField(burst, frame, fieldWidth, previous) {
    const width = Math.max(8, Math.round(fieldWidth)), scale = width / frame.width, height = Math.max(8, Math.round(frame.height * scale));
    const reuse = previous && previous.width === width && previous.height === height;
    const field = reuse ? previous.field : new Float32Array(width * height);
    const data = reuse ? previous.data : new Uint8ClampedArray(width * height * 4);
    field.fill(0); data.fill(0);
    let minX = width, minY = height, maxX = -1, maxY = -1;
    const fx = (v) => (v - frame.x) * scale, fy = (v) => (frame.y + frame.height - v) * scale;
    // Influence radius so the visible edge (field 0.25) sits at the given diameter.
    const reach = (diameter) => Math.max(0.9, diameter * 0.5 * scale * 1.414);
    function capsule(ax, ay, ar, bx, by, br) {
      const x0 = Math.max(0, Math.floor(Math.min(ax - ar, bx - br))), x1 = Math.min(width - 1, Math.ceil(Math.max(ax + ar, bx + br)));
      const y0 = Math.max(0, Math.floor(Math.min(ay - ar, by - br))), y1 = Math.min(height - 1, Math.ceil(Math.max(ay + ar, by + br)));
      if (x0 > x1 || y0 > y1) return;
      minX = Math.min(minX, x0); minY = Math.min(minY, y0); maxX = Math.max(maxX, x1); maxY = Math.max(maxY, y1);
      const dx = bx - ax, dy = by - ay, length2 = dx * dx + dy * dy;
      for (let py = y0; py <= y1; py += 1) {
        for (let px = x0; px <= x1; px += 1) {
          const qx = px + 0.5, qy = py + 0.5;
          const t = length2 ? Math.max(0, Math.min(1, ((qx - ax) * dx + (qy - ay) * dy) / length2)) : 0;
          const r = ar + (br - ar) * t, ex = qx - ax - dx * t, ey = qy - ay - dy * t;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q >= 1) continue;
          const k = (1 - q) * (1 - q), i = py * width + px;
          // max(): a rope is one smooth tube, no beads where its segments overlap.
          if (k > field[i]) field[i] = k;
        }
      }
    }
    // Liquid that landed on the owner's drawing soaks into it (the drawing takes over there).
    const soak = (p) => (p.absorbAt === undefined ? 1 : Math.max(0, 1 - (burst.time - p.absorbAt) / CUM_SOAK));
    const spread = (p) => p.width * soak(p) * (p.stuck ? 1 + 0.7 * Math.min(1, (p.age - p.stuckAt) / 0.3) : 1);
    for (const rope of burst.ropes) {
      const points = rope.points;
      for (let i = 0; i < points.length; i += 1) {
        const b = points[i];
        if (soak(b) <= 0.04) continue;
        const rb = reach(spread(b)), a = i ? points[i - 1] : null;
        if (a && soak(a) > 0.04 && Math.hypot(a.x - b.x, a.y - b.y) <= 26) capsule(fx(a.x), fy(a.y), reach(spread(a)), fx(b.x), fy(b.y), rb);
        else capsule(fx(b.x), fy(b.y), rb, fx(b.x), fy(b.y), rb);
      }
    }
    for (const d of burst.drops) { if (soak(d) <= 0.04) continue; const r = reach(d.r * 2 * soak(d)); capsule(fx(d.x), fy(d.y), r, fx(d.x), fy(d.y), r); }
    for (const d of burst.drips || []) {
      if (d.len < 0.5 || (d.host && soak(d.host) <= 0.04)) continue;
      const r = reach(d.r * 1.1);
      capsule(fx(d.x), fy(d.y), r, fx(d.x), fy(d.y - d.len), d.dropped ? r * 0.6 : r * 1.25);
    }
    if (maxX < 0) return { width, height, field, data, pixels: 0 };
    const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const [lx, ly, lz] = CUM_LIGHT, [hx, hy, hz] = CUM_HALF;
    let pixels = 0;
    const sx0 = Math.max(1, minX - 1), sx1 = Math.min(width - 2, maxX + 3), sy0 = Math.max(1, minY - 1), sy1 = Math.min(height - 2, maxY + 4);
    for (let py = sy0; py <= sy1; py += 1) {
      for (let px = sx0; px <= sx1; px += 1) {
        const i = py * width + px, f = field[i];
        // Contact shadow: the liquid above-left of this pixel (light comes from the upper left).
        const shadowAt = Math.max(0, py - 2) * width + Math.max(0, px - 1);
        const shadow = smooth(0.18, 0.5, field[shadowAt]) * 0.2;
        const body = smooth(0.2, 0.32, f);
        if (body <= 0 && shadow <= 0) continue;
        let r = 0, g = 0, b = 0, alpha = 0;
        if (body > 0) {
          const gx = field[i + 1] - field[i - 1], gy = field[i + width] - field[i - width];
          let nx = -gx * 2.2, ny = -gy * 2.2, nz = 1;
          const n = Math.hypot(nx, ny, nz); nx /= n; ny /= n; nz /= n;
          const diffuse = Math.max(0, nx * lx + ny * ly + nz * lz);
          const facing = Math.max(0, nx * hx + ny * hy + nz * hz);
          const specular = Math.pow(facing, 70) * 0.85;
          // Thin edges are translucent and a touch cooler; the thick core is milky and opaque.
          const thick = smooth(0.25, 0.75, f);
          const shade = 0.88 + 0.12 * diffuse;
          r = 238 * shade + 10 * thick + specular * 255;
          g = 236 * shade + 9 * thick + specular * 255;
          b = 224 * shade + 6 * thick + specular * 255;
          alpha = body * (0.74 + 0.24 * thick + 0.3 * specular);
          alpha = Math.min(1, alpha);
        }
        // Liquid over its own shadow.
        const outAlpha = alpha + shadow * (1 - alpha);
        if (outAlpha <= 0) continue;
        const k = i * 4;
        data[k] = (r * alpha + 40 * shadow * (1 - alpha)) / outAlpha;
        data[k + 1] = (g * alpha + 28 * shadow * (1 - alpha)) / outAlpha;
        data[k + 2] = (b * alpha + 32 * shadow * (1 - alpha)) / outAlpha;
        data[k + 3] = outAlpha * 255;
        pixels += 1;
      }
    }
    return { width, height, field, data, pixels };
  }

  function cameraShake(seconds) {
    const tau = Math.PI * 2;
    return [
      SHAKE_AMPLITUDE * (0.55 * Math.sin(tau * 0.13 * seconds) + 0.3 * Math.sin(tau * 0.31 * seconds + 1.7) + 0.15 * Math.sin(tau * 0.71 * seconds + 0.4)),
      SHAKE_AMPLITUDE * 0.8 * (0.55 * Math.sin(tau * 0.11 * seconds + 2.1) + 0.3 * Math.sin(tau * 0.27 * seconds + 0.6) + 0.15 * Math.sin(tau * 0.63 * seconds + 2.9))
    ];
  }

  // Stroke marks ([time, feet]) crossed when a looping track advances from t0 to t1 (seconds).
  // Typical start latency of an HTML media element sound (measured ~45-70 ms in Chromium).
  const SOUND_LEAD_SECONDS = 0.06;

  function strokesCrossed(marks, duration, t0, t1) {
    const hits = [];
    if (!marks || !marks.length || !(duration > 0) || !(t1 > t0)) return hits;
    for (let cycle = Math.floor(t0 / duration); cycle <= Math.floor(t1 / duration); cycle += 1) {
      for (const mark of marks) {
        const at = cycle * duration + mark[0];
        if (at > t0 && at <= t1) hits.push(mark);
      }
    }
    return hits;
  }

  // Where the stroke window opens this frame. A track entry seen for the first time starts at
  // time 0, so open just before 0 to let a mark at 0 fire on the first loop; a paused track
  // (timeScale 0) stays silent.
  const STROKE_EPSILON = 1e-6;
  function strokeStart(sameEntry, lastTime, trackTime, paused) {
    if (sameEntry) return lastTime;
    return paused ? trackTime : Math.min(trackTime, 0) - STROKE_EPSILON;
  }

  // Owner animations: "unsync" = alternating feet (teasing), "sync" = both feet together.
  function moodFor(service, reaction, now) {
    if (!service || !service.active) return null;
    if (service.finishing) {
      const outro = String(service.pacedLine || "").startsWith("outro");
      if (outro) return { animation: "unsync", speed: 0.45, key: "outro" };
      return { animation: "sync", speed: 1.55, key: "climax" };
    }
    if (service.pacing === "intro") return { animation: "unsync", speed: 0.7, key: "intro" };
    if (reaction && reaction.until > now) return reaction.mood;
    return { animation: "unsync", speed: 1, key: "idle" };
  }

  function reactionMood(kind) {
    if (kind === "follow") return { animation: "sync", speed: 1.15, key: "reward" };
    if (kind === "ignore") return { animation: "unsync", speed: 1.45, key: "punish" };
    if (kind === "her-check" || kind === "her-capture") return { animation: "sync", speed: 1.3, key: "pressure" };
    if (kind === "check" || kind === "capture") return { animation: "unsync", speed: 0.6, key: "flustered" };
    return null;
  }

  function createPresenter(options = {}) {
    const documentLike = options.document || (typeof document !== "undefined" ? document : null);
    const view = options.window || (typeof window !== "undefined" ? window : null);
    const host = options.host || null;
    const windowNode = options.windowNode || null;
    const prefersReducedMotion = options.prefersReducedMotion || (() => false);
    const now = options.now || (() => Date.now());
    const onStroke = typeof options.onStroke === "function" ? options.onStroke : null;
    // Told once per burst, when the first spurt fires, so the board can take the same shot.
    const onCum = typeof options.onCum === "function" ? options.onCum : null;
    let strokeEntry = null, strokeTime = 0, strokeCount = 0, soundCount = 0, heartSeed = 7;
    let steam = null, steamBox = "";
    let canvas = null, gl = null, renderer = null, skeleton = null, animationState = null, frame = null;
    let background = null, cutinTexture = null, shakeClock = 0, cutinColor = null;
    let cum = null, cumCanvas = null, cumLayer = null, cumFlash = null, cumImage = null, cumPixels = null, cumAlpha = null, cumHits = [], cumSlots = [], cumElapsed = -1, cumField = "", cumTimers = [], cumCues = 0, cumClears = 0;
    let cueOwner = "", pendingCum = false, consumedCum = false, remainingCues = 0;
    let loadedScene = null, loading = null, failed = new Set();
    let sceneId = null, mood = null, reaction = null, lastMove = -1, lastKind = "", lastTime = 0;

    function loadScript(src) {
      return new Promise((resolve, reject) => {
        const existing = documentLike.querySelector(`script[data-service-spine-src="${src}"]`);
        if (existing && existing.dataset.loaded === "1") { resolve(); return; }
        const script = existing || documentLike.createElement("script");
        script.addEventListener("load", () => { script.dataset.loaded = "1"; resolve(); }, { once: true });
        script.addEventListener("error", () => reject(new Error("load " + src)), { once: true });
        if (!existing) { script.src = src; script.dataset.serviceSpineSrc = src; documentLike.head.append(script); }
      });
    }

    function loadImage(src) {
      return new Promise((resolve, reject) => {
        const image = new view.Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("texture"));
        image.src = src;
      });
    }

    // The skeleton atlases are premultiplied; premultiply the backdrop the same way so its
    // transparent edges blend without a light fringe.
    function premultiplied(image) {
      const scratch = documentLike.createElement("canvas");
      scratch.width = image.width; scratch.height = image.height;
      const context = scratch.getContext("2d");
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, image.width, image.height);
      const d = pixels.data;
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3] / 255;
        d[i] = Math.round(d[i] * a); d[i + 1] = Math.round(d[i + 1] * a); d[i + 2] = Math.round(d[i + 2] * a);
      }
      return pixels;
    }

    async function ensureScene(id) {
      if (loadedScene === id && skeleton) return true;
      if (failed.has(id) || !SCENES[id] || !host) return false;
      if (loading) { await loading; return ensureScene(id); }
      loading = (async () => {
        if (!view.spine?.webgl) await loadScript(RUNTIME_SRC);
        if (!view.ChessServiceSpineData?.[id]) await loadScript(SCENES[id].data);
        const data = view.ChessServiceSpineData[id];
        const spine = view.spine;
        if (!canvas) {
          canvas = documentLike.createElement("canvas");
          canvas.className = "service-spine-layer";
          canvas.dataset.testid = "service-spine-portrait";
          canvas.setAttribute("data-testid", "service-spine-portrait");
          canvas.setAttribute("aria-hidden", "true");
          canvas.hidden = true;
          host.append(canvas);
          steam = documentLike.createElement("div");
          steam.className = "service-spine-steam";
          steam.setAttribute("data-testid", "service-spine-steam");
          steam.setAttribute("aria-hidden", "true");
          steam.hidden = true;
          host.append(steam);
          cumCanvas = documentLike.createElement("canvas");
          cumCanvas.className = "service-spine-cum";
          cumCanvas.setAttribute("data-testid", "service-spine-cum");
          cumCanvas.setAttribute("aria-hidden", "true");
          steam.append(cumCanvas);
          cumFlash = documentLike.createElement("div");
          cumFlash.className = "service-spine-flash";
          cumFlash.setAttribute("data-testid", "service-spine-flash");
          cumFlash.setAttribute("aria-hidden", "true");
          steam.append(cumFlash);
          gl = new spine.webgl.ManagedWebGLRenderingContext(canvas, { alpha: true, premultipliedAlpha: true, antialias: true });
          renderer = new spine.webgl.SceneRenderer(canvas, gl, false);
        }
        const image = await loadImage(data.png);
        cumAlpha = atlasAlpha(image);
        const texture = new spine.webgl.GLTexture(gl, image);
        background = data.background ? new spine.webgl.GLTexture(gl, premultiplied(await loadImage(data.background))) : null;
        cutinTexture = data.cutin && SCENES[id].cutin ? new spine.webgl.GLTexture(gl, premultiplied(await loadImage(data.cutin))) : null;
        if (!cutinColor) cutinColor = new spine.Color(1, 1, 1, 1);
        const atlas = new spine.TextureAtlas(data.atlas, () => texture);
        const json = new spine.SkeletonJson(new spine.AtlasAttachmentLoader(atlas));
        const skeletonData = json.readSkeletonData(data.skeleton);
        skeleton = new spine.Skeleton(skeletonData);
        skeleton.setToSetupPose();
        // Owner-drawn residue: slots named cum_<spurt>_* stay hidden until that spurt lands.
        cumSlots = skeleton.slots.map((slot) => ({ slot, spurt: Number((/^cum_(\d)/.exec(slot.data.name) || [])[1]), fill: /_fill$/.test(slot.data.name) })).filter((entry) => entry.spurt >= 0);
        cumSlots.forEach((entry) => {
          const attachment = entry.slot.getAttachment();
          if (entry.fill || typeof spine === "undefined" || !(attachment instanceof spine.MeshAttachment)) return;
          // The injector writes two triangles per grid cell: [a, b, c, a, c, d].
          const all = Array.from(attachment.triangles), cells = [];
          for (let i = 0; i + 5 < all.length; i += 6) cells.push({ tri: all.slice(i, i + 6), revealAt: Infinity });
          entry.reveal = { attachment, cells, world: new Float32Array(attachment.worldVerticesLength), shown: -1 };
        });
        resetCumReveal();
        const stateData = new spine.AnimationStateData(skeletonData);
        stateData.defaultMix = 0.18;
        animationState = new spine.AnimationState(stateData);
        loadedScene = id;
        mood = null;
        steam.replaceChildren(...[cumCanvas, cumFlash].filter(Boolean));
        clearCum();
        (SCENES[id].steam || []).forEach(([sx, sy], index) => {
          for (let k = 0; k < 2; k += 1) {
            const puff = documentLike.createElement("span");
            puff.className = "service-spine-steam-puff";
            puff.style.setProperty("--steam-x", sx + "%");
            puff.style.setProperty("--steam-y", sy + "%");
            puff.style.setProperty("--steam-delay", (-(index * 0.53 + k * 1.3)).toFixed(2) + "s");
            puff.style.setProperty("--steam-drift", (((index * 37 + k * 23) % 21) - 10) + "%");
            steam.append(puff);
          }
        });
        return true;
      })().catch((error) => {
        failed.add(id);
        if (view.console) view.console.warn("[service-spine]", error);
        return false;
      }).finally(() => { loading = null; });
      return loading;
    }

    function applyMood(next) {
      if (!animationState || !next) return;
      if (!mood || trackFor(loadedScene, mood.animation) !== trackFor(loadedScene, next.animation)) {
        animationState.setAnimation(0, trackFor(loadedScene, next.animation), true);
      }
      if (steam && (!mood || mood.key !== next.key)) steam.dataset.mood = next.key;
      mood = next;
      animationState.timeScale = prefersReducedMotion() ? 0 : next.speed;
    }

    function draw(deltaSeconds) {
      if (!renderer || !skeleton || canvas.hidden) return;
      // Crisp on HiDPI: backing store in device px, camera in CSS px.
      const css = view.getComputedStyle(canvas), cw = parseFloat(css.width) || canvas.clientWidth, ch = parseFloat(css.height) || canvas.clientHeight, dpr = (view.devicePixelRatio || 1) * (view.ChessLayout ? view.ChessLayout.scale : 1);
      if (!cw || !ch) return;
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) { canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); }
      gl.gl.viewport(0, 0, canvas.width, canvas.height);
      renderer.camera.setViewport(cw, ch);
      // The canvas spans the panning camera world; fit the PSD frame to the visible portrait window.
      const { x, y, width, height } = SCENES[loadedScene].frame;
      const c = canvas.getBoundingClientRect(), win = (windowNode && windowNode.getBoundingClientRect()) || c;
      // DOM rects include camera transforms; rendering uses local canvas CSS pixels.
      const sx = c.width / cw || 1, sy = c.height / ch || 1;
      const vx = (win.left - c.left) / sx, vy = (win.top - c.top) / sy;
      const vw = win.width / sx || cw, vh = win.height / sy || ch;
      // Cover with a world-space margin so handheld drift cannot expose the frame edges.
      const scale = Math.max(vw / (width - 2 * SHAKE_AMPLITUDE), vh / (height - 2 * SHAKE_AMPLITUDE));
      shakeClock += deltaSeconds;
      const [shakeX, shakeY] = prefersReducedMotion() ? [0, 0] : cameraShake(shakeClock);
      if (steam) {
        // Steam and hearts ride with the characters.
        steam.style.transform = "translate(" + (-shakeX * scale).toFixed(2) + "px, " + (shakeY * scale).toFixed(2) + "px)";
        // Keep the steam layer on the PSD frame so its puffs sit on the feet.
        const box = [vx + vw / 2 - width * scale / 2, vy + vh / 2 - height * scale / 2, width * scale, height * scale].map(v => v.toFixed(1)).join(",");
        if (box !== steamBox) {
          steamBox = box;
          const [bx, by, bw, bh] = box.split(",");
          Object.assign(steam.style, { left: bx + "px", top: by + "px", width: bw + "px", height: bh + "px" });
        }
      }
      animationState.update(deltaSeconds);
      animationState.apply(skeleton);
      skeleton.updateWorldTransform();
      applyCumSlots(deltaSeconds);
      // After the pose update, so impact hearts sit on this frame's feet.
      emitStrokes();
      if (cum) drawCum(deltaSeconds);
      const baseX = x + width / 2 + (cw / 2 - (vx + vw / 2)) / scale;
      const baseY = y + height / 2 - (ch / 2 - (vy + vh / 2)) / scale;
      renderer.camera.zoom = 1 / scale;
      const context = gl.gl;
      context.clearColor(0, 0, 0, 0);
      context.clear(context.COLOR_BUFFER_BIT);
      if (background) {
        renderer.camera.position.x = baseX + shakeX * BACKGROUND_PARALLAX;
        renderer.camera.position.y = baseY + shakeY * BACKGROUND_PARALLAX;
        renderer.begin();
        renderer.batcher.setBlendMode(context.ONE, context.ONE_MINUS_SRC_ALPHA);
        renderer.drawTexture(background, x, y, width, height);
        renderer.end();
      }
      const cut = cutinTexture && !prefersReducedMotion() ? cutinFrame(SCENES[loadedScene].cutin, shakeClock) : null;
      if (cut && cut.alpha > 0.001) {
        const parallax = SCENES[loadedScene].cutin.parallax;
        renderer.camera.position.x = baseX + shakeX * parallax;
        renderer.camera.position.y = baseY + shakeY * parallax;
        renderer.begin();
        renderer.batcher.setBlendMode(context.ONE, context.ONE_MINUS_SRC_ALPHA);
        // Premultiplied texture: fade every channel together.
        cutinColor.set(cut.alpha, cut.alpha, cut.alpha, cut.alpha);
        const w = width * cut.scale, h = height * cut.scale;
        renderer.drawTexture(cutinTexture, x + (width - w) / 2 + cut.drift, y + (height - h) / 2 - cut.sink, w, h, cutinColor);
        renderer.end();
      }
      renderer.camera.position.x = baseX + shakeX;
      renderer.camera.position.y = baseY + shakeY;
      renderer.begin();
      renderer.drawSkeleton(skeleton, true);
      renderer.end();
    }

    function emitStrokes() {
      const entry = animationState.getCurrent(0);
      if (!entry || !entry.animation) return;
      const paused = !(animationState.timeScale > 0) || !(entry.timeScale > 0);
      const t1 = entry.trackTime, t0 = strokeStart(strokeEntry === entry, strokeTime, t1, paused);
      strokeEntry = entry; strokeTime = t1;
      if (prefersReducedMotion()) return;
      const marks = (SCENES[loadedScene].strokes || {})[entry.animation.name];
      const hits = strokesCrossed(marks, entry.animation.duration, t0, t1);
      // The sound is asked for a little ahead of the impact frame: a media element takes tens of ms to
      // start, so a request on the frame itself lands audibly late.
      const lead = paused ? 0 : SOUND_LEAD_SECONDS * Math.max(0, animationState.timeScale * entry.timeScale);
      const soundHits = lead > 0 ? strokesCrossed(marks, entry.animation.duration, t0 + lead, t1 + lead) : hits;
      // At most one sound and one heart burst per frame, even after a long frame.
      if (hits.length) {
        strokeCount += 1;
        spawnImpactHearts(hits[hits.length - 1][1]);
      }
      if (!soundHits.length) return;
      soundCount += 1;
      const soundEvery = SCENES[loadedScene].soundEvery || 1;
      if (onStroke && (soundCount - 1) % soundEvery === 0) { try { onStroke({ animation: entry.animation.name, feet: soundHits[soundHits.length - 1][1], count: soundCount, sound: SCENES[loadedScene].sound || "serviceStroke" }); } catch (error) { /* audio must never break the portrait */ } }
    }

    // Small pink hearts popping off the sole where each foot presses down.
    function spawnImpactHearts(feet) {
      if (!steam || steam.hidden || !skeleton) return;
      const scene = SCENES[loadedScene], { x, y, width, height } = scene.frame, along = typeof scene.impactAlong === "number" ? scene.impactAlong : 0.5;
      if (steam.querySelectorAll(".service-spine-heart").length >= HEART_LIMIT) return;
      feet.forEach((boneName) => {
        const bone = skeleton.findBone(boneName);
        if (!bone) return;
        const len = (bone.data.length || 0) * along;
        const offset = scene.impactOffset || [0, 0];
        const wx = bone.worldX + bone.a * len + offset[0], wy = bone.worldY + bone.c * len + offset[1];
        const px = (wx - x) / width * 100, py = (y + height - wy) / height * 100;
        for (let i = 0; i < 4; i += 1) {
          heartSeed = (heartSeed * 1103515245 + 12345) & 0x7fffffff;
          const r = heartSeed / 0x7fffffff, r2 = ((heartSeed >> 7) % 1000) / 1000;
          const heart = documentLike.createElement("span");
          heart.className = "service-spine-heart";
          heart.textContent = "\u2665";
          heart.style.setProperty("--heart-x", px.toFixed(2) + "%");
          heart.style.setProperty("--heart-y", py.toFixed(2) + "%");
          heart.style.setProperty("--heart-dx", Math.round((r - 0.5) * 110) + "px");
          heart.style.setProperty("--heart-dy", Math.round(-40 - r2 * 70) + "px");
          heart.style.setProperty("--heart-size", Math.round(14 + r2 * 16) + "px");
          heart.style.setProperty("--heart-spin", Math.round((r - 0.5) * 50) + "deg");
          heart.style.setProperty("--heart-delay", (i * 45) + "ms");
          steam.append(heart);
          view.setTimeout(() => heart.remove(), HEART_LIFE_MS + i * 45);
        }
      });
    }

    function loop(time) {
      frame = null;
      if (!sceneId || !canvas || canvas.hidden || documentLike.visibilityState === "hidden") return;
      const delta = lastTime ? Math.min(0.1, (time - lastTime) / 1000) : 0;
      lastTime = time;
      applyMood(moodFor(currentService, reaction, now()));
      draw(delta);
      if (!prefersReducedMotion()) frame = view.requestAnimationFrame(loop);
    }

    function startLoop() {
      if (frame || !canvas || canvas.hidden) return;
      lastTime = 0;
      frame = view.requestAnimationFrame(loop);
    }

    function stopLoop() {
      if (frame) view.cancelAnimationFrame(frame);
      frame = null;
    }

    let currentService = null;
    function climaxOrigin() {
      const climax = SCENES[loadedScene] && SCENES[loadedScene].climax;
      if (!climax || !skeleton) return null;
      if (climax.point) return { x: climax.point[0], y: climax.point[1], angle: climax.angle };
      const bone = skeleton.findBone(climax.bone);
      if (!bone) return null;
      const len = (bone.data.length || 0) * (climax.along === undefined ? 1 : climax.along);
      const angle = typeof climax.angle === "number" ? climax.angle : Math.atan2(bone.c, bone.a) * 180 / Math.PI;
      return { x: bone.worldX + bone.a * len, y: bone.worldY + bone.c * len, angle };
    }

    // Alpha of the atlas page, to tell a body pixel from the transparent padding of a region.
    function atlasAlpha(image) {
      try {
        const scratch = documentLike.createElement("canvas");
        scratch.width = image.width; scratch.height = image.height;
        const context = scratch.getContext("2d");
        context.drawImage(image, 0, 0);
        return { width: image.width, height: image.height, data: context.getImageData(0, 0, image.width, image.height).data };
      } catch (error) { return null; }
    }

    // World triangles of every visible attachment this frame, front-most first.
    function buildCumHits() {
      cumHits = [];
      if (!skeleton || typeof spine === "undefined") return;
      const order = skeleton.drawOrder;
      for (let index = order.length - 1; index >= 0; index -= 1) {
        const slot = order[index], attachment = slot.getAttachment();
        if (!attachment || /^cum_/.test(slot.data.name) || slot.color.a < 0.2 || slot.bone.active === false) continue;
        let vertices, triangles;
        if (attachment instanceof spine.RegionAttachment) {
          vertices = new Float32Array(8); attachment.computeWorldVertices(slot.bone, vertices, 0, 2); triangles = [0, 1, 2, 2, 3, 0];
        } else if (attachment instanceof spine.MeshAttachment) {
          vertices = new Float32Array(attachment.worldVerticesLength);
          attachment.computeWorldVertices(slot, 0, attachment.worldVerticesLength, vertices, 0, 2); triangles = attachment.triangles;
        } else continue;
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (let i = 0; i < vertices.length; i += 2) { minX = Math.min(minX, vertices[i]); maxX = Math.max(maxX, vertices[i]); minY = Math.min(minY, vertices[i + 1]); maxY = Math.max(maxY, vertices[i + 1]); }
        cumHits.push({ slot, attachment, vertices, triangles, uvs: attachment.uvs, minX, minY, maxX, maxY });
      }
    }

    function cumSurface(x, y) {
      for (const hit of cumHits) {
        if (x < hit.minX || x > hit.maxX || y < hit.minY || y > hit.maxY) continue;
        const { vertices: v, triangles: t, uvs } = hit;
        for (let i = 0; i < t.length; i += 3) {
          const a = t[i] * 2, b = t[i + 1] * 2, c = t[i + 2] * 2;
          const det = (v[b + 1] - v[c + 1]) * (v[a] - v[c]) + (v[c] - v[b]) * (v[a + 1] - v[c + 1]);
          if (!det) continue;
          const l1 = ((v[b + 1] - v[c + 1]) * (x - v[c]) + (v[c] - v[b]) * (y - v[c + 1])) / det;
          const l2 = ((v[c + 1] - v[a + 1]) * (x - v[c]) + (v[a] - v[c]) * (y - v[c + 1])) / det;
          const l3 = 1 - l1 - l2;
          if (l1 < 0 || l2 < 0 || l3 < 0) continue;
          if (cumAlpha && uvs) {
            const u = l1 * uvs[a] + l2 * uvs[b] + l3 * uvs[c], w = l1 * uvs[a + 1] + l2 * uvs[b + 1] + l3 * uvs[c + 1];
            const px = Math.min(cumAlpha.width - 1, Math.max(0, Math.floor(u * cumAlpha.width)));
            const py = Math.min(cumAlpha.height - 1, Math.max(0, Math.floor(w * cumAlpha.height)));
            if (cumAlpha.data[(py * cumAlpha.width + px) * 4 + 3] < 140) continue; // transparent padding
          }
          const { slot, attachment } = hit;
          let last = [x, y];
          return {
            slot: slot.data.name,
            // Re-find this exact spot on the attachment as it moves; hold still if it was swapped out.
            locate() {
              const now = cumHits.find((entry) => entry.slot === slot && entry.attachment === attachment);
              if (now) { const p = now.vertices; last = [l1 * p[a] + l2 * p[b] + l3 * p[c], l1 * p[a + 1] + l2 * p[b + 1] + l3 * p[c + 1]]; }
              return last;
            }
          };
        }
      }
      return null;
    }

    // Owner-drawn residue fades in as each spurt lands.
    function resetCumReveal() {
      cumSlots.forEach(({ reveal }) => {
        if (!reveal) return;
        reveal.cells.forEach((cell) => { cell.revealAt = Infinity; });
        reveal.attachment.triangles = []; reveal.shown = 0;
      });
    }
    // Every newly landed drop of procedural liquid reveals the drawing around it, as a wave.
    function revealCum() {
      const now = cum.time, landed = [];
      for (const rope of cum.ropes) for (const p of rope.points) if (p.stuck && !p.revealed) { p.revealed = true; landed.push(p); }
      for (const p of cum.drops) if (p.stuck && !p.revealed) { p.revealed = true; landed.push(p); }
      cumSlots.forEach(({ slot, reveal }) => {
        if (!reveal) return;
        const { attachment, cells, world } = reveal;
        if (landed.length) {
          attachment.computeWorldVertices(slot, 0, attachment.worldVerticesLength, world, 0, 2);
          for (const p of landed) {
            let near = Infinity;
            for (const cell of cells) {
              const a = cell.tri[0] * 2, c = cell.tri[2] * 2;
              const d = Math.hypot((world[a] + world[c]) / 2 - p.x, (world[a + 1] + world[c + 1]) / 2 - p.y);
              if (d > CUM_REVEAL_REACH) continue;
              near = Math.min(near, d);
              cell.revealAt = Math.min(cell.revealAt, now + d / CUM_REVEAL_SPEED);
            }
            // Landed on the drawing: the procedural drop soaks into it.
            if (near < CUM_REVEAL_REACH * 0.6 && p.absorbAt === undefined) p.absorbAt = now + near / CUM_REVEAL_SPEED;
          }
        }
        let shown = 0;
        for (const cell of cells) if (cell.revealAt <= now) shown += 1;
        if (shown !== reveal.shown) {
          const triangles = [];
          for (const cell of cells) if (cell.revealAt <= now) triangles.push(...cell.tri);
          attachment.triangles = triangles; reveal.shown = shown;
        }
      });
    }
    function applyCumSlots(deltaSeconds) {
      if (cumElapsed >= 0) cumElapsed += deltaSeconds;
      if (cum && cumElapsed >= 0) revealCum();
      const reduced = prefersReducedMotion();
      cumSlots.forEach(({ slot, spurt, fill, reveal }) => {
        slot.color.a = fill ? cumFillAlpha(cumElapsed, reduced) : reveal ? (cumElapsed >= 0 && cum ? 1 : 0) : cumSlotAlpha(spurt, cumElapsed);
      });
      if (cumFlash) {
        // Gentler for reduced motion; still marks each spurt.
        const flash = cumElapsed >= 0 ? cumFlashAlpha(cumElapsed) * (prefersReducedMotion() ? 0.3 : 1) : 0;
        cumFlash.style.opacity = flash ? flash.toFixed(3) : "0";
      }
    }

    function clearCum() {
      remainingCues = 0;
      cum = null;
      cumElapsed = -1;
      resetCumReveal();
      if (cumTimers.length) cumClears += 1;
      cumTimers.forEach((handle) => view.clearTimeout(handle));
      cumTimers = [];
      if (cumCanvas && cumCanvas.getContext) {
        const context = cumCanvas.getContext("2d");
        if (context) context.clearRect(0, 0, cumCanvas.width, cumCanvas.height);
      }
    }

    function startCum() {
      const climax = SCENES[loadedScene] && SCENES[loadedScene].climax;
      if (!climax || !skeleton || !cumCanvas) return false;
      clearCum();
      remainingCues = CUM_PULSES.length;
      // The SE plays on every spurt, even with reduced motion.
      CUM_PULSES.forEach(([at]) => {
        cumTimers.push(view.setTimeout(() => {
          cumCues += 1;
          remainingCues -= 1;
          if (onStroke) { try { onStroke({ animation: "climax", feet: [], count: strokeCount, sound: "serviceCum" }); } catch (error) { /* audio only */ } }
        }, at * 1000));
      });
      cumElapsed = 0;
      if (onCum) { try { onCum({ scene: loadedScene, pulses: CUM_PULSES.map(([at]) => at) }); } catch (error) { /* board only */ } }
      // Always the same trail: snap to the climax pose the owner draws the residue on (the white
      // flash hides the jump) and use the scene's fixed seed.
      if (climax.pose && animationState && skeleton && skeleton.data.findAnimation(climax.pose[0])) {
        const entry = animationState.setAnimation(0, climax.pose[0], true);
        entry.trackTime = climax.pose[1]; entry.mixDuration = 0;
        animationState.apply(skeleton); skeleton.updateWorldTransform();
      }
      if (!prefersReducedMotion()) cum = createCumBurst(climax, climax.seed || 0x5eed, cumSurface);
      return true;
    }

    function drawCum(deltaSeconds) {
      const origin = climaxOrigin();
      if (!origin || !cumCanvas || !cumCanvas.getContext) return;
      buildCumHits();
      cum.step(Math.min(deltaSeconds, 1 / 30), origin);
      const box = cumCanvas.parentNode && cumCanvas.parentNode.getBoundingClientRect ? cumCanvas.parentNode.getBoundingClientRect() : null;
      if (!box || !box.width) return;
      const dpr = (view.devicePixelRatio || 1) * (view.ChessLayout ? view.ChessLayout.scale : 1);
      const w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
      if (cumCanvas.width !== w || cumCanvas.height !== h) { cumCanvas.width = w; cumCanvas.height = h; }
      const { x, y, width, height } = SCENES[loadedScene].frame, s = w / width;
      const px = (p) => (p.x - x) * s, py = (p) => (y + height - p.y) * s;
      const output = cumCanvas.getContext("2d");
      output.clearRect(0, 0, w, h);
      if (!cumLayer && documentLike.createElement) cumLayer = documentLike.createElement("canvas");
      if (!cumLayer || !cumLayer.getContext) return;
      // Shade at about CSS resolution and let the browser smooth the upscale.
      const fieldWidth = Math.max(64, Math.round(Math.min(w, box.width * 1.25, 480)));
      cumImage = renderCumField(cum, SCENES[loadedScene].frame, fieldWidth, cumImage);
      if (cumLayer.width !== cumImage.width || cumLayer.height !== cumImage.height) { cumLayer.width = cumImage.width; cumLayer.height = cumImage.height; cumPixels = null; }
      const context = cumLayer.getContext("2d");
      if (!cumPixels) cumPixels = context.createImageData(cumImage.width, cumImage.height);
      cumPixels.data.set(cumImage.data);
      context.putImageData(cumPixels, 0, 0);
      output.imageSmoothingEnabled = true;
      if ("imageSmoothingQuality" in output) output.imageSmoothingQuality = "high";
      // With owner-drawn residue in the rig, the procedural residue hands over to it.
      output.globalAlpha = (cumSlots.length ? Math.max(0, Math.min(1, (CUM_HANDOVER - cum.time) / 1)) : 1);
      output.drawImage(cumLayer, 0, 0, w, h);
      output.globalAlpha = 1;
    }

    function setVisible(visible) {
      if (!visible) clearCum();
      if (canvas) canvas.hidden = !visible;
      if (steam) steam.hidden = !visible;
      if (documentLike.body) {
        if (visible) documentLike.body.dataset.serviceSpine = sceneId;
        else delete documentLike.body.dataset.serviceSpine;
      }
      if (visible) startLoop(); else stopLoop();
    }

    function flushPendingCum() {
      if (!pendingCum || !currentService || !currentService.active || loadedScene !== sceneId) return;
      if (startCum()) { pendingCum = false; consumedCum = true; }
    }

    function canCompleteEnding(service) {
      sync(service);
      return (!pendingCum || failed.has(sceneId)) && remainingCues === 0
        && (!cum || prefersReducedMotion() || cum.fired === CUM_PULSES.length);
    }

    // Called from the game's render pass with the service-match domain state.
    function sync(service) {
      const owner = service && service.active ? JSON.stringify([service.matchId, service.sceneId]) : "";
      if (cueOwner !== owner) {
        clearCum();
        pendingCum = false; consumedCum = false; cumField = "";
        cueOwner = owner;
      }
      currentService = service || null;
      const wanted = service && service.active && SCENES[service.sceneId] ? service.sceneId : null;
      if (!wanted) {
        pendingCum = false; consumedCum = false; cumField = "";
        if (sceneId) { sceneId = null; reaction = null; lastMove = -1; lastKind = ""; setVisible(false); }
        return;
      }
      // A new player/her move reaction holds its mood for a few seconds.
      const kind = String(service.lastDialogueKind || "");
      const move = Number(service.moveSequence) || 0;
      if ((move !== lastMove || kind !== lastKind) && kind && kind !== "beat") {
        const next = reactionMood(kind);
        if (next) reaction = { mood: next, until: now() + REACTION_MS };
      }
      lastMove = move; lastKind = kind;
      // She won: he comes on her cue line.
      const field = String(service.pacedLine || "");
      if (field !== cumField) {
        cumField = field;
        const scene = options.getScene ? options.getScene(wanted) : null;
        const trigger = cumTriggerFor(wanted, scene);
        if (trigger && !consumedCum && field === trigger) pendingCum = true;
      }
      if (sceneId !== wanted) {
        sceneId = wanted;
        ensureScene(wanted).then((ok) => {
          if (sceneId !== wanted) return;
          setVisible(Boolean(ok));
          if (ok) flushPendingCum();
          if (!ok && options.onFailure) options.onFailure();
          if (ok && prefersReducedMotion()) { applyMood(moodFor(currentService, reaction, now())); draw(0); }
        });
      } else if (loadedScene === wanted && canvas && !canvas.hidden) {
        startLoop();
      }
      flushPendingCum();
    }

    function snapshot() {
      return {
        sceneId, loaded: loadedScene, visible: Boolean(canvas && !canvas.hidden), running: Boolean(frame),
        animation: mood ? mood.animation : null, speed: mood ? mood.speed : null, mood: mood ? mood.key : null, strokes: strokeCount, cum: { fired: cum ? cum.fired : 0, pending: pendingCum, remaining: remainingCues, consumed: consumedCum, cues: cumCues, clears: cumClears, active: Boolean(cum), slots: cumSlots.length, anchored: cum ? cum.ropes.reduce((n, rope) => n + rope.points.filter((p) => p.anchor).length, 0) : 0, floor: cum ? cum.ropes.reduce((n, rope) => n + rope.points.filter((p) => p.stuck && !p.anchor).length, 0) : 0 },
        failed: [...failed]
      };
    }

    if (documentLike) documentLike.addEventListener("visibilitychange", () => {
      if (documentLike.visibilityState === "hidden") stopLoop(); else if (sceneId) startLoop();
    });

    // Debug menu: replay the ejaculation on the scene that is showing now.
    function playCum() {
      if (!sceneId || loadedScene !== sceneId || !skeleton || !SCENES[sceneId].climax) return false;
      startCum();
      return true;
    }

    return Object.freeze({ sync, snapshot, playCum, canCompleteEnding });
  }

  return Object.freeze({ SCENES, createPresenter, moodFor, reactionMood, strokesCrossed, strokeStart, trackFor, cameraShake, cutinFrame, createCumBurst, cumSlotAlpha, cumFillAlpha, cumFlashAlpha, renderCumField, CUM_PULSES, CUM_TRIGGER, cumTriggerFor, CUM_LINE_INDEX, BACKGROUND_PARALLAX, SHAKE_AMPLITUDE });
});
