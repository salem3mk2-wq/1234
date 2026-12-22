(function attachChessBoardCumSim(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessBoardCumSim = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createBoardCumSimModule() {
  "use strict";

  // Liquid in the air over the board while the owner's drawn stain lands (owner request 2026-11-21).
  // The ground reveal is the pre-rendered shot (board_cum_stain_shot*.webp); this adds what flies:
  // one stream per spurt arcing from the shot origin to where the reveal is landing right now,
  // swinging a little as it goes, a tail that lets go and falls when the spurt ends, and droplets
  // that fly off the landing point, splat and soak into the drawing. Everything is a pure function
  // of time (image pixels, y down), so the same shot always looks the same and is unit testable.
  const LIFT = 0.55;          // screen rise per unit of height (the board is seen from the player's seat)
  const ORIGIN_HEIGHT = 70;   // the stream leaves above the board edge
  const ARC = 0.2;            // peak height as a share of the throw length
  const TAIL_SECONDS = 0.16;  // a finished stream's tail falls onto the board
  const DROP_GRAVITY = 2600;  // px/s^2 for droplet height
  const SOAK_SECONDS = 0.4;   // landed droplets sink into the drawing
  const SEGMENT = 16;         // px between stream points (renderCumField joins points <= 26 apart)

  function branchSamples(branch) {
    const out = [];
    for (let i = 0; i + 3 < branch.pts.length; i += 4) out.push({ x: branch.pts[i], y: branch.pts[i + 1], d: branch.pts[i + 2], r: branch.pts[i + 3] });
    return out;
  }

  function createModel(data, variant, seedValue) {
    const spurts = (data.spurts && data.spurts[variant]) || data.spurts.cutin;
    const speed = data.speed;
    let seed = (seedValue >>> 0) || 0x5eed;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const branches = data.branches.map((branch) => {
      const samples = branchSamples(branch);
      const start = spurts[branch.spurt] || 0;
      samples.forEach((s) => { s.t = start + s.d / speed; });
      return { spurt: branch.spurt, lead: Boolean(branch.lead), air: branch.air || 0, start, samples };
    });
    // Streams: the lead branch of each piece of the drawing; a piece that starts away from the
    // origin is reached through the air first.
    const streams = branches.filter((b) => b.lead && b.samples.length).map((b) => ({
      spurt: b.spurt, start: b.start, samples: b.samples, end: b.samples[b.samples.length - 1].t,
      swing: 18 + rand() * 22, phase: rand() * Math.PI * 2,
      // A thrown rope is never straight: it bows to one side and the bow drifts as it lands.
      bow: (rand() < 0.5 ? -1 : 1) * (0.07 + rand() * 0.08)
    }));
    // Droplets thrown off where the liquid lands, on every branch.
    const drops = [];
    for (const b of branches) {
      b.samples.forEach((s, index) => {
        if (index % 2 || rand() > 0.55) return;
        const angle = rand() * Math.PI * 2, push = 60 + rand() * 260;
        const vz = 260 + rand() * 420;
        drops.push({ born: s.t, x: s.x, y: s.y, vx: Math.cos(angle) * push, vy: Math.sin(angle) * push,
          vz, r: 5 + rand() * Math.min(14, 4 + s.r * 0.4), flight: (2 * vz) / DROP_GRAVITY });
      });
    }
    const last = Math.max(...streams.map((s) => s.end), ...drops.map((d) => d.born + d.flight));
    return { origin: { x: data.origin[0], y: data.origin[1] }, width: data.width, height: data.height, streams, drops,
      duration: last + TAIL_SECONDS + SOAK_SECONDS };
  }

  // Where a stream is landing at time t: walks the samples (and the air gap before a detached piece).
  function landingPoint(model, stream, t) {
    const samples = stream.samples;
    const first = samples[0];
    if (t < first.t) {
      const k = first.t > stream.start ? Math.max(0, (t - stream.start) / (first.t - stream.start)) : 1;
      return { x: model.origin.x + (first.x - model.origin.x) * k, y: model.origin.y + (first.y - model.origin.y) * k, r: first.r, airborne: true };
    }
    for (let i = 1; i < samples.length; i += 1) {
      const a = samples[i - 1], b = samples[i];
      if (t <= b.t) {
        const k = b.t > a.t ? (t - a.t) / (b.t - a.t) : 1;
        return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, r: a.r + (b.r - a.r) * k, airborne: false };
      }
    }
    const end = samples[samples.length - 1];
    return { x: end.x, y: end.y, r: end.r, airborne: false };
  }

  // One frame: rope points (screen position + width), their ground shadows, and droplets.
  function frameAt(model, t) {
    const ropes = [], shadows = [], drops = [];
    for (const stream of model.streams) {
      if (t < stream.start || t > stream.end + TAIL_SECONDS) continue;
      const front = landingPoint(model, stream, Math.min(t, stream.end));
      const from = model.origin;
      const length = Math.hypot(front.x - from.x, front.y - from.y);
      if (length < 4) continue;
      // After the spurt the tail lets go: the start of the rope slides down onto the board.
      const tail = t > stream.end ? Math.min(1, (t - stream.end) / TAIL_SECONDS) : 0;
      const steps = Math.max(2, Math.ceil(length / SEGMENT));
      const nx = -(front.y - from.y) / length, ny = (front.x - from.x) / length;
      const points = [], shadow = [];
      const frontWidth = Math.max(30, Math.min(72, front.r * 2));
      for (let i = 0; i <= steps; i += 1) {
        const u = i / steps;
        if (u < tail) continue;
        // Height: leaves above the edge, arcs, comes down at the landing point; a falling tail sags.
        const z = (ORIGIN_HEIGHT * (1 - u) + 4 * ARC * length * u * (1 - u)) * (1 - tail);
        const bow = stream.bow * length * Math.sin(Math.PI * u) * (0.75 + 0.25 * Math.sin(t * 6 + stream.phase));
        const wobble = bow + stream.swing * Math.sin(u * Math.PI * 3.1 + t * 18 + stream.phase) * 4 * u * (1 - u);
        const gx = from.x + (front.x - from.x) * u + nx * wobble, gy = from.y + (front.y - from.y) * u + ny * wobble;
        const width = (44 + (frontWidth - 44) * u) * (0.8 + 0.35 * Math.pow(0.5 + 0.5 * Math.sin(u * 23 + t * 30 + stream.phase), 2));
        points.push({ x: gx, y: gy - z * LIFT, width, z });
        shadow.push({ x: gx, y: gy, width: width * 1.25, z });
      }
      if (points.length > 1) { ropes.push(points); shadows.push(shadow); }
    }
    for (const d of model.drops) {
      const age = t - d.born;
      if (age < 0) continue;
      const flying = age < d.flight;
      const k = Math.min(age, d.flight);
      const x = d.x + d.vx * k, y = d.y + d.vy * k;
      const z = flying ? d.vz * age - 0.5 * DROP_GRAVITY * age * age : 0;
      const soak = flying ? 1 : Math.max(0, 1 - (age - d.flight) / SOAK_SECONDS);
      if (soak <= 0.04) continue;
      drops.push({ x, y: y - z * LIFT, r: d.r * (flying ? 1 : 1.25) * soak, z, gx: x, gy: y });
    }
    return { ropes, shadows, drops, done: t >= model.duration };
  }

  // Adapts a frame to the portrait's liquid renderer (renderCumField: frame units, y up).
  function toBurst(model, frame) {
    const flip = (y) => model.height - y;
    return {
      time: 0,
      ropes: frame.ropes.map((points) => ({ points: points.map((p) => ({ x: p.x, y: flip(p.y), width: p.width, stuck: false })) })),
      drops: frame.drops.map((d) => ({ x: d.x, y: flip(d.y), r: d.r, stuck: false })),
      drips: []
    };
  }

  // Canvas player. renderField = ChessServiceSpinePortrait.renderCumField. Only draws; never reads pixels.
  function createPlayer(options) {
    const { canvas, data, renderField } = options;
    const now = options.now || (() => performance.now());
    const raf = options.requestFrame || ((cb) => requestAnimationFrame(cb));
    const caf = options.cancelFrame || ((id) => cancelAnimationFrame(id));
    let model = null, startedAt = 0, frameId = null, field = null, scratch = null, onEnd = null;
    function stop() {
      if (frameId !== null) caf(frameId);
      frameId = null;
      model = null;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      const done = onEnd; onEnd = null;
      if (done) done();
    }
    function draw() {
      frameId = null;
      if (!model) return;
      const t = (now() - startedAt) / 1000;
      const frame = frameAt(model, t);
      const box = canvas.getBoundingClientRect();
      const ratio = ((typeof devicePixelRatio === "number" && devicePixelRatio) || 1);
      const w = Math.max(16, Math.round(box.width * ratio)), h = Math.max(16, Math.round(box.height * ratio));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, w, h);
      const sx = w / model.width, sy = h / model.height;
      // Soft shadows under what is still in the air.
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (const shadow of frame.shadows) {
        for (let i = 1; i < shadow.length; i += 1) {
          const a = shadow[i - 1], b = shadow[i];
          const lift = Math.min(1, (a.z + b.z) / 2 / 120);
          if (lift <= 0.08) continue;
          ctx.strokeStyle = "rgba(20, 6, 18, " + (0.1 * lift).toFixed(3) + ")";
          ctx.lineWidth = Math.max(1, b.width * sx * (1 + 0.6 * lift));
          ctx.beginPath(); ctx.moveTo(a.x * sx, a.y * sy); ctx.lineTo(b.x * sx, b.y * sy); ctx.stroke();
        }
      }
      for (const d of frame.drops) {
        if (d.z <= 2) continue;
        ctx.fillStyle = "rgba(20, 6, 18, 0.1)";
        ctx.beginPath(); ctx.arc(d.gx * sx, d.gy * sy, Math.max(1, d.r * sx * 1.2), 0, Math.PI * 2); ctx.fill();
      }
      if (frame.ropes.length || frame.drops.length) {
        const fieldWidth = Math.min(w, 640);
        field = renderField(toBurst(model, frame), { x: 0, y: 0, width: model.width, height: model.height }, fieldWidth, field);
        if (field.pixels) {
          if (!scratch) scratch = canvas.ownerDocument.createElement("canvas");
          if (scratch.width !== field.width || scratch.height !== field.height) { scratch.width = field.width; scratch.height = field.height; }
          const sctx = scratch.getContext("2d");
          const image = sctx.createImageData(field.width, field.height);
          image.data.set(field.data);
          sctx.putImageData(image, 0, 0);
          ctx.drawImage(scratch, 0, 0, w, h);
        }
      }
      if (frame.done) { stop(); return; }
      frameId = raf(draw);
    }
    return {
      play(variant, done) {
        stop();
        model = createModel(data, variant, 0x5eed);
        startedAt = now();
        onEnd = typeof done === "function" ? done : null;
        frameId = raf(draw);
        return model.duration;
      },
      stop,
      playing: () => Boolean(model),
      elapsed: () => (model ? (now() - startedAt) / 1000 : 0)
    };
  }

  return Object.freeze({ createModel, landingPoint, frameAt, toBurst, createPlayer, LIFT, TAIL_SECONDS, SOAK_SECONDS });
});
