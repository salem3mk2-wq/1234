(function (root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessAudio = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createAudioModule() {
  "use strict";

  const BGM_TRACKS = Object.freeze({
    main: "generated-assets/bgm/bgm2-smooth-sexy-loop.mp3",
    pressure: "generated-assets/bgm/bgm3-pressure-loop.mp3",
    victory: "generated-assets/bgm/bgm1-loop.mp3"
  });
  // CSS: titleGrid starts at 0; titleSlam ends at 1.45s; titleWrite at 1.8s.
  // titleSheen: 2.6s delay + 75% of its 6s cycle, then every 6s.
  const TITLE_LOGO_BEATS = Object.freeze([
    Object.freeze({ kind: "titleSwish", time: 0 }),
    Object.freeze({ kind: "titleClack", time: 1450 }),
    Object.freeze({ kind: "titleSubtitle", time: 1800 }),
    Object.freeze({ kind: "titleShine", time: 7100 })
  ]);
  const SFX_ASSETS = Object.freeze({
    titleSwish: "content-assets/title-v1/se/swish.wav",
    titleClack: "content-assets/wooden-sfx-v1/wood-move-a.wav",
    titleShine: "content-assets/title-v1/se/chime.wav",
    titleSubtitle: "content-assets/title-v1/se/shimmer.wav",
    woodPick: "content-assets/wooden-sfx-v1/wood-pick.wav",
    woodMoveA: "content-assets/wooden-sfx-v1/wood-move-a.wav",
    woodMoveB: "content-assets/wooden-sfx-v1/wood-move-b.wav",
    woodCaptureA: "content-assets/wooden-sfx-v1/wood-capture-a.wav",
    woodCaptureB: "content-assets/wooden-sfx-v1/wood-capture-b.wav",
    receiptPrint: "content-assets/receipt-sfx-v1/receipt-print-loop.wav",
    receiptEnd: "content-assets/receipt-sfx-v1/receipt-print-end.wav",
    paperSpawn: "content-assets/table-sfx-v1/paper-spawn.wav",
    paperMove: "content-assets/table-sfx-v1/paper-move.wav",
    paperPlace: "content-assets/table-sfx-v1/paper-place.wav",
    timerPress: "content-assets/table-sfx-v1/timer-press.wav",
    bankruptcyKneel: "content-assets/wager-bankruptcy-v1/down_001.wav",
    bankruptcyStomp: "content-assets/wager-bankruptcy-v1/hit_007.wav",
    win: "generated-assets/sfx/win-arabian-mystery-harp.wav",
    checkGiven: "generated-assets/sfx/check-cinematic-glass-hit-suspense.wav",
    check: "generated-assets/sfx/check-cinematic-glass-hit-suspense.wav",
    checkmate: "generated-assets/sfx/checkmate-brass-strings-suspense.wav",
    lose: "generated-assets/sfx/lose-scary-futuristic-suspense.wav",
    cheat: "generated-assets/sfx/cheat-metallic-sweep-suspense.wav",
    contract: "generated-assets/sfx/cheat-magic-spell-mystery-whoosh.wav",
    revive: "generated-assets/sfx/revive-ghostly-whoosh-passing.wav",
    switchChess: "generated-assets/sfx/switch-swirling-whoosh.wav",
    vision: "generated-assets/sfx/vision-electric-whoosh.wav",
    colorblindOnset: "generated-assets/sfx/vision-electric-whoosh.wav",
    // Footjob service Spine portrait: one per foot stroke (borrowed from 11F Audio/SE/Stroke.wav).
    serviceStroke: "content-assets/service-v1/sfx/stroke.wav",
    // Face-sitting service (scene-4) foot rub (borrowed from 11F Heelfall Audio/sound/Equip3.ogg).
    serviceRub: "content-assets/service-v1/sfx/equip3.ogg",
    strokeModeWet1: "content-assets/service-v1/sfx/wet1.ogg",
    strokeModeWet2: "content-assets/service-v1/sfx/wet2.ogg",
    strokeModeWet3: "content-assets/service-v1/sfx/wet3.ogg",
    strokeModeWet4: "content-assets/service-v1/sfx/wet4.ogg",
    strokeModeWet5: "content-assets/service-v1/sfx/wet5.ogg",
    // Wet stroke sample pool (owner pick 2026-11-22, "Free LEWD sfx pack" wetfuck*.wav, loudness-normalized):
    // footjob and paizuri strokes draw one at random so the rhythm never repeats one sample.
    // wet6-14: single strokes sliced from Kuchiko "BDSM Gear SFX 01" HandJob_Wet_01/04/05.wav.
    serviceWet1: "content-assets/service-v1/sfx/wet1.ogg",
    serviceWet2: "content-assets/service-v1/sfx/wet2.ogg",
    serviceWet3: "content-assets/service-v1/sfx/wet3.ogg",
    serviceWet4: "content-assets/service-v1/sfx/wet4.ogg",
    serviceWet5: "content-assets/service-v1/sfx/wet5.ogg",
    serviceWet6: "content-assets/service-v1/sfx/wet6.ogg",
    serviceWet7: "content-assets/service-v1/sfx/wet7.ogg",
    serviceWet8: "content-assets/service-v1/sfx/wet8.ogg",
    serviceWet9: "content-assets/service-v1/sfx/wet9.ogg",
    serviceWet10: "content-assets/service-v1/sfx/wet10.ogg",
    serviceWet11: "content-assets/service-v1/sfx/wet11.ogg",
    serviceWet12: "content-assets/service-v1/sfx/wet12.ogg",
    serviceWet13: "content-assets/service-v1/sfx/wet13.ogg",
    serviceWet14: "content-assets/service-v1/sfx/wet14.ogg",
    // Flesh slaps for the trampling sole (Kuchiko "BDSM Gear SFX 01" Slapping_Flesh.wav, sliced; free incl. commercial).
    // Release squishes (Kuchiko "BDSM Gear SFX 01" Pussy_SquishyWet.wav, sliced): one per spurt.
    serviceSquish1: "content-assets/service-v1/sfx/squish1.ogg",
    serviceSquish2: "content-assets/service-v1/sfx/squish2.ogg",
    serviceSquish3: "content-assets/service-v1/sfx/squish3.ogg",
    serviceSquish4: "content-assets/service-v1/sfx/squish4.ogg",
    serviceSquish5: "content-assets/service-v1/sfx/squish5.ogg",
    serviceSquish6: "content-assets/service-v1/sfx/squish6.ogg",
    serviceSlap1: "content-assets/service-v1/sfx/slap1.ogg",
    serviceSlap2: "content-assets/service-v1/sfx/slap2.ogg",
    serviceSlap3: "content-assets/service-v1/sfx/slap3.ogg",
    serviceSlap4: "content-assets/service-v1/sfx/slap4.ogg",
    serviceSlap5: "content-assets/service-v1/sfx/slap5.ogg",
    // Service climax when she wins (borrowed from 11F Audio/SE/Cum.ogg, the "Cum" animation SE).
    serviceCum: "content-assets/service-v1/sfx/cum.ogg"
  });
  const SFX_ASSET_ALIASES = Object.freeze({
    pieceSelect: "woodPick", playerMove: "woodMoveA", aiMove: "woodMoveB", move: "woodMoveA",
    playerCapture: "woodCaptureA", aiCapture: "woodCaptureB", capture: "woodCaptureA",
    aiTimeCheat: "cheat", pieceNameCorruption: "vision", unfairExchange: "contract"
  });
  const SFX_ASSET_GAIN = Object.freeze({
    titleSwish: .12, titleClack: .22, titleShine: .12, titleSubtitle: .065,
    woodPick: 0.33, woodMoveA: 0.8, woodMoveB: 0.8, woodCaptureA: 0.96, woodCaptureB: 0.96,
    receiptPrint: .5, receiptEnd: .48,
    paperSpawn: .58, paperMove: .5, paperPlace: .48, timerPress: .55,
    win: 1, checkGiven: 0.92, check: 0.92, checkmate: 1.05, lose: 1, cheat: 0.96, contract: 0.9, revive: 0.92,
    switchChess: 1.12, vision: 0.9, colorblindOnset: 0.3, serviceStroke: 0.42, serviceRub: 0.16, serviceCum: 0.6,
    strokeModeWet1: 0.36, strokeModeWet2: 0.36, strokeModeWet3: 0.36, strokeModeWet4: 0.36, strokeModeWet5: 0.36,
    serviceWet1: 0.9, serviceWet2: 0.9, serviceWet3: 0.9, serviceWet4: 0.9, serviceWet5: 0.9, serviceWet6: 0.9, serviceWet7: 0.9, serviceWet8: 0.9, serviceWet9: 0.9, serviceWet10: 0.9, serviceWet11: 0.9, serviceWet12: 0.9, serviceWet13: 0.9, serviceWet14: 0.9, serviceSquish1: 0.95, serviceSquish2: 0.95, serviceSquish3: 0.95, serviceSquish4: 0.95, serviceSquish5: 0.95, serviceSquish6: 0.95, serviceSlap1: 0.9, serviceSlap2: 0.9, serviceSlap3: 0.9, serviceSlap4: 0.9, serviceSlap5: 0.9
  });
  const SFX_ASSET_RATE = Object.freeze({ checkGiven: 1.25 });
  const TACTILE_SFX_ASSETS = new Set([
    "receiptPrint",
    "strokeModeWet1", "strokeModeWet2", "strokeModeWet3", "strokeModeWet4", "strokeModeWet5",
    "woodPick", "woodMoveA", "woodMoveB", "woodCaptureA", "woodCaptureB",
    "paperSpawn", "paperMove", "paperPlace", "serviceStroke", "serviceRub", "serviceCum", "serviceWet1", "serviceWet2", "serviceWet3", "serviceWet4", "serviceWet5", "serviceWet6", "serviceWet7", "serviceWet8", "serviceWet9", "serviceWet10", "serviceWet11", "serviceWet12", "serviceWet13", "serviceWet14", "serviceSquish1", "serviceSquish2", "serviceSquish3", "serviceSquish4", "serviceSquish5", "serviceSquish6", "serviceSlap1", "serviceSlap2", "serviceSlap3", "serviceSlap4", "serviceSlap5"
  ]);
  const SFX_PRIORITY_PROFILES = Object.freeze({
    accuseOpen: Object.freeze({ priority: 80, holdMs: 40 }),
    accusePick: Object.freeze({ priority: 80, holdMs: 35 }),
    accuseConfirm: Object.freeze({ priority: 80, holdMs: 90 }),
    accuseCancel: Object.freeze({ priority: 90, holdMs: 100 }),
    accuseUnavailable: Object.freeze({ priority: 90, holdMs: 180 }),
    accuseSuccess: Object.freeze({ priority: 90, holdMs: 800 }),
    accuseFailure: Object.freeze({ priority: 90, holdMs: 700 }),
    accuseTimeout: Object.freeze({ priority: 90, holdMs: 480 }),
    hover: Object.freeze({ priority: 5, holdMs: 70 }),
    ui: Object.freeze({ priority: 10, holdMs: 80 }),
    badMove: Object.freeze({ priority: 14, holdMs: 110 }),
    pieceSelect: Object.freeze({ priority: 16, holdMs: 100 }),
    paperSpawn: Object.freeze({ priority: 18, holdMs: 60 }),
    paperMove: Object.freeze({ priority: 22, holdMs: 100 }),
    paperPlace: Object.freeze({ priority: 22, holdMs: 80 }),
    timerPress: Object.freeze({ priority: 26, holdMs: 100 }),
    playerMove: Object.freeze({ priority: 20, holdMs: 100 }),
    cheatReward: Object.freeze({ priority: 45, holdMs: 200 }),
    aiMove: Object.freeze({ priority: 20, holdMs: 100 }),
    move: Object.freeze({ priority: 20, holdMs: 100 }),
    heartbeat: Object.freeze({ priority: 28, holdMs: 90 }),
    wagerHeartbeat: Object.freeze({ priority: 8, holdMs: 40 }),
    serviceStroke: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceRub: Object.freeze({ priority: 4, holdMs: 0 }),
    strokeMode: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet1: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet2: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet3: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet4: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet5: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet6: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet7: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet8: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet9: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet10: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet11: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet12: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet13: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceWet14: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceSquish1: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceSquish2: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceSquish3: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceSquish4: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceSquish5: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceSquish6: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceSlap1: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceSlap2: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceSlap3: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceSlap4: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceSlap5: Object.freeze({ priority: 4, holdMs: 0 }),
    serviceCum: Object.freeze({ priority: 100, holdMs: 0 }),
    sniff: Object.freeze({ priority: 28, holdMs: 90 }),
    breath: Object.freeze({ priority: 28, holdMs: 90 }),
    playerCapture: Object.freeze({ priority: 42, holdMs: 170 }),
    aiCapture: Object.freeze({ priority: 42, holdMs: 170 }),
    capture: Object.freeze({ priority: 42, holdMs: 170 }),
    checkGiven: Object.freeze({ priority: 58, holdMs: 260 }),
    check: Object.freeze({ priority: 58, holdMs: 260 }),
    cheat: Object.freeze({ priority: 72, holdMs: 420 }),
    contract: Object.freeze({ priority: 72, holdMs: 420 }),
    revive: Object.freeze({ priority: 72, holdMs: 420 }),
    switchChess: Object.freeze({ priority: 72, holdMs: 420 }),
    vision: Object.freeze({ priority: 72, holdMs: 420 }),
    colorblindOnset: Object.freeze({ priority: 44, holdMs: 220 }),
    checkmate: Object.freeze({ priority: 100, holdMs: 920 }),
    lose: Object.freeze({ priority: 100, holdMs: 920 }),
    bankruptcyKneel: Object.freeze({ priority: 100, holdMs: 260 }),
    bankruptcyStomp: Object.freeze({ priority: 100, holdMs: 220 }),
    win: Object.freeze({ priority: 100, holdMs: 920 })
  });
  const SFX_DEFAULT_PRIORITY_PROFILE = Object.freeze({ priority: 20, holdMs: 100 });
  const SFX_BGM_DUCK_PROFILES = Object.freeze({
    accuseSuccess: Object.freeze({ multiplier: 0.46, holdMs: 1050 }),
    accuseFailure: Object.freeze({ multiplier: 0.5, holdMs: 950 }),
    playerCapture: Object.freeze({ multiplier: 0.76, holdMs: 420 }),
    aiCapture: Object.freeze({ multiplier: 0.76, holdMs: 420 }),
    capture: Object.freeze({ multiplier: 0.76, holdMs: 420 }),
    checkGiven: Object.freeze({ multiplier: 0.68, holdMs: 620 }),
    check: Object.freeze({ multiplier: 0.68, holdMs: 620 }),
    cheat: Object.freeze({ multiplier: 0.54, holdMs: 920 }),
    contract: Object.freeze({ multiplier: 0.54, holdMs: 920 }),
    revive: Object.freeze({ multiplier: 0.54, holdMs: 920 }),
    vision: Object.freeze({ multiplier: 0.54, holdMs: 920 }),
    checkmate: Object.freeze({ multiplier: 0.38, holdMs: 1450 }),
    lose: Object.freeze({ multiplier: 0.38, holdMs: 1450 }),
    win: Object.freeze({ multiplier: 0.38, holdMs: 1450 })
  });
  const ACCUSATION_SFX_TONES = Object.freeze({
    cheatReward: [[0,660,.14,.045,1900],[.075,990,.23,.035,2400]],
    accuseOpen: [[0,196,.28,.065,520],[.10,392,.34,.04,900],[.18,587,.22,.024,1500]],
    accusePick: [[0,710,.045,.055,1900],[.014,460,.035,.025,1200]],
    accuseConfirm: [[0,310,.10,.12,850],[.045,930,.09,.055,2200]],
    accuseCancel: [[0,520,.08,.05,1400],[.045,300,.09,.045,800]],
    accuseUnavailable: [[0,210,.10,.06,620],[.12,180,.12,.05,520]],
    accuseSuccess: [[0,130,.2,.13,380],[.07,660,.19,.09,1800],[.18,880,.22,.08,2400],[.30,1320,.30,.055,3200]],
    accuseFailure: [[0,150,.18,.14,440],[.08,300,.18,.08,800],[.22,170,.24,.085,500]],
    accuseTimeout: [[0,880,.045,.035,1800],[.065,660,.055,.03,1450],[.14,330,.085,.04,900]]
  });
  const DEFAULTS = Object.freeze({
    bgmTracks: BGM_TRACKS,
    bgmVolumeRatio: 0.24,
    bgmPreload: "metadata",
    sfxPreload: "metadata",
    soundVolumeMultiplier: 5.2,
    duckAttackMs: 110,
    duckReleaseMs: 460,
    assetVolumeBoost: 1.35,
    assetPoolLimit: 3
  });

  function requireFunction(value, name) {
    if (typeof value !== "function") throw new TypeError(name + " must be a function");
    return value;
  }

  function createController(options) {
    const settings = options || {};
    const getState = requireFunction(settings.getState, "getState");
    const environment = settings.environment || {};
    const elements = settings.elements || {};
    const view = settings.view || {};
    const config = settings.config || {};
    const now = requireFunction(environment.now, "environment.now");
    const performanceNow = requireFunction(environment.performanceNow, "environment.performanceNow");
    const requestFrame = requireFunction(environment.requestFrame, "environment.requestFrame");
    const cancelFrame = requireFunction(environment.cancelFrame, "environment.cancelFrame");
    const setTimeoutFn = requireFunction(environment.setTimeout, "environment.setTimeout");
    const clearTimeoutFn = requireFunction(environment.clearTimeout, "environment.clearTimeout");
    const getAudioContextConstructor = requireFunction(environment.getAudioContextConstructor, "environment.getAudioContextConstructor");
    const createAudioAsset = requireFunction(environment.createAudioAsset, "environment.createAudioAsset");
    const createBGMElement = requireFunction(environment.createBGMElement, "environment.createBGMElement");
    const visibilityState = requireFunction(environment.visibilityState, "environment.visibilityState");
    const translate = requireFunction(view.translate, "view.translate");
    const toggleClass = requireFunction(view.toggleClass, "view.toggleClass");
    const setText = requireFunction(view.setText, "view.setText");
    const setAttribute = requireFunction(view.setAttribute, "view.setAttribute");
    const refreshAccusationAudio = typeof settings.refreshAccusationAudio === "function"
      ? settings.refreshAccusationAudio : function () {};
    const tracks = config.bgmTracks || BGM_TRACKS;
    const assets = config.sfxAssets || SFX_ASSETS;
    const aliases = config.sfxAssetAliases || SFX_ASSET_ALIASES;
    const gains = config.sfxAssetGain || SFX_ASSET_GAIN;
    const rates = config.sfxAssetRate || SFX_ASSET_RATE;
    const priorities = config.priorityProfiles || SFX_PRIORITY_PROFILES;
    const defaultPriority = config.defaultPriorityProfile || SFX_DEFAULT_PRIORITY_PROFILE;
    const duckProfiles = config.duckProfiles || SFX_BGM_DUCK_PROFILES;
    const accusationTones = config.accusationTones || ACCUSATION_SFX_TONES;
    const bgmPreload = config.bgmPreload || DEFAULTS.bgmPreload;
    const sfxPreload = config.sfxPreload || DEFAULTS.sfxPreload;
    const duckAttackMs = Math.max(0, Number(config.duckAttackMs == null ? DEFAULTS.duckAttackMs : config.duckAttackMs) || 0);
    const duckReleaseMs = Math.max(0, Number(config.duckReleaseMs == null ? DEFAULTS.duckReleaseMs : config.duckReleaseMs) || 0);
    const assetVolumeBoost = Math.max(0, Number(config.assetVolumeBoost == null ? DEFAULTS.assetVolumeBoost : config.assetVolumeBoost) || 0);
    const assetPoolLimit = Math.max(1, Math.floor(Number(config.assetPoolLimit) || DEFAULTS.assetPoolLimit));
    const accusationBGMBase = new WeakMap();
    const audioPlayRequests = new WeakMap();
    let nextAudioPlayRequestId = 1;
    let receiptOwner = null, receiptAudio = null, receiptFinished = false;
    function stopReceiptSound() {
      receiptOwner = null;
      receiptAudio = null;
      ["receiptPrint", "receiptEnd"].forEach(function (kind) {
        (state().soundEffect.assetPools[kind] || []).forEach(function (audio) {
          audioPlayRequests.delete(audio);
          try { audio.pause(); audio.currentTime = 0; audio.loop = false; } catch (error) {}
        });
      });
    }
    function receiptSoundAllowed() {
      const sound = state().soundEffect;
      return sound.enabled && sound.volume > 0 && sound.unlocked && visibilityState() !== "hidden";
    }
    function syncReceiptSound(kind, details) {
      if (kind === "receiptPrintPrime") { primeAudioAssets(["receiptPrint", "receiptEnd"]); return true; }
      const owner = details && details.owner;
      if (!owner) return false;
      if (kind === "receiptPrintStart") {
        stopReceiptSound();
        if (!receiptSoundAllowed()) return false;
        receiptOwner = owner; receiptFinished = false;
        return true;
      }
      if (owner !== receiptOwner) return false;
      if (kind === "receiptPrintLine" && !receiptFinished) {
        if (!receiptSoundAllowed()) return false;
        if (receiptAudio) { audioPlayRequests.delete(receiptAudio); receiptAudio.pause(); }
        return playAudioAssetSound("receiptPrint");
      }
      if (kind === "receiptPrintStop") { stopReceiptSound(); return true; }
      if (kind !== "receiptPrintFinish" || receiptFinished) return false;
      receiptFinished = true;
      if (receiptAudio) {
        audioPlayRequests.delete(receiptAudio);
        try { receiptAudio.pause(); receiptAudio.currentTime = 0; } catch (error) {}
      }
      receiptAudio = null;
      return receiptSoundAllowed() && playAudioAssetSound("receiptEnd");
    }
    let titleLogoGeneration = 0;
    let titleLogoTimers = [];
    function stopTitleLogoSound() {
      titleLogoGeneration += 1;
      titleLogoTimers.forEach(clearTimeoutFn);
      titleLogoTimers = [];
      ["titleSwish", "titleClack", "titleSubtitle", "titleShine"].forEach(function (kind) {
        (state().soundEffect.assetPools[kind] || []).forEach(function (audio) {
          audioPlayRequests.delete(audio);
          try { audio.pause(); audio.currentTime = 0; } catch (error) {}
        });
      });
    }
    function startTitleLogoSound() {
      stopTitleLogoSound();
      const sound = state().soundEffect;
      // A locked entrance is discarded in full; unlock never queues missed beats.
      if (!sound.unlocked || !sound.enabled || !(sound.volume > 0) || visibilityState() === "hidden") return false;
      const generation = titleLogoGeneration;
      function schedule(beat, delay) {
        const due = performanceNow() + delay;
        const handle = setTimeoutFn(function () {
          titleLogoTimers = titleLogoTimers.filter(function (timer) { return timer !== handle; });
          if (generation !== titleLogoGeneration) return;
          if (!sound.unlocked || !sound.enabled || !(sound.volume > 0) || visibilityState() === "hidden"
            || performanceNow() - due > 50) { stopTitleLogoSound(); return; }
          playChessSound(beat.kind);
        }, delay);
        titleLogoTimers.push(handle);
      }
      TITLE_LOGO_BEATS.forEach(function (beat) { schedule(beat, beat.time); });
      return true;
    }
    let strokeModeAudio = null, lastStrokeModePick = -1;
    // 40% of serviceWet's 0.9 gain; a dedicated voice never steals a service sample.
    function stopStrokeModeSound() {
      if (!strokeModeAudio) return;
      audioPlayRequests.delete(strokeModeAudio);
      try { strokeModeAudio.pause(); strokeModeAudio.currentTime = 0; } catch (error) {}
      strokeModeAudio = null;
    }

    // Separate media and graph: room sounds never consume a gameplay cue's pool.
    const roomScene = typeof settings.getAmbienceScene === "function" ? settings.getAmbienceScene : function () { return {}; };
    const random = typeof environment.random === "function" ? environment.random : Math.random;
    const roomLayers = [
      { id: "pieces", kinds: ["woodPick", "woodMoveA", "woodMoveB"], min: 4000, max: 12000, db: -27 },
      { id: "paper", kinds: ["paperMove", "paperPlace"], min: 28000, max: 55000, db: -30 },
      { id: "clock", kinds: ["timerPress"], min: 45000, max: 85000, db: -30 }
    ];
    let roomTimer = null, roomHoldUntil = 0, roomLevel = 0, roomLastTick = now(), roomInside = false, roomPaused = false;
    const roomDue = {}, roomLastSound = {}, roomMedia = [], roomEvents = [];
    let roomExchange = 0;
    function roomLog(event) {
      roomEvents.push(Object.assign({ at: now() }, event));
      if (roomEvents.length > 256) roomEvents.shift();
    }
    function stopRoomMedia() {
      roomMedia.forEach(function (entry) {
        entry.audio.pause();
        entry.audio.currentTime = 0;
      });
    }
    function holdAmbience() {
      roomHoldUntil = now() + 600;
      stopRoomMedia();
    }
    function roomInterval(layer) { return layer.min + random() * (layer.max - layer.min); }
    function roomVolume(entry) {
      const current = state();
      return Math.max(0, Math.min(1, current.soundEffect.volume * current.bgm.volumeRatio
        * current.bgm.duckMultiplier * current.bgm.accusationMultiplier * entry.scale * roomLevel));
    }
    function playRoomSound(layer) {
      const kind = layer.kinds[Math.floor(random() * layer.kinds.length)];
      if (!assets[kind] || now() - (roomLastSound[kind] == null ? -Infinity : roomLastSound[kind]) < 300) return;
      let entry = roomMedia.find(function (item) { return item.kind === kind; });
      try {
        if (!entry) {
          const audio = createAudioAsset(assets[kind]);
          if (!audio) return;
          audio.preload = sfxPreload;
          entry = { kind, audio, scale: 0, nodes: [] };
          const ctx = state().soundEffect.context;
          if (ctx && typeof ctx.createMediaElementSource === "function" && !(typeof location !== "undefined" && location.protocol === "file:")) { /* local patch: Web Audio mutes file:// media */
            let tail = ctx.createMediaElementSource(audio);
            entry.nodes.push(tail);
            if (typeof ctx.createBiquadFilter === "function") {
              const distance = ctx.createBiquadFilter(); distance.type = "lowpass";
              distance.frequency.setValueAtTime(3500, ctx.currentTime);
              tail.connect(distance); tail = distance; entry.nodes.push(distance);
            }
            if (typeof ctx.createStereoPanner === "function") {
              entry.pan = ctx.createStereoPanner(); tail.connect(entry.pan); tail = entry.pan; entry.nodes.push(tail);
            }
            tail.connect(ctx.destination);
          }
          roomMedia.push(entry);
        }
        // Never restart an unfinished copy, even for the optional exchange.
        if (entry.started && !entry.audio.paused && !entry.audio.ended) return;
        entry.scale = Math.pow(10, layer.db / 20) * (0.8 + random() * 0.4);
        entry.audio.volume = roomVolume(entry);
        entry.audio.playbackRate = 0.92 + random() * 0.08;
        if (typeof entry.audio.preservesPitch === "boolean") entry.audio.preservesPitch = false;
        const pan = (random() * 2 - 1) * 0.6;
        if (entry.pan) entry.pan.pan.setValueAtTime(pan, state().soundEffect.context.currentTime);
        entry.audio.currentTime = 0;
        entry.started = true;
        roomLastSound[kind] = now();
        const result = entry.audio.play();
        if (result && typeof result.catch === "function") result.catch(function () { entry.audio.pause(); });
        roomLog({ type: "one-shot", layer: layer.id, kind, src: assets[kind], volume: entry.audio.volume,
          rate: entry.audio.playbackRate, pan, level: roomLevel });
      } catch (error) { if (entry) entry.audio.pause(); }
    }
    function syncAmbience() {
      if (roomTimer !== null) clearTimeoutFn(roomTimer);
      roomTimer = null;
      const current = state(), scene = roomScene(), timestamp = now();
      const elapsed = Math.max(0, Math.min(200, timestamp - roomLastTick));
      roomLastTick = timestamp;
      const allowed = !roomPaused && current.soundEffect.enabled && current.soundEffect.volume > 0 && current.bgm.enabled
        && current.soundEffect.unlocked && visibilityState() !== "hidden"
        && !(scene.paused === undefined ? current.clock && current.clock.pausedReason : scene.paused);
      const inside = Boolean(scene.inside);
      if (inside && !roomInside) roomLayers.forEach(function (layer) { roomDue[layer.id] = timestamp + roomInterval(layer); });
      roomInside = inside;
      const target = inside && !scene.isolated ? (scene.duck ? Math.pow(10, -6 / 20) : 1) : 0;
      if (!allowed || !inside) { roomLevel = 0; stopRoomMedia(); }
      else {
        roomLevel = target < roomLevel ? Math.max(target, roomLevel - elapsed / 1500)
          : Math.min(target, roomLevel + elapsed / 500);
        roomMedia.forEach(function (entry) { entry.audio.volume = roomVolume(entry); });
        if (roomLevel === 0) stopRoomMedia();
        // During a selection or AI reply no distant clack can masquerade as that move.
        if (target > 0 && !scene.movePending && timestamp >= roomHoldUntil) {
          roomLayers.forEach(function (layer) {
            if (timestamp < roomDue[layer.id]) return;
            playRoomSound(layer);
            if (layer.id === "pieces" && (roomExchange > 0 || random() < 0.15)) {
              if (roomExchange === 0) roomExchange = random() < 0.5 ? 2 : 3;
              roomExchange -= 1;
              roomDue[layer.id] = timestamp + (roomExchange > 0 ? 350 + random() * 300 : roomInterval(layer));
            } else roomDue[layer.id] = timestamp + roomInterval(layer);
          });
        }
      }
      // No timers run while hidden; the existing visibility/unlock paths restart us.
      if (visibilityState() !== "hidden") roomTimer = setTimeoutFn(syncAmbience, 100);
    }
    function ambienceSnapshot() {
      return { inside: roomInside, level: roomLevel, holdUntil: roomHoldUntil,
        active: roomMedia.filter(function (entry) { return entry.started && !entry.audio.paused && !entry.audio.ended; }).length,
        layers: roomLayers.map(function (layer) { return Object.assign({}, layer, { due: roomDue[layer.id] }); }), events: roomEvents.slice() };
    }

    // A dedicated, cancellable channel: never borrow the overlapping service pools.
    let underTableAudio = null, underTableTimer = null, underTableKey = "", underTableGeneration = 0;
    function stopUnderTableSound() {
      underTableGeneration += 1;
      if (underTableTimer !== null) clearTimeoutFn(underTableTimer);
      underTableTimer = null;
      releaseAudioElement(underTableAudio);
      underTableAudio = null;
      underTableKey = "";
    }
    function underTableSoundAllowed() {
      const current = state();
      return current.soundEffect.enabled && current.soundEffect.volume > 0
        && current.soundEffect.unlocked && visibilityState() !== "hidden"
        && !current.gameOver && !(current.clock && current.clock.pausedReason);
    }
    function syncUnderTableSound(cue) {
      if (!cue || !underTableSoundAllowed()) { stopUnderTableSound(); return false; }
      if (cue.key === underTableKey) return false;
      stopUnderTableSound();
      // "rub" (her soles on him) uses the same wet stroke pool as the stroke mode and the service scenes.
      const wet = cue.kind === "rub";
      const kind = wet ? "serviceWet1" : "serviceRub";
      if (!assets[kind] || state().soundEffect.failedAssetKinds.has(kind)) return false;
      const gainScale = Math.max(0, Math.min(1, Number(cue.gainScale) || 1));
      let lastWetPick = -1;
      underTableKey = cue.key;
      const generation = underTableGeneration;
      const interval = Math.max(0, Number(cue.interval) || 0);
      function tick() {
        if (underTableGeneration !== generation) return;
        underTableTimer = null;
        if (!underTableSoundAllowed()) { stopUnderTableSound(); return; }
        try {
          // Skip a beat if the sample is still playing; never overlap or truncate it.
          const idle = !underTableAudioStarted || !underTableAudio || underTableAudio.paused || underTableAudio.ended;
          if (idle && wet) {
            // A fresh wet sample each beat, never the same one twice in a row.
            let pick = Math.floor(random() * (lastWetPick < 0 ? 14 : 13));
            if (lastWetPick >= 0 && pick >= lastWetPick) pick++;
            lastWetPick = pick;
            const wetKind = "serviceWet" + (pick + 1);
            if (assets[wetKind] && !state().soundEffect.failedAssetKinds.has(wetKind)) {
              releaseAudioElement(underTableAudio);
              underTableAudio = createAudioAsset(assets[wetKind]);
              if (underTableAudio) underTableAudio.preload = sfxPreload;
            }
          }
          if (!underTableAudio) {
            underTableAudio = createAudioAsset(assets[kind]);
            if (!underTableAudio) { stopUnderTableSound(); return; }
            underTableAudio.preload = sfxPreload;
          }
          if (idle) {
            const base = wet ? assetVolumeBoost * (gains.strokeModeWet1 || 0.36) * gainScale : 0.055;
            underTableAudio.volume = Math.min(1, state().soundEffect.volume * base * (0.96 + Math.random() * 0.08));
            underTableAudio.playbackRate = 0.97 + Math.random() * 0.06;
            if (typeof underTableAudio.preservesPitch === "boolean") underTableAudio.preservesPitch = false;
            underTableAudio.currentTime = 0;
            underTableAudioStarted = true;
            const result = underTableAudio.play();
            if (result && typeof result.catch === "function") result.catch(function () {
              if (underTableGeneration === generation) stopUnderTableSound();
            });
          }
        } catch (error) { stopUnderTableSound(); return; }
        if (interval) underTableTimer = setTimeoutFn(tick, interval);
      }
      let underTableAudioStarted = false;
      tick();
      return true;
    }

    function state() { return getState(); }

    function soundPriorityProfile(kind) {
      return priorities[kind] || defaultPriority;
    }

    function resetSoundPriority() {
      const sound = state().soundEffect;
      sound.activePriority = 0;
      sound.priorityUntil = 0;
    }

    function shouldEmitChessSound(kind, timestamp) {
      const sound = state().soundEffect;
      const emittedAt = timestamp === undefined ? now() : timestamp;
      if (!sound.enabled) return false;
      const profile = soundPriorityProfile(kind);
      if (emittedAt < sound.priorityUntil && profile.priority < sound.activePriority) {
        sound.suppressedCount += 1;
        return false;
      }
      sound.activePriority = profile.priority;
      sound.priorityUntil = emittedAt + profile.holdMs;
      sound.audibleCount += 1;
      sound.lastAudibleKind = kind;
      return true;
    }

    function cancelBGMDuckFrame() {
      const bgm = state().bgm;
      if (bgm.duckFrame === null) return;
      const frame = bgm.duckFrame;
      bgm.duckFrame = null;
      cancelFrame(frame);
    }

    function animateBGMDuck(target, durationMs) {
      cancelBGMDuckFrame();
      const bgm = state().bgm;
      const from = Math.max(0, Math.min(1, Number(bgm.duckMultiplier) || 1));
      const to = Math.max(0, Math.min(1, Number(target) || 1));
      bgm.duckTarget = to;
      const duration = Math.max(0, Number(durationMs) || 0);
      if (duration === 0 || Math.abs(from - to) < 0.001) {
        bgm.duckMultiplier = to;
        updateBGMVolume();
        return;
      }
      const startedAt = performanceNow();
      function scheduleStep() {
        const frame = requestFrame(function (timestamp) {
          const current = state().bgm;
          if (current.duckFrame !== frame) return;
          const progress = Math.max(0, Math.min(1, (timestamp - startedAt) / duration));
          const eased = 1 - Math.pow(1 - progress, 3);
          current.duckMultiplier = from + (to - from) * eased;
          updateBGMVolume();
          if (progress < 1) scheduleStep();
          else current.duckFrame = null;
        });
        state().bgm.duckFrame = frame;
      }
      scheduleStep();
    }

    function releaseBGMDuck(expectedTimer) {
      const bgm = state().bgm;
      if (expectedTimer !== undefined && bgm.duckTimer !== expectedTimer) return false;
      bgm.duckTimer = null;
      bgm.duckUntil = 0;
      animateBGMDuck(1, duckReleaseMs);
      return true;
    }

    function beginBGMDuck(kind, timestamp) {
      const current = state();
      const profile = duckProfiles[kind];
      const startedAt = timestamp === undefined ? now() : timestamp;
      if (!profile || !current.bgm.enabled || !current.soundEffect.enabled) return false;
      if (current.bgm.duckTimer) clearTimeoutFn(current.bgm.duckTimer);
      current.bgm.duckTimer = null;
      current.bgm.duckUntil = Math.max(current.bgm.duckUntil, startedAt + profile.holdMs);
      animateBGMDuck(Math.min(current.bgm.duckMultiplier, current.bgm.duckTarget, profile.multiplier), duckAttackMs);
      const timer = setTimeoutFn(function () { releaseBGMDuck(timer); }, Math.max(0, current.bgm.duckUntil - now()));
      current.bgm.duckTimer = timer;
      return true;
    }

    function clearBGMDuck() {
      const bgm = state().bgm;
      if (bgm.duckTimer) clearTimeoutFn(bgm.duckTimer);
      bgm.duckTimer = null;
      bgm.duckUntil = 0;
      cancelBGMDuckFrame();
      bgm.duckMultiplier = 1;
      bgm.duckTarget = 1;
      updateBGMVolume();
    }

    function clearAudioMixState() {
      resetSoundPriority();
      clearBGMDuck();
    }

    function renderSoundControls() {
      const current = state();
      const soundControlsKey = [current.locale, current.soundEffect.enabled ? 1 : 0,
        Math.round(current.soundEffect.volume * 100), current.bgm.enabled ? 1 : 0].join("|");
      if (current.renderCache.soundControlsKey === soundControlsKey) return;
      current.renderCache.soundControlsKey = soundControlsKey;
      if (elements.soundToggle) {
        toggleClass(elements.soundToggle, "is-muted", !current.soundEffect.enabled);
        setText(elements.soundToggle, current.soundEffect.enabled ? "♪" : "×");
        setAttribute(elements.soundToggle, "aria-pressed", String(current.soundEffect.enabled));
        setAttribute(elements.soundToggle, "aria-label", translate("sound.effectsState", {
          state: translate(current.soundEffect.enabled ? "sound.state.on" : "sound.state.off")
        }));
      }
      if (elements.bgmToggle) {
        toggleClass(elements.bgmToggle, "is-on", current.bgm.enabled);
        setAttribute(elements.bgmToggle, "aria-pressed", String(current.bgm.enabled));
        setAttribute(elements.bgmToggle, "aria-label", translate("sound.bgmState", {
          state: translate(current.bgm.enabled ? "sound.state.on" : "sound.state.off")
        }));
      }
      if (elements.soundVolume) {
        elements.soundVolume.value = String(Math.round(current.soundEffect.volume * 100));
        elements.soundVolume.disabled = !current.soundEffect.enabled;
      }
    }

    function releaseAudioElement(audio) {
      if (!audio) return;
      audioPlayRequests.delete(audio);
      try { if (typeof audio.pause === "function") audio.pause(); } catch (error) {}
      try { if (typeof audio.removeAttribute === "function") audio.removeAttribute("src"); } catch (error) {}
      try { if (typeof audio.load === "function") audio.load(); } catch (error) {}
    }

    function releaseSoundAssetPools() {
      stopReceiptSound();
      stopStrokeModeSound();
      stopUnderTableSound();
      const sound = state().soundEffect;
      const pools = sound.assetPools || {};
      Object.keys(pools).forEach(function (assetKind) {
        pools[assetKind].forEach(function (audio) { releaseAudioElement(audio); });
      });
      Object.keys(sound.assetCache || {}).forEach(function (assetKind) {
        releaseAudioElement(sound.assetCache[assetKind]);
      });
      sound.assetPools = {};
      sound.assetCache = {};
    }

    function suspendContextIfRunning() {
      const context = state().soundEffect.context;
      if (context && context.state === "running" && typeof context.suspend === "function") {
        const result = context.suspend();
        if (result && typeof result.catch === "function") result.catch(function () {});
      }
    }

    function setSoundEnabled(enabled) {
      if (!enabled) stopTitleLogoSound();
      const current = state();
      current.soundEffect.enabled = Boolean(enabled);
      syncAmbience();
      if (!current.soundEffect.enabled) {
        clearAudioMixState();
        releaseSoundAssetPools();
        pauseBGM({ release: true });
        suspendContextIfRunning();
      } else if (current.bgm.enabled) startBGM();
      refreshAccusationAudio();
      renderSoundControls();
    }

    function setSoundVolume(value) {
      stopTitleLogoSound();
      stopStrokeModeSound();
      stopUnderTableSound();
      const current = state();
      const numeric = Number(value);
      current.soundEffect.volume = Math.max(0, Math.min(1,
        Number.isFinite(numeric) ? numeric / 100 : current.soundEffect.volume));
      if (current.soundEffect.volume <= 0) {
        current.soundEffect.enabled = false;
        clearAudioMixState();
        releaseSoundAssetPools();
        pauseBGM({ release: true });
        suspendContextIfRunning();
      }
      if (current.soundEffect.volume > 0 && elements.soundVolume && !current.soundEffect.enabled) {
        current.soundEffect.enabled = true;
      }
      if (receiptAudio) receiptAudio.volume = Math.min(1, current.soundEffect.volume * assetVolumeBoost * (gains[receiptFinished ? "receiptEnd" : "receiptPrint"] || 1));
      updateBGMVolume();
      syncAmbience();
      refreshAccusationAudio();
      renderSoundControls();
    }

    function applyAccusationBGMRate(audio) {
      const color = state().bgm.accusationRate;
      let original = accusationBGMBase.get(audio);
      if (color < 0.999) {
        if (!original) {
          original = { rate: audio.playbackRate, pitch: audio.preservesPitch };
          accusationBGMBase.set(audio, original);
        }
        if (typeof audio.preservesPitch === "boolean") audio.preservesPitch = false;
        const target = original.rate * color;
        if (Math.abs(audio.playbackRate - target) > 0.001) audio.playbackRate = target;
      } else if (original) {
        audio.playbackRate = original.rate;
        if (typeof original.pitch === "boolean") audio.preservesPitch = original.pitch;
        accusationBGMBase.delete(audio);
      }
    }

    function updateBGMVolume() {
      const current = state();
      if (!current.bgm.audio) return;
      current.bgm.audio.volume = Math.max(0, Math.min(1,
        current.soundEffect.volume * current.bgm.volumeRatio * current.bgm.duckMultiplier * current.bgm.accusationMultiplier));
      applyAccusationBGMRate(current.bgm.audio);
    }

    function ensureBGM() {
      const bgm = state().bgm;
      if (bgm.audio) return bgm.audio;
      const audio = createBGMElement();
      if (!audio) return null;
      audio.src = bgm.src;
      audio.loop = true;
      audio.preload = bgmPreload;
      bgm.audio = audio;
      if (typeof audio.addEventListener === "function") {
        audio.addEventListener("pause", function () {
          if (state().bgm.audio === audio) { state().bgm.started = false; renderSoundControls(); }
        });
      }
      updateBGMVolume();
      return audio;
    }

    function switchBGM(track) {
      const bgm = state().bgm;
      const nextSrc = tracks[track] || tracks.main;
      if (bgm.src === nextSrc) return;
      const wasStarted = bgm.started || Boolean(bgm.audio);
      const oldAudio = bgm.audio;
      bgm.requestId += 1;
      releaseAudioElement(oldAudio);
      bgm.track = tracks[track] ? track : "main";
      bgm.src = nextSrc;
      bgm.audio = null;
      bgm.started = false;
      if (wasStarted && bgm.enabled) startBGM();
      renderSoundControls();
    }

    function startBGM() {
      roomPaused = false;
      syncAmbience();
      const current = state();
      if (!current.bgm.enabled || !current.soundEffect.enabled || visibilityState() === "hidden") return;
      const audio = ensureBGM();
      if (!audio || typeof audio.play !== "function") return;
      updateBGMVolume();
      if (current.bgm.started && !audio.paused) return;
      current.bgm.started = false;
      const requestId = current.bgm.requestId += 1;
      function settled(success) {
        const latest = state().bgm;
        if (latest.requestId === requestId && latest.audio === audio) {
          latest.started = success && !audio.paused;
          renderSoundControls();
        }
      }
      try {
        const result = audio.play();
        current.bgm.playCount += 1;
        if (result && typeof result.then === "function") result.then(function () { settled(true); }, function () { settled(false); });
        else settled(true);
      } catch (error) { settled(false); }
    }

    function pauseBGM(options) {
      roomPaused = true;
      roomLevel = 0;
      stopRoomMedia();
      const settings = options || {};
      const bgm = state().bgm;
      const audio = bgm.audio;
      bgm.requestId += 1;
      if (audio && typeof audio.pause === "function") audio.pause();
      bgm.started = false;
      if (settings.release) {
        releaseAudioElement(audio);
        bgm.audio = null;
      }
    }

    function toggleBGM() {
      const bgm = state().bgm;
      bgm.enabled = !bgm.enabled;
      syncAmbience();
      if (bgm.enabled) startBGM();
      else {
        clearBGMDuck();
        pauseBGM({ release: true });
      }
      refreshAccusationAudio();
      renderSoundControls();
    }

    function ensureSoundContext() {
      const sound = state().soundEffect;
      const AudioContextConstructor = getAudioContextConstructor();
      sound.available = Boolean(AudioContextConstructor);
      if (!sound.enabled || !AudioContextConstructor) return null;
      if (!sound.context) {
        try { sound.context = new AudioContextConstructor(); }
        catch (error) { sound.available = false; return null; }
      }
      if (sound.context.state === "suspended") {
        const result = sound.context.resume();
        if (result && typeof result.catch === "function") result.catch(function () {});
      }
      sound.unlocked = sound.context.state !== "suspended";
      return sound.context;
    }

    function shouldUnlockSoundContext() {
      return state().soundEffect.enabled && Boolean(getAudioContextConstructor());
    }

    function unlockSoundContext() {
      if (state().bgm.enabled) startBGM();
      if (!shouldUnlockSoundContext()) return;
      const ctx = ensureSoundContext();
      if (!ctx) return;
      if (ctx.state === "suspended") {
        const result = ctx.resume();
        if (result && typeof result.then === "function") {
          result.then(function () {
            const sound = state().soundEffect;
            if (sound.enabled && sound.context === ctx && ctx.state !== "suspended") sound.unlocked = true;
          }).catch(function () {});
        }
      } else if (state().soundEffect.context === ctx && state().soundEffect.enabled) {
        state().soundEffect.unlocked = true;
      }
      syncAmbience();
    }

    function playClickLayer(ctx, startTime, frequency, duration, gainValue, filterFrequency) {
      const oscillator = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(frequency, startTime);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(80, frequency * 0.54), startTime + duration);
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(filterFrequency, startTime);
      filter.Q.setValueAtTime(7, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      const sound = state().soundEffect;
      const finalGain = Math.max(0.0001, Math.min(0.95, gainValue * sound.volume * sound.volumeMultiplier));
      gain.gain.exponentialRampToValueAtTime(finalGain, startTime + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      oscillator.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + duration + 0.02);
    }

    function soundAssetKind(kind) {
      return assets[kind] ? kind : aliases[kind] || null;
    }

    function releaseSoundAssetKind(assetKind) {
      const sound = state().soundEffect;
      const pool = sound.assetPools[assetKind] || [];
      pool.forEach(function (audio) { releaseAudioElement(audio); });
      const template = sound.assetCache[assetKind];
      if (template) releaseAudioElement(template);
      delete sound.assetPools[assetKind];
      delete sound.assetCache[assetKind];
    }

    function persistentAudioAssetFailure(error, audio) {
      const name = String(error && error.name || "");
      const mediaCode = Number(audio && audio.error && audio.error.code) || 0;
      return name === "NotSupportedError" || name === "EncodingError" || mediaCode === 3 || mediaCode === 4;
    }

    function markSoundAssetFailed(assetKind) {
      state().soundEffect.failedAssetKinds.add(assetKind);
      releaseSoundAssetKind(assetKind);
    }

    function audioAssetInstance(assetKind) {
      const sound = state().soundEffect;
      const template = sound.assetCache[assetKind];
      if (!template) return null;
      const pool = sound.assetPools[assetKind] || (sound.assetPools[assetKind] = []);
      const reusable = pool.find(function (audio) { return audio.paused || audio.ended; });
      if (reusable) return reusable;
      if (pool.length < assetPoolLimit) {
        const audio = template.cloneNode(true);
        audio.preload = template.preload;
        pool.push(audio);
        return audio;
      }
      const audio = pool.shift();
      pool.push(audio);
      try { audio.pause(); } catch (error) {}
      return audio;
    }

    function ownsAudioAsset(assetKind, audio, template) {
      const sound = state().soundEffect;
      const pool = sound.assetPools[assetKind];
      return sound.assetCache[assetKind] === template && Array.isArray(pool) && pool.indexOf(audio) >= 0;
    }

    // Loads sound assets ahead of time so the first hit of an animation is not late (a lazily
    // created element still fetches and decodes on its first play).
    function primeAudioAssets(kinds) {
      const sound = state().soundEffect;
      (Array.isArray(kinds) ? kinds : []).forEach(function (kind) {
        const assetKind = soundAssetKind(kind);
        if (!assetKind || !assets[assetKind] || sound.failedAssetKinds.has(assetKind) || sound.assetCache[assetKind]) return;
        try {
          const created = createAudioAsset(assets[assetKind]);
          if (!created) return;
          created.preload = sfxPreload;
          sound.assetCache[assetKind] = created;
          if (typeof created.load === "function") created.load();
        } catch (error) { /* priming is only a head start */ }
      });
    }

    function playAudioAssetSound(kind, onFailure) {
      const strokeMode = kind === "strokeMode";
      if (strokeMode) stopStrokeModeSound();
      const sound = state().soundEffect;
      if (strokeMode && (!sound.enabled || !(sound.volume > 0) || visibilityState() === "hidden")) return true;
      let assetKind = soundAssetKind(kind);
      if (strokeMode) {
        // Uniform choice among all five initially, then among the four alternatives.
        let pick = Math.floor(random() * (lastStrokeModePick < 0 ? 5 : 4));
        if (lastStrokeModePick >= 0 && pick >= lastStrokeModePick) pick++;
        lastStrokeModePick = pick;
        assetKind = "strokeModeWet" + (pick + 1);
      }
      if (!assetKind || !assets[assetKind]) return false;
      if (!sound.enabled) return true;
      if (sound.failedAssetKinds.has(assetKind)) return false;
      try {
        if (!sound.assetCache[assetKind]) {
          const created = createAudioAsset(assets[assetKind]);
          if (!created) return false;
          created.preload = sfxPreload;
          sound.assetCache[assetKind] = created;
        }
        const template = sound.assetCache[assetKind];
        const audio = audioAssetInstance(assetKind);
        if (!audio) return false;
        const gain = gains[assetKind] || 1;
        const tactile = TACTILE_SFX_ASSETS.has(assetKind);
        const baseRate = rates[assetKind] || 1;
        const rateVariation = tactile ? 0.96 + Math.random() * 0.08 : 1;
        const gainVariation = tactile ? 0.96 + Math.random() * 0.08 : 1;
        audio.playbackRate = baseRate * rateVariation;
        if ((tactile || baseRate !== 1) && typeof audio.preservesPitch === "boolean") audio.preservesPitch = false;
        audio.volume = Math.max(0, Math.min(1, sound.volume * assetVolumeBoost * gain * gainVariation));
        audio.currentTime = 0;
        const playRequestId = nextAudioPlayRequestId++;
        audioPlayRequests.set(audio, playRequestId);
        if (strokeMode) { audio.preload = sfxPreload; strokeModeAudio = audio; }
        if (assetKind === "receiptPrint" || assetKind === "receiptEnd") { receiptAudio = audio; audio.loop = false; }
        const playResult = audio.play();
        if (playResult && typeof playResult.catch === "function") {
          playResult.catch(function (error) {
            if (audioPlayRequests.get(audio) !== playRequestId) return;
            if (strokeMode ? strokeModeAudio !== audio : !ownsAudioAsset(assetKind, audio, template)) return;
            const appCancelled = String(error && error.name || "") === "AbortError";
            if (state().soundEffect.enabled && persistentAudioAssetFailure(error, audio)) markSoundAssetFailed(assetKind);
            if (!appCancelled && typeof onFailure === "function" && state().soundEffect.enabled && visibilityState() !== "hidden") onFailure();
          });
        }
        return true;
      } catch (error) {
        if (persistentAudioAssetFailure(error)) markSoundAssetFailed(assetKind);
        return false;
      }
    }

    function suspendSoundContextForVisibility() {
      stopReceiptSound();
      stopTitleLogoSound();
      stopStrokeModeSound();
      syncAmbience();
      stopUnderTableSound();
      const sound = state().soundEffect;
      const context = sound.context;
      sound.contextResumeAfterVisibility = sound.contextResumeAfterVisibility || Boolean(
        context && context.state === "running" && sound.unlocked
      );
      if (sound.contextResumeAfterVisibility && typeof context.suspend === "function") {
        const result = context.suspend();
        if (result && typeof result.catch === "function") result.catch(function () {});
      }
    }

    function resumeSoundContextAfterVisibility() {
      syncAmbience();
      const sound = state().soundEffect;
      const context = sound.context;
      const shouldResume = sound.contextResumeAfterVisibility && sound.enabled;
      sound.contextResumeAfterVisibility = false;
      if (shouldResume && context && context.state === "suspended" && typeof context.resume === "function") {
        const result = context.resume();
        if (result && typeof result.catch === "function") result.catch(function () {});
      }
    }

    function playChessSound(kind, details) {
      const requestedKind = kind === undefined ? "move" : kind;
      if (/^receiptPrint(Prime|Start|Line|Finish|Stop)$/.test(requestedKind)) return syncReceiptSound(requestedKind, details);
      if (/^title(Swish|Clack|Subtitle|Shine)$/.test(requestedKind)
        && (!state().soundEffect.unlocked || visibilityState() === "hidden")) return false;
      if (/^(playerMove|aiMove|move|playerCapture|aiCapture|capture|pieceSelect)$/.test(requestedKind)
        || roomLayers.some(function (layer) { return layer.kinds.indexOf(soundAssetKind(requestedKind)) >= 0; })) {
        holdAmbience();
        roomLog({ type: "gameplay", kind: requestedKind });
      }
      const sound = state().soundEffect;
      sound.playCount += 1;
      sound.lastKind = requestedKind;
      sound.history.push(requestedKind);
      if (sound.history.length > 12) sound.history.shift();
      if (!shouldEmitChessSound(requestedKind)) return false;
      beginBGMDuck(requestedKind);

      function playProcedural() {
        const ctx = ensureSoundContext();
        if (!ctx) return;
        const startedAt = ctx.currentTime + 0.012;
        if (requestedKind === "playerCapture" || requestedKind === "aiCapture" || requestedKind === "capture") {
          playClickLayer(ctx, startedAt, 250, 0.095, 0.27, 780); playClickLayer(ctx, startedAt + 0.026, 510, 0.062, 0.15, 1200); return;
        }
        if (requestedKind === "aiMove") { playClickLayer(ctx, startedAt, 250, 0.076, 0.18, 760); playClickLayer(ctx, startedAt + 0.02, 350, 0.052, 0.11, 980); return; }
        if (requestedKind === "checkGiven") { playClickLayer(ctx, startedAt, 920, 0.09, 0.15, 2200); playClickLayer(ctx, startedAt + 0.04, 1320, 0.07, 0.09, 3000); return; }
        if (requestedKind === "check") { playClickLayer(ctx, startedAt, 760, 0.12, 0.16, 1800); playClickLayer(ctx, startedAt + 0.055, 1080, 0.08, 0.10, 2400); return; }
        if (requestedKind === "heartbeat") { playClickLayer(ctx, startedAt, 86, 0.16, 0.20, 260); playClickLayer(ctx, startedAt + 0.15, 72, 0.20, 0.16, 220); return; }
        if (requestedKind === "wagerHeartbeat") {
          const raw = Number(details && details.intensity), intensity = Number.isFinite(raw) ? Math.max(0, Math.min(1, raw)) : .5,
            bpm = Math.max(64, Math.min(118, Number(details && details.bpm) || 64 + intensity * 54)), gain = .055 + .075 * intensity;
          playClickLayer(ctx, startedAt, 94 + intensity * 14, .13, gain, 260);
          playClickLayer(ctx, startedAt + .16 * 60 / bpm, 84 + intensity * 12, .18, gain * .75, 220); return;
        }
        if (requestedKind === "sniff") { playClickLayer(ctx, startedAt, 380, 0.11, 0.08, 940); playClickLayer(ctx, startedAt + 0.10, 620, 0.13, 0.07, 1320); return; }
        if (requestedKind === "breath") { playClickLayer(ctx, startedAt, 150, 0.34, 0.07, 420); return; }
        if (requestedKind === "cheat") { playClickLayer(ctx, startedAt, 110, 0.20, 0.22, 420); playClickLayer(ctx, startedAt + 0.06, 180, 0.18, 0.16, 520); playClickLayer(ctx, startedAt + 0.13, 520, 0.08, 0.10, 1600); return; }
        if (requestedKind === "vision") { playClickLayer(ctx, startedAt, 420, 0.18, 0.10, 900); playClickLayer(ctx, startedAt + 0.045, 390, 0.18, 0.10, 820); playClickLayer(ctx, startedAt + 0.09, 360, 0.16, 0.08, 760); return; }
        if (requestedKind === "lose") { playClickLayer(ctx, startedAt, 170, 0.28, 0.24, 480); playClickLayer(ctx, startedAt + 0.10, 92, 0.34, 0.20, 280); return; }
        if (requestedKind === "checkmate") { playClickLayer(ctx, startedAt, 540, 0.16, 0.16, 1240); playClickLayer(ctx, startedAt + 0.08, 150, 0.30, 0.22, 420); return; }
        if (requestedKind === "win") { playClickLayer(ctx, startedAt, 520, 0.12, 0.14, 1600); playClickLayer(ctx, startedAt + 0.08, 820, 0.16, 0.12, 2200); return; }
        if (requestedKind === "ui" || requestedKind === "badMove") { playClickLayer(ctx, startedAt, requestedKind === "badMove" ? 180 : 520, 0.05, requestedKind === "badMove" ? 0.13 : 0.10, requestedKind === "badMove" ? 600 : 1200); return; }
        if (requestedKind === "pieceSelect") { playClickLayer(ctx, startedAt, 620, 0.064, 0.17, 1500); playClickLayer(ctx, startedAt + 0.022, 930, 0.046, 0.09, 2200); return; }
        if (requestedKind === "hover") { playClickLayer(ctx, startedAt, 880, 0.034, 0.075, 1900); return; }
        const tones = accusationTones[requestedKind];
        if (tones) {
          // Attenuate reused UI tones inside the SE bus so mute and volume still apply.
          const gain = details && Number.isFinite(details.gain) ? Math.max(0, Math.min(1, details.gain)) : 1;
          tones.forEach(function (tone) { playClickLayer(ctx, startedAt + tone[0], tone[1], tone[2], tone[3] * gain, tone[4]); });
          return;
        }
        playClickLayer(ctx, startedAt, 410, 0.064, 0.22, 980);
        playClickLayer(ctx, startedAt + 0.018, 620, 0.045, 0.12, 1500);
      }

      if (/^title(Swish|Clack|Subtitle|Shine)$/.test(requestedKind)) return playAudioAssetSound(requestedKind);
      if (requestedKind === "bankruptcyKneel" || requestedKind === "bankruptcyStomp" || requestedKind === "serviceStroke" || requestedKind === "strokeMode" || requestedKind === "serviceRub" || requestedKind === "serviceCum" || /^service(Wet|Slap|Squish)\d+$/.test(requestedKind)) return playAudioAssetSound(requestedKind);
      if (playAudioAssetSound(requestedKind, playProcedural)) return true;
      playProcedural();
      return true;
    }

    return Object.freeze({
      syncReceiptSound, stopReceiptSound,
      syncAmbience, holdAmbience, ambienceSnapshot,
      syncUnderTableSound, stopUnderTableSound, stopStrokeModeSound,
      soundPriorityProfile, resetSoundPriority, shouldEmitChessSound,
      cancelBGMDuckFrame, animateBGMDuck, releaseBGMDuck, beginBGMDuck, clearBGMDuck, clearAudioMixState,
      renderSoundControls, releaseAudioElement, releaseSoundAssetPools, setSoundEnabled, setSoundVolume,
      applyAccusationBGMRate, updateBGMVolume, ensureBGM, switchBGM, startBGM, pauseBGM, toggleBGM,
      startTitleLogoSound, stopTitleLogoSound,
      ensureSoundContext, shouldUnlockSoundContext, unlockSoundContext, playClickLayer, soundAssetKind,
      releaseSoundAssetKind, persistentAudioAssetFailure, markSoundAssetFailed, audioAssetInstance,
      playAudioAssetSound, primeAudioAssets, suspendSoundContextForVisibility, resumeSoundContextAfterVisibility, playChessSound
    });
  }

  return Object.freeze({ DEFAULTS, TITLE_LOGO_BEATS, createController });
});
