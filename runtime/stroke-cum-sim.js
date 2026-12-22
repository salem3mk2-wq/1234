(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessStrokeCumSim = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const REF_W = 720;
  const REF_H = 1312;
  const UNDER_FRAME = Object.freeze({ x: -350, y: 0, width: 700, height: 1275 });
  const LOOP_DUR = 0.3667;
  const DT = 1 / 60;
  const FIELD_SCALE = 0.66;
  const KERNEL_RATIO = 1.69;
  const FLASH_PEAK_MAX = 0.24;
  const DURATION_S = 4.70;
  const LAST_PULSE_S = 2.48;
  const AFTERMATH_SKIP_MIN_S = 2.75;
  const SEED = 0x57B0CE11;
  const RESIDUE_SRC = "content-assets/stroke-mode-v1/under/residue_clean.png";

  // 100% partition of owner/residue_clean.png (720x1312, 39,713 px, 0 missed, 0 overlap)
  const REGION_DEFS = Object.freeze([
    Object.freeze({
      id: "shoe_right",
      pulseIdx: 0,
      boneRole: "leg_right_screen",
      poly: Object.freeze([[386, 476], [576, 476], [576, 790], [386, 790]]),
      bbox: Object.freeze({ x: 386, y: 476, w: 192, h: 318 }),
      revealDur: 0.23,
      revealPath: Object.freeze([
        [432, 748, 68],
        [462, 682, 64],
        [496, 616, 66],
        [534, 558, 64],
        [548, 512, 58]
      ]),
      dripTips: Object.freeze([
        Object.freeze({ x: 534, y: 608, w: 30, h: 52, stretchPx: 4.8 }),
        Object.freeze({ x: 394, y: 744, w: 94, h: 40, stretchPx: 3.2 })
      ])
    }),
    Object.freeze({
      id: "shoe_left_outer",
      pulseIdx: 1,
      boneRole: "leg_left_screen",
      poly: Object.freeze([[154, 604], [210, 604], [218, 645], [258, 745], [258, 760], [154, 760]]),
      bbox: Object.freeze({ x: 154, y: 604, w: 106, h: 160 }),
      revealDur: 0.20,
      revealPath: Object.freeze([
        [232, 728, 54],
        [204, 682, 54],
        [182, 634, 52]
      ]),
      dripTips: Object.freeze([
        Object.freeze({ x: 185, y: 716, w: 26, h: 36, stretchPx: 4.5 })
      ])
    }),
    Object.freeze({
      id: "shoe_left_inner",
      pulseIdx: 2,
      boneRole: "leg_left_screen",
      poly: Object.freeze([[210, 604], [372, 604], [372, 822], [258, 822], [258, 745], [218, 645]]),
      bbox: Object.freeze({ x: 210, y: 604, w: 164, h: 222 }),
      revealDur: 0.20,
      revealPath: Object.freeze([
        [342, 796, 56],
        [308, 748, 58],
        [274, 706, 56],
        [246, 670, 52]
      ]),
      dripTips: Object.freeze([
        Object.freeze({ x: 310, y: 774, w: 56, h: 42, stretchPx: 4.2 })
      ])
    }),
    Object.freeze({
      id: "trouser_right",
      pulseIdx: 3,
      boneRole: "torso",
      poly: Object.freeze([[436, 792], [618, 792], [618, 992], [436, 992]]),
      bbox: Object.freeze({ x: 436, y: 792, w: 184, h: 204 }),
      revealDur: 0.19,
      revealPath: Object.freeze([
        [468, 956, 60],
        [506, 912, 62],
        [548, 868, 58],
        [594, 818, 56]
      ]),
      dripTips: Object.freeze([
        Object.freeze({ x: 440, y: 954, w: 62, h: 34, stretchPx: 3.6 })
      ])
    }),
    Object.freeze({
      id: "hand_fist",
      pulseIdx: 4,
      boneRole: "right_hand",
      // Owner 2026-11-30: the residue art was split; only the right cluster (x >= 309) sits on the fist.
      poly: Object.freeze([[309, 864], [430, 864], [430, 1018], [309, 1018]]),
      bbox: Object.freeze({ x: 309, y: 864, w: 123, h: 158 }),
      revealDur: 0.19,
      revealPath: Object.freeze([
        [384, 924, 62],
        [356, 964, 64],
        [326, 944, 56]
      ]),
      dripTips: Object.freeze([
        Object.freeze({ x: 332, y: 978, w: 72, h: 32, stretchPx: 3.5 })
      ])
    }),
    Object.freeze({
      // The left cluster lies on his thigh: it stays with the body instead of following the hand.
      // Revealed together with hand_fist (same pulse).
      id: "thigh_spill",
      pulseIdx: 4,
      revealWith: 4,
      boneRole: "torso",
      poly: Object.freeze([[204, 864], [309, 864], [309, 1018], [204, 1018]]),
      bbox: Object.freeze({ x: 204, y: 864, w: 106, h: 158 }),
      revealDur: 0.19,
      revealPath: Object.freeze([
        [300, 940, 56],
        [242, 932, 62]
      ]),
      dripTips: Object.freeze([])
    })
  ]);

  // Ramp (0-0.84s) -> Base-hold + 5 pulses (0.92..2.48s) -> Short aftermath hold (~2.0s to 4.70s)
  const PULSES = Object.freeze([
    Object.freeze({ t: 0.92, dur: 0.15, strength: 1.00, count: 14, radius: 11.0, flightMin: 0.22, flightMax: 0.30, regionIdx: 0 }),
    Object.freeze({ t: 1.28, dur: 0.14, strength: 0.84, count: 12, radius: 10.2, flightMin: 0.20, flightMax: 0.27, regionIdx: 1 }),
    Object.freeze({ t: 1.66, dur: 0.13, strength: 0.68, count: 12, radius: 9.8,  flightMin: 0.18, flightMax: 0.24, regionIdx: 2 }),
    Object.freeze({ t: 2.06, dur: 0.12, strength: 0.52, count: 11, radius: 9.2,  flightMin: 0.15, flightMax: 0.21, regionIdx: 3 }),
    Object.freeze({ t: 2.48, dur: 0.12, strength: 0.36, count: 10, radius: 8.8,  flightMin: 0.12, flightMax: 0.18, regionIdx: 4 })
  ]);

  const AFTERSHOCKS = Object.freeze([3.15, 3.85, 4.42]);

  function createRng(seed) {
    let a = seed >>> 0;
    return function next() {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function computeRefCamera() {
    const scale = Math.max(REF_W / UNDER_FRAME.width, REF_H / UNDER_FRAME.height);
    const cameraX = UNDER_FRAME.x + UNDER_FRAME.width / 2;
    const cameraY = UNDER_FRAME.y + UNDER_FRAME.height / 2 + (0.5 - 1.0) * (UNDER_FRAME.height - REF_H / scale);
    return { scale, cameraX, cameraY };
  }
  const REF_CAM = computeRefCamera();

  function worldToCanvas(cam, cw, ch, wx, wy) {
    return {
      x: (wx - cam.cameraX) * cam.scale + cw * 0.5,
      y: ch * 0.5 - (wy - cam.cameraY) * cam.scale
    };
  }

  function boneLocalToWorld(bone, lx, ly) {
    return {
      x: bone.a * lx + bone.b * ly + bone.worldX,
      y: bone.c * lx + bone.d * ly + bone.worldY
    };
  }

  function boneToCanvasMatrix(bone, cam, cw, ch) {
    return {
      a: bone.a * cam.scale,
      b: bone.b * cam.scale,
      c: -bone.c * cam.scale,
      d: -bone.d * cam.scale,
      e: (bone.worldX - cam.cameraX) * cam.scale + cw * 0.5,
      f: ch * 0.5 - (bone.worldY - cam.cameraY) * cam.scale
    };
  }

  function invertMatrix(m) {
    const det = m.a * m.d - m.b * m.c || 1e-8;
    const ia = m.d / det;
    const ib = -m.b / det;
    const ic = -m.c / det;
    const id = m.a / det;
    return {
      a: ia,
      b: ib,
      c: ic,
      d: id,
      e: -(ia * m.e + ib * m.f),
      f: -(ic * m.e + id * m.f)
    };
  }

  function mulMatrix(m1, m2) {
    return {
      a: m1.a * m2.a + m1.b * m2.c,
      b: m1.a * m2.b + m1.b * m2.d,
      c: m1.c * m2.a + m1.d * m2.c,
      d: m1.c * m2.b + m1.d * m2.d,
      e: m1.a * m2.e + m1.b * m2.f + m1.e,
      f: m1.c * m2.e + m1.d * m2.f + m1.f
    };
  }

  function applyMatrixToPoint(m, x, y) {
    return {
      x: m.a * x + m.b * y + m.e,
      y: m.c * x + m.d * y + m.f
    };
  }

  function sampleRevealPathPoint(pathPts, u) {
    const n = pathPts.length;
    if (n === 1) return { x: pathPts[0][0], y: pathPts[0][1] };
    const s = clamp(u, 0, 1) * (n - 1);
    const idx = Math.min(n - 2, Math.floor(s));
    const f = s - idx;
    return {
      x: lerp(pathPts[idx][0], pathPts[idx + 1][0], f),
      y: lerp(pathPts[idx][1], pathPts[idx + 1][1], f)
    };
  }

  function computeMotion(t, still) {
    const buildup = smoothstep(0.0, 0.82, t);
    const climaxHold = smoothstep(0.84, 0.95, t) * (1 - smoothstep(2.58, 3.00, t));
    const aftermath = smoothstep(2.62, 3.15, t);

    let pulseRecoil = 0;
    let flash = 0;
    let camShakeAmp = 0;
    for (let i = 0; i < PULSES.length; i += 1) {
      const p = PULSES[i];
      const dtP = t - p.t;
      if (dtP >= 0 && dtP < 0.65) {
        const env = (1 - Math.exp(-dtP * 52)) * Math.exp(-dtP * 9.0);
        pulseRecoil += p.strength * env;
        if (i === 0) {
          camShakeAmp += 5.5 * Math.exp(-dtP * 7.5);
          flash += 0.23 * (1 - Math.exp(-dtP * 65)) * Math.exp(-dtP * 7.2);
        } else {
          camShakeAmp += 2.2 * p.strength * Math.exp(-dtP * 11.0);
          flash += 0.05 * p.strength * Math.exp(-dtP * 12.0);
        }
      }
    }
    flash = Math.min(FLASH_PEAK_MAX, flash);

    let aftershock = 0;
    for (let i = 0; i < AFTERSHOCKS.length; i += 1) {
      const dtA = t - AFTERSHOCKS[i];
      if (dtA >= 0 && dtA < 0.55) {
        const scale = 1 - i * 0.16;
        aftershock += scale * Math.sin(dtA * 29.0) * Math.exp(-dtA * 7.5);
      }
    }

    let tremorAmp = 1.3;
    if (t < 0.88) tremorAmp = lerp(1.3, 4.2, buildup);
    else if (t < 2.65) tremorAmp = 4.6 + pulseRecoil * 4.5;
    else tremorAmp = 2.6 + Math.abs(aftershock) * 3.8;

    const motionScale = still ? 0 : 1;
    const tremorX = (Math.sin(t * 47.0) * tremorAmp * 0.72 + Math.sin(t * 73.0) * tremorAmp * 0.28) * motionScale;
    const tremorY = (Math.cos(t * 53.0) * tremorAmp * 0.58 + Math.sin(t * 89.0) * tremorAmp * 0.42) * motionScale;
    const camX = Math.round(Math.sin(t * 82.0) * camShakeAmp * motionScale);
    const camY = Math.round(Math.cos(t * 97.0) * camShakeAmp * 0.85 * motionScale);

    let timeScale = 1.0;
    if (t < 0.86) timeScale = lerp(1.0, 2.15, buildup);
    else if (t < 2.62) timeScale = 0.0;
    else timeScale = lerp(0.0, 0.36, aftermath);

    return {
      buildup,
      climaxHold,
      aftermath,
      pulseRecoil: pulseRecoil * motionScale,
      aftershock: aftershock * motionScale,
      flash: still ? Math.min(0.12, flash) : flash,
      tremorX,
      tremorY,
      camX,
      camY,
      timeScale: still ? 0 : timeScale
    };
  }

  function createController(options) {
    const opts = options || {};
    const doc = opts.document || null;
    const win = doc && doc.defaultView;
    const onPulse = typeof opts.onPulse === "function" ? opts.onPulse : null;
    const onComplete = typeof opts.onComplete === "function" ? opts.onComplete : null;

    let active = false;
    let completed = false;
    let aborted = false;
    let simTime = 0;
    let accum = 0;
    let stepCount = 0;
    let animTrackTime = 0;
    let holdBaseTime = 0;
    let holdingAtBase = false;
    let rng = createRng(SEED);
    let pulseFired = PULSES.map(() => false);
    let pulseSpawned = PULSES.map(() => 0);
    let pulsesFiredCount = 0;
    let particles = [];
    let nextParticleId = 1;
    let regionRevealStart = REGION_DEFS.map(() => -1);
    let lastMotion = computeMotion(0, false);

    // Pre-cut owner residue art canvases & reference bone pose
    let residueImage = null;
    let residueState = "idle";
    let regionLayers = null;
    let roleToBoneName = null;
    let refInvMatrixByRole = null;

    // Reusable scratch canvases for masked reveal & scalar field
    let regionScratch = null;
    let regionScratchCtx = null;
    let maskScratch = null;
    let maskScratchCtx = null;
    let fieldCanvas = null;
    let fieldCtx = null;
    let fieldBuf = null;
    let fieldImg = null;

    function ensureResidueImage() {
      if (residueState !== "idle" || !doc) return;
      residueState = "loading";
      const img = win && typeof win.Image === "function" ? new win.Image() : doc.createElement("img");
      img.onload = function () {
        residueImage = img;
        residueState = "loaded";
        regionLayers = null;
      };
      img.onerror = function () {
        residueState = "failed";
      };
      img.src = RESIDUE_SRC;
    }

    function ensureRegionCanvases() {
      if (regionLayers) return regionLayers;
      if (!residueImage || !doc) return null;
      regionLayers = REGION_DEFS.map(function (def) {
        const padBottom = 10;
        const cw = def.bbox.w;
        const ch = def.bbox.h + padBottom;
        const c = doc.createElement("canvas");
        c.width = cw;
        c.height = ch;
        const g = c.getContext("2d");
        if (g) {
          g.save();
          g.beginPath();
          for (let i = 0; i < def.poly.length; i += 1) {
            const px = def.poly[i][0] - def.bbox.x;
            const py = def.poly[i][1] - def.bbox.y;
            if (i === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
          }
          g.closePath();
          g.clip();
          g.drawImage(residueImage, -def.bbox.x, -def.bbox.y);
          g.restore();
        }
        return { def, canvas: c, cw, ch };
      });
      return regionLayers;
    }

    function ensureReferenceBones(skeleton) {
      if (refInvMatrixByRole || !skeleton || !win || !win.spine) return;
      try {
        const spine = win.spine;
        const refSkel = new spine.Skeleton(skeleton.data);
        refSkel.setToSetupPose();
        const refState = new spine.AnimationState(new spine.AnimationStateData(skeleton.data));
        const animName = skeleton.data.findAnimation("test_stroke") ? "test_stroke" : (skeleton.data.animations[0] && skeleton.data.animations[0].name);
        if (animName) {
          const track = refState.setAnimation(0, animName, true);
          // Matches preview/sim.js reference pose at t=9.50s (upper stroke pose)
          track.trackTime = 0.22;
          refState.apply(refSkel);
        }
        refSkel.updateWorldTransform();

        const shinL = refSkel.findBone("her_shin_l");
        const shinR = refSkel.findBone("her_shin_r");
        let leftLegBone = shinR || shinL;
        let rightLegBone = shinL || shinR;
        if (shinL && shinR) {
          const cL = worldToCanvas(REF_CAM, REF_W, REF_H, shinL.worldX, shinL.worldY);
          const cR = worldToCanvas(REF_CAM, REF_W, REF_H, shinR.worldX, shinR.worldY);
          if (cL.x < cR.x) {
            leftLegBone = shinL;
            rightLegBone = shinR;
          } else {
            leftLegBone = shinR;
            rightLegBone = shinL;
          }
        }
        const torso = refSkel.findBone("torso");
        const rightHand = refSkel.findBone("right_hand");
        roleToBoneName = {
          leg_left_screen: leftLegBone ? leftLegBone.data.name : null,
          leg_right_screen: rightLegBone ? rightLegBone.data.name : null,
          torso: torso ? torso.data.name : null,
          right_hand: rightHand ? rightHand.data.name : null
        };
        refInvMatrixByRole = {};
        Object.keys(roleToBoneName).forEach(function (role) {
          const bname = roleToBoneName[role];
          const bone = bname ? refSkel.findBone(bname) : null;
          refInvMatrixByRole[role] = bone ? invertMatrix(boneToCanvasMatrix(bone, REF_CAM, REF_W, REF_H)) : null;
        });
      } catch (error) {
        refInvMatrixByRole = null;
      }
    }

    function getRegionMatrix(skeleton, role, cam, cw, ch) {
      const sx = cw / REF_W;
      const sy = ch / REF_H;
      const fallback = { a: sx, b: 0, c: 0, d: sy, e: 0, f: 0 };
      if (!skeleton || !roleToBoneName || !refInvMatrixByRole) return fallback;
      const bname = roleToBoneName[role];
      const invRef = refInvMatrixByRole[role];
      if (!bname || !invRef) return fallback;
      const bone = skeleton.findBone(bname);
      if (!bone) return fallback;
      return mulMatrix(boneToCanvasMatrix(bone, cam, cw, ch), invRef);
    }

    function getPenisTipRef(skeleton) {
      if (!skeleton) return { x: 370, y: 936 };
      const tip = skeleton.findBone("penis_tip");
      if (!tip) return { x: 370, y: 936 };
      const len = tip.data && tip.data.length ? tip.data.length : 45;
      const w = boneLocalToWorld(tip, len * 0.92, 0);
      return worldToCanvas(REF_CAM, REF_W, REF_H, w.x, w.y);
    }

    function poseSkeletonForStep(skeleton, animState, motion) {
      if (!skeleton || !animState) return;
      if (simTime >= 0.84 && simTime < 2.62) {
        if (!holdingAtBase) {
          holdingAtBase = true;
          const cycles = Math.round(animTrackTime / LOOP_DUR);
          holdBaseTime = Math.max(0, cycles * LOOP_DUR);
        }
        animTrackTime = lerp(animTrackTime, holdBaseTime, 0.26);
      } else {
        holdingAtBase = false;
        animTrackTime += DT * motion.timeScale;
      }

      const entry = animState.getCurrent(0);
      if (entry) entry.trackTime = animTrackTime;
      animState.apply(skeleton);

      const torso = skeleton.findBone("torso");
      const pBase = skeleton.findBone("penis_base");
      const pMid = skeleton.findBone("penis_mid");
      const pTip = skeleton.findBone("penis_tip");
      const stTarget = skeleton.findBone("stroke_target");
      const rFingers = skeleton.findBone("right_fingers");
      const herRoot = skeleton.findBone("her_legs_root");

      if (torso) {
        torso.x += motion.tremorX * 0.8;
        torso.y += motion.tremorY * 0.9 - motion.pulseRecoil * 6.5;
      }
      if (stTarget) {
        stTarget.x += motion.tremorX * 0.55;
        stTarget.y += motion.tremorY * 0.65 - motion.climaxHold * 10.0;
      }
      if (rFingers) {
        rFingers.rotation += motion.climaxHold * 6.5 + motion.pulseRecoil * 5.0;
      }
      if (pBase) {
        pBase.rotation += motion.pulseRecoil * 7.5 + motion.aftershock * 2.8 + Math.sin(simTime * 59.0) * (motion.climaxHold * 1.4);
        pBase.scaleX *= (1 + motion.pulseRecoil * 0.14);
        pBase.scaleY *= (1 + motion.pulseRecoil * 0.06);
      }
      if (pMid) pMid.rotation += motion.pulseRecoil * 5.5 + motion.aftershock * 2.0;
      if (pTip) pTip.rotation += motion.pulseRecoil * 6.0 + motion.aftershock * 2.2;
      if (herRoot) herRoot.y += Math.sin(simTime * 1.8) * 3.5;

      skeleton.updateWorldTransform();
    }

    function stepOnce(skeleton, animState, still) {
      simTime += DT;
      stepCount += 1;
      const motion = computeMotion(simTime, still);
      lastMotion = motion;
      if (skeleton && animState) {
        ensureReferenceBones(skeleton);
        poseSkeletonForStep(skeleton, animState, motion);
      }

      const tipC = getPenisTipRef(skeleton);
      const GRAV_Y = 860;
      const GRAV_Z = -920;
      const DRAG = 0.992;

      for (let pi = 0; pi < PULSES.length; pi += 1) {
        const p = PULSES[pi];
        if (!pulseFired[pi] && simTime >= p.t) {
          pulseFired[pi] = true;
          pulsesFiredCount += 1;
          if (still && regionRevealStart[p.regionIdx] < 0) {
            regionRevealStart[p.regionIdx] = simTime;
          }
          if (onPulse) {
            try {
              onPulse({
                index: pi,
                count: pulsesFiredCount,
                total: PULSES.length,
                time: simTime,
                strength: p.strength,
                regionId: REGION_DEFS[p.regionIdx].id,
                tipRef: { x: tipC.x, y: tipC.y },
                refW: REF_W,
                refH: REF_H
              });
            } catch (error) { /* audio must not break sim */ }
          }
        }
        if (still || simTime < p.t || simTime > p.t + p.dur + DT) continue;
        const frac = clamp((simTime - p.t) / p.dur, 0, 1);
        const targetCount = Math.min(p.count, Math.floor(frac * p.count) + 1);
        const regDef = REGION_DEFS[p.regionIdx];
        const deltaMat = getRegionMatrix(skeleton, regDef.boneRole, REF_CAM, REF_W, REF_H);

        while (pulseSpawned[pi] < targetCount) {
          const idx = pulseSpawned[pi];
          pulseSpawned[pi] += 1;
          const u = p.count > 1 ? idx / (p.count - 1) : 0.5;
          const refPt = sampleRevealPathPoint(regDef.revealPath, u);
          const liveTarget = applyMatrixToPoint(deltaMat, refPt.x, refPt.y);

          const T = lerp(p.flightMin, p.flightMax, u) + (rng() - 0.5) * 0.014;
          const steps = Math.max(4, T / DT);
          const dragIntegral = DT * (1 - Math.pow(DRAG, steps)) / (1 - DRAG);
          const sx = tipC.x + (rng() - 0.5) * 4;
          const sy = tipC.y + (rng() - 0.5) * 4;
          const z0 = 18;

          const vx = (liveTarget.x - sx + (rng() - 0.5) * 18) / dragIntegral;
          const vy = (liveTarget.y - sy - 0.5 * GRAV_Y * T * T * 0.92 + (rng() - 0.5) * 16) / dragIntegral;
          const vz = (-z0 - 0.5 * GRAV_Z * T * T) / T;
          const r = p.radius * (1.06 - 0.30 * u);

          let prevId = null;
          if (idx > 0) {
            for (let k = particles.length - 1; k >= 0; k -= 1) {
              if (particles[k].pulseIdx === pi && !particles[k].isSpray) {
                prevId = particles[k].id;
                break;
              }
            }
          }

          particles.push({
            id: nextParticleId++,
            x: sx,
            y: sy,
            z: z0,
            vx,
            vy,
            vz,
            r,
            age: 0,
            pulseIdx: pi,
            regionIdx: p.regionIdx,
            prevId,
            restLen: 15 + p.strength * 5,
            broken: false,
            isSpray: false
          });

          if (idx === 2 || idx === Math.floor(p.count * 0.6)) {
            particles.push({
              id: nextParticleId++,
              x: sx + (rng() - 0.5) * 6,
              y: sy + (rng() - 0.5) * 6,
              z: 14,
              vx: vx + (rng() - 0.5) * 130,
              vy: vy * 0.92 + (rng() - 0.5) * 80,
              vz: vz * 0.90,
              r: r * 0.56,
              age: 0,
              pulseIdx: pi,
              regionIdx: p.regionIdx,
              prevId: null,
              restLen: 14,
              broken: true,
              isSpray: true
            });
          }
        }
      }

      if (!still && particles.length) {
        const byId = new Map();
        for (let i = 0; i < particles.length; i += 1) {
          const pt = particles[i];
          byId.set(pt.id, pt);
          pt.age += DT;
          pt.vy += GRAV_Y * DT;
          pt.vz += GRAV_Z * DT;
          pt.vx *= DRAG;
          pt.vy *= DRAG;
          pt.x += pt.vx * DT;
          pt.y += pt.vy * DT;
          pt.z += pt.vz * DT;
        }
        for (let iter = 0; iter < 3; iter += 1) {
          for (let i = 0; i < particles.length; i += 1) {
            const b = particles[i];
            if (!b.prevId || b.broken) continue;
            const a = byId.get(b.prevId);
            if (!a) { b.broken = true; continue; }
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) + 1e-5;
            if (dist > b.restLen * 3.8) { b.broken = true; continue; }
            if (dist > b.restLen) {
              const pull = (dist - b.restLen) * 0.25;
              const nx = dx / dist;
              const ny = dy / dist;
              a.x += nx * pull * 0.5;
              a.y += ny * pull * 0.5;
              b.x -= nx * pull * 0.5;
              b.y -= ny * pull * 0.5;
              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              a.vx += rvx * 0.10;
              a.vy += rvy * 0.10;
              b.vx -= rvx * 0.10;
              b.vy -= rvy * 0.10;
            }
          }
        }
        const survivors = [];
        for (let i = 0; i < particles.length; i += 1) {
          const pt = particles[i];
          if (pt.z <= 0) {
            if (!pt.isSpray && pt.regionIdx >= 0 && regionRevealStart[pt.regionIdx] < 0) {
              regionRevealStart[pt.regionIdx] = simTime;
            }
            continue;
          }
          if (pt.x < -120 || pt.x > REF_W + 120 || pt.y < -120 || pt.y > REF_H + 140) continue;
          survivors.push(pt);
        }
        particles = survivors;
      }
    }

    function ensureFieldBuffers(fw, fh) {
      if (!fieldCanvas && doc) {
        fieldCanvas = doc.createElement("canvas");
        fieldCtx = fieldCanvas.getContext("2d");
      }
      if (!fieldCanvas || !fieldCtx) return false;
      const need = fw * fh;
      if (!fieldBuf || fieldBuf.length < need) fieldBuf = new Float32Array(need);
      else fieldBuf.fill(0, 0, need);
      if (fieldCanvas.width !== fw || fieldCanvas.height !== fh) {
        fieldCanvas.width = fw;
        fieldCanvas.height = fh;
        fieldImg = null;
      }
      if (!fieldImg) fieldImg = fieldCtx.createImageData(fw, fh);
      return true;
    }

    function renderAirborneField(targetCtx, samples, cw, ch) {
      if (!samples.length) return;
      const iso = 0.36;
      const outlineWidth = 1.25;
      const maxOpacity = 0.95;

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (let i = 0; i < samples.length; i += 4) {
        const x = samples[i];
        const y = samples[i + 1];
        const rk = samples[i + 2] * KERNEL_RATIO;
        if (x - rk < minX) minX = x - rk;
        if (y - rk < minY) minY = y - rk;
        if (x + rk > maxX) maxX = x + rk;
        if (y + rk > maxY) maxY = y + rk;
      }
      const pad = 3;
      minX = Math.max(0, Math.floor(minX) - pad);
      minY = Math.max(0, Math.floor(minY) - pad);
      maxX = Math.min(cw, Math.ceil(maxX) + pad);
      maxY = Math.min(ch, Math.ceil(maxY) + pad);
      if (maxX <= minX || maxY <= minY) return;

      const fs = FIELD_SCALE;
      const fw = Math.max(2, Math.ceil((maxX - minX) * fs));
      const fh = Math.max(2, Math.ceil((maxY - minY) * fs));
      if (!ensureFieldBuffers(fw, fh)) return;

      for (let i = 0; i < samples.length; i += 4) {
        const cx = (samples[i] - minX) * fs;
        const cy = (samples[i + 1] - minY) * fs;
        const rk = Math.max(0.8, samples[i + 2] * KERNEL_RATIO * fs);
        const wt = samples[i + 3];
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
            if (q > 0) fieldBuf[row + x] += q * q * wt;
          }
        }
      }

      const data = fieldImg.data;
      const lx = -0.58;
      const ly = -0.81;
      const invFs = 1 / fs;
      const isoCut = iso * 0.45;

      for (let y = 0; y < fh; y += 1) {
        const row = y * fw;
        for (let x = 0; x < fw; x += 1) {
          const idx = row + x;
          const f = fieldBuf[idx];
          const o = idx * 4;
          if (f < isoCut) { data[o + 3] = 0; continue; }
          const fl = x > 0 ? fieldBuf[idx - 1] : 0;
          const fr = x < fw - 1 ? fieldBuf[idx + 1] : 0;
          const fu = y > 0 ? fieldBuf[idx - fw] : 0;
          const fd = y < fh - 1 ? fieldBuf[idx + fw] : 0;
          const gx = (fr - fl) * 0.5;
          const gy = (fd - fu) * 0.5;
          const gl = Math.hypot(gx, gy);
          const d = gl > 1e-4 ? ((f - iso) / gl) * invFs : (f >= iso ? 8 : -8);
          const cover = clamp(d + 0.55, 0, 1);
          if (cover <= 0) { data[o + 3] = 0; continue; }

          const thick = smoothstep(0.8, 4.2, d);
          let r = 242 + 13 * thick;
          let g = 236 + 17 * thick;
          let b = 226 + 20 * thick;

          const nx = gl > 1e-4 ? -gx / gl : 0;
          const ny = gl > 1e-4 ? -gy / gl : 0;
          const facing = nx * lx + ny * ly;
          const shade = 1 - Math.max(0, -facing) * 0.10 * smoothstep(0.4, 2.2, d);
          r *= shade; g *= shade; b *= shade;

          const outline = 1 - smoothstep(outlineWidth * 0.45, outlineWidth * 1.25, d);
          r += (188 - r) * outline * 0.88;
          g += (130 - g) * outline * 0.88;
          b += (124 - b) * outline * 0.88;

          const spec = Math.pow(Math.max(0, facing), 4) * smoothstep(1.0, 1.9, d) * (1 - smoothstep(2.5, 4.8, d)) * 0.92;
          r += (255 - r) * spec; g += (255 - g) * spec; b += (255 - b) * spec;

          const bodyAlpha = clamp(0.66 + 0.30 * thick + 0.28 * outline, 0, 1) * maxOpacity;
          data[o] = r;
          data[o + 1] = g;
          data[o + 2] = b;
          data[o + 3] = Math.round(255 * cover * bodyAlpha);
        }
      }

      fieldCtx.putImageData(fieldImg, 0, 0);
      targetCtx.imageSmoothingEnabled = true;
      targetCtx.drawImage(fieldCanvas, 0, 0, fw, fh, minX, minY, fw / fs, fh / fs);
    }

    function buildAirborneSamplesForSlot(cw, ch) {
      if (!particles.length) return [];
      const sx = cw / REF_W;
      const sy = ch / REF_H;
      const sr = (sx + sy) * 0.5;
      const out = [];
      const byId = new Map();
      for (let i = 0; i < particles.length; i += 1) byId.set(particles[i].id, particles[i]);
      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i];
        const zScale = 1 + clamp(pt.z, 0, 140) * 0.0038;
        const r = pt.r * zScale * sr;
        const px = pt.x * sx;
        const py = pt.y * sy;
        out.push(px, py, r, 1.0);
        if (pt.prevId && !pt.broken) {
          const prev = byId.get(pt.prevId);
          if (prev) {
            const p0x = prev.x * sx;
            const p0y = prev.y * sy;
            const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
            const stretch = clamp(dist / pt.restLen, 1, 3.8);
            const thin = 1 / Math.sqrt(stretch);
            const rPrev = prev.r * (1 + clamp(prev.z, 0, 140) * 0.0038) * thin * sr;
            const rCurr = r * thin;
            const segDist = Math.hypot(px - p0x, py - p0y);
            const step = Math.max(1.5, Math.min(rPrev, rCurr) * 0.55);
            const n = Math.max(1, Math.ceil(segDist / step));
            for (let k = 0; k <= n; k += 1) {
              const t = k / n;
              out.push(lerp(p0x, px, t), lerp(p0y, py, t), lerp(rPrev * 0.94, rCurr * 0.94, t), 0.96);
            }
          }
        }
      }
      return out;
    }

    function drawRegionWithDrips(targetCtx, layer, aftermathU) {
      const def = layer.def;
      const bx = def.bbox.x;
      const by = def.bbox.y;
      const tips = def.dripTips;
      if (aftermathU <= 0.001 || !tips || !tips.length) {
        targetCtx.drawImage(layer.canvas, 0, 0);
        return;
      }
      targetCtx.save();
      targetCtx.beginPath();
      targetCtx.rect(0, 0, layer.cw, layer.ch);
      for (let i = 0; i < tips.length; i += 1) {
        const t = tips[i];
        targetCtx.rect(t.x - bx, t.y - by, t.w, t.h + 10);
      }
      targetCtx.clip("evenodd");
      targetCtx.drawImage(layer.canvas, 0, 0);
      targetCtx.restore();
      for (let i = 0; i < tips.length; i += 1) {
        const t = tips[i];
        const lx = t.x - bx;
        const ly = t.y - by;
        const stretch = t.stretchPx * aftermathU;
        targetCtx.drawImage(layer.canvas, lx, ly, t.w, t.h, lx, ly, t.w, t.h + stretch);
      }
    }

    function drawOverlay(targetCtx, skeleton, cam, cw, ch, still) {
      if (!active || !targetCtx || !(cw > 0 && ch > 0)) return;
      ensureResidueImage();
      const layers = ensureRegionCanvases();
      const sx = cw / REF_W;
      const sy = ch / REF_H;
      const camX = Math.round(lastMotion.camX * sx);
      const camY = Math.round(lastMotion.camY * sy);

      targetCtx.save();
      targetCtx.translate(camX, camY);

      if (layers) {
        if (doc && (!regionScratch || !maskScratch)) {
          regionScratch = doc.createElement("canvas");
          regionScratchCtx = regionScratch.getContext("2d");
          maskScratch = doc.createElement("canvas");
          maskScratchCtx = maskScratch.getContext("2d");
        }
        for (let i = 0; i < layers.length; i += 1) {
          const linked = REGION_DEFS[i].revealWith;
          const startT = regionRevealStart[typeof linked === "number" ? linked : i];
          if (startT < 0) continue;
          const layer = layers[i];
          const def = layer.def;
          const elapsed = simTime - startT;
          if (elapsed <= 0) continue;

          const uRaw = still ? 1 : clamp(elapsed / def.revealDur, 0, 1);
          const overshoot = uRaw < 1 ? 1 + 0.06 * Math.sin(uRaw * Math.PI) : 1.0;
          const dripStart = startT + def.revealDur;
          const aftermathU = still ? 0 : smoothstep(dripStart, DURATION_S, simTime);
          const m = getRegionMatrix(skeleton, def.boneRole, cam || REF_CAM, cw, ch);
          const bx = def.bbox.x;
          const by = def.bbox.y;

          targetCtx.save();
          targetCtx.transform(m.a, m.c, m.b, m.d, m.e, m.f);
          if (uRaw >= 1 || !regionScratchCtx || !maskScratchCtx) {
            targetCtx.translate(bx, by);
            drawRegionWithDrips(targetCtx, layer, aftermathU);
          } else {
            if (regionScratch.width < layer.cw || regionScratch.height < layer.ch) {
              regionScratch.width = Math.max(regionScratch.width, layer.cw);
              regionScratch.height = Math.max(regionScratch.height, layer.ch);
              maskScratch.width = Math.max(maskScratch.width, layer.cw);
              maskScratch.height = Math.max(maskScratch.height, layer.ch);
            }
            regionScratchCtx.clearRect(0, 0, layer.cw, layer.ch);
            drawRegionWithDrips(regionScratchCtx, layer, aftermathU);

            maskScratchCtx.clearRect(0, 0, layer.cw, layer.ch);
            const pathPts = def.revealPath;
            const n = pathPts.length;
            for (let k = 0; k < n; k += 1) {
              const segStart = (k / n) * 0.65;
              const segU = smoothstep(segStart, Math.min(1, segStart + 0.45), uRaw);
              if (segU <= 0.001) continue;
              const px = pathPts[k][0] - bx;
              const py = pathPts[k][1] - by;
              const rad = pathPts[k][2] * (0.18 + 0.98 * segU) * overshoot;
              const grad = maskScratchCtx.createRadialGradient(px, py, rad * 0.25, px, py, rad);
              grad.addColorStop(0, "rgba(255,255,255,1)");
              grad.addColorStop(0.68, "rgba(255,255,255,0.92)");
              grad.addColorStop(1, "rgba(255,255,255,0)");
              maskScratchCtx.fillStyle = grad;
              maskScratchCtx.beginPath();
              maskScratchCtx.arc(px, py, rad, 0, Math.PI * 2);
              maskScratchCtx.fill();
            }

            regionScratchCtx.save();
            regionScratchCtx.globalCompositeOperation = "destination-in";
            regionScratchCtx.drawImage(maskScratch, 0, 0, layer.cw, layer.ch, 0, 0, layer.cw, layer.ch);
            regionScratchCtx.restore();

            const cx = bx + layer.cw * 0.5;
            const cy = by + layer.ch * 0.5;
            targetCtx.translate(cx, cy);
            targetCtx.scale(overshoot, overshoot);
            targetCtx.drawImage(regionScratch, 0, 0, layer.cw, layer.ch, -layer.cw * 0.5, -layer.ch * 0.5, layer.cw, layer.ch);
          }
          targetCtx.restore();
        }
      }

      if (!still && particles.length) {
        const samples = buildAirborneSamplesForSlot(cw, ch);
        if (samples.length) renderAirborneField(targetCtx, samples, cw, ch);
      }

      targetCtx.restore();

      if (lastMotion.flash > 0.002) {
        targetCtx.fillStyle = "rgba(255, 234, 240, " + clamp(lastMotion.flash, 0, FLASH_PEAK_MAX).toFixed(4) + ")";
        targetCtx.fillRect(0, 0, cw, ch);
      }
    }

    function start(skeleton, animState, startTrackTime) {
      ensureResidueImage();
      active = true;
      completed = false;
      aborted = false;
      simTime = 0;
      accum = 0;
      stepCount = 0;
      animTrackTime = typeof startTrackTime === "number" ? startTrackTime : 0;
      holdBaseTime = 0;
      holdingAtBase = false;
      rng = createRng(SEED);
      pulseFired = PULSES.map(() => false);
      pulseSpawned = PULSES.map(() => 0);
      pulsesFiredCount = 0;
      particles = [];
      nextParticleId = 1;
      regionRevealStart = REGION_DEFS.map(() => -1);
      lastMotion = computeMotion(0, false);
      if (skeleton) ensureReferenceBones(skeleton);
      return true;
    }

    function step(dtSeconds, skeleton, animState, still) {
      if (!active) return;
      const dt = Math.max(0, Math.min(0.1, Number(dtSeconds) || 0));
      accum += dt;
      while (accum >= DT && active) {
        stepOnce(skeleton, animState, Boolean(still));
        accum -= DT;
        if (simTime >= DURATION_S) {
          active = false;
          completed = true;
          if (onComplete) {
            try { onComplete({ aborted: false, pulses: pulsesFiredCount }); } catch (error) { /* ignore */ }
          }
          break;
        }
      }
    }

    function canSkip() {
      return active && pulsesFiredCount >= PULSES.length && simTime >= AFTERMATH_SKIP_MIN_S;
    }

    function finishEarly() {
      if (!canSkip()) return false;
      active = false;
      completed = true;
      if (onComplete) {
        try { onComplete({ aborted: false, skippedAftermath: true, pulses: pulsesFiredCount }); } catch (error) { /* ignore */ }
      }
      return true;
    }

    function stop() {
      const wasActive = active;
      active = false;
      aborted = wasActive;
      particles = [];
      return wasActive;
    }

    function snapshot() {
      return {
        active,
        completed,
        aborted,
        simTime: Math.round(simTime * 1000) / 1000,
        duration: DURATION_S,
        pulses: pulsesFiredCount,
        totalPulses: PULSES.length,
        revealedRegions: regionRevealStart.filter(function (t) { return t >= 0; }).length,
        canSkip: canSkip(),
        flash: lastMotion.flash,
        camX: lastMotion.camX,
        camY: lastMotion.camY,
        residueState,
        fieldScale: FIELD_SCALE
      };
    }

    return {
      preload: ensureResidueImage,
      start,
      step,
      drawOverlay,
      canSkip,
      finishEarly,
      stop,
      isActive: function () { return active; },
      getSimTime: function () { return simTime; },
      getCameraShake: function () { return { x: lastMotion.camX, y: lastMotion.camY }; },
      snapshot
    };
  }

  return {
    REF_W,
    REF_H,
    DT,
    FIELD_SCALE,
    FLASH_PEAK_MAX,
    DURATION_S,
    LAST_PULSE_S,
    AFTERMATH_SKIP_MIN_S,
    RESIDUE_SRC,
    REGION_DEFS,
    PULSES,
    computeMotion,
    createController
  };
});
