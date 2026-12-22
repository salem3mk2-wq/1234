(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessStrokeMode = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  // "Watch her" mode: she plays owner Spine JOI loops in the portrait; an idle player turn plays the worst legal move for them.
  const IDLE_MS = 2000;
  const TAUNT_GAP_MS = 8000;
  const TAUNT_CHANCE = 0.4;
  const TICK_MS = 100;
  const REPLY_DELAY_MS = 1400;
  const TRAIL_MS = 1600;
  const FADE_MS = 200;
  const CROSSFADE_MS = 250;
  const INTENSITY_MAX = 3;
  const MAX_LIVE_PARTICLES = 24;
  const WHISPER_MIN_GAP_MS = 20000;
  const WHISPER_MAX_GAP_MS = 23000;
  const WHISPER_INITIAL_DELAY_MS = 2200;
  const WHISPER_FADE_IN_MS = 250;
  const WHISPER_HOLD_MS = 2200;
  const WHISPER_FADE_OUT_MS = 400;
  const WHISPER_TOTAL_MS = WHISPER_FADE_IN_MS + WHISPER_HOLD_MS + WHISPER_FADE_OUT_MS;
  const SFX_DURATION_MS = 700;
  const AUTO_WHISPER_CHANCE = 0.5;
  const RUNTIME_SRC = "vendor/spine-webgl-3.8.js";
  const CLIMAX_RESIDUE_SRC = "content-assets/stroke-mode-v1/under/residue_clean.png";
  const STROKE_EPSILON = 1e-6;
  const CLIP_ORDER = Object.freeze(["boob", "feet", "ass"]);
  // Not a session clip: the under-table view plays it while stroke mode runs (player clicks the portrait bottom).
  const UNDER_TABLE_CLIP = "under";
  const PSD_FRAME = Object.freeze({ x: -500, y: 0, width: 1000, height: 832 });
  const CLIPS = Object.freeze({
    boob: Object.freeze({
      id: "stroke-boob",
      data: "content-assets/stroke-mode-v1/boob/boob.spine.js",
      animation: "test_stroke",
      duration: 0.7333,
      frame: PSD_FRAME,
      // Her stroking hand swings 16 degrees toward the cleavage so it never leaves the portrait.
      armOffset: Object.freeze({ bone: "forearm", dr: 16 }),
      marks: Object.freeze([0.1667, 0.5333])
    }),
    feet: Object.freeze({
      id: "stroke-feet",
      data: "content-assets/stroke-mode-v1/feet/feet.spine.js",
      animation: "test_stroke",
      duration: 0.4,
      frame: PSD_FRAME,
      marks: Object.freeze([0.2])
    }),
    ass: Object.freeze({
      id: "stroke-ass",
      data: "content-assets/stroke-mode-v1/ass/ass.spine.js",
      animation: "test_stroke",
      duration: 0.5,
      frame: PSD_FRAME,
      // The IK hand target moves inward and down so her stroking hand stays on her lower back, inside the portrait.
      armOffset: Object.freeze({ bone: "ik_hand_target", dx: 210, dy: -90 }),
      marks: Object.freeze([0.4333])
    }),
    // Under-table view of his lap (owner rig + animation 2026-11-26), shown in the under-table view. The fist is lowest at the loop start.
    // Wide frame (PSD x 150..850, up to her knees) so the whole scene reads at a modest zoom; the under-table
    // background shows through the empty areas. posY 1 anchors the bottom so wider portraits crop her legs, never his lap.
    under: Object.freeze({
      id: "stroke-under",
      data: "content-assets/stroke-mode-v1/under/under.spine.js",
      animation: "test_stroke",
      duration: 0.3667,
      frame: Object.freeze({ x: -350, y: 0, width: 700, height: 1275 }),
      posY: 1,
      handBone: "right_hand",
      marks: Object.freeze([0])
    })
  });
  const COPY = {
    zh: {
      label: "看著她",
      labelOn: "看著她（進行中）",
      player: "……可以一邊看著妳，一邊自己弄嗎？",
      reply: "想看著我自己弄？好啊♡",
      off: "哎呀，清醒過來了？",
      taunts: ["又把一顆子送上門了，謝謝招待♡"]
    },
    en: {
      label: "Watch her",
      labelOn: "Watch her (on)",
      player: "...I want to watch you while we play.",
      reply: "Want to watch me do it myself? Sure♡",
      off: "Oh my, sobered up?",
      taunts: ["Another piece for me? Thanks for the treat♡"]
    }
  };
  const SFX_WORDS = Object.freeze({
    zh: Object.freeze(["咕啾", "噗啾♡", "滋……", "咕滋", "啾♡"]),
    en: Object.freeze(["squelch", "schlick♡", "glk…", "slick", "chu♡"])
  });
  // Twitch words pop when a piece moves by itself (manga style B lettering).
  const TWITCH_WORDS = Object.freeze({
    zh: Object.freeze(["抖……♡", "顫……"]),
    en: Object.freeze(["twitch♡", "shiver…"])
  });
  // Hand-lettered manga SFX images (style A for strokes, style B for twitches), same order as the word lists.
  const SFX_ART_DIR = "content-assets/stroke-mode-v1/sfx/";
  const SFX_ART = Object.freeze({
    "咕啾": "a-zh-1.png", "噗啾♡": "a-zh-2.png", "滋……": "a-zh-3.png", "咕滋": "a-zh-4.png", "啾♡": "a-zh-5.png",
    "squelch": "a-en-1.png", "schlick♡": "a-en-2.png", "glk…": "a-en-3.png", "slick": "a-en-4.png", "chu♡": "a-en-5.png",
    "抖……♡": "b-zh-1.png", "顫……": "b-zh-2.png", "twitch♡": "b-en-1.png", "shiver…": "b-en-2.png"
  });
  const SFX_ART_ASPECT = Object.freeze({"a-en-1.png":2.6402877697841727,"a-en-2.png":2.3855421686746987,"a-en-3.png":1.7422222222222221,"a-en-4.png":2.129032258064516,"a-en-5.png":2.1758241758241756,"a-zh-1.png":2.005434782608696,"a-zh-2.png":2.1878453038674035,"a-zh-3.png":1.8605769230769231,"a-zh-4.png":1.9141414141414141,"a-zh-5.png":1.9790575916230366,"b-en-1.png":2.8686131386861313,"b-en-2.png":2.3294117647058825,"b-zh-1.png":2.0386740331491713,"b-zh-2.png":1.6981132075471699});
  const SFX_ART_HEIGHT = 51.3;
  const TWITCH_ART_HEIGHT = 56.7;
  const WHISPERS = Object.freeze({
    boob: Object.freeze({
      zh: Object.freeze(["一、二、一、二……眼睛跟著它跳♡"]),
      en: Object.freeze(["Look here... one, two♡"])
    }),
    feet: Object.freeze({
      zh: Object.freeze(["腳底的氣味……很香吧？"]),
      en: Object.freeze(["The scent of my soles... nice, isn't it?"])
    }),
    ass: Object.freeze({
      zh: Object.freeze(["從後面看，更色了吧♡"]),
      en: Object.freeze(["Looks lewd from behind too, right♡"])
    }),
    under: Object.freeze({
      zh: Object.freeze(["桌子底下……偷偷在弄什麼色色的事吧♡"]),
      en: Object.freeze(["Under the table... what are you up to down there♡"])
    }),
    autoMove: Object.freeze({
      zh: Object.freeze(["棋子自己走了喔♡ 手忙著別的事吧？"]),
      en: Object.freeze(["The pieces moved by themselves♡"])
    })
  });
  const HEART_COLORS = Object.freeze(["#ff6ec7", "#ff8ed8", "#ff78c8", "#c783ff", "#d591ff"]);
  const DEFAULT_HAND_DIRS = Object.freeze({
    boob: Object.freeze({ x: 1, y: 0 }),
    feet: Object.freeze({ x: 1, y: 0 }),
    ass: Object.freeze({ x: 0, y: 1 }),
    under: Object.freeze({ x: 0, y: 1 })
  });

  // Warm mist emitters per clip, in PSD canvas pixels (1000x832), anchored to a bone so they follow
  // the animation. vx/vy in portrait px/s; rate = seconds between puffs at intensity 0.
  const MIST_EMITTERS = Object.freeze({
    boob: [
      { bone: "head", x: 500, y: 281, vx: 16, vy: -3, spreadX: 30, life: 1.7, rate: 1.1, r0: 7, r1: 31, alpha: 0.62, breath: true },
      { bone: "torso", x: 505, y: 470, vx: 0, vy: -13, spreadX: 26, life: 3.0, rate: 0.75, r0: 10, r1: 39, alpha: 0.49 }
    ],
    feet: [
      { bone: "foot_toes", x: 445, y: 300, vx: -15, vy: -8, spreadX: 14, life: 2.8, rate: 0.85, r0: 8, r1: 34, alpha: 0.61 },
      { bone: "foot_toes", x: 570, y: 300, vx: 15, vy: -8, spreadX: 14, life: 2.8, rate: 0.85, r0: 8, r1: 34, alpha: 0.61 },
      { bone: "foot_toes", x: 505, y: 380, vx: 0, vy: -12, spreadX: 60, life: 3.2, rate: 0.7, r0: 10, r1: 42, alpha: 0.57 },
      { bone: "foot_sole", x: 505, y: 520, vx: 0, vy: -11, spreadX: 70, life: 3.4, rate: 0.8, r0: 12, r1: 44, alpha: 0.46 }
    ],
    ass: [
      { bone: "hip", x: 527, y: 590, vx: 0, vy: -12, spreadX: 34, life: 3.2, rate: 0.65, r0: 10, r1: 39, alpha: 0.57 },
      { bone: "hip", x: 430, y: 515, vx: -4, vy: -11, spreadX: 50, life: 3.0, rate: 1.0, r0: 10, r1: 39, alpha: 0.42 },
      { bone: "hip", x: 630, y: 515, vx: 4, vy: -11, spreadX: 50, life: 3.0, rate: 1.0, r0: 10, r1: 39, alpha: 0.42 },
      { bone: "head", x: 392, y: 124, vx: -16, vy: 3, spreadX: 10, life: 1.6, rate: 2.0, r0: 6, r1: 26, alpha: 0.57, breath: true }
    ],
    // No face here: faint heat off the tip and off her shoes.
    under: [
      { bone: "penis_tip", x: 508, y: 478, vx: 0, vy: -13, spreadX: 12, life: 2.6, rate: 0.95, r0: 7, r1: 30, alpha: 0.45, wisp: true },
      { bone: "her_foot_r", x: 390, y: 100, vx: -3, vy: -10, spreadX: 40, life: 3.0, rate: 1.2, r0: 9, r1: 36, alpha: 0.38, wisp: true },
      { bone: "her_foot_l", x: 600, y: 100, vx: 3, vy: -10, spreadX: 40, life: 3.0, rate: 1.2, r0: 9, r1: 36, alpha: 0.38, wisp: true }
    ]
  });
  // Mist never covers her eyes: eye rect in PSD pixels, anchored to the head bone.
  const MIST_EYE_BOXES = Object.freeze({
    boob: { x: 425, y: 145, w: 170, h: 72 },
    feet: { x: 425, y: 190, w: 170, h: 58 },
    ass: { x: 360, y: 15, w: 100, h: 66 }
  });
  const MAX_MIST_PARTICLES = 28;

  function allLines() {
    return Object.values(COPY).flatMap(c => [c.player, c.reply, c.off, ...c.taunts]);
  }

  // Down-stroke marks (seconds into the loop) crossed as trackTime advances from t0 to t1.
  function strokesCrossed(marks, duration, t0, t1) {
    const hits = [];
    if (!marks || !marks.length || !(duration > 0) || !(t1 > t0)) return hits;
    for (let cycle = Math.floor(t0 / duration); cycle <= Math.floor(t1 / duration); cycle += 1) {
      for (const mark of marks) {
        const at = cycle * duration + mark;
        if (at > t0 && at <= t1) hits.push(mark);
      }
    }
    return hits;
  }

  function strokeStart(sameEntry, lastTime, trackTime, paused) {
    if (sameEntry) return lastTime;
    return paused ? trackTime : Math.min(trackTime, 0) - STROKE_EPSILON;
  }

  // Match CSS `object-fit: cover; object-position: px% py%` for the 1000x832 PSD canvas.
  function parseObjectPosition(raw) {
    const parts = String(raw || "50% 40%").trim().split(/\s+/);
    const pct = (token, fallback) => {
      const m = /^(-?\d+(?:\.\d+)?)%$/.exec(token || "");
      return m ? Number(m[1]) / 100 : fallback;
    };
    return [pct(parts[0], 0.5), pct(parts[1], 0.4)];
  }

  function computeFrameCamera(frame, cw, ch, posX, posY, bounds) {
    const px = typeof posX === "number" ? posX : 0.5;
    const py = typeof posY === "number" ? posY : 0.4;
    let scale = Math.max(cw / frame.width, ch / frame.height);
    const margin = 6;
    // Clips stay registered to the 1000x832 portrait art (she sits behind the drawn table) unless a clip opts into
    // the art-cover fit (owner 2026-11-26: the cover zoom pushed her in front of the table).
    const art = bounds && bounds.coverArt ? bounds.art : null;
    if (art) {
      const cover = Math.max(cw / art.width, ch / art.height);
      // Preserve the original composition for boob/feet. Only ass requests a wider fit.
      if (bounds.fitHand) scale = Math.min(scale, (cw - margin * 2) / bounds.width, (ch - margin * 2) / bounds.height);
      scale = Math.max(scale, cover);
    }
    const renderedWidth = frame.width * scale;
    const renderedHeight = frame.height * scale;
    const offsetX = (cw - renderedWidth) * px;
    const offsetY = (ch - renderedHeight) * py;
    let cameraX = frame.x + frame.width / 2 + (0.5 - px) * (cw / scale - frame.width);
    let cameraY = frame.y + frame.height / 2 + (0.5 - py) * (frame.height - ch / scale);
    if (art) {
      const halfW = cw / (2 * scale), halfH = ch / (2 * scale);
      if (bounds.fitHand) {
        const fitAxis = (original, low, high) => low <= high ? clampNum(original, low, high) : (low + high) / 2;
        cameraX = fitAxis(cameraX, bounds.x + bounds.width - halfW + margin / scale, bounds.x + halfW - margin / scale);
        cameraY = fitAxis(cameraY, bounds.y + bounds.height - halfH + margin / scale, bounds.y + halfH - margin / scale);
      }
      cameraX = clampNum(cameraX, art.x + halfW, art.x + art.width - halfW);
      cameraY = clampNum(cameraY, art.y + halfH, art.y + art.height - halfH);
    }
    return { scale, cameraX, cameraY, renderedWidth, renderedHeight, offsetX, offsetY };
  }

  // Apply the animation, then a constant per-clip arm offset (CLIPS[clip].armOffset) for the world transform only.
  // The local values are restored right after, so the offset never accumulates across frames.
  function poseSkeleton(state, skeleton, def) {
    state.apply(skeleton);
    const offset = def && def.armOffset;
    const bone = offset && skeleton.findBone(offset.bone);
    if (!bone) {
      skeleton.updateWorldTransform();
      return;
    }
    const dx = offset.dx || 0, dy = offset.dy || 0, dr = offset.dr || 0;
    bone.x += dx; bone.y += dy; bone.rotation += dr;
    skeleton.updateWorldTransform();
    bone.x -= dx; bone.y -= dy; bone.rotation -= dr;
  }

  // Sample a separate skeleton so loading never advances or changes the live animation.
  function sampleAnimationBounds(spine, skeletonData, def) {
    const skeleton = new spine.Skeleton(skeletonData);
    const state = new spine.AnimationState(new spine.AnimationStateData(skeletonData));
    const track = state.setAnimation(0, def.animation, false);
    const duration = track.animation.duration;
    const samples = [];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    let artLeft = -Infinity, artBottom = -Infinity, artRight = Infinity, artTop = Infinity;
    const artSamples = [];
    for (let i = 0; i <= 30; i += 1) {
      skeleton.setToSetupPose();
      track.trackTime = duration * i / 30;
      poseSkeleton(state, skeleton, def);
      const vertices = [], artVertices = [];
      for (const slot of skeleton.slots) {
        const attachment = slot.getAttachment();
        if (!attachment) continue;
        const moving = /hand|forearm|upper_arm/i.test(slot.data.name + " " + slot.bone.data.name + " " + attachment.name);
        const target = moving ? vertices : artVertices;
        if (attachment instanceof spine.RegionAttachment) {
          const world = new Float32Array(8);
          attachment.computeWorldVertices(slot.bone, world, 0, 2);
          target.push(...world);
        } else if (attachment instanceof spine.MeshAttachment) {
          const world = new Float32Array(attachment.worldVerticesLength);
          attachment.computeWorldVertices(slot, 0, world.length, world, 0, 2);
          target.push(...world);
        }
      }
      if (artVertices.length) {
        const ax = artVertices.filter((_, j) => j % 2 === 0), ay = artVertices.filter((_, j) => j % 2 === 1);
        const left = Math.min(...ax), bottom = Math.min(...ay), right = Math.max(...ax), top = Math.max(...ay);
        artSamples.push({ x: left, y: bottom, width: right - left, height: top - bottom });
        // Intersect per-frame unions: the portrait must be covered at every sampled time.
        artLeft = Math.max(artLeft, left); artBottom = Math.max(artBottom, bottom);
        artRight = Math.min(artRight, right); artTop = Math.min(artTop, top);
      }
      if (!vertices.length) continue;
      const xs = vertices.filter((_, j) => j % 2 === 0);
      const ys = vertices.filter((_, j) => j % 2 === 1);
      const x = Math.min(...xs), y = Math.min(...ys);
      const right = Math.max(...xs), top = Math.max(...ys);
      samples.push({ time: track.trackTime, x, y, width: right - x, height: top - y });
      minX = Math.min(minX, x); minY = Math.min(minY, y);
      maxX = Math.max(maxX, right); maxY = Math.max(maxY, top);
    }
    return samples.length ? { x: minX, y: minY, width: maxX - minX, height: maxY - minY, samples, artSamples, fitHand: Boolean(def.fitHand), coverArt: Boolean(def.coverArt), art: { x: artLeft, y: artBottom, width: artRight - artLeft, height: artTop - artBottom } } : null;
  }

  function worldToPortrait(cam, cw, ch, wx, wy) {
    return {
      x: cw * 0.5 + (wx - cam.cameraX) * cam.scale,
      y: ch * 0.5 - (wy - cam.cameraY) * cam.scale
    };
  }

  function clampNum(v, lo, hi) {
    if (hi < lo) return (lo + hi) * 0.5;
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function rectsIntersect(a, b) {
    if (!a || !b) return false;
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function computeFaceBox(headBone, cam, cw, ch) {
    if (headBone && cam && cw > 0 && ch > 0) {
      const base = worldToPortrait(cam, cw, ch, headBone.worldX, headBone.worldY);
      const len = (headBone.data && headBone.data.length) || 140;
      const tip = worldToPortrait(
        cam,
        cw,
        ch,
        headBone.worldX + len * headBone.a,
        headBone.worldY + len * headBone.c
      );
      const lenPx = Math.max(76, Math.hypot(tip.x - base.x, tip.y - base.y));
      const padX = Math.max(50, lenPx * 0.48);
      const padTop = Math.max(22, lenPx * 0.2);
      const padBottom = Math.max(14, lenPx * 0.14);
      const minX = Math.min(base.x, tip.x) - padX;
      const maxX = Math.max(base.x, tip.x) + padX;
      const minY = Math.min(base.y, tip.y) - padTop;
      const maxY = Math.max(base.y, tip.y) + padBottom;
      return {
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
        mouthX: base.x,
        mouthY: base.y
      };
    }
    const w = cw > 0 ? cw : 360;
    const h = ch > 0 ? ch : 656;
    return {
      x: w * 0.24,
      y: h * 0.06,
      width: w * 0.52,
      height: h * 0.30,
      mouthX: w * 0.5,
      mouthY: h * 0.31
    };
  }

  function avoidFaceBox(cx, cy, halfW, halfH, faceBox, cw, ch) {
    let x = clampNum(cx, halfW + 4, cw - halfW - 4);
    let y = clampNum(cy, halfH + 4, ch - halfH - 4);
    if (!faceBox) return { x, y };
    const rect = { x: x - halfW, y: y - halfH, width: halfW * 2, height: halfH * 2 };
    if (!rectsIntersect(rect, faceBox)) return { x, y };
    const candidates = [
      { x: faceBox.x - halfW - 6, y },
      { x: faceBox.x + faceBox.width + halfW + 6, y },
      { x, y: faceBox.y + faceBox.height + halfH + 6 },
      { x, y: faceBox.y - halfH - 6 }
    ];
    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < candidates.length; i += 1) {
      const c = candidates[i];
      if (c.x < halfW + 4 || c.x > cw - halfW - 4 || c.y < halfH + 4 || c.y > ch - halfH - 4) continue;
      const r = { x: c.x - halfW, y: c.y - halfH, width: halfW * 2, height: halfH * 2 };
      if (rectsIntersect(r, faceBox)) continue;
      const d = Math.hypot(c.x - cx, c.y - cy);
      if (d < bestDist) { bestDist = d; best = c; }
    }
    if (best) return best;
    return {
      x: clampNum(cx, halfW + 4, cw - halfW - 4),
      y: clampNum(faceBox.y + faceBox.height + halfH + 8, halfH + 4, ch - halfH - 4)
    };
  }

  function pickNonRepeating(pool, lastValue, rng) {
    if (!pool || !pool.length) return "";
    if (pool.length === 1) return pool[0];
    const choices = [];
    for (let i = 0; i < pool.length; i += 1) {
      if (pool[i] !== lastValue) choices.push(pool[i]);
    }
    const list = choices.length ? choices : pool;
    const idx = Math.min(list.length - 1, Math.floor((rng || Math.random)() * list.length));
    return list[idx];
  }

  // Worst move for the player (red): the move after which black's best reply leaves black best off.
  function scoreMoves(o) {
    return o.moves.map(choice => {
      const board = o.after(choice);
      const replies = o.replies(board);
      let score;
      if (!replies.length) score = -Infinity;
      else {
        score = -Infinity;
        for (const reply of replies) {
          const v = o.evaluate(o.afterReply(board, reply));
          if (v > score) score = v;
        }
      }
      return { choice, score };
    });
  }

  function pickWorst(o) {
    const scored = scoreMoves(o);
    if (!scored.length) return null;
    const top = Math.max(...scored.map(s => s.score));
    const ties = scored.filter(s => s.score === top);
    const rng = o.rng || Math.random;
    return ties[Math.min(ties.length - 1, Math.floor(rng() * ties.length))].choice;
  }

  function createSpinePresenter(options) {
    const doc = options.document;
    const win = doc && doc.defaultView;
    const host = options.host || null;
    const prefersReducedMotion = options.prefersReducedMotion || (() => false);
    const onStroke = typeof options.onStroke === "function" ? options.onStroke : null;
    const onFrame = typeof options.onFrame === "function" ? options.onFrame : null;
    const onTransition = typeof options.onTransition === "function" ? options.onTransition : null;
    let climaxSim = options.climaxSim || null;
    const clips = new Map();
    const loadingClips = new Map();
    const failed = new Set();
    let canvas = null;
    let gl = null;
    let renderer = null;
    let active = false;
    let wantedClip = null;
    let currentClip = null;
    let crossfade = null;
    let raf = null;
    let lastFrameTime = 0;
    let fadeTimer = null;
    let prefetchTimer = null;
    let strokeEntry = null;
    let strokeTime = 0;
    let lastTrackTime = 0;
    let drawCount = 0;
    let prevHand = null;
    let prevHandClip = null;
    let lastHandDir = { x: 1, y: 0 };
    let lastPose = null;
    const frameSamples = [];

    function perfNow() {
      return win && win.performance && typeof win.performance.now === "function" ? win.performance.now() : Date.now();
    }

    function recordFrameTime(ms) {
      if (!(ms >= 0)) return;
      frameSamples.push(ms);
      if (frameSamples.length > 60) frameSamples.shift();
    }

    function frameTimeStats() {
      if (!frameSamples.length) return { count: 0, avgMs: 0, p95Ms: 0, maxMs: 0 };
      let sum = 0;
      let max = 0;
      for (let i = 0; i < frameSamples.length; i += 1) {
        const v = frameSamples[i];
        sum += v;
        if (v > max) max = v;
      }
      const sorted = frameSamples.slice().sort((x, y) => x - y);
      const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
      return {
        count: frameSamples.length,
        avgMs: Math.round((sum / frameSamples.length) * 100) / 100,
        p95Ms: Math.round(p95 * 100) / 100,
        maxMs: Math.round(max * 100) / 100
      };
    }

    // Emitter positions are converted once to bone-local space from the setup pose,
    // then mapped through the live bones every frame.
    const mistLocals = new Map();
    function mistLocalsFor(primary) {
      if (mistLocals.has(primary.name)) return mistLocals.get(primary.name);
      let locals = null;
      try {
        const spineNs = win.spine;
        const setup = new spineNs.Skeleton(primary.skeleton.data);
        setup.setToSetupPose();
        setup.updateWorldTransform();
        const toLocal = (boneName, px, py) => {
          const bone = setup.findBone(boneName) || setup.getRootBone();
          const v = new spineNs.Vector2(px - 500, 832 - py);
          bone.worldToLocal(v);
          return { bone: bone.data.name, lx: v.x, ly: v.y };
        };
        const emitters = (MIST_EMITTERS[primary.name] || []).map(e => Object.assign({ def: e }, toLocal(e.bone, e.x, e.y)));
        const eye = MIST_EYE_BOXES[primary.name];
        const eyeCorners = eye ? [[eye.x, eye.y], [eye.x + eye.w, eye.y], [eye.x, eye.y + eye.h], [eye.x + eye.w, eye.y + eye.h]]
          .map(([px, py]) => toLocal("head", px, py)) : [];
        locals = { emitters, eyeCorners };
      } catch (error) { locals = { emitters: [], eyeCorners: [] }; }
      mistLocals.set(primary.name, locals);
      return locals;
    }
    function computeMistAnchors(primary, cam, cw, ch) {
      const locals = mistLocalsFor(primary);
      const spineNs = win.spine;
      const toScreen = (entry) => {
        const bone = primary.skeleton.findBone(entry.bone);
        if (!bone || !spineNs) return null;
        const v = new spineNs.Vector2(entry.lx, entry.ly);
        bone.localToWorld(v);
        return worldToPortrait(cam, cw, ch, v.x, v.y);
      };
      const scale = cam.scale || 1;
      const emitters = [];
      for (const entry of locals.emitters) {
        const p = toScreen(entry);
        if (p) emitters.push({ x: p.x, y: p.y, def: entry.def, scale });
      }
      let eyeBox = null;
      const corners = locals.eyeCorners.map(toScreen).filter(Boolean);
      if (corners.length === 4) {
        const xs = corners.map(c => c.x), ys = corners.map(c => c.y);
        const minX = Math.min(...xs), minY = Math.min(...ys);
        eyeBox = { x: minX, y: minY, width: Math.max(...xs) - minX, height: Math.max(...ys) - minY };
      }
      return { emitters, eyeBox };
    }

    function computePose(primary, cam, cw, ch, dpr, still) {
      const handBone = primary.skeleton.findBone(primary.def.handBone || "hand");
      const headBone = primary.skeleton.findBone("head");
      const handRaw = handBone
        ? worldToPortrait(cam, cw, ch, handBone.worldX, handBone.worldY)
        : { x: cw * 0.5, y: ch * 0.55 };
      if (prevHandClip !== primary.name) {
        prevHandClip = primary.name;
        prevHand = null;
        const defDir = DEFAULT_HAND_DIRS[primary.name] || { x: 1, y: 0 };
        lastHandDir = { x: defDir.x, y: defDir.y };
      }
      if (prevHand) {
        const dx = handRaw.x - prevHand.x;
        const dy = handRaw.y - prevHand.y;
        const mag = Math.hypot(dx, dy);
        if (mag > 0.5) lastHandDir = { x: dx / mag, y: dy / mag };
      }
      prevHand = { x: handRaw.x, y: handRaw.y };
      const faceBox = computeFaceBox(headBone, cam, cw, ch);
      const mist = computeMistAnchors(primary, cam, cw, ch);
      return {
        mist,
        clip: primary.name,
        cw,
        ch,
        dpr,
        still,
        camera: cam,
        handRaw,
        handWorld: handBone ? { x: handBone.worldX, y: handBone.worldY } : null,
        handDir: { x: lastHandDir.x, y: lastHandDir.y },
        faceBox
      };
    }

    function isStill() {
      const html = doc && doc.documentElement;
      const body = doc && doc.body;
      return Boolean(
        prefersReducedMotion()
        || (html && html.dataset && html.dataset.motion === "still")
        || (body && body.dataset && (body.dataset.motion === "still" || body.dataset.layoutReduced === "1"))
      );
    }

    function loadScript(src) {
      return new Promise((resolve, reject) => {
        if (!doc || !doc.head) { reject(new Error("no document")); return; }
        const existing = doc.querySelector('script[data-service-spine-src="' + src + '"]');
        if (existing && existing.dataset.loaded === "1") { resolve(); return; }
        const script = existing || doc.createElement("script");
        script.addEventListener("load", () => { script.dataset.loaded = "1"; resolve(); }, { once: true });
        script.addEventListener("error", () => reject(new Error("load " + src)), { once: true });
        if (!existing) {
          script.src = src;
          script.dataset.serviceSpineSrc = src;
          doc.head.append(script);
        }
      });
    }

    function loadImage(src) {
      return new Promise((resolve, reject) => {
        const image = new win.Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("texture"));
        image.src = src;
      });
    }

    function ensureCanvas() {
      if (canvas) return true;
      if (!host || !win || !win.spine || !win.spine.webgl) return false;
      canvas = doc.createElement("canvas");
      canvas.className = "stroke-spine-layer";
      canvas.dataset.testid = "stroke-spine-portrait";
      canvas.setAttribute("data-testid", "stroke-spine-portrait");
      canvas.setAttribute("aria-hidden", "true");
      canvas.hidden = true;
      host.append(canvas);
      gl = new win.spine.webgl.ManagedWebGLRenderingContext(canvas, {
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        preserveDrawingBuffer: true
      });
      if (!gl || !gl.gl) {
        canvas.remove();
        canvas = null;
        gl = null;
        return false;
      }
      renderer = new win.spine.webgl.SceneRenderer(canvas, gl, false);
      return true;
    }

    function loadClip(name) {
      const def = CLIPS[name];
      if (!def || !host) return Promise.resolve(false);
      if (clips.has(name)) return Promise.resolve(true);
      if (failed.has(name)) return Promise.resolve(false);
      if (loadingClips.has(name)) return loadingClips.get(name);
      const task = (async () => {
        if (!win.spine || !win.spine.webgl) await loadScript(RUNTIME_SRC);
        if (!win.ChessServiceSpineData || !win.ChessServiceSpineData[def.id]) await loadScript(def.data);
        const data = win.ChessServiceSpineData && win.ChessServiceSpineData[def.id];
        if (!data) throw new Error("missing spine data " + def.id);
        if (!ensureCanvas()) throw new Error("webgl unavailable");
        const image = await loadImage(data.png);
        const spine = win.spine;
        const texture = new spine.webgl.GLTexture(gl, image);
        const atlas = new spine.TextureAtlas(data.atlas, () => texture);
        const json = new spine.SkeletonJson(new spine.AtlasAttachmentLoader(atlas));
        const skeletonData = json.readSkeletonData(data.skeleton);
        const skeleton = new spine.Skeleton(skeletonData);
        skeleton.setToSetupPose();
        const stateData = new spine.AnimationStateData(skeletonData);
        const animationState = new spine.AnimationState(stateData);
        animationState.setAnimation(0, def.animation, true);
        poseSkeleton(animationState, skeleton, def);
        const motionBounds = sampleAnimationBounds(spine, skeletonData, def);
        clips.set(name, { name, def, skeleton, animationState, texture, motionBounds });
        return true;
      })().catch(() => {
        failed.add(name);
        return false;
      }).finally(() => {
        loadingClips.delete(name);
      });
      loadingClips.set(name, task);
      return task;
    }

    function prefetch(name) {
      if (!name || !CLIPS[name] || clips.has(name) || failed.has(name) || loadingClips.has(name)) return;
      win.clearTimeout(prefetchTimer);
      prefetchTimer = win.setTimeout(() => {
        prefetchTimer = null;
        loadClip(name);
      }, 80);
    }

    function stopRaf() {
      if (raf !== null) win.cancelAnimationFrame(raf);
      raf = null;
      lastFrameTime = 0;
    }

    function clearFadeTimer() {
      if (fadeTimer !== null) win.clearTimeout(fadeTimer);
      fadeTimer = null;
    }

    function emitMarks(clipEntry, pose) {
      const entry = clipEntry.animationState.getCurrent(0);
      if (!entry || !entry.animation) return;
      const paused = !(clipEntry.animationState.timeScale > 0) || !(entry.timeScale > 0);
      const t1 = entry.trackTime;
      const t0 = strokeStart(strokeEntry === entry, strokeTime, t1, paused);
      strokeEntry = entry;
      strokeTime = t1;
      lastTrackTime = t1;
      if (isStill()) return;
      const duration = entry.animation.duration || clipEntry.def.duration;
      const hits = strokesCrossed(clipEntry.def.marks, duration, t0, t1);
      if (hits.length && onStroke) {
        try {
          onStroke({
            clip: clipEntry.name,
            mark: hits[hits.length - 1],
            trackTime: t1,
            loopTime: duration > 0 ? (t1 % duration) : 0,
            duration,
            pose
          });
        } catch (error) { /* audio must never break portrait */ }
      }
    }

    function draw(deltaSeconds) {
      if (!renderer || !gl || !canvas || canvas.hidden || !currentClip) return;
      const primary = clips.get(currentClip);
      if (!primary) return;
      const tStart = perfNow();
      const css = win.getComputedStyle(canvas);
      const cw = parseFloat(css.width) || canvas.clientWidth;
      const ch = parseFloat(css.height) || canvas.clientHeight;
      if (!(cw > 0 && ch > 0)) return;
      const layoutScale = win.ChessLayout ? win.ChessLayout.scale : 1;
      const dpr = (win.devicePixelRatio || 1) * layoutScale;
      const bw = Math.round(cw * dpr);
      const bh = Math.round(ch * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      gl.gl.viewport(0, 0, canvas.width, canvas.height);
      renderer.camera.setViewport(cw, ch);
      const hostCss = host ? win.getComputedStyle(host) : css;
      const pos = parseObjectPosition(hostCss.getPropertyValue("--art-object-position"));
      const posY = typeof primary.def.posY === "number" ? primary.def.posY : pos[1];
      const cam = computeFrameCamera(primary.def.frame, cw, ch, pos[0], posY, primary.motionBounds);
      renderer.camera.zoom = 1 / cam.scale;
      renderer.camera.position.x = cam.cameraX;
      renderer.camera.position.y = cam.cameraY;

      const still = isStill();
      const climaxActive = Boolean(climaxSim && climaxSim.isActive() && currentClip === UNDER_TABLE_CLIP);
      const step = still && !climaxActive ? 0 : deltaSeconds;
      if (climaxActive) {
        climaxSim.step(deltaSeconds, primary.skeleton, primary.animationState, still);
        const shake = climaxSim.getCameraShake();
        renderer.camera.position.x = cam.cameraX - (shake.x * (cw / 720)) / cam.scale;
        renderer.camera.position.y = cam.cameraY + (shake.y * (ch / 1312)) / cam.scale;
      } else {
        primary.animationState.timeScale = still ? 0 : 1;
        primary.animationState.update(step);
        poseSkeleton(primary.animationState, primary.skeleton, primary.def);
      }
      const pose = computePose(primary, cam, cw, ch, dpr, still);
      pose.climaxActive = climaxActive;
      lastPose = pose;
      if (!climaxActive) emitMarks(primary, pose);

      let outgoing = null;
      let mix = 1;
      if (crossfade) {
        crossfade.elapsed += step;
        mix = still || !(crossfade.duration > 0) ? 1 : Math.min(1, crossfade.elapsed / crossfade.duration);
        outgoing = clips.get(crossfade.from) || null;
        if (outgoing && mix < 1) {
          outgoing.animationState.timeScale = still ? 0 : 1;
          outgoing.animationState.update(step);
          poseSkeleton(outgoing.animationState, outgoing.skeleton, outgoing.def);
        } else {
          crossfade = null;
          outgoing = null;
          mix = 1;
        }
      }

      const context = gl.gl;
      context.clearColor(0, 0, 0, 0);
      context.clear(context.COLOR_BUFFER_BIT);
      renderer.begin();
      if (outgoing && mix < 1) {
        outgoing.skeleton.color.a = 1 - mix;
        renderer.drawSkeleton(outgoing.skeleton, true);
        outgoing.skeleton.color.a = 1;
      }
      primary.skeleton.color.a = mix;
      renderer.drawSkeleton(primary.skeleton, true);
      primary.skeleton.color.a = 1;
      renderer.end();
      if (onFrame) {
        try { onFrame(step, pose, primary.skeleton); } catch (error) { /* fx must never break portrait */ }
      }
      drawCount += 1;
      recordFrameTime(perfNow() - tStart);
    }

    function frame(time) {
      raf = null;
      if (!active || !canvas || canvas.hidden || (doc && doc.visibilityState === "hidden")) return;
      const delta = lastFrameTime ? Math.min(0.1, (time - lastFrameTime) / 1000) : 0;
      lastFrameTime = time;
      draw(delta);
      const climaxRunning = Boolean(climaxSim && climaxSim.isActive());
      if ((!isStill() || climaxRunning) && active) raf = win.requestAnimationFrame(frame);
    }

    function startRaf() {
      if (raf !== null || !active || !canvas || canvas.hidden || (doc && doc.visibilityState === "hidden")) return;
      lastFrameTime = 0;
      raf = win.requestAnimationFrame(frame);
    }

    function hideFallback() {
      stopRaf();
      clearFadeTimer();
      if (canvas) {
        canvas.classList.remove("is-visible");
        canvas.hidden = true;
      }
      if (doc && doc.body) {
        delete doc.body.dataset.strokeSpine;
        delete doc.body.dataset.strokeClip;
      }
    }

    function show(name, nextName, showOpts) {
      active = true;
      wantedClip = name;
      clearFadeTimer();
      const immediateCut = Boolean(showOpts && showOpts.immediate);
      return loadClip(name).then(ok => {
        if (!active || wantedClip !== name) return false;
        if (!ok) {
          hideFallback();
          return false;
        }
        const entry = clips.get(name);
        const prevClip = currentClip;
        const switching = Boolean(!immediateCut && prevClip && prevClip !== name && clips.has(prevClip) && !isStill());
        if (switching) {
          crossfade = { from: prevClip, to: name, elapsed: 0, duration: CROSSFADE_MS / 1000 };
        } else {
          crossfade = null;
        }
        currentClip = name;
        strokeEntry = null;
        strokeTime = 0;
        if (entry && !(climaxSim && climaxSim.isActive() && name === UNDER_TABLE_CLIP)) {
          const track = entry.animationState.setAnimation(0, entry.def.animation, true);
          track.trackTime = 0;
          poseSkeleton(entry.animationState, entry.skeleton, entry.def);
        }
        if (canvas) {
          canvas.hidden = false;
          canvas.dataset.clip = name;
        }
        if (doc && doc.body) {
          doc.body.dataset.strokeSpine = "on";
          doc.body.dataset.strokeClip = name;
        }
        draw(0);
        if (switching && onTransition) {
          try { onTransition({ from: prevClip, to: name, pose: lastPose }); } catch (error) { /* fx must never break portrait */ }
        }
        if (canvas) {
          if (isStill() || immediateCut) canvas.classList.add("is-visible");
          else win.requestAnimationFrame(() => { if (active && canvas && !canvas.hidden) canvas.classList.add("is-visible"); });
        }
        if (!isStill() || (climaxSim && climaxSim.isActive())) startRaf();
        if (nextName) prefetch(nextName);
        return true;
      });
    }

    function hide(immediate) {
      active = false;
      crossfade = null;
      stopRaf();
      clearFadeTimer();
      if (doc && doc.body) {
        delete doc.body.dataset.strokeSpine;
        delete doc.body.dataset.strokeClip;
      }
      if (!canvas) return;
      canvas.classList.remove("is-visible");
      if (immediate || isStill()) {
        canvas.hidden = true;
      } else {
        fadeTimer = win.setTimeout(() => {
          fadeTimer = null;
          if (!active && canvas) canvas.hidden = true;
        }, FADE_MS);
      }
    }

    function onVisibilityChange() {
      if (!doc) return;
      if (doc.visibilityState === "hidden") stopRaf();
      else if (active && currentClip && canvas && !canvas.hidden && !isStill()) startRaf();
    }
    if (doc && doc.addEventListener) doc.addEventListener("visibilitychange", onVisibilityChange);

    function destroy() {
      hide(true);
      win.clearTimeout(prefetchTimer);
      prefetchTimer = null;
      if (doc && doc.removeEventListener) doc.removeEventListener("visibilitychange", onVisibilityChange);
      if (canvas) canvas.remove();
      canvas = null;
      gl = null;
      renderer = null;
      clips.clear();
    }

    function snapshot() {
      const clipDef = CLIPS[currentClip || wantedClip] || null;
      return {
        clip: currentClip || wantedClip || null,
        loaded: [...clips.keys()],
        failed: [...failed],
        visible: Boolean(canvas && !canvas.hidden && doc && doc.body && doc.body.dataset.strokeSpine === "on"),
        rendering: raf !== null,
        crossfading: Boolean(crossfade),
        crossfadeAlpha: crossfade && crossfade.duration > 0 ? Math.min(1, crossfade.elapsed / crossfade.duration) : 0,
        trackTime: lastTrackTime,
        duration: clipDef ? clipDef.duration : 0,
        drawCount,
        frameTime: frameTimeStats(),
        pose: lastPose,
        motionBounds: clips.has(currentClip) ? clips.get(currentClip).motionBounds : null
      };
    }

    return {
      loadClip,
      prefetch,
      show,
      hide,
      destroy,
      snapshot,
      setClimaxSim: function (sim) { climaxSim = sim || null; },
      getClipEntry: function (name) { return clips.get(name) || null; },
      isRendering: function () { return raf !== null; },
      startRaf
    };
  }

  function createFxOverlay(options) {
    const doc = options.document;
    const win = doc && doc.defaultView;
    const host = options.host || null;
    const rng = options.rng || Math.random;
    const prefersReducedMotion = options.prefersReducedMotion || (() => false);
    let climaxSim = options.climaxSim || null;
    let layer = null;
    let vignette = null;
    let canvas = null;
    let ctx = null;
    const sfxNodes = [];
    let whisperNode = null;
    let active = false;
    let lastPose = null;
    let ambientHeartTimer = 0;
    let breathTimer = 0;
    let vignetteActive = false;
    let vignetteAge = 0;
    let vignettePeak = 0.18;
    let vignetteOpacity = 0;
    let sfxCursor = 0;
    let whisperState = null;
    let transitionBursts = 0;
    let lastBeat = null;
    const particles = [];
    const mistParticles = [];
    const mistTimers = [];
    let mistClip = null;
    let mistSprite = null;
    let mistAtlas = null, mistFrames = null, mistAtlasState = "idle";
    const CLIMAX_MIST_SEED = 0x57B0C315;
    const CLIMAX_AFTERMATH_ANCHORS = Object.freeze([
      Object.freeze({ x: 335, y: 945 }),
      Object.freeze({ x: 475, y: 655 }),
      Object.freeze({ x: 265, y: 715 })
    ]);
    function createSeededRng(seed) {
      let s = seed >>> 0;
      return function next() {
        s |= 0;
        s = (s + 0x6D2B79F5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    let climaxMistRng = createSeededRng(CLIMAX_MIST_SEED);
    let climaxAftermathMistTimer = 0.22;
    let climaxAftermathMistIndex = 0;
    let climaxMistSpawned = 0;
    // The game's own steam texture (under-table / footjob steam), cropped to its painted area (owner 2026-11-26).
    const STEAM_SRC = "generated-assets/steam.png";
    const STEAM_FRAME = Object.freeze({ x: 287, y: 174, w: 474, h: 630 });
    function loadMistAtlas() {
      if (mistAtlasState !== "idle" || !doc) return;
      mistAtlasState = "loading";
      const img = doc.createElement("img");
      img.onload = () => {
        if (!(img.naturalWidth >= STEAM_FRAME.x + STEAM_FRAME.w && img.naturalHeight >= STEAM_FRAME.y + STEAM_FRAME.h)) { mistAtlasState = "failed"; return; }
        mistFrames = { steam: STEAM_FRAME }; mistAtlas = img; mistAtlasState = "loaded";
      };
      img.onerror = () => { mistAtlasState = "failed"; };
      img.src = STEAM_SRC;
    }
    const sfxStates = [];

    function getMistSprite() {
      loadMistAtlas();
      if (mistAtlas) return mistAtlas;
      if (mistSprite || !doc) return mistSprite;
      const c = doc.createElement("canvas");
      c.width = 64; c.height = 64;
      const g = c.getContext("2d");
      if (!g) return null;
      const grad = g.createRadialGradient(32, 32, 1, 32, 32, 32);
      grad.addColorStop(0, "rgba(255,246,250,0.95)");
      grad.addColorStop(0.35, "rgba(255,232,244,0.6)");
      grad.addColorStop(0.7, "rgba(255,220,238,0.2)");
      grad.addColorStop(1, "rgba(255,220,238,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      mistSprite = c;
      return mistSprite;
    }

    function advanceMistParticles(dt, eye) {
      for (let i = mistParticles.length - 1; i >= 0; i -= 1) {
        const p = mistParticles[i];
        p.age += dt;
        p.rotation += p.spin * dt;
        if (p.age >= p.dur) { mistParticles.splice(i, 1); continue; }
        const drag = p.breath ? Math.max(0, 1 - p.age * 0.9) : 1;
        p.x += (p.vx * drag + Math.sin(p.age * 2.1 * 0.45 + p.phase) * p.curl) * dt;
        p.y += p.vy * dt;
        const t = p.age / p.dur;
        const r = p.r0 + (p.r1 - p.r0) * Math.sqrt(t);
        if (eye && !p.fadingEye && p.x + r > eye.x && p.x - r < eye.x + eye.width && p.y + r > eye.y && p.y - r < eye.y + eye.height) {
          p.fadingEye = true;
          p.dur = Math.min(p.dur, p.age + 0.22);
        }
      }
    }

    function stepMist(dt, pose, lvl) {
      const mist = pose && pose.mist;
      if (!mist) return;
      if (mistClip !== pose.clip) { mistClip = pose.clip; mistTimers.length = 0; }
      const rateScale = 1 / (1 + 0.3 * lvl);
      mist.emitters.forEach((em, i) => {
        if (mistTimers[i] === undefined) mistTimers[i] = rng() * em.def.rate * 1.7;
        mistTimers[i] -= dt;
        if (mistTimers[i] > 0) return;
        mistTimers[i] = em.def.rate * 1.7 * rateScale * (0.75 + rng() * 0.5);
        if (mistParticles.length >= MAX_MIST_PARTICLES) mistParticles.shift();
        const k = Math.max(0.55, Math.min(1.6, em.scale / 0.36));
        mistParticles.push({
          x: em.x + (rng() - 0.5) * em.def.spreadX * em.scale, y: em.y + (rng() - 0.5) * 6,
          vx: (em.def.vx + (rng() - 0.5) * 6) * k * 0.45, vy: (em.def.vy + (rng() - 0.5) * 4) * k * 0.45,
          r0: em.def.r0 * k * 1.25, r1: em.def.r1 * k * 1.25 * (1 + 0.12 * lvl),
          alpha: em.def.alpha * (1 + 0.15 * lvl), age: 0, dur: em.def.life * 1.7 * (0.85 + rng() * 0.3),
          variant: "steam", flip: rng() < 0.5 ? -1 : 1,
          rotation: (rng() - 0.5) * 0.2, spin: 0,
          phase: rng() * 6.28, curl: (rng() < 0.5 ? -1 : 1) * (4 + rng() * 6) * 0.45, breath: Boolean(em.def.breath)
        });
      });
      advanceMistParticles(dt, mist.eyeBox);
    }

    function resetClimaxMist() {
      mistParticles.length = 0;
      climaxMistRng = createSeededRng(CLIMAX_MIST_SEED);
      climaxAftermathMistTimer = 0.22;
      climaxAftermathMistIndex = 0;
      climaxMistSpawned = 0;
      loadMistAtlas();
    }

    function pushClimaxMistPuff(x, y, k, cfg) {
      if (mistParticles.length >= MAX_MIST_PARTICLES) mistParticles.shift();
      climaxMistSpawned += 1;
      mistParticles.push({
        x: x + (climaxMistRng() - 0.5) * cfg.spreadX * k,
        y: y + (climaxMistRng() - 0.5) * 6,
        vx: (cfg.vx + (climaxMistRng() - 0.5) * cfg.vxSpread) * k * 0.45,
        vy: (cfg.vy + (climaxMistRng() - 0.5) * cfg.vySpread) * k * 0.45,
        r0: cfg.r0 * k * 2.5,
        r1: cfg.r1 * k * 2.5,
        alpha: cfg.alpha,
        age: 0,
        dur: cfg.life * (0.88 + climaxMistRng() * 0.24),
        variant: "steam",
        flip: climaxMistRng() < 0.5 ? -1 : 1,
        rotation: (climaxMistRng() - 0.5) * 0.22,
        spin: 0,
        phase: climaxMistRng() * 6.28,
        curl: (climaxMistRng() < 0.5 ? -1 : 1) * (4 + climaxMistRng() * 6) * 0.45,
        breath: false
      });
    }

    function onClimaxPulse(info) {
      if (isStill()) return;
      loadMistAtlas();
      const sz = getPortraitSize(lastPose);
      const scale = (lastPose && lastPose.camera && lastPose.camera.scale) || (sz.cw / 700);
      const k = Math.max(0.55, Math.min(1.6, scale / 0.36));
      const refW = (info && info.refW) || 720;
      const refH = (info && info.refH) || 1312;
      const tip = (info && info.tipRef) || { x: 370, y: 936 };
      const px = (tip.x / refW) * sz.cw;
      const py = (tip.y / refH) * sz.ch;
      const strength = info && typeof info.strength === "number" ? info.strength : 1;
      const count = info && info.index < 3 ? 3 : 2;
      for (let i = 0; i < count; i += 1) {
        pushClimaxMistPuff(px, py, k, {
          spreadX: 16,
          vx: (i - (count - 1) * 0.5) * 8,
          vxSpread: 10,
          vy: -(16 + strength * 6),
          vySpread: 6,
          r0: 7 + strength * 2.5,
          r1: 28 + strength * 11,
          alpha: 0.44 + strength * 0.14,
          life: 2.5 + strength * 0.5
        });
      }
    }

    function stepClimaxMist(dt, pose, sz) {
      const eye = pose && pose.mist ? pose.mist.eyeBox : null;
      const simT = climaxSim && typeof climaxSim.getSimTime === "function" ? climaxSim.getSimTime() : 0;
      if (simT >= 2.55) {
        climaxAftermathMistTimer -= dt;
        if (climaxAftermathMistTimer <= 0) {
          climaxAftermathMistTimer = 0.52 + climaxMistRng() * 0.18;
          const anchor = CLIMAX_AFTERMATH_ANCHORS[climaxAftermathMistIndex % CLIMAX_AFTERMATH_ANCHORS.length];
          climaxAftermathMistIndex += 1;
          const scale = (pose && pose.camera && pose.camera.scale) || (sz.cw / 700);
          const k = Math.max(0.55, Math.min(1.6, scale / 0.36));
          pushClimaxMistPuff((anchor.x / 720) * sz.cw, (anchor.y / 1312) * sz.ch, k, {
            spreadX: 14,
            vx: 0,
            vxSpread: 5,
            vy: -9,
            vySpread: 3,
            r0: 8,
            r1: 30,
            alpha: 0.28 + climaxMistRng() * 0.06,
            life: 3.1
          });
        }
      }
      advanceMistParticles(dt, eye);
    }

    function drawMist(c) {
      const sprite = getMistSprite();
      if (!sprite) return;
      for (let i = 0; i < mistParticles.length; i += 1) {
        const p = mistParticles[i];
        const t = p.age / p.dur;
        const r = p.r0 + (p.r1 - p.r0) * Math.sqrt(t);
        const a = (t < 0.3 ? t / 0.3 : Math.max(0, 1 - (t - 0.3) / 0.7)) * p.alpha;
        if (a <= 0.005) continue;
        c.globalAlpha = Math.min(1, a);
        c.save();
        c.translate(p.x, p.y); c.rotate(p.rotation);
        const f = mistFrames && mistFrames[p.variant];
        if (sprite === mistAtlas && f) {
          // Soft painted steam: drawn larger than the old puff radius, bottom-anchored so it rises from the emitter.
          const h = r * 3.2, w = h * f.w / f.h;
          if (p.flip < 0) c.scale(-1, 1);
          c.drawImage(sprite, f.x, f.y, f.w, f.h, -w / 2, -h * 0.8, w, h);
        } else c.drawImage(sprite, -r, -r, r * 2, r * 2);
        c.restore();
      }
      c.globalAlpha = 1;
    }

    function isStill() {
      const html = doc && doc.documentElement;
      const body = doc && doc.body;
      return Boolean(
        prefersReducedMotion()
        || (html && html.dataset && html.dataset.motion === "still")
        || (body && body.dataset && (body.dataset.motion === "still" || body.dataset.layoutReduced === "1"))
      );
    }

    function ensureDom() {
      if (layer) return true;
      if (!host || !doc || typeof doc.createElement !== "function") return false;
      layer = doc.createElement("div");
      layer.className = "stroke-fx-layer";
      layer.dataset.testid = "stroke-fx-layer";
      layer.setAttribute("data-testid", "stroke-fx-layer");
      layer.setAttribute("aria-hidden", "true");
      layer.hidden = true;

      vignette = doc.createElement("div");
      vignette.className = "stroke-fx-vignette";
      vignette.dataset.testid = "stroke-fx-vignette";
      vignette.setAttribute("data-testid", "stroke-fx-vignette");
      layer.append(vignette);

      canvas = doc.createElement("canvas");
      canvas.className = "stroke-fx-canvas";
      canvas.dataset.testid = "stroke-fx-canvas";
      canvas.setAttribute("data-testid", "stroke-fx-canvas");
      layer.append(canvas);
      ctx = typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;

      // Warm the lettering images so the first pop never flashes empty.
      Object.values(SFX_ART).forEach(file => { const img = doc.createElement("img"); img.decoding = "async"; img.src = SFX_ART_DIR + file; });
      for (let i = 0; i < 3; i += 1) {
        const span = doc.createElement("span");
        span.className = "stroke-fx-sfx";
        span.dataset.testid = "stroke-fx-sfx";
        span.setAttribute("data-testid", "stroke-fx-sfx");
        span.hidden = true;
        const art = doc.createElement("img");
        art.className = "stroke-fx-sfx-art";
        art.alt = "";
        art.setAttribute("aria-hidden", "true");
        art.draggable = false;
        const label = doc.createElement("span");
        label.className = "stroke-fx-sfx-text";
        span.append(art, label);
        layer.append(span);
        sfxNodes.push(span);
        sfxStates.push({ active: false, text: "", x: 0, y: 0, rot: 0, age: 0, dur: SFX_DURATION_MS / 1000, halfW: 34, halfH: 14 });
      }

      whisperNode = doc.createElement("div");
      whisperNode.className = "stroke-fx-whisper";
      whisperNode.dataset.testid = "stroke-fx-whisper";
      whisperNode.setAttribute("data-testid", "stroke-fx-whisper");
      whisperNode.hidden = true;
      layer.append(whisperNode);

      host.append(layer);
      return true;
    }

    function getPortraitSize(pose) {
      if (pose && pose.cw > 0 && pose.ch > 0) return { cw: pose.cw, ch: pose.ch, dpr: pose.dpr || 1 };
      if (lastPose && lastPose.cw > 0 && lastPose.ch > 0) return { cw: lastPose.cw, ch: lastPose.ch, dpr: lastPose.dpr || 1 };
      if (host && win && typeof win.getComputedStyle === "function") {
        const css = win.getComputedStyle(host);
        const cw = parseFloat(css.width) || host.clientWidth || 360;
        const ch = parseFloat(css.height) || host.clientHeight || 656;
        const layoutScale = win.ChessLayout ? win.ChessLayout.scale : 1;
        return { cw, ch, dpr: (win.devicePixelRatio || 1) * layoutScale };
      }
      return { cw: 360, ch: 656, dpr: 1 };
    }

    function handAnchor(pose, padX, padY) {
      const sz = getPortraitSize(pose);
      const raw = (pose && pose.handRaw) || (lastPose && lastPose.handRaw) || { x: sz.cw * 0.5, y: sz.ch * 0.55 };
      const faceBox = (pose && pose.faceBox) || (lastPose && lastPose.faceBox) || computeFaceBox(null, null, sz.cw, sz.ch);
      return avoidFaceBox(raw.x, raw.y, padX, padY, faceBox, sz.cw, sz.ch);
    }

    function pushParticle(p) {
      while (particles.length >= MAX_LIVE_PARTICLES) particles.shift();
      particles.push(p);
    }

    function drawHeartShape(c, x, y, size, color, alpha, rot) {
      if (alpha <= 0.005 || size <= 0.5) return;
      c.save();
      c.globalAlpha = clampNum(alpha, 0, 1);
      c.translate(x, y);
      if (rot) c.rotate(rot);
      const s = size * 0.5;
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, s * 0.85);
      c.bezierCurveTo(-s * 1.35, s * 0.05, -s * 1.15, -s * 1.05, 0, -s * 0.35);
      c.bezierCurveTo(s * 1.15, -s * 1.05, s * 1.35, s * 0.05, 0, s * 0.85);
      c.closePath();
      // Same glow as the game's other heart particles (pink 12px halo + 3px white rim); shadowBlur ignores the transform.
      const m = c.getTransform ? c.getTransform() : null;
      const k = m ? Math.hypot(m.a, m.b) || 1 : 1;
      c.shadowColor = "rgba(255, 46, 147, 0.92)";
      c.shadowBlur = 12 * k;
      c.fill();
      c.shadowColor = "rgba(255, 255, 255, 0.85)";
      c.shadowBlur = 3 * k;
      c.fill();
      c.restore();
    }

    function drawBreathShape(c, p, alpha) {
      if (alpha <= 0.005 || p.radius <= 1) return;
      c.save();
      c.globalAlpha = clampNum(alpha, 0, 1);
      const grad = c.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.radius);
      grad.addColorStop(0, "rgba(255, 240, 248, 0.36)");
      grad.addColorStop(0.55, "rgba(255, 214, 236, 0.16)");
      grad.addColorStop(1, "rgba(255, 214, 236, 0)");
      c.fillStyle = grad;
      c.beginPath();
      c.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    function particleRect(p) {
      const r = p.kind === "breath" ? p.radius : p.size * 0.55;
      return { x: p.x - r, y: p.y - r, width: r * 2, height: r * 2 };
    }

    function start() {
      active = true;
      if (!ensureDom()) return;
      layer.hidden = false;
      ambientHeartTimer = 0.35;
      breathTimer = 1.2;
    }

    function clear() {
      active = false;
      particles.length = 0; mistParticles.length = 0;
      mistTimers.length = 0;
      mistClip = null;
      lastPose = null;
      sfxCursor = 0;
      vignetteActive = false;
      vignetteAge = 0;
      vignetteOpacity = 0;
      whisperState = null;
      ambientHeartTimer = 0;
      breathTimer = 0;
      if (vignette) vignette.style.opacity = "0";
      for (let i = 0; i < sfxStates.length; i += 1) {
        sfxStates[i].active = false;
        sfxStates[i].text = "";
        if (sfxNodes[i]) {
          sfxNodes[i].hidden = true;
          setSfxNodeWord(sfxNodes[i], "", 0);
          sfxNodes[i].style.opacity = "0";
        }
      }
      if (whisperNode) {
        whisperNode.hidden = true;
        whisperNode.textContent = "";
        whisperNode.style.opacity = "0";
      }
      if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (layer) layer.hidden = true;
    }

    function onBeat(info, sfxText, intensity) {
      if (!active) start();
      const pose = (info && info.pose) || lastPose;
      const still = isStill();
      const sz = getPortraitSize(pose);
      const faceBox = (pose && pose.faceBox) || computeFaceBox(null, null, sz.cw, sz.ch);
      const anchor = handAnchor(pose, 14, 14);
      const raw = (pose && pose.handRaw) || anchor;
      const dir = (pose && pose.handDir) || { x: 1, y: 0 };
      const lvl = Math.max(0, Math.min(INTENSITY_MAX, intensity || 0));

      vignetteActive = true;
      vignetteAge = 0;
      vignettePeak = 0.18 * (1 + 0.25 * lvl);

      lastBeat = {
        clip: (info && info.clip) || (pose && pose.clip) || null,
        mark: info ? info.mark : null,
        handRaw: { x: raw.x, y: raw.y },
        handAnchor: { x: anchor.x, y: anchor.y },
        sfxText: sfxText || null
      };

      if (!still) {
        pushParticle({
          kind: "beatHeart",
          x: anchor.x,
          y: anchor.y,
          baseY: anchor.y,
          offsetX: 0,
          offsetY: 0,
          size: 16,
          color: "#ff78c8",
          rot: (rng() - 0.5) * 0.28,
          age: 0,
          dur: 0.6
        });
      }

      if (sfxText && ensureDom()) popWord(sfxText, anchor, faceBox, sz, still, SFX_ART_HEIGHT, -16);
    }

    function setSfxNodeWord(node, text, height) {
      const art = node.querySelector(".stroke-fx-sfx-art");
      const label = node.querySelector(".stroke-fx-sfx-text");
      const file = text ? SFX_ART[text] : null;
      if (label) label.textContent = text;
      if (art) {
        if (file) {
          const src = SFX_ART_DIR + file;
          if (art.getAttribute("src") !== src) art.setAttribute("src", src);
          art.style.height = height + "px";
          art.hidden = false;
        } else {
          art.hidden = true;
        }
      }
      node.classList.toggle("has-art", Boolean(file));
    }

    function onAutoMove(word) {
      if (!active || !word || !ensureDom()) return;
      const pose = lastPose;
      const sz = getPortraitSize(pose);
      const faceBox = (pose && pose.faceBox) || computeFaceBox(null, null, sz.cw, sz.ch);
      const anchor = handAnchor(pose, 40, 26);
      popWord(word, anchor, faceBox, sz, isStill(), TWITCH_ART_HEIGHT, -44);
    }

    function popWord(sfxText, anchor, faceBox, sz, still, artHeight, liftY) {
      {
        const slot = sfxCursor % sfxStates.length;
        sfxCursor += 1;
        const stSfx = sfxStates[slot];
        const node = sfxNodes[slot];
        const hasArt = Boolean(SFX_ART[sfxText]);
        const estHalfW = hasArt ? Math.ceil(artHeight * (SFX_ART_ASPECT[SFX_ART[sfxText]] || 2.5) * 0.5 * 1.15) + 6 : Math.min(72, Math.max(28, sfxText.length * 8 + 10));
        const estHalfH = hasArt ? Math.ceil(artHeight * 0.5 * 1.15) + 10 : 14;
        const sfxPos = avoidFaceBox(anchor.x, anchor.y + liftY, estHalfW, estHalfH, faceBox, sz.cw, sz.ch);
        stSfx.active = true;
        stSfx.text = sfxText;
        stSfx.x = sfxPos.x;
        stSfx.y = sfxPos.y;
        stSfx.halfW = estHalfW;
        stSfx.halfH = estHalfH;
        stSfx.rot = still ? 0 : (-8 + rng() * 16);
        stSfx.age = 0;
        stSfx.dur = SFX_DURATION_MS / 1000;
        setSfxNodeWord(node, sfxText, artHeight);
        node.hidden = false;
        node.style.opacity = "1";
        node.style.transform = still
          ? "translate3d(" + Math.round(stSfx.x) + "px," + Math.round(stSfx.y) + "px,0) translate(-50%,-50%)"
          : "translate3d(" + Math.round(stSfx.x) + "px," + Math.round(stSfx.y) + "px,0) translate(-50%,-50%) rotate(" + stSfx.rot.toFixed(1) + "deg) scale(0.75)";
      }
    }

    function onTransition(info) {
      if (!active) start();
      transitionBursts += 1;
      if (isStill()) return;
      const pose = (info && info.pose) || lastPose;
      const sz = getPortraitSize(pose);
      const faceBox = (pose && pose.faceBox) || computeFaceBox(null, null, sz.cw, sz.ch);
      const originX = sz.cw * 0.5;
      const originY = Math.max(faceBox.y + faceBox.height + 40, sz.ch * 0.78);
      const count = 9;
      for (let i = 0; i < count; i += 1) {
        const angle = -Math.PI * (0.18 + 0.64 * (i / (count - 1))) + (rng() - 0.5) * 0.14;
        const speed = 130 + rng() * 120;
        const size = 10 + rng() * 6;
        const p = {
          kind: "burstHeart",
          x: originX + (rng() - 0.5) * 18,
          y: originY + (rng() - 0.5) * 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size,
          color: HEART_COLORS[i % HEART_COLORS.length],
          rot: (rng() - 0.5) * 0.5,
          age: 0,
          dur: 0.5
        };
        if (!rectsIntersect(particleRect(p), faceBox)) pushParticle(p);
      }
    }

    function pickWhisperPosition(sz, faceBox, boxW, boxH) {
      const hostRect = host && typeof host.getBoundingClientRect === "function" ? host.getBoundingClientRect() : null;
      const calloutRects = [];
      if (doc && typeof doc.querySelectorAll === "function" && hostRect && hostRect.width > 0) {
        const nodes = doc.querySelectorAll(".hostess-portrait .portrait-callout");
        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          if (!n || !n.textContent || !n.textContent.trim()) continue;
          const style = win.getComputedStyle(n);
          if (n.hidden || style.visibility === "hidden" || Number(style.opacity) < 0.01) continue;
          const r = n.getBoundingClientRect();
          if (r.width > 2 && r.height > 2) {
            calloutRects.push({
              x: r.left - hostRect.left,
              y: r.top - hostRect.top,
              width: r.width,
              height: r.height
            });
          }
        }
      }
      // Prefer the edge opposite the visible main callout, using measured text bounds.
      const occupiedLeft = calloutRects.some(r => r.x + r.width / 2 < sz.cw / 2);
      const sides = occupiedLeft ? ["right", "left"] : ["left", "right"];
      const candidates = [];
      for (const side of sides) {
        for (let y = 34; y + boxH <= sz.ch - 18; y += 8) {
          candidates.push({ side, x: side === "left" ? 18 : sz.cw - boxW - 18, y });
        }
      }
      for (let i = 0; i < candidates.length; i += 1) {
        const c = candidates[i];
        const cx = clampNum(c.x, 10, sz.cw - boxW - 10);
        const cy = clampNum(c.y, 12, sz.ch - boxH - 18);
        const r = { x: cx, y: cy, width: boxW, height: boxH };
        if (rectsIntersect(r, faceBox)) continue;
        let hitsCallout = false;
        for (let j = 0; j < calloutRects.length; j += 1) {
          if (rectsIntersect(r, calloutRects[j])) { hitsCallout = true; break; }
        }
        if (!hitsCallout) return { x: cx, y: cy, side: c.side, width: boxW, height: boxH };
      }
      return null;
    }

    function placeWhisper() {
      if (!whisperState || !whisperNode) return;
      const sz = getPortraitSize(lastPose);
      const faceBox = (lastPose && lastPose.faceBox) || computeFaceBox(null, null, sz.cw, sz.ch);
      whisperNode.hidden = false;
      const bounds = whisperNode.getBoundingClientRect();
      const pos = pickWhisperPosition(sz, faceBox, bounds.width, bounds.height);
      // Keep the timer running if there is no safe space, without obscuring the face/callout.
      whisperNode.hidden = !pos;
      if (!pos) return;
      Object.assign(whisperState, pos);
      whisperNode.style.left = Math.round(pos.x) + "px";
      whisperNode.style.top = Math.round(pos.y) + "px";
    }

    function showWhisper(text) {
      if (!active) start();
      if (!text) return;
      if (!ensureDom() || !whisperNode) return;
      whisperState = { text, age: 0, dur: WHISPER_TOTAL_MS / 1000 };
      whisperNode.textContent = text;
      whisperNode.style.opacity = "0";
      placeWhisper();
    }

    function hideWhisper() {
      whisperState = null;
      if (whisperNode) {
        whisperNode.hidden = true;
        whisperNode.textContent = "";
        whisperNode.style.opacity = "0";
      }
    }

    function spawnAmbientHeart(sz, faceBox) {
      const size = 9 + rng() * 6;
      const r = size * 0.6;
      const leftZone = faceBox.x - r - 8;
      const rightStart = faceBox.x + faceBox.width + r + 8;
      const rightZone = sz.cw - rightStart - r - 6;
      let sx;
      if (leftZone > 24 && rightZone > 24) {
        sx = rng() < 0.5 ? (14 + rng() * (leftZone - 14)) : (rightStart + rng() * rightZone);
      } else if (leftZone > 24) {
        sx = 14 + rng() * (leftZone - 14);
      } else if (rightZone > 24) {
        sx = rightStart + rng() * rightZone;
      } else {
        sx = 16 + rng() * Math.max(10, sz.cw - 32);
      }
      const sy = sz.ch * (0.74 + rng() * 0.20);
      const p = {
        kind: "ambientHeart",
        baseX: sx,
        x: sx,
        y: sy,
        size,
        color: HEART_COLORS[Math.floor(rng() * HEART_COLORS.length)],
        vy: -(28 + rng() * 18),
        swayAmp: 5 + rng() * 7,
        swayFreq: 1.5 + rng() * 1.1,
        phase: rng() * Math.PI * 2,
        rot: (rng() - 0.5) * 0.3,
        age: 0,
        dur: 3.0 + rng() * 1.4
      };
      if (!rectsIntersect(particleRect(p), faceBox)) pushParticle(p);
    }

    function spawnBreathPuff(sz, faceBox) {
      const maxR = 17;
      const mouthY = clampNum(faceBox.mouthY || (faceBox.y + faceBox.height * 0.78), faceBox.y + faceBox.height * 0.5, sz.ch - maxR - 10);
      const candidates = [
        { x: faceBox.x + faceBox.width + maxR + 6, y: mouthY, vx: 14, vy: -6 },
        { x: faceBox.x - maxR - 6, y: mouthY, vx: -14, vy: -6 },
        { x: clampNum(faceBox.mouthX || (faceBox.x + faceBox.width * 0.5), maxR + 8, sz.cw - maxR - 8), y: faceBox.y + faceBox.height + maxR + 6, vx: 4, vy: 10 }
      ];
      let chosen = null;
      for (let i = 0; i < candidates.length; i += 1) {
        const c = candidates[i];
        if (c.x < maxR + 6 || c.x > sz.cw - maxR - 6 || c.y < maxR + 6 || c.y > sz.ch - maxR - 6) continue;
        const r = { x: c.x - maxR, y: c.y - maxR, width: maxR * 2, height: maxR * 2 };
        if (!rectsIntersect(r, faceBox)) { chosen = c; break; }
      }
      if (!chosen) return;
      pushParticle({
        kind: "breath",
        x: chosen.x,
        y: chosen.y,
        vx: chosen.vx,
        vy: chosen.vy,
        radius: 9,
        maxRadius: maxR,
        age: 0,
        dur: 1.4
      });
    }

    function updateTextNodes(dt, still) {
      placeWhisper();
      for (let i = 0; i < sfxStates.length; i += 1) {
        const s = sfxStates[i];
        const node = sfxNodes[i];
        if (!s.active) continue;
        s.age += dt;
        if (s.age >= s.dur) {
          s.active = false;
          s.text = "";
          if (node) { node.hidden = true; setSfxNodeWord(node, "", 0); node.style.opacity = "0"; }
          continue;
        }
        const t = s.age / s.dur;
        const alpha = t < 0.14 ? (t / 0.14) : (t < 0.5 ? 1 : Math.max(0, 1 - (t - 0.5) / 0.5));
        if (node) {
          node.style.opacity = alpha.toFixed(3);
          if (!still) {
            const scale = t < 0.2 ? (0.75 + 0.35 * (t / 0.2)) : (t < 0.4 ? (1.1 - 0.1 * ((t - 0.2) / 0.2)) : 1.0);
            const driftY = -12 * t;
            const sz = getPortraitSize(lastPose);
            const safe = avoidFaceBox(s.x, s.y + driftY, s.halfW, s.halfH, lastPose && lastPose.faceBox, sz.cw, sz.ch);
            node.style.transform = "translate3d(" + Math.round(safe.x) + "px," + Math.round(safe.y) + "px,0) translate(-50%,-50%) rotate(" + s.rot.toFixed(1) + "deg) scale(" + scale.toFixed(3) + ")";
          }
        }
      }
      if (whisperState) {
        whisperState.age += dt;
        const fadeIn = WHISPER_FADE_IN_MS / 1000;
        const holdEnd = (WHISPER_FADE_IN_MS + WHISPER_HOLD_MS) / 1000;
        const total = WHISPER_TOTAL_MS / 1000;
        if (whisperState.age >= total) {
          hideWhisper();
        } else if (whisperNode) {
          let alpha = 1;
          if (whisperState.age < fadeIn) alpha = whisperState.age / fadeIn;
          else if (whisperState.age > holdEnd) alpha = Math.max(0, 1 - (whisperState.age - holdEnd) / (WHISPER_FADE_OUT_MS / 1000));
          whisperNode.style.opacity = alpha.toFixed(3);
        }
      }
    }

    function step(dtSeconds, pose, intensity, skeleton) {
      if (!active) return;
      if (pose) lastPose = pose;
      const still = isStill();
      const dt = Math.max(0, Math.min(0.1, dtSeconds || 0));
      const sz = getPortraitSize(pose);
      const faceBox = (lastPose && lastPose.faceBox) || computeFaceBox(null, null, sz.cw, sz.ch);
      const lvl = Math.max(0, Math.min(INTENSITY_MAX, intensity || 0));

      if (ensureDom()) {
        if (layer.hidden) layer.hidden = false;
        const bw = Math.round(sz.cw * sz.dpr);
        const bh = Math.round(sz.ch * sz.dpr);
        if (canvas && (canvas.width !== bw || canvas.height !== bh)) {
          canvas.width = bw;
          canvas.height = bh;
        }
      }

      if (climaxSim && climaxSim.isActive()) {
        hideWhisper();
        vignetteActive = false;
        vignetteOpacity = 0;
        if (vignette) vignette.style.opacity = "0";
        updateTextNodes(dt, true);
        if (!still) stepClimaxMist(dt, pose, sz);
        else mistParticles.length = 0;
        if (ctx && canvas) {
          ctx.save();
          ctx.setTransform(sz.dpr, 0, 0, sz.dpr, 0, 0);
          ctx.clearRect(0, 0, sz.cw, sz.ch);
          climaxSim.drawOverlay(ctx, skeleton || null, pose ? pose.camera : null, sz.cw, sz.ch, still);
          if (!still && mistParticles.length) drawMist(ctx);
          ctx.restore();
        }
        return;
      }

      if (still) {
        particles.length = 0; mistParticles.length = 0;
        vignetteOpacity = 0.1;
        if (vignette) vignette.style.opacity = vignetteOpacity.toFixed(3);
        updateTextNodes(dt, true);
        if (ctx && canvas) {
          ctx.save();
          ctx.setTransform(sz.dpr, 0, 0, sz.dpr, 0, 0);
          ctx.clearRect(0, 0, sz.cw, sz.ch);
          const spots = [
            { x: sz.cw * 0.14, y: sz.ch * 0.78, s: 12, c: HEART_COLORS[0] },
            { x: sz.cw * 0.86, y: sz.ch * 0.74, s: 11, c: HEART_COLORS[1] },
            { x: sz.cw * 0.22, y: sz.ch * 0.88, s: 10, c: HEART_COLORS[3] },
            { x: sz.cw * 0.80, y: sz.ch * 0.86, s: 13, c: HEART_COLORS[2] }
          ];
          for (let i = 0; i < spots.length; i += 1) {
            const sp = spots[i];
            const safe = avoidFaceBox(sp.x, sp.y, sp.s * 0.6, sp.s * 0.6, faceBox, sz.cw, sz.ch);
            drawHeartShape(ctx, safe.x, safe.y, sp.s, sp.c, 0.35, 0);
          }
          ctx.restore();
        }
        return;
      }

      // Vignette beat pulse (rise 80ms, decay 350ms)
      if (vignetteActive) {
        vignetteAge += dt;
        const rise = 0.08;
        const decay = 0.35;
        if (vignetteAge < rise) {
          vignetteOpacity = vignettePeak * (vignetteAge / rise);
        } else if (vignetteAge < rise + decay) {
          vignetteOpacity = vignettePeak * Math.max(0, 1 - (vignetteAge - rise) / decay);
        } else {
          vignetteActive = false;
          vignetteOpacity = 0;
        }
      } else {
        vignetteOpacity = 0;
      }
      if (vignette) vignette.style.opacity = vignetteOpacity.toFixed(3);

      // Ambient spawners
      const heartInterval = 1.2 / (1 + 0.25 * lvl);
      ambientHeartTimer -= dt;
      if (ambientHeartTimer <= 0) {
        ambientHeartTimer = heartInterval * (0.88 + rng() * 0.24);
        spawnAmbientHeart(sz, faceBox);
      }
      stepMist(dt, lastPose, lvl);

      const curHand = handAnchor(lastPose, 14, 14);
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.dur) { particles.splice(i, 1); continue; }
        const t = p.age / p.dur;
        if (p.kind === "beatHeart") {
          const targetY = curHand.y - 20 * t;
          const safe = avoidFaceBox(curHand.x, targetY, p.size * 0.55, p.size * 0.55, faceBox, sz.cw, sz.ch);
          p.x = safe.x;
          p.y = safe.y;
        } else if (p.kind === "ambientHeart") {
          p.y += p.vy * dt;
          p.x = clampNum(p.baseX + Math.sin(p.age * p.swayFreq + p.phase) * p.swayAmp, p.size, sz.cw - p.size);
        } else if (p.kind === "breath") {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.radius = 9 + (p.maxRadius - 9) * t;
        } else if (p.kind === "burstHeart") {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.96;
          p.vy *= 0.96;
        }
        if (rectsIntersect(particleRect(p), faceBox)) {
          particles.splice(i, 1);
        }
      }

      updateTextNodes(dt, false);

      if (ctx && canvas) {
        ctx.save();
        ctx.setTransform(sz.dpr, 0, 0, sz.dpr, 0, 0);
        ctx.clearRect(0, 0, sz.cw, sz.ch);
        drawMist(ctx);
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const t = p.age / p.dur;
          if (p.kind === "beatHeart") {
            const scale = t < 0.25 ? (0.6 + 0.5 * (t / 0.25)) : (t < 0.5 ? (1.1 - 0.1 * ((t - 0.25) / 0.25)) : 1.0);
            const alpha = t < 0.12 ? (t / 0.12) * 0.95 : Math.max(0, 0.95 * (1 - (t - 0.12) / 0.88));
            drawHeartShape(ctx, p.x, p.y, p.size * scale, p.color, alpha, p.rot);
          } else if (p.kind === "ambientHeart") {
            const alpha = t < 0.18 ? (t / 0.18) * 0.68 : (t > 0.72 ? Math.max(0, 0.68 * (1 - (t - 0.72) / 0.28)) : 0.68);
            drawHeartShape(ctx, p.x, p.y, p.size, p.color, alpha, p.rot);
          } else if (p.kind === "breath") {
            const alpha = t < 0.25 ? (t / 0.25) * 0.75 : Math.max(0, 0.75 * (1 - (t - 0.25) / 0.75));
            drawBreathShape(ctx, p, alpha);
          } else if (p.kind === "burstHeart") {
            const alpha = t < 0.15 ? (t / 0.15) * 0.92 : Math.max(0, 0.92 * (1 - (t - 0.15) / 0.85));
            drawHeartShape(ctx, p.x, p.y, p.size * (0.8 + 0.3 * t), p.color, alpha, p.rot);
          }
        }
        ctx.restore();
      }
    }

    function destroy() {
      clear();
      if (layer) layer.remove();
      layer = null;
      vignette = null;
      canvas = null;
      ctx = null;
      sfxNodes.length = 0;
      sfxStates.length = 0;
      whisperNode = null;
    }

    function snapshot() {
      const activeSfx = [];
      for (let i = 0; i < sfxStates.length; i += 1) {
        const s = sfxStates[i];
        if (s.active) {
          activeSfx.push({
            text: s.text,
            x: s.x,
            y: s.y,
            rot: s.rot,
            rect: { x: s.x - s.halfW, y: s.y - s.halfH, width: s.halfW * 2, height: s.halfH * 2 }
          });
        }
      }
      const liveParticles = particles.map(p => ({
        kind: p.kind,
        x: p.x,
        y: p.y,
        rect: particleRect(p)
      }));
      const domNodes = layer ? 1 + (vignette ? 1 : 0) + (canvas ? 1 : 0) + sfxNodes.length + (whisperNode ? 1 : 0) : 0;
      return {
        active,
        still: isStill(),
        domNodes,
        liveParticles: liveParticles.length,
        particles: liveParticles,
        mistAtlasState,
        climaxMistSpawned,
        mist: mistParticles.map(p => ({ x: p.x, y: p.y, variant: p.variant, rotation: p.rotation, spin: p.spin, textured: mistAtlasState === "loaded" && Boolean(mistFrames[p.variant]), r: p.r0 + (p.r1 - p.r0) * Math.sqrt(p.age / p.dur) })),
        mistEyeBox: (lastPose && lastPose.mist && lastPose.mist.eyeBox) || null,
        mistEmitters: (lastPose && lastPose.mist) ? lastPose.mist.emitters.map(e => ({ x: e.x, y: e.y, bone: e.def.bone })) : [],
        vignetteOpacity,
        vignettePeak,
        activeSfx,
        whisper: whisperState ? {
          text: whisperState.text,
          rect: { x: whisperState.x, y: whisperState.y, width: whisperState.width, height: whisperState.height },
          side: whisperState.side
        } : null,
        faceBox: lastPose ? lastPose.faceBox : null,
        handRaw: lastPose ? lastPose.handRaw : null,
        handAnchor: lastPose ? handAnchor(lastPose, 14, 14) : null,
        lastBeat,
        transitionBursts
      };
    }

    return {
      start,
      clear,
      onBeat,
      onAutoMove,
      onTransition,
      showWhisper,
      hideWhisper,
      step,
      destroy,
      snapshot,
      resetClimaxMist,
      onClimaxPulse,
      setClimaxSim: function (sim) { climaxSim = sim || null; }
    };
  }

  function create(a) {
    const doc = a.document;
    const win = doc.defaultView;
    const body = doc.body;
    const now = a.now || (() => Date.now());
    const rng = a.rng || Math.random;
    const fxRng = a.fxRng || Math.random;
    const localeCode = () => (a.locale() === "en" ? "en" : "zh");
    const copy = () => COPY[localeCode()];
    const matchKey = typeof a.matchKey === "function" ? a.matchKey : () => String(a.runNumber());
    const isDialogueTyping = typeof a.isDialogueTyping === "function" ? a.isDialogueTyping : () => false;
    const st = {
      on: false,
      starting: false,
      running: false,
      clip: CLIP_ORDER[0],
      underView: false,
      intensity: 0,
      idleMs: 0,
      turnKey: null,
      matchKey: null,
      lastTick: now(),
      lastTaunt: -Infinity,
      lastTauntIndex: -1,
      autoMoves: 0,
      strokes: 0,
      runNumber: null,
      lastAuto: null,
      lastSuspend: null,
      pendingAutoWhisper: false,
      lastSfxWord: "",
      lastTwitchWord: "",
      lastWhisperWord: "",
      nextWhisperAt: Infinity,
      lastWhisperAt: -Infinity,
      whisperLog: [],
      sfxLog: [],
      climax: {
        active: false,
        completed: false,
        aborted: false,
        pulses: 0,
        lastPulses: 0,
        startedAt: 0,
        firstPulseAt: 0,
        boardShotAt: 0,
        onDone: null
      }
    };
    let replyTimer = null;
    let tauntTimer = null;
    let trailTimer = null;
    let trailCell = null;
    let lastSpineFrameAt = 0;

    const cumSimApi = (win && win.ChessStrokeCumSim) || (typeof require === "function" ? require("./stroke-cum-sim.js") : null);
    let climaxSim = cumSimApi ? cumSimApi.createController({
      document: doc,
      onPulse: function (info) {
        if (!st.climax.active) return;
        st.climax.pulses += 1;
        st.climax.lastPulses = st.climax.pulses;
        if (info && info.index === 0) {
          st.climax.firstPulseAt = now();
          if (typeof a.onClimaxCum === "function") {
            try {
              a.onClimaxCum(info);
              st.climax.boardShotAt = now();
            } catch (error) { /* board shot must not break climax */ }
          }
        }
        if (fx && typeof fx.onClimaxPulse === "function") {
          try { fx.onClimaxPulse(info); } catch (error) { /* mist must not break climax */ }
        }
        if (!a.muted() && typeof a.playReleaseSound === "function") {
          try { a.playReleaseSound(info); } catch (error) { /* audio must not break climax */ }
        }
      },
      onComplete: function () {
        finishClimax(false);
      }
    }) : null;

    const fx = a.fx || createFxOverlay({
      document: doc,
      host: a.host || null,
      rng: fxRng,
      prefersReducedMotion: a.prefersReducedMotion,
      climaxSim
    });
    if (fx && fx.setClimaxSim) fx.setClimaxSim(climaxSim);

    function handleStrokeMark(info) {
      if (!st.running) return;
      st.strokes += 1;
      if (!a.muted()) a.playSound(info);
      let sfxWord = null;
      if (st.strokes % 2 === 0) {
        const loc = localeCode();
        sfxWord = pickNonRepeating(SFX_WORDS[loc], st.lastSfxWord, fxRng);
        st.lastSfxWord = sfxWord;
        st.sfxLog.push({ text: sfxWord, stroke: st.strokes, clip: currentClip(), locale: loc, at: now() });
        if (st.sfxLog.length > 40) st.sfxLog.shift();
      }
      if (fx && fx.onBeat) fx.onBeat(info, sfxWord, st.intensity);
    }

    function handleSpineFrame(dtSeconds, pose, skeleton) {
      if (!st.running) return;
      lastSpineFrameAt = now();
      if (fx && fx.step) fx.step(dtSeconds, pose, st.intensity, skeleton);
    }

    function handleClipTransition(info) {
      if (!st.running) return;
      if (fx && fx.onTransition) fx.onTransition(info);
    }

    const spine = a.spine || (a.host ? createSpinePresenter({
      document: doc,
      host: a.host,
      prefersReducedMotion: a.prefersReducedMotion,
      onStroke: handleStrokeMark,
      onFrame: handleSpineFrame,
      onTransition: handleClipTransition,
      climaxSim
    }) : null);
    if (spine && spine.setClimaxSim) spine.setClimaxSim(climaxSim);

    let previousSessionClip = null;

    // The session clip at the table; the under-table clip while the under-table view is open.
    function currentClip() {
      return st.underView ? UNDER_TABLE_CLIP : st.clip;
    }

    function setUnderView(open, immediate) {
      if (st.underView === open) return;
      st.underView = open;
      if (open) body.dataset.strokeUnder = "on";
      else delete body.dataset.strokeUnder;
      if (st.running && spine) spine.show(currentClip(), null, immediate ? { immediate: true } : null);
      if (st.running && !st.climax.active) scheduleNextWhisper(now(), true);
    }

    const toggle = doc.createElement("button");
    toggle.type = "button";
    toggle.className = "wager-surrender stroke-mode-toggle";
    toggle.dataset.testid = "stroke-mode-toggle";
    toggle.hidden = true;
    toggle.innerHTML = '<img class="foil-icon" src="content-assets/ui-icons-v1/watch.png" width="192" height="192" alt="" aria-hidden="true" draggable="false">';

    function syncToggle() {
      const c = copy();
      const unlocked = a.isUnlocked();
      const anchor = doc.querySelector('[data-testid="tutorial-hints-toggle"]') || doc.querySelector('[data-testid="wager-surrender"]');
      const label = st.on ? c.labelOn : c.label;
      if (toggle.getAttribute("aria-label") !== label) {
        toggle.setAttribute("aria-label", label);
        toggle.title = label;
      }
      toggle.setAttribute("aria-pressed", String(st.on));
      if (anchor && toggle.previousElementSibling !== anchor) anchor.after(toggle);
      const surrender = doc.querySelector('[data-testid="wager-surrender"]');
      toggle.dataset.wagerEntry = a.isWagering?.() ? "true" : "false";
      const show = Boolean(unlocked && anchor && (a.isWagering?.() || !(surrender && surrender.hidden)));
      if (toggle.hidden === show) toggle.hidden = !show;
      // Unlock onboarding owns the passive hint; do not add a second framed pulse.
    }

    function scheduleNextWhisper(t, initial) {
      const gap = initial
        ? WHISPER_INITIAL_DELAY_MS
        : WHISPER_MIN_GAP_MS + Math.floor(fxRng() * (WHISPER_MAX_GAP_MS - WHISPER_MIN_GAP_MS));
      st.nextWhisperAt = Math.max(t + gap, st.lastWhisperAt + WHISPER_MIN_GAP_MS);
    }

    function maybeShowWhisper(t) {
      if (!st.running || (doc && doc.visibilityState === "hidden")) return;
      if (isDialogueTyping()) {
        if (fx && fx.hideWhisper) fx.hideWhisper();
        return;
      }
      if (t < st.nextWhisperAt) return;
      const loc = localeCode();
      const useAuto = Boolean(st.pendingAutoWhisper);
      st.pendingAutoWhisper = false;
      const clipPool = WHISPERS[currentClip()] || WHISPERS.boob;
      const pool = useAuto ? WHISPERS.autoMove[loc] : clipPool[loc];
      const line = pickNonRepeating(pool, st.lastWhisperWord, fxRng);
      st.lastWhisperWord = line;
      st.lastWhisperAt = t;
      st.whisperLog.push({ text: line, at: t, clip: currentClip(), auto: useAuto, locale: loc });
      if (st.whisperLog.length > 40) st.whisperLog.shift();
      if (fx && fx.showWhisper) fx.showWhisper(line);
      scheduleNextWhisper(t, false);
    }

    function startLoop() {
      if (st.running) return;
      st.running = true;
      body.dataset.strokeMode = "on";
      if (fx && fx.start) fx.start();
      scheduleNextWhisper(now(), true);
      if (spine) spine.show(currentClip());
      if (spine && spine.prefetch && !st.underView) spine.prefetch(UNDER_TABLE_CLIP);
      if (a.onLoopChange) a.onLoopChange(true);
    }

    function stopLoop(immediate) {
      if (a.stopSound) a.stopSound();
      const wasRunning = st.running;
      st.running = false;
      st.nextWhisperAt = Infinity;
      delete body.dataset.strokeMode;
      if (fx && fx.clear) fx.clear();
      setUnderView(false);
      if (spine && (wasRunning || immediate)) spine.hide(Boolean(immediate));
      if (wasRunning && a.onLoopChange) a.onLoopChange(false);
    }

    function clearTimers() {
      win.clearTimeout(replyTimer);
      replyTimer = null;
      win.clearTimeout(tauntTimer);
      tauntTimer = null;
    }

    function turnOn(forcedClip) {
      if (st.on || !a.isUnlocked() || !a.canToggle()) return false;
      st.on = true;
      st.wagerArmed = a.isWagering?.() === true;
      if (a.onModeChange) a.onModeChange(true);
      st.starting = true;
      st.runNumber = a.runNumber();
      st.matchKey = matchKey();
      const choices = CLIP_ORDER.filter(clip => clip !== previousSessionClip);
      st.clip = CLIP_ORDER.includes(forcedClip) ? forcedClip : choices[Math.min(choices.length - 1, Math.floor(rng() * choices.length))];
      previousSessionClip = st.clip;
      st.intensity = 0;
      st.pendingAutoWhisper = false;
      st.idleMs = 0;
      st.turnKey = null;
      syncToggle();
      // Start loading the first clip immediately during the 1.4s intro reply so it is ready with no hitch.
      if (spine && spine.loadClip) spine.loadClip(currentClip());
      if (climaxSim && climaxSim.preload) climaxSim.preload();
      a.playerSay(copy().player);
      replyTimer = win.setTimeout(() => {
        replyTimer = null;
        if (!st.on) return;
        a.say(copy().reply);
        st.starting = false;
        st.idleMs = 0;
        st.lastTick = now();
        tick();
      }, REPLY_DELAY_MS);
      return true;
    }

/* release:test-mutators-0 */
    function finishClimax(aborted, skipCallback) {
      if (!st.climax.active) return false;
      const cb = st.climax.onDone;
      st.climax.active = false;
      st.climax.onDone = null;
      st.climax.completed = !aborted;
      st.climax.aborted = Boolean(aborted);
      if (climaxSim) climaxSim.stop();
      if (aborted) {
        if (typeof a.onClimaxAbort === "function") {
          try { a.onClimaxAbort(); } catch (error) { /* ignore */ }
        }
      } else if (typeof a.onClimaxComplete === "function") {
        try { a.onClimaxComplete(); } catch (error) { /* ignore */ }
      }
      delete body.dataset.strokeClimax;
      turnOff(true);
      if (!skipCallback && typeof cb === "function") {
        try { cb({ aborted: Boolean(aborted), pulses: st.climax.pulses }); } catch (error) { /* ignore */ }
      }
      return true;
    }

    function startLossClimax(onDone) {
      if (!st.on || st.climax.active || !climaxSim) return false;
      clearTimers();
      clearTrail();
      if (a.stopSound) a.stopSound();
      st.starting = false;
      st.idleMs = 0;
      st.climax.active = true;
      st.climax.completed = false;
      st.climax.aborted = false;
      st.climax.pulses = 0;
      st.climax.startedAt = now();
      st.climax.firstPulseAt = 0;
      st.climax.boardShotAt = 0;
      st.climax.onDone = typeof onDone === "function" ? onDone : null;
      body.dataset.strokeClimax = "on";
      if (!st.underView) {
        if (typeof a.openUnderView === "function") a.openUnderView();
        setUnderView(true, true);
      }
      const underEntry = spine && spine.getClipEntry ? spine.getClipEntry(UNDER_TABLE_CLIP) : null;
      const curTrack = underEntry && underEntry.animationState && underEntry.animationState.getCurrent(0)
        ? underEntry.animationState.getCurrent(0).trackTime
        : 0;
      climaxSim.start(underEntry ? underEntry.skeleton : null, underEntry ? underEntry.animationState : null, curTrack);
      st.running = true;
      body.dataset.strokeMode = "on";
      if (fx && fx.start) fx.start();
      if (fx && fx.resetClimaxMist) fx.resetClimaxMist();
      if (fx && fx.hideWhisper) fx.hideWhisper();
      if (spine) {
        const shown = spine.show(UNDER_TABLE_CLIP, null, { immediate: true });
        if (shown && typeof shown.then === "function") {
          shown.then(function () {
            if (st.climax.active && spine.startRaf) spine.startRaf();
          });
        }
      }
      if (a.onLoopChange) a.onLoopChange(true);
      return true;
    }

    function onClimaxClickThrough() {
      if (!st.climax.active || !climaxSim) return false;
      if (climaxSim.canSkip()) {
        climaxSim.finishEarly();
      }
      return true;
    }

    function abortClimax(runSettlement) {
      return finishClimax(true, !runSettlement);
    }

    function turnOff(silent) {
      if (st.climax.active) {
        return finishClimax(true, Boolean(silent));
      }
      const wasOn = st.on;
      st.on = false;
      st.wagerArmed = false;
      if (wasOn && a.onModeChange) a.onModeChange(false);
      st.starting = false;
      clearTimers();
      stopLoop(Boolean(silent));
      clearTrail();
      st.intensity = 0;
      st.pendingAutoWhisper = false;
      st.idleMs = 0;
      st.turnKey = null;
      st.lastSuspend = null;
      st.lastAuto = null;
      lastSpineFrameAt = 0;
      st.autoMoves = 0;
      st.strokes = 0;
      st.lastTaunt = -Infinity;
      st.lastTauntIndex = -1;
      st.lastSfxWord = st.lastTwitchWord = st.lastWhisperWord = "";
      st.lastWhisperAt = -Infinity;
      st.nextWhisperAt = Infinity;
      st.whisperLog.length = st.sfxLog.length = 0;
      setUnderView(false);
      syncToggle();
      if (!silent && wasOn) a.say(copy().off);
      return wasOn;
    }

    toggle.addEventListener("click", () => { if (st.on) turnOff(false); else turnOn(); });

    function clearTrail() {
      win.clearTimeout(trailTimer);
      trailTimer = null;
      if (trailCell) {
        trailCell.classList.remove("stroke-auto-trail");
        trailCell.style.removeProperty("--stroke-trail-delay");
      }
      trailCell = null;
      delete body.dataset.strokeAutoMove;
    }

    function markTrail(choice) {
      clearTrail();
      body.dataset.strokeAutoMove = "1";
      const started = now();
      const paint = () => {
        if (body.dataset.strokeAutoMove !== "1") return;
        const cell = doc.querySelector('[data-testid="cell-' + choice.move.x + '-' + choice.move.y + '"]');
        if (cell && !cell.classList.contains("stroke-auto-trail")) {
          if (trailCell && trailCell !== cell) trailCell.classList.remove("stroke-auto-trail");
          trailCell = cell;
          cell.style.setProperty("--stroke-trail-delay", -(now() - started) + "ms");
          cell.classList.add("stroke-auto-trail");
        }
        win.requestAnimationFrame(paint);
      };
      paint();
      trailTimer = win.setTimeout(clearTrail, TRAIL_MS);
    }

    function maybeTaunt() {
      const t = now();
      if (t - st.lastTaunt < TAUNT_GAP_MS || rng() >= TAUNT_CHANCE) return false;
      const pool = copy().taunts;
      const choices = pool.map((_, i) => i).filter(i => pool.length === 1 || i !== st.lastTauntIndex);
      const index = choices[Math.min(choices.length - 1, Math.floor(rng() * choices.length))];
      st.lastTaunt = t;
      st.lastTauntIndex = index;
      tauntTimer = win.setTimeout(() => { tauntTimer = null; if (st.on) a.say(copy().taunts[index]); }, 650);
      return true;
    }

    function onPlayerMove() {
      st.intensity = 0;
    }

    function autoMove() {
      const choice = a.chooseWorstMove();
      if (!choice) return false;
      st.lastAuto = { pieceId: choice.piece.id, x: choice.move.x, y: choice.move.y, captureId: choice.move.captureId || null, at: now() };
      if (!a.playMove(choice)) return false;
      if (!st.on) return true;
      st.autoMoves += 1;
      st.intensity = Math.min(INTENSITY_MAX, st.intensity + 1);
      markTrail(choice);
      maybeTaunt();
      if (fxRng() < AUTO_WHISPER_CHANCE) st.pendingAutoWhisper = true;
      if (fx && fx.onAutoMove && st.running) {
        const word = pickNonRepeating(TWITCH_WORDS[localeCode()], st.lastTwitchWord, fxRng);
        st.lastTwitchWord = word;
        fx.onAutoMove(word);
      }
      return true;
    }

    function tick() {
      const t = now();
      const dt = Math.max(0, Math.min(250, t - st.lastTick));
      st.lastTick = t;
      syncToggle();
      const mk = matchKey();
      if (st.matchKey !== null && mk !== st.matchKey) {
        st.matchKey = mk;
        if (st.climax.active) finishClimax(true, true);
        else if (st.wagerArmed) st.wagerArmed = false;
        else turnOff(true);
      }
      if (st.climax.active) {
        if (a.runOver() || a.runNumber() !== st.runNumber || !a.isUnlocked()) {
          finishClimax(true, true);
          return;
        }
        if (doc && doc.visibilityState === "hidden") {
          finishClimax(true, false);
          return;
        }
        const spineRendering = Boolean(spine && spine.isRendering && spine.isRendering());
        if (!spineRendering && climaxSim && climaxSim.isActive()) {
          climaxSim.step(dt / 1000, null, null, false);
        }
        return;
      }
      if (st.on && (a.runOver() || a.runNumber() !== st.runNumber || !a.isUnlocked())) { turnOff(true); return; }
      if (st.on && ["gameOver", "noMatch"].includes(a.suspendReason())) { turnOff(true); return; }
      if (!st.on || st.starting) { st.lastSuspend = null; return; }
      const rawSuspend = a.suspendReason();
      // Looking under the table keeps the loop running on his lap (under-table clip) instead of pausing it.
      const suspend = rawSuspend === "underTable" ? "" : rawSuspend;
      st.lastSuspend = suspend || null;
      if (suspend) {
        stopLoop(suspend === "hidden" || suspend === "service");
        st.idleMs = 0;
        return;
      }
      if (a.muted() && a.stopSound) a.stopSound();
      setUnderView(rawSuspend === "underTable");
      startLoop();
      maybeShowWhisper(t);
      if (fx && fx.step && (t - lastSpineFrameAt > 180)) {
        fx.step(dt / 1000, null, st.intensity);
      }
      if (!a.isPlayerTurn()) { st.idleMs = 0; st.turnKey = null; return; }
      const key = a.turnKey();
      if (key !== st.turnKey) { st.turnKey = key; st.idleMs = 0; }
      if (a.playerBusy()) { st.idleMs = 0; return; }
      st.idleMs += dt;
      if (st.idleMs >= IDLE_MS) { st.idleMs = 0; autoMove(); }
    }

    const tickTimer = win.setInterval(tick, TICK_MS);

    function onEscape(event) {
      if (event.key !== "Escape" || !st.on || event.defaultPrevented) return;
      if (st.climax.active) {
        event.preventDefault();
        finishClimax(true, false);
        return;
      }
      if (a.overlayOpen()) return;
      event.preventDefault();
      turnOff(false);
    }
    function onVisibilityAbort() {
      if (doc && doc.visibilityState === "hidden" && st.climax.active) {
        finishClimax(true, false);
      }
    }
    if (doc && doc.addEventListener) doc.addEventListener("visibilitychange", onVisibilityAbort);
    win.addEventListener("keydown", onEscape);
    syncToggle();

    return {
      tick,
      turnOn,
      /* release:test-exports-0 */
      turnOff,
      startLossClimax,
      onClimaxClickThrough,
      abortClimax,
      isClimaxing: () => st.climax.active,
      toggle: () => (st.on ? turnOff(false) : turnOn()),
      isOn: () => st.on,
      isWagerArmed: () => st.on && st.wagerArmed === true,
      isAutoMoveLine: line => allLines().includes(line),
      onStrokeMark: handleStrokeMark,
      onPlayerMove,
      destroy() {
        win.clearInterval(tickTimer);
        if (st.climax.active) finishClimax(true, true);
        turnOff(true);
        if (fx && fx.destroy) fx.destroy();
        if (spine && spine.destroy) spine.destroy();
        win.removeEventListener("keydown", onEscape);
        if (doc && doc.removeEventListener) doc.removeEventListener("visibilitychange", onVisibilityAbort);
        toggle.remove();
      },
      snapshot: () => {
        const sp = spine && spine.snapshot ? spine.snapshot() : null;
        const fxSnap = fx && fx.snapshot ? fx.snapshot() : null;
        const simSnap = climaxSim && climaxSim.snapshot ? climaxSim.snapshot() : null;
        return {
          on: st.on,
          starting: st.starting,
          running: st.running,
          clip: currentClip(),
          intensity: st.intensity,
          idleMs: st.idleMs,
          autoMoves: st.autoMoves,
          strokes: st.strokes,
          lastTaunt: st.lastTaunt,
          lastTauntIndex: st.lastTauntIndex,
          lastAuto: st.lastAuto,
          suspend: st.lastSuspend,
          visible: !toggle.hidden,
          pendingAutoWhisper: st.pendingAutoWhisper,
          sfxLog: st.sfxLog.slice(),
          whisperLog: st.whisperLog.slice(),
          spine: sp,
          fx: fxSnap,
          climax: {
            active: st.climax.active,
            completed: st.climax.completed,
            aborted: st.climax.aborted,
            pulses: st.climax.active ? st.climax.pulses : st.climax.lastPulses,
            totalPulses: simSnap ? simSnap.totalPulses : 5,
            simTime: simSnap ? simSnap.simTime : 0,
            duration: simSnap ? simSnap.duration : 0,
            firstPulseAt: st.climax.firstPulseAt,
            boardShotAt: st.climax.boardShotAt,
            canSkip: simSnap ? simSnap.canSkip : false,
            revealedRegions: simSnap ? simSnap.revealedRegions : 0,
            residueState: simSnap ? simSnap.residueState : "idle",
            fieldScale: simSnap ? simSnap.fieldScale : 0.66,
            mistSpawned: fxSnap ? fxSnap.climaxMistSpawned : 0
          }
        };
      }
    };
  }

  return {
    IDLE_MS,
    TAUNT_GAP_MS,
    TAUNT_CHANCE,
    FADE_MS,
    CROSSFADE_MS,
    INTENSITY_MAX,
    MAX_LIVE_PARTICLES,
    WHISPER_MIN_GAP_MS,
    WHISPER_MAX_GAP_MS,
    WHISPER_FADE_IN_MS,
    WHISPER_HOLD_MS,
    WHISPER_FADE_OUT_MS,
    SFX_DURATION_MS,
    CLIMAX_RESIDUE_SRC,
    CLIP_ORDER,
    UNDER_TABLE_CLIP,
    CLIPS,
    COPY,
    SFX_WORDS,
    TWITCH_WORDS,
    SFX_ART,
    WHISPERS,
    allLines,
    strokesCrossed,
    strokeStart,
    computeFrameCamera,
    poseSkeleton,
    sampleAnimationBounds,
    worldToPortrait,
    computeFaceBox,
    rectsIntersect,
    avoidFaceBox,
    scoreMoves,
    pickWorst,
    createSpinePresenter,
    createFxOverlay,
    create
  };
});
