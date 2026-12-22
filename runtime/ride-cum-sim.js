(function (root) {
  "use strict";

  // Fixed-step liquid sim for the TRUE END riding climax.
  // World units are Spine world units (y up). Residue is stored in bone-local
  // coordinates so it moves with the part it landed on.
  const DT = 1 / 60;
  const MAX_STEPS = 6;
  const GRAVITY = 540;
  const ISO = 0.42;
  const KERNEL = 1.69; // kernel radius / visual radius for the quartic kernel at ISO
  const MAX_BLOBS = 1400;
  const SHAFT_BONES = ["player2", "player3", "player4"];
  const SETUP = Object.freeze({
    opening: Object.freeze({ x: -4.5, y: 238 }),
    shaftHalfWidth: 9.5
  });

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function toWorld(bone, lx, ly, out) {
    out.x = bone.a * lx + bone.b * ly + bone.worldX;
    out.y = bone.c * lx + bone.d * ly + bone.worldY;
    return out;
  }

  function toLocal(bone, wx, wy, out) {
    const det = bone.a * bone.d - bone.b * bone.c || 1;
    const dx = wx - bone.worldX;
    const dy = wy - bone.worldY;
    out.x = (bone.d * dx - bone.b * dy) / det;
    out.y = (bone.a * dy - bone.c * dx) / det;
    return out;
  }

  function smoothstep(a, b, v) {
    const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function create(options) {
    const opts = options || {};
    const doc = opts.doc || root.document;
    let rand = mulberry32(opts.seed || 0x51DE);
    let skeleton = null;
    let bones = null;
    let openingLocal = null;
    let blobs = [];
    let strings = [];
    let lanes = [];
    let drips = [];
    let acc = 0;
    let clock = 0;
    let lifting = false;
    let lastOpeningY = null;
    let dripTimer = 0;
    let field = null;
    let image = null;
    let offscreen = null;
    let offCtx = null;
    let stats = { pulses: 0, landed: 0, broken: 0, renderMs: 0 };
    const tmp = { x: 0, y: 0 };
    const tmp2 = { x: 0, y: 0 };

    function attach(nextSkeleton) {
      skeleton = nextSkeleton;
      const find = (name) => skeleton.findBone(name);
      bones = {
        pelvis: find("pelvis"),
        player: find("player"),
        shaft: SHAFT_BONES.map(find).filter(Boolean)
      };
      if (!bones.pelvis || !bones.player || bones.shaft.length === 0) {
        bones = null;
        return false;
      }
      skeleton.setToSetupPose();
      skeleton.updateWorldTransform();
      const o = toLocal(bones.pelvis, SETUP.opening.x, SETUP.opening.y, { x: 0, y: 0 });
      openingLocal = { x: o.x, y: o.y };
      return true;
    }

    function reset(seed) {
      rand = mulberry32(seed || opts.seed || 0x51DE);
      blobs = [];
      strings = [];
      lanes = [];
      drips = [];
      acc = 0;
      clock = 0;
      lifting = false;
      lastOpeningY = null;
      dripTimer = 0;
      stats = { pulses: 0, landed: 0, broken: 0, renderMs: 0 };
    }

    function range(a, b) { return a + (b - a) * rand(); }

    function opening(out) {
      return toWorld(bones.pelvis, openingLocal.x, openingLocal.y, out || { x: 0, y: 0 });
    }

    // Shaft axis helpers (current pose).
    function shaftBase(out) {
      const b = bones.shaft[0];
      out.x = b.worldX;
      out.y = b.worldY;
      return out;
    }

    function shaftTop(out) {
      const b = bones.shaft[bones.shaft.length - 1];
      return toWorld(b, b.data.length || 10, 0, out);
    }

    function shaftBoneFor(wx, wy) {
      let best = bones.shaft[0];
      let bestDist = Infinity;
      for (const b of bones.shaft) {
        const l = toLocal(b, wx, wy, tmp2);
        const len = b.data.length || 10;
        const along = Math.max(0, Math.min(len, l.x));
        const d = Math.abs(l.x - along) + Math.abs(l.y) * 0.1;
        if (d < bestDist) { bestDist = d; best = b; }
      }
      return best;
    }

    function shaftAxisX(wy) {
      const base = shaftBase({ x: 0, y: 0 });
      const top = shaftTop({ x: 0, y: 0 });
      const span = top.y - base.y || 1;
      const t = (wy - base.y) / span;
      return base.x + (top.x - base.x) * t;
    }

    function onShaft(wx, wy) {
      const base = shaftBase(tmp);
      const by = base.y;
      const open = opening(tmp2);
      const topY = lifting ? open.y : Math.min(open.y, shaftTop({ x: 0, y: 0 }).y);
      if (wy < by || wy > topY) return false;
      return Math.abs(wx - shaftAxisX(wy)) <= SETUP.shaftHalfWidth;
    }

    function addBlob(bone, wx, wy, r, kind, extra) {
      if (blobs.length >= MAX_BLOBS && kind === "stick") return null;
      const l = toLocal(bone, wx, wy, tmp);
      const blob = {
        bone,
        lx: l.x,
        ly: l.y,
        wx,
        wy,
        r,
        kind,
        vx: 0,
        vy: 0,
        speed: 0,
        travel: 0,
        budget: 0,
        trail: 0,
        landY: 0,
        surface: "",
        grow: 0
      };
      if (extra) Object.assign(blob, extra);
      blobs.push(blob);
      return blob;
    }

    function splat(bone, wx, wy, r, surface) {
      addBlob(bone, wx, wy, r, "stick", { surface });
      const n = 1 + Math.floor(rand() * 3);
      for (let i = 0; i < n; i += 1) {
        const a = rand() * Math.PI * 2;
        const d = r * range(0.9, 1.9);
        addBlob(bone, wx + Math.cos(a) * d, wy + Math.sin(a) * d * 0.6, r * range(0.3, 0.6), "stick", { surface });
      }
    }

    function creeper(bone, wx, wy, r, surface, budget) {
      return addBlob(bone, wx, wy, r, "creep", { surface, budget, speed: range(4, 10) });
    }

    function freeDrop(wx, wy, r, vx, vy) {
      const base = shaftBase(tmp);
      return addBlob(bones.player, wx, wy, r, "free", {
        vx,
        vy,
        landY: base.y - range(6, 46)
      });
    }

    // One ejaculation pulse. strength in 0..1, index from 0.
    function pulse(index, strength) {
      if (!bones) return;
      stats.pulses += 1;
      const o = opening({ x: 0, y: 0 });
      const s = Math.max(0.2, strength);
      const overflow = index === 0 ? 0.45 : 1;
      // Seeping ring around the shaft at the opening.
      const ring = Math.round((4 + 6 * s) * overflow);
      for (let i = 0; i < ring; i += 1) {
        const side = i % 2 === 0 ? -1 : 1;
        const dx = side * range(3, 9 + 5 * s);
        addBlob(bones.pelvis, o.x + dx, o.y + range(-3, 2.5), range(1.8, 2.8 + 1.4 * s) * (0.7 + 0.3 * overflow), "stick", { surface: "her" });
      }
      if (index === 0) return;
      // Runs down the visible shaft and onto his crotch.
      const shaftRuns = 1 + Math.round(2.4 * s);
      for (let i = 0; i < shaftRuns; i += 1) {
        const x = shaftAxisX(o.y - 2) + range(-SETUP.shaftHalfWidth * 0.75, SETUP.shaftHalfWidth * 0.75);
        creeper(shaftBoneFor(x, o.y - 2), x, o.y - 2, range(2.3, 3.0 + 1.0 * s), "shaft", range(30, 60) * s + 12);
      }
      // Clings to her inner thighs beside the opening.
      const sideRuns = rand() < 0.35 + 0.5 * s ? 2 : 1;
      for (let i = 0; i < sideRuns; i += 1) {
        const side = (i + index) % 2 === 0 ? -1 : 1;
        creeper(bones.pelvis, o.x + side * range(8, 15), o.y + range(-3, 2), range(2.4, 3.2 + 1.0 * s), "her", range(2, 7) * s + 2);
      }
      // A couple of loose drops squeezed out sideways.
      const drops = Math.round(0.4 + 1.2 * s);
      for (let i = 0; i < drops; i += 1) {
        const side = rand() < 0.5 ? -1 : 1;
        freeDrop(o.x + side * range(6, 12), o.y - 1, range(1.8, 3.0), side * range(10, 40), range(-10, 25));
      }
    }

    function beginLift() {
      if (!bones) return;
      lifting = true;
      const o = opening({ x: 0, y: 0 });
      lastOpeningY = o.y;
      strings = [];
      lanes = [-5, 0.5, 5.5].map((x) => ({ x: x + range(-1.2, 1.2), r: range(1.3, 2.3), on: rand() < 0.75, flip: range(0.03, 0.09) }));
      const count = 5;
      for (let i = 0; i < count; i += 1) {
        const off = (i - (count - 1) / 2) * 3.6 + range(-1.2, 1.2);
        const top = toLocal(bones.pelvis, o.x + off, o.y + range(-0.5, 1.5), { x: 0, y: 0 });
        const sy = o.y - range(3, 12);
        const sx = shaftAxisX(sy) + off * 0.8;
        const sb = shaftBoneFor(sx, sy);
        const bottom = toLocal(sb, sx, sy, { x: 0, y: 0 });
        strings.push({
          topLocal: top,
          bottomBone: sb,
          bottomLocal: bottom,
          volume: range(22, 46),
          maxLen: i % 2 === 0 ? range(24, 40) : range(48, 70),
          broken: false,
          sag: range(0.5, 1)
        });
      }
    }

    function stringEnds(str, a, b) {
      toWorld(bones.pelvis, str.topLocal.x, str.topLocal.y, a);
      toWorld(str.bottomBone, str.bottomLocal.x, str.bottomLocal.y, b);
    }

    function breakString(str, a, b) {
      str.broken = true;
      stats.broken += 1;
      const r = Math.max(1.6, Math.min(4.2, Math.sqrt(str.volume) * 0.55));
      // Upper half snaps back to her and hangs; lower half falls onto the shaft.
      addBlob(bones.pelvis, a.x, a.y - r * 0.6, r * 0.85, "stick", { surface: "her" });
      drips.push({ lx: str.topLocal.x, ly: str.topLocal.y - r * 0.4, r: r * 0.5, grow: range(0.6, 1.2), age: 0 });
      const mx = a.x + (b.x - a.x) * 0.55;
      const my = a.y + (b.y - a.y) * 0.55;
      freeDrop(mx, my, r * 0.8, range(-6, 6), -range(6, 20));
      addBlob(str.bottomBone, b.x, b.y + 1, r * 0.8, "creep", { surface: "shaft", budget: range(10, 24), speed: 3 });
    }

    function coatRevealedShaft() {
      const o = opening(tmp);
      if (lastOpeningY === null) { lastOpeningY = o.y; return; }
      const top = shaftTop({ x: 0, y: 0 });
      const from = lastOpeningY;
      const to = Math.min(o.y, top.y);
      // A few streaks ("lanes") with gaps, so the shaft shows through.
      for (let y = from; y < to; y += 1.8) {
        for (const lane of lanes) {
          if (rand() < lane.flip) lane.on = !lane.on;
          lane.x = Math.max(-SETUP.shaftHalfWidth * 0.8, Math.min(SETUP.shaftHalfWidth * 0.8, lane.x + range(-0.45, 0.45)));
          lane.r = Math.max(0.9, Math.min(2.8, lane.r + range(-0.18, 0.18)));
          if (!lane.on) continue;
          const x = shaftAxisX(y) + lane.x;
          addBlob(shaftBoneFor(x, y), x, y, lane.r, rand() < 0.04 ? "creep" : "stick", { surface: "shaft", budget: range(8, 20), speed: 2 });
        }
      }
      lastOpeningY = Math.max(lastOpeningY, o.y);
    }

    function landOn(blob) {
      stats.landed += 1;
      const hitShaft = onShaft(blob.wx, blob.wy);
      const base = shaftBase({ x: 0, y: 0 });
      if (hitShaft) {
        const b = shaftBoneFor(blob.wx, blob.wy);
        blob.kind = "creep";
        blob.surface = "shaft";
        blob.budget = range(8, 22);
        blob.speed = 3;
        blob.bone = b;
      } else {
        blob.kind = "stick";
        blob.surface = "body";
        blob.bone = bones.player;
        if (blob.wy > base.y) blob.wy = base.y - range(1, 5);
        const l = toLocal(blob.bone, blob.wx, blob.wy, tmp);
        blob.lx = l.x;
        blob.ly = l.y;
        splat(bones.player, blob.wx, blob.wy, blob.r * 0.55, "body");
        return;
      }
      const l = toLocal(blob.bone, blob.wx, blob.wy, tmp);
      blob.lx = l.x;
      blob.ly = l.y;
    }

    function stepCreeper(blob) {
      // Viscous slide downward relative to the surface it sits on.
      const maxSpeed = blob.surface === "body" ? 6 : blob.surface === "her" ? 9 : 16;
      blob.speed = Math.min(maxSpeed, blob.speed + GRAVITY * 0.05 * DT);
      const dy = blob.speed * DT;
      blob.wy -= dy;
      if (blob.surface === "shaft") {
        const ax = shaftAxisX(blob.wy);
        blob.wx += (ax - blob.wx) * 0.012;
      } else {
        blob.wx += range(-0.08, 0.08);
      }
      blob.travel += dy;
      blob.trail += dy;
      const trailStep = Math.max(1.4, blob.r * 0.55);
      if (blob.trail >= trailStep) {
        blob.trail = 0;
        addBlob(blob.bone, blob.wx, blob.wy + trailStep * 0.5, blob.r * range(0.45, 0.62), "stick", { surface: blob.surface });
        blob.r *= 0.988;
      }
      if (blob.surface === "shaft") {
        const base = shaftBase(tmp2);
        if (blob.wy <= base.y) {
          blob.surface = "body";
          blob.bone = bones.player;
          blob.budget = Math.min(blob.budget, range(6, 18));
          blob.travel = 0;
          blob.speed *= 0.5;
        }
      }
      const l = toLocal(blob.bone, blob.wx, blob.wy, tmp);
      blob.lx = l.x;
      blob.ly = l.y;
      if (blob.travel >= blob.budget || blob.r < 1.4) {
        blob.kind = "stick";
        if (blob.surface === "her" && blob.r > 2.6 && rand() < 0.55) {
          freeDrop(blob.wx, blob.wy - blob.r, blob.r * 0.7, range(-4, 4), -range(0, 8));
          blob.r *= 0.75;
        } else if (blob.surface === "body") {
          splat(bones.player, blob.wx, blob.wy, blob.r * 0.6, "body");
        }
      }
    }

    function stepDrips() {
      for (let i = drips.length - 1; i >= 0; i -= 1) {
        const d = drips[i];
        d.age += DT;
        d.r += DT * 2.2;
        if (d.age >= d.grow) {
          const w = toWorld(bones.pelvis, d.lx, d.ly - d.r, { x: 0, y: 0 });
          freeDrop(w.x, w.y, d.r, range(-2, 2), -range(2, 10));
          drips.splice(i, 1);
        }
      }
      if (!lifting) return;
      dripTimer -= DT;
      if (dripTimer <= 0) {
        dripTimer = range(0.7, 1.5);
        const o = opening(tmp);
        const l = toLocal(bones.pelvis, o.x + range(-6, 6), o.y - 1, { x: 0, y: 0 });
        drips.push({ lx: l.x, ly: l.y, r: 1.2, grow: range(0.5, 1.0), age: 0 });
      }
    }

    function step() {
      clock += DT;
      for (const blob of blobs) {
        if (blob.kind === "stick" || blob.kind === "creep") {
          toWorld(blob.bone, blob.lx, blob.ly, tmp);
          blob.wx = tmp.x;
          blob.wy = tmp.y;
        }
      }
      const count = blobs.length;
      for (let i = 0; i < count; i += 1) {
        const blob = blobs[i];
        if (blob.kind === "creep") stepCreeper(blob);
        else if (blob.kind === "free") {
          blob.vy -= GRAVITY * DT;
          blob.vx *= 0.995;
          blob.wx += blob.vx * DT;
          blob.wy += blob.vy * DT;
          if (blob.vy < 0 && (onShaft(blob.wx, blob.wy) || blob.wy <= blob.landY)) landOn(blob);
        }
      }
      if (lifting) {
        coatRevealedShaft();
        const a = { x: 0, y: 0 };
        const b = { x: 0, y: 0 };
        for (const str of strings) {
          if (str.broken) continue;
          stringEnds(str, a, b);
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          if (len > str.maxLen) breakString(str, a, b);
        }
      }
      stepDrips();
    }

    function update(dt) {
      if (!bones) return;
      acc += Math.max(0, Math.min(0.25, dt));
      let n = 0;
      while (acc >= DT && n < MAX_STEPS) {
        step();
        acc -= DT;
        n += 1;
      }
      if (n === MAX_STEPS) acc = 0;
    }

    function fastForward(seconds) {
      if (!bones) return;
      const steps = Math.round(seconds / DT);
      for (let i = 0; i < steps; i += 1) step();
    }

    // Collect render samples in world space: [x, y, r] triples.
    function isLower(blob) {
      return blob.kind !== "free" && (blob.surface === "shaft" || blob.surface === "body");
    }

    // Render groups: "all", "upper" (her + falling drops + drips), "lower" (his
    // shaft/body residue + strings), or any "+"-joined set of "shaft", "body", "strings".
    function inGroup(blob, want) {
      if (want === "all") return true;
      if (want === "upper") return !isLower(blob);
      if (want === "lower") return isLower(blob);
      return isLower(blob) && want.indexOf(blob.surface) >= 0;
    }

    function samples(group) {
      const out = [];
      const want = group || "all";
      for (const blob of blobs) {
        if (!inGroup(blob, want)) continue;
        if (blob.kind === "stick" || blob.kind === "creep") {
          toWorld(blob.bone, blob.lx, blob.ly, tmp);
          out.push(tmp.x, tmp.y, blob.r);
        } else {
          out.push(blob.wx, blob.wy, blob.r);
        }
      }
      if (want === "lower") return appendStrings(out);
      if (want !== "all" && want !== "upper") return want.indexOf("strings") >= 0 ? appendStrings(out) : out;
      for (const d of drips) {
        toWorld(bones.pelvis, d.lx, d.ly - d.r * 0.8, tmp);
        out.push(tmp.x, tmp.y, d.r);
      }
      return want === "upper" ? out : appendStrings(out);
    }

    function appendStrings(out) {
      const a = { x: 0, y: 0 };
      const b = { x: 0, y: 0 };
      for (const str of strings) {
        if (str.broken) continue;
        stringEnds(str, a, b);
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        const thick = Math.max(1.0, Math.min(3.4, Math.sqrt(str.volume / Math.max(4, len)) * 1.7));
        const sag = Math.min(9, len * 0.22) * str.sag;
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const nSeg = Math.max(4, Math.ceil(len / Math.max(0.9, thick * 0.7)));
        for (let i = 0; i <= nSeg; i += 1) {
          const t = i / nSeg;
          const u = 1 - t;
          // Quadratic curve sagging sideways-down from the straight line.
          const cx = mx + sag * 0.35;
          const cy = my - sag * 0.15;
          const x = u * u * a.x + 2 * u * t * cx + t * t * b.x;
          const y = u * u * a.y + 2 * u * t * cy + t * t * b.y;
          const endBulge = 1 + 0.6 * (Math.pow(1 - t, 6) + Math.pow(t, 6));
          out.push(x, y, thick * endBulge);
        }
      }
      return out;
    }

    function ensureBuffers(fw, fh) {
      const size = fw * fh;
      if (!field || field.length < size) field = new Float32Array(size);
      else field.fill(0, 0, size);
      if (!offscreen) {
        offscreen = doc.createElement("canvas");
        offCtx = offscreen.getContext("2d");
      }
      if (offscreen.width !== fw || offscreen.height !== fh) {
        offscreen.width = fw;
        offscreen.height = fh;
        image = null;
      }
      if (!image) image = offCtx.createImageData(fw, fh);
    }

    // view: { scale, offsetX, offsetY } mapping world -> backing pixels:
    //   px = offsetX + wx * scale, py = offsetY - wy * scale
    // opts.lowerAlpha fades the residue on his shaft/body (and the strings);
    // opts.shaftAlpha / bodyAlpha / stringAlpha override it per part.
    // opts.paint(ctx) draws a hand-painted layer between that residue and the
    // residue on her. Parts sharing an alpha are drawn in one pass so they merge.
    function alphaOpt(opts, key, fallback) {
      return opts && typeof opts[key] === "number" ? Math.max(0, Math.min(1, opts[key])) : fallback;
    }

    function render(ctx, view, opts) {
      if (!ctx) return;
      const t0 = root.performance && root.performance.now ? root.performance.now() : 0;
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      if (!bones) return;
      const lowerAlpha = alphaOpt(opts, "lowerAlpha", 1);
      const parts = [
        ["shaft", alphaOpt(opts, "shaftAlpha", lowerAlpha)],
        ["body", alphaOpt(opts, "bodyAlpha", lowerAlpha)],
        ["strings", alphaOpt(opts, "stringAlpha", lowerAlpha)]
      ];
      const paint = opts && typeof opts.paint === "function" ? opts.paint : null;
      if (!paint && parts.every((part) => part[1] >= 1)) {
        drawPass(ctx, view, samples("all"), 1);
      } else {
        const passes = [];
        for (const [name, alpha] of parts) {
          const same = passes.find((pass) => Math.abs(pass.alpha - alpha) < 1e-4);
          if (same) same.group += "+" + name;
          else passes.push({ group: name, alpha });
        }
        for (const pass of passes) {
          if (pass.alpha > 0) drawPass(ctx, view, samples(pass.group), pass.alpha);
        }
        if (paint) {
          ctx.save();
          paint(ctx);
          ctx.restore();
        }
        drawPass(ctx, view, samples("upper"), 1);
      }
      if (t0) stats.renderMs = root.performance.now() - t0;
    }

    function drawPass(ctx, view, pts, alpha) {
      if (pts.length === 0 || alpha <= 0) return;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      const px = new Float32Array(pts.length);
      for (let i = 0; i < pts.length; i += 3) {
        const x = view.offsetX + pts[i] * view.scale;
        const y = view.offsetY - pts[i + 1] * view.scale;
        const rk = pts[i + 2] * view.scale * KERNEL;
        px[i] = x;
        px[i + 1] = y;
        px[i + 2] = rk;
        if (x - rk < minX) minX = x - rk;
        if (y - rk < minY) minY = y - rk;
        if (x + rk > maxX) maxX = x + rk;
        if (y + rk > maxY) maxY = y + rk;
      }
      const pad = 3;
      minX = Math.max(0, Math.floor(minX) - pad);
      minY = Math.max(0, Math.floor(minY) - pad);
      maxX = Math.min(ctx.canvas.width, Math.ceil(maxX) + pad);
      maxY = Math.min(ctx.canvas.height, Math.ceil(maxY) + pad);
      if (maxX <= minX || maxY <= minY) return;
      const area = (maxX - minX) * (maxY - minY);
      const fs = area > 160000 ? 0.5 : 1;
      const fw = Math.max(1, Math.ceil((maxX - minX) * fs));
      const fh = Math.max(1, Math.ceil((maxY - minY) * fs));
      ensureBuffers(fw, fh);
      for (let i = 0; i < px.length; i += 3) {
        const cx = (px[i] - minX) * fs;
        const cy = (px[i + 1] - minY) * fs;
        const rk = Math.max(0.8, px[i + 2] * fs);
        const r2 = rk * rk;
        const x0 = Math.max(0, Math.floor(cx - rk));
        const x1 = Math.min(fw - 1, Math.ceil(cx + rk));
        const y0 = Math.max(0, Math.floor(cy - rk));
        const y1 = Math.min(fh - 1, Math.ceil(cy + rk));
        for (let y = y0; y <= y1; y += 1) {
          const dy = y + 0.5 - cy;
          const row = y * fw;
          for (let x = x0; x <= x1; x += 1) {
            const dx = x + 0.5 - cx;
            const q = 1 - (dx * dx + dy * dy) / r2;
            if (q > 0) field[row + x] += q * q;
          }
        }
      }
      const data = image.data;
      const lx = -0.6;
      const ly = -0.8;
      const px1 = 1 / fs;
      for (let y = 0; y < fh; y += 1) {
        for (let x = 0; x < fw; x += 1) {
          const i = y * fw + x;
          const f = field[i];
          const o = i * 4;
          if (f < ISO * 0.5) {
            data[o + 3] = 0;
            continue;
          }
          const fl = x > 0 ? field[i - 1] : 0;
          const fr = x < fw - 1 ? field[i + 1] : 0;
          const fu = y > 0 ? field[i - fw] : 0;
          const fd = y < fh - 1 ? field[i + fw] : 0;
          const gx = (fr - fl) * 0.5;
          const gy = (fd - fu) * 0.5;
          const gl = Math.hypot(gx, gy);
          // Approximate signed distance to the surface, in backing pixels.
          const d = gl > 1e-4 ? ((f - ISO) / gl) * px1 : (f >= ISO ? 8 : -8);
          const cover = Math.max(0, Math.min(1, d + 0.5));
          if (cover <= 0) {
            data[o + 3] = 0;
            continue;
          }
          const thick = smoothstep(1.2, 6.5, d);
          let r = 238 + 17 * thick;
          let g = 233 + 19 * thick;
          let b = 222 + 22 * thick;
          const nx = gl > 1e-4 ? -gx / gl : 0;
          const ny = gl > 1e-4 ? -gy / gl : 0;
          const facing = nx * lx + ny * ly;
          const shade = 1 - Math.max(0, -facing) * 0.1 * smoothstep(0.5, 3, d);
          r *= shade;
          g *= shade;
          b *= shade;
          const outline = 1 - smoothstep(0.7, 1.9, d);
          r += (186 - r) * outline * 0.9;
          g += (128 - g) * outline * 0.9;
          b += (122 - b) * outline * 0.9;
          const spec = Math.pow(Math.max(0, facing), 4) * smoothstep(1.4, 2.4, d) * (1 - smoothstep(3.2, 6, d)) * 0.9;
          r += (255 - r) * spec;
          g += (255 - g) * spec;
          b += (255 - b) * spec;
          const body = 0.6 + 0.36 * thick + 0.3 * outline;
          data[o] = r;
          data[o + 1] = g;
          data[o + 2] = b;
          data[o + 3] = 255 * cover * Math.min(1, body);
        }
      }
      offCtx.putImageData(image, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = alpha;
      ctx.drawImage(offscreen, 0, 0, fw, fh, minX, minY, fw / fs, fh / fs);
      ctx.globalAlpha = 1;
    }

    function snapshot() {
      let stick = 0;
      let creep = 0;
      let free = 0;
      for (const blob of blobs) {
        if (blob.kind === "stick") stick += 1;
        else if (blob.kind === "creep") creep += 1;
        else free += 1;
      }
      return {
        attached: Boolean(bones),
        clock,
        lifting,
        blobs: blobs.length,
        stick,
        creep,
        free,
        strings: strings.length,
        stringsBroken: strings.filter((s) => s.broken).length,
        drips: drips.length,
        pulses: stats.pulses,
        landed: stats.landed,
        renderMs: stats.renderMs
      };
    }

    function debugBlobs() {
      return blobs.map((b) => [b.surface, b.kind, Math.round(b.wx), Math.round(b.wy), +b.r.toFixed(1), b.bone && b.bone.data ? b.bone.data.name : ""]);
    }

    return { attach, reset, pulse, beginLift, update, fastForward, render, snapshot, debugBlobs };
  }

  const api = Object.freeze({ create, DT });
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessRideCumSim = api;
})(typeof window !== "undefined" ? window : globalThis);
