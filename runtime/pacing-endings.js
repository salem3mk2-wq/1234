(function(root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessPacingEndings = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function() {
  "use strict";
  // Keep receipt text in the DOM for localization.
  const line = (kind, zh, en, pose = "") => ({ kind, "zh-TW": zh, en, pose });
  const moments = [
    [line("narration", "……桌子底下，｜有什麼東西碰到了我的小腿。", "...Under the table, | something brushed my calf."),
      line("narration", "是她的鞋尖。｜……她好像，完全沒發現。", "Her shoe tip. | ...She doesn't seem to notice."),
      line("speech", "嗯？怎麼了嗎？｜……輪到你了喔。", "Hm? What is it? | ...It's your move.")],
    [line("narration", "鞋尖又碰了上來。｜這一次，她沒有收回去。", "Her shoe tip touched me again. | This time, it stayed longer."),
      line("speech", "……嗯？專心下棋嘛。", "Focus on the game.")]
  ];
  const endings = {
    bad: [line("narration", "錢包空了。｜她連一眼，都沒再看我。", "My wallet is empty. | She doesn't even look at me anymore."),
      line("narration", "她把鈔票收進裙子的口袋。", "She puts the bills away in a drawer | and gives a small wave toward the door."),
      line("speech", "沒錢的男人，就別擋在桌前了。", "Next."),
      line("narration", "走出店門的時候，褲子裡還是硬的。｜……我已經在算，下個月的薪水什麼時候發。", "...As I walk out, | I'm already thinking about how much to bring next time.")]
  };
  const trueEndScript = Object.freeze({
    inviteTitle: Object.freeze({ "zh-TW": "最後一局", en: "One last game" }),
    eventA: Object.freeze([
      Object.freeze({ id: "A-1", pose: "true-end-1", "zh-TW": "恭喜你♡ ……能一路贏到這裡的男人，我還是第一次見到呢。", en: "Congratulations. Not many guests make it this far." }),
      Object.freeze({ id: "A-2", pose: "true-end-1", "zh-TW": "所以……陪下員的遊戲，就到此為止了。", en: "...But my shift as your chess companion ends here." }),
      Object.freeze({ id: "A-3", pose: "true-end-1", "zh-TW": "名牌拿掉了。｜現在跟你對局的，是專門榨取直男棋手的女王喔。", en: "The name card is off. | The one playing you now is the queen who milks straight male chess players dry." })
    ]),
    eventB: Object.freeze([
      Object.freeze({ id: "B-1", pose: "true-end-2", "zh-TW": "整整一晚，你都在偷看這裡，對吧？", en: "You've been sneaking looks here all night, haven't you?" }),
      Object.freeze({ id: "B-2", pose: "true-end-2", "zh-TW": "別裝了。忍了一整晚……很辛苦吧，Ｍ男？", en: "Don't pretend. Holding back that long... it must have been hard." }),
      Object.freeze({ id: "B-3", pose: "true-end-2", "zh-TW": "想碰的話……就把你這一晚贏來的、身上剩下的，全部押給我。", en: "If you want it... trade me everything you have." })
    ]),
    decline: Object.freeze({ id: "D-1", "zh-TW": "不要？……呵，那就下次吧。", en: "No? ...Heh. Next time, then." }),
    eventC: Object.freeze([
      Object.freeze({ id: "C-1", pose: "true-end-3", "zh-TW": "真乖。看清楚了，這就是能摧毀一切男人的技巧。", en: "Good boy. Look closely. This is the technique that breaks every man." }),
      Object.freeze({ id: "C-2", pose: "true-end-3", "zh-TW": "錢全部推過來……對，一張都不准留。", en: "Push all your money over... yes, not a single bill left behind." })
    ]),
    eventD: Object.freeze([
      Object.freeze({ id: "E-1", pose: "true-end-4", "zh-TW": "最後來一場毫無退路的梭哈吧。", en: "Let's end with an all-in game. No way back." }),
      Object.freeze({ id: "E-2", pose: "true-end-4", "zh-TW": "放輕鬆。反正男人，是贏不了女人的。", en: "Relax. You're not going to win anyway." })
    ]),
    match: Object.freeze({
      matchStart: Object.freeze({ "zh-TW": "…接下來這一局，我會騎在你身上♡", en: "...This next game, I'll be riding you♡" }),
      aiMove3: Object.freeze({ "zh-TW": "這就是你把錢全花光換來的。很值得吧？", en: "This is what you blew every last bill on." }),
      playerCapture: Object.freeze({ "zh-TW": "哈啊……♡ 吃子的時候，你在裡面變得更硬了耶，Ｍ男。", en: "Oh my, the way you struggle... I like it." }),
      speedMedium: Object.freeze({ "zh-TW": "哈啊……♡ 腰要加快了喔。……棋子拿穩，別在我裡面先投降了。", en: "Look at me. ...Not my chest. My eyes." }),
      aiMove10: Object.freeze({ "zh-TW": "手在發抖喔？……是怕輸棋，還是怕在我裡面先射出來？", en: "Your hand is shaking. Is it the board, or is it me?" }),
      herCheck: Object.freeze({ "zh-TW": "將軍♡ ……嗯，你在裡面又脹大了。被逼到絕路，就這麼興奮嗎，Ｍ男？", en: "Check. ...Not yet, you don't." }),
      speedFast: Object.freeze({ "zh-TW": "忍了一整晚，再撐一下也可以吧，Ｍ男？", en: "You held out all night. You can hold out a bit longer, right?" })
    }),
    ambient: Object.freeze([
      Object.freeze({ id: "R-1", "zh-TW": "嗯……♡ 別光盯著棋盤嘛。", en: "Mm... Don't just stare at the board." }),
      Object.freeze({ id: "R-2", "zh-TW": "你在裡面跳了一下喔。……又在想色色的事了吧？", en: "You twitched inside me. ...What were you thinking about?" }),
      Object.freeze({ id: "R-3", "zh-TW": "慢慢下，不急呢。", en: "Play slowly. No rush." }),
      Object.freeze({ id: "R-4", "zh-TW": "嗯……♡ 好硬。棋下得這麼爛，這裡倒是一點都不認輸呢。", en: "This hard... is the game going that well for you?" }),
      Object.freeze({ id: "R-5", "zh-TW": "別光顧著喘，輪到你走了喔。", en: "Haa... your face is far better than your chess." }),
      Object.freeze({ id: "R-6", "zh-TW": "不准閉眼。給我看清楚，你是怎麼輸給女人的。", en: "Don't close your eyes. Watch exactly how you lose." }),
      Object.freeze({ id: "R-7", "zh-TW": "哈啊……♡ 輸光了錢，還能被女人騎著下棋，你今晚很幸福吧？", en: "Tonight the money and the game are mine. Your body too." }),
      Object.freeze({ id: "R-8", "zh-TW": "好乖……就這樣，被女人騎著，一動也不准動。", en: "Good boy... just like that. Don't you dare move." }),
      Object.freeze({ id: "R-9", "zh-TW": "哈啊……♡ 認真一點，不然很快就要射了吧？", en: "Haa... Focus, or this will be over very soon." })
    ]),
    events: Object.freeze({
      thinkLong: Object.freeze([
        Object.freeze({ id: "L-1", "zh-TW": "慢慢想沒關係……我就這樣一直磨你。", en: "Thinking that long? I can wait. Down there, I'm not so sure." }),
        Object.freeze({ id: "L-2", "zh-TW": "怎麼了？腦袋的血，全跑到下面去了吧？", en: "What's wrong? All the blood left your head for somewhere else?" })
      ]),
      herCapture: Object.freeze([
        Object.freeze({ id: "K-1", "zh-TW": "吃掉了。你下面倒是一點也沒軟嘛，Ｍ男。", en: "Taken. Though you haven't gone soft at all down there." }),
        Object.freeze({ id: "K-2", "zh-TW": "這顆是我的了♡ ……嗯，每吃一顆，我就夾緊一點，你感覺到了吧？", en: "One piece fewer, and a little better behaved." }),
        Object.freeze({ id: "K-3", "zh-TW": "又一顆♡ ……棋子被我吃，你被我騎，今晚你什麼都守不住呢，Ｍ男。", en: "Another one. You've lost a lot of things tonight, huh." })
      ]),
      playerCapture: Object.freeze([
        Object.freeze({ id: "P-1", "zh-TW": "嗯♡……想贏我？那就先撐過這一下。", en: "Mm... nice capture. As a reward, I'll sit deeper." }),
        Object.freeze({ id: "P-2", "zh-TW": "喔？還有力氣吃我的子啊……那我動快一點好了。", en: "Oh? Still strong enough to fight back?" })
      ]),
      herCheck: Object.freeze([
        Object.freeze({ id: "C-3", "zh-TW": "又將軍了。……忍住，還沒輪到你射。", en: "Check again. ...Hold it. It's not your turn yet." }),
        Object.freeze({ id: "C-4", "zh-TW": "將軍♡ 帥要逃，就得先動腰喔……可是你一動，就會先射在我裡面吧？", en: "Check. Watching you run that desperately... adorable." })
      ]),
      playerEscapeCheck: Object.freeze([
        Object.freeze({ id: "X-1", "zh-TW": "棋盤上逃掉了？……可是你在我裡面，哪裡都逃不了。", en: "Got away? ...Not down there, you don't." })
      ]),
      playerCheck: Object.freeze([
        Object.freeze({ id: "G-1", "zh-TW": "哈啊……將軍？……那我就夾緊一點，看你還能不能專心。", en: "Mm...! Checking me? You've got nerve." })
      ]),
      ruleCheat: Object.freeze([
        Object.freeze({ id: "Z-1", "zh-TW": "……剛才那步？我什麼都沒看到。你也沒看到吧？", en: "...That move just now? I didn't see anything. Did you?" }),
        Object.freeze({ id: "Z-2", "zh-TW": "這步犯規？……那你倒是起來阻止我啊。", en: "You want to beat me? ...Pinned under me like this? Heh." }),
        Object.freeze({ id: "Z-3", "zh-TW": "咦，那顆子怎麼跑到那裡了？……大概是被你從下面頂歪的吧♡", en: "Rules? Tonight, how this table plays is my call." })
      ])
    }),
    breathFloaters: Object.freeze({
      "zh-TW": Object.freeze(["哈啊——♡", "嗯…♡", "啊…♡", "呼…♡"]),
      en: Object.freeze(["Haa...♡", "Mm...♡", "Ah...♡", "Hah...♡"])
    }),
    climaxFloaters: Object.freeze({
      "zh-TW": Object.freeze(["啊…♡", "嗯——♡", "哈啊——♡"]),
      en: Object.freeze(["Ah...♡", "Mmh—♡", "Haa...♡"])
    }),
    climax: Object.freeze({ "zh-TW": "將死。｜射出來吧——精液與錢都通通噴出來。", en: "Checkmate. | Cum. Spill your cum and your money, all of it." }),
    after: Object.freeze([
      Object.freeze({ "zh-TW": "……身無分文了呢，Ｍ男。", en: "...Not a single coin left, huh." }),
      Object.freeze({ "zh-TW": "下次記得帶更多錢來喔。……你這副身體，我還沒玩夠呢。", en: "Please come again. Win your money back first, then come see me." })
    ]),
    speeds: Object.freeze({ slow: 0.8, medium: 1.0, fast: 1.5, climax: 2.0, after: 0 })
  });
  const cards = {
    bad: { "zh-TW": ["BAD END　棄子", "你只是她用完就丟的一顆棋子。"], en: ["BAD END — Discarded", "You were just a piece she used and threw away."] }
  };
  const COWGIRL_SPINE = Object.freeze({
    id: "cowgirl-ride",
    runtimeSrc: "vendor/spine-webgl-3.8.js",
    dataSrc: "content-assets/spine-library/cowgirl-ride/cowgirl-ride.spine.js",
    plainBackgroundSrc: "generated-assets/background.png",
    backgroundSrc: "content-assets/true-end-v1/ride-background.png",
    backgroundFrame: Object.freeze({ x: -182.5, y: 0, width: 365, height: 660 }),
    animation: "Ride",
    duration: 0.5,
    wetMark: 0.25,
    easeSeconds: 1.0,
    rampSeconds: 1.2,
    entranceSeconds: 0.45,
    climaxAutoHoldSeconds: 1.2,
    steamPoints: Object.freeze([[47, 66], [53, 66], [44, 71], [56, 71], [50, 62]]),
    frame: Object.freeze({ x: -297.5, y: -1.65, width: 597, height: 726.65 })
  });

  const RIDE_CLIMAX = Object.freeze({
    pulses: Object.freeze([
      Object.freeze([0.05, 1]),
      Object.freeze([0.55, 0.9]),
      Object.freeze([1.1, 0.75]),
      Object.freeze([1.7, 0.58]),
      Object.freeze([2.35, 0.42])
    ]),
    settleSeconds: 3.2,
    liftSeconds: 1.5,
    // Highest pose used for the lift; the loop's top (0.2667) is avoided because
    // the pelvis mesh folds there.
    liftTrackTime: 0.18,
    flashPeak: 0.22,
    // Owner-painted final residue for the lifted pose (rig PSD frame bbox 141,399-222,474).
    paint: Object.freeze({
      src: "content-assets/true-end-v1/ride-cum-after.png",
      worldLeft: -41.5,
      worldTop: 261,
      width: 81,
      height: 75,
      delay: 0.6,
      fade: 0.8
    }),
    // Owner-painted overflow for the deepest (climax) pose, rig PSD frame. "her" is the
    // overflow at the opening and follows the pelvis; "body" is the drops on his shirt.
    climaxPaint: Object.freeze({
      her: Object.freeze({ src: "content-assets/true-end-v1/ride-cum-climax-her.png", bone: "pelvis", worldLeft: -29.5, worldTop: 247, width: 45, height: 53 }),
      body: Object.freeze({ src: "content-assets/true-end-v1/ride-cum-climax-body.png", bone: "player", worldLeft: -21.5, worldTop: 203, width: 34, height: 19 }),
      start: 0.6,
      fade: 1.8,
      liftFade: 0.5
    })
  });

  function createRidingPlayer({ doc, win, parent, flashNode, still, onSound, onEntranceSettled, onClimaxStart, onClimaxDone }) {
    let bgCanvas = null;
    let bgCtx = null;
    let plainBgImage = null;
    let bgImage = null;
    let canvas = null;
    let cumCanvas = null;
    let cumCtx = null;
    let steamNode = null;
    let gl = null;
    let renderer = null;
    let skeleton = null;
    let animationState = null;
    let sim = null;
    let plainBgLoaded = false;
    let bgLoaded = false;
    let loaded = false;
    let loading = null;
    let failed = false;
    let active = false;
    let raf = null;
    let lastFrameAt = 0;
    let currentSpeed = 0.8;
    let targetSpeed = 0.8;
    let easeStartSpeed = 0.8;
    let easeElapsed = COWGIRL_SPINE.easeSeconds;
    let easeDuration = COWGIRL_SPINE.easeSeconds;
    let easeMode = "smooth";
    let frozenAtZero = false;
    let currentPhase = "";
    let lastTrackTime = 0;
    let trackSeen = false;
    let trackEntry = null;
    let drawCount = 0;
    let wetCount = 0;
    let impactCount = 0;
    let heartCount = 0;
    let heartSeed = 13;
    let splashBursts = 0;
    let splashLive = 0;
    let beadsLive = 0;
    let splashLastBurstCount = 0;
    let splashLastFineCount = 0;
    let splashLastBurstStreaks = 0;
    let splashSeed = 0x51A5;
    let impactMarks = [];
    let headWorldBounds = { minX: -90, maxX: 90, minY: 500, maxY: 730 };
    let lastHeadScreenFrac = { left: 0.25, right: 0.75, top: 0.04, bottom: 0.36 };
    let shakeClock = 0;
    let lastShakeMag = 0;
    let climaxShakePulse = 0;
    let entrance = null;
    let entranceSettled = false;
    let climaxCues = 0;
    let climax = null;
    let climaxDoneNotified = false;
    let climaxStartNotified = false;
    let after = null;
    let paintImage = null;
    let playerRef = null;
    let climaxImages = { her: null, body: null };
    let climaxRef = null;
    let lastCanvasW = 0;
    let lastCanvasH = 0;
    let lastScale = 1;
    let lastCamX = 0;
    let lastCamY = 425;

    const HEART_LIFE_MS = 1300;
    const HEART_LIMIT = 48;
    const SOUND_LEAD_SECONDS = 0.06;
    const SPLASH_POOL_MAX = 60;
    const BEAD_POOL_MAX = 12;
    const SPLASH_GRAVITY = 420;
    const SPLASH_DRAG = 2.2;
    const SPLASH_FAN_RAD = (65 * Math.PI) / 180;
    const SPLASH_FINE_FAN_RAD = (72 * Math.PI) / 180;
    const SPLASH_FADE_START = 0.6;
    const SPLASH_LAND_PROB = 0.2;
    const SPLASH_COLOR_RIM = "#d4a8ba";
    const SPLASH_COLOR_BODY = "#fff0f6";
    const SPLASH_COLOR_SPEC = "#ffffff";

    const splashPool = new Array(SPLASH_POOL_MAX);
    for (let i = 0; i < SPLASH_POOL_MAX; i += 1) {
      splashPool[i] = {
        active: false,
        kind: 0,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        r: 2,
        age: 0,
        life: 0.5,
        willLand: false,
        landAt: 0.7
      };
    }
    const beadPool = new Array(BEAD_POOL_MAX);
    for (let i = 0; i < BEAD_POOL_MAX; i += 1) {
      beadPool[i] = {
        active: false,
        x: 0,
        y: 0,
        r: 1.5,
        age: 0,
        life: 1.0,
        slideSpeed: 6
      };
    }
    const splashContactTmp = { x: 0, y: 240 };
    const splashWorldBounds = { active: false, minX: 0, maxX: 0, minY: 0, maxY: 0 };
    const viewTmp = { scale: 1, offsetX: 0, offsetY: 0 };

    function spinePortraitAPI() {
      return win && win.ChessServiceSpinePortrait || null;
    }

    function computeCameraShake(seconds, scaleFactor) {
      if (!(scaleFactor > 0)) return [0, 0];
      const api = spinePortraitAPI();
      if (api && typeof api.cameraShake === "function") {
        const pair = api.cameraShake(seconds);
        return [pair[0] * scaleFactor, pair[1] * scaleFactor];
      }
      const amp = 4.5 * scaleFactor;
      const tau = Math.PI * 2;
      return [
        amp * (0.55 * Math.sin(tau * 0.13 * seconds) + 0.3 * Math.sin(tau * 0.31 * seconds + 1.7) + 0.15 * Math.sin(tau * 0.71 * seconds + 0.4)),
        amp * 0.8 * (0.55 * Math.sin(tau * 0.11 * seconds + 2.1) + 0.3 * Math.sin(tau * 0.27 * seconds + 0.6) + 0.15 * Math.sin(tau * 0.63 * seconds + 2.9))
      ];
    }

    function crossedMarks(marks, duration, t0, t1) {
      const api = spinePortraitAPI();
      if (api && typeof api.strokesCrossed === "function") {
        return api.strokesCrossed(marks, duration, t0, t1);
      }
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

    function strokeWindowStart(sameEntry, lastT, trackT, paused) {
      const api = spinePortraitAPI();
      if (api && typeof api.strokeStart === "function") {
        return api.strokeStart(sameEntry, lastT, trackT, paused);
      }
      if (sameEntry) return lastT;
      return paused ? trackT : Math.min(trackT, 0) - 1e-6;
    }

    function premultiplied(image) {
      try {
        const scratch = doc.createElement("canvas");
        scratch.width = image.width;
        scratch.height = image.height;
        const context = scratch.getContext("2d");
        context.drawImage(image, 0, 0);
        const pixels = context.getImageData(0, 0, image.width, image.height);
        const d = pixels.data;
        for (let i = 0; i < d.length; i += 4) {
          const a = d[i + 3] / 255;
          d[i] = Math.round(d[i] * a);
          d[i + 1] = Math.round(d[i + 1] * a);
          d[i + 2] = Math.round(d[i + 2] * a);
        }
        return pixels;
      } catch (_err) {
        return image;
      }
    }

    // Sample the Ride animation at load to find pelvis lowest points (impact moments) and head bounds.
    function sampleRideAnimation(skel, stateObj) {
      const anim = skel.data.findAnimation(COWGIRL_SPINE.animation);
      const dur = anim && anim.duration > 0 ? anim.duration : COWGIRL_SPINE.duration;
      const steps = 120;
      const ys = new Array(steps);
      let minHeadY = Infinity;
      let maxHeadY = -Infinity;
      let minHeadX = Infinity;
      let maxHeadX = -Infinity;
      const entry = stateObj.setAnimation(0, COWGIRL_SPINE.animation, true);
      for (let i = 0; i < steps; i += 1) {
        const t = (i / steps) * dur;
        if (entry) entry.trackTime = t;
        skel.setBonesToSetupPose();
        stateObj.apply(skel);
        skel.updateWorldTransform();
        const pelvis = skel.findBone("pelvis");
        ys[i] = pelvis ? pelvis.worldY : 0;
        const head = skel.findBone("head");
        const neck = skel.findBone("neck");
        if (head) {
          const hx = head.worldX;
          const hy = head.worldY;
          const len = head.data.length || 80;
          const tipX = hx + head.a * len;
          const tipY = hy + head.c * len;
          const ny = neck ? neck.worldY : hy - 25;
          minHeadY = Math.min(minHeadY, ny, hy - 20, tipY - 20);
          maxHeadY = Math.max(maxHeadY, hy + 80, tipY + 60);
          minHeadX = Math.min(minHeadX, hx - 95, tipX - 95);
          maxHeadX = Math.max(maxHeadX, hx + 95, tipX + 95);
        }
      }
      if (Number.isFinite(minHeadY) && Number.isFinite(maxHeadY)) {
        headWorldBounds = { minX: minHeadX, maxX: maxHeadX, minY: minHeadY, maxY: maxHeadY };
      }
      let globalMin = Infinity;
      let globalMax = -Infinity;
      for (let i = 0; i < steps; i += 1) {
        if (ys[i] < globalMin) globalMin = ys[i];
        if (ys[i] > globalMax) globalMax = ys[i];
      }
      const range = globalMax - globalMin;
      const marks = [];
      if (range > 1) {
        const threshold = globalMin + range * 0.15;
        const isLocalMin = new Array(steps).fill(false);
        for (let i = 0; i < steps; i += 1) {
          const prev = ys[(i - 1 + steps) % steps];
          const next = ys[(i + 1) % steps];
          if (ys[i] <= prev + 1e-4 && ys[i] <= next + 1e-4 && ys[i] <= threshold) {
            isLocalMin[i] = true;
          }
        }
        let i = 0;
        while (i < steps) {
          if (!isLocalMin[i]) { i += 1; continue; }
          let j = i;
          while (j + 1 < steps && isLocalMin[j + 1]) j += 1;
          const mid = Math.floor((i + j) / 2);
          marks.push([(mid / steps) * dur, ["pelvis"]]);
          i = j + 1;
        }
      }
      if (!marks.length) marks.push([0, ["pelvis"]]);
      if (entry) entry.trackTime = 0;
      skel.setBonesToSetupPose();
      stateObj.apply(skel);
      skel.updateWorldTransform();
      return marks;
    }

    function writeContactWorldPoint(out) {
      if (!skeleton) {
        out.x = 0;
        out.y = 240;
        return out;
      }
      const pelvis = skeleton.findBone("pelvis");
      const p2 = skeleton.findBone("player2");
      if (pelvis && p2) {
        out.x = (pelvis.worldX + p2.worldX) * 0.5;
        out.y = (pelvis.worldY + p2.worldY) * 0.5;
        return out;
      }
      if (pelvis) {
        out.x = pelvis.worldX;
        out.y = pelvis.worldY - 20;
        return out;
      }
      out.x = 0;
      out.y = 240;
      return out;
    }

    function contactWorldPoint() {
      const pt = writeContactWorldPoint(splashContactTmp);
      return { x: pt.x, y: pt.y };
    }

    function splashRand() {
      splashSeed = (Math.imul(splashSeed, 1664525) + 1013904223) >>> 0;
      return splashSeed / 4294967296;
    }

    function resetSplash() {
      for (let i = 0; i < SPLASH_POOL_MAX; i += 1) splashPool[i].active = false;
      for (let i = 0; i < BEAD_POOL_MAX; i += 1) beadPool[i].active = false;
      splashLive = 0;
      beadsLive = 0;
      splashWorldBounds.active = false;
    }

    function allocSplashSlot() {
      for (let i = 0; i < SPLASH_POOL_MAX; i += 1) {
        if (!splashPool[i].active) return splashPool[i];
      }
      return null;
    }

    function allocBeadSlot() {
      for (let i = 0; i < BEAD_POOL_MAX; i += 1) {
        if (!beadPool[i].active) return beadPool[i];
      }
      return null;
    }

    function includeSplashBound(x, y) {
      if (!splashWorldBounds.active) {
        splashWorldBounds.active = true;
        splashWorldBounds.minX = x;
        splashWorldBounds.maxX = x;
        splashWorldBounds.minY = y;
        splashWorldBounds.maxY = y;
        return;
      }
      if (x < splashWorldBounds.minX) splashWorldBounds.minX = x;
      if (x > splashWorldBounds.maxX) splashWorldBounds.maxX = x;
      if (y < splashWorldBounds.minY) splashWorldBounds.minY = y;
      if (y > splashWorldBounds.maxY) splashWorldBounds.maxY = y;
    }

    function spawnSplashBurst(phase) {
      if (phase === "climax" || phase === "after") return;
      if (still && still()) return;
      let droplets = 0;
      let streaks = 0;
      if (phase === "slow") {
        droplets = 3 + (splashRand() < 0.5 ? 0 : 1);
      } else if (phase === "medium") {
        droplets = 5 + Math.floor(splashRand() * 3);
      } else if (phase === "fast") {
        droplets = 7 + Math.floor(splashRand() * 4);
        streaks = 1 + (splashRand() < 0.5 ? 0 : 1);
      } else {
        return;
      }
      const pt = writeContactWorldPoint(splashContactTmp);
      const cx = pt.x;
      const cy = pt.y;
      splashBursts += 1;
      let spawnedDrops = 0;
      let spawnedFine = 0;
      let spawnedStreaks = 0;
      for (let i = 0; i < droplets; i += 1) {
        if (splashLive + beadsLive >= SPLASH_POOL_MAX) break;
        const p = allocSplashSlot();
        if (!p) break;
        const slotFrac = droplets > 1 ? (i / (droplets - 1)) * 2 - 1 : 0;
        const theta = Math.max(-SPLASH_FAN_RAD, Math.min(SPLASH_FAN_RAD, (slotFrac * 0.72 + (splashRand() * 2 - 1) * 0.35) * SPLASH_FAN_RAD));
        const rise = Math.max(10, Math.min(35, (10 + splashRand() * 25) * (0.55 + 0.45 * Math.cos(theta))));
        const vy = Math.sqrt(2 * SPLASH_GRAVITY * rise);
        const vx = vy * Math.tan(theta) * 0.75;
        p.active = true;
        p.kind = 0;
        p.x = cx + (splashRand() - 0.5) * 14;
        p.y = cy + (splashRand() - 0.5) * 6;
        p.vx = vx;
        p.vy = vy;
        p.r = 1.2 + splashRand() * 2.0;
        p.age = 0;
        p.life = 0.35 + splashRand() * 0.3;
        p.willLand = splashRand() < SPLASH_LAND_PROB;
        p.landAt = 0.55 + splashRand() * 0.3;
        splashLive += 1;
        spawnedDrops += 1;
        includeSplashBound(p.x, p.y);
      }
      const fineDroplets = 2 + (splashRand() < 0.5 ? 0 : 1);
      for (let i = 0; i < fineDroplets; i += 1) {
        if (splashLive + beadsLive >= SPLASH_POOL_MAX) break;
        const p = allocSplashSlot();
        if (!p) break;
        const slotFrac = fineDroplets > 1 ? (i / (fineDroplets - 1)) * 2 - 1 : 0;
        const theta = Math.max(-SPLASH_FINE_FAN_RAD, Math.min(SPLASH_FINE_FAN_RAD, (slotFrac * 0.78 + (splashRand() * 2 - 1) * 0.35) * SPLASH_FINE_FAN_RAD));
        const rise = Math.max(14, Math.min(40, (14 + splashRand() * 26) * (0.6 + 0.4 * Math.cos(theta))));
        const vy = Math.sqrt(2 * SPLASH_GRAVITY * rise);
        const vx = vy * Math.tan(theta) * 0.72;
        p.active = true;
        p.kind = 0;
        p.x = cx + (splashRand() - 0.5) * 14;
        p.y = cy + (splashRand() - 0.5) * 6;
        p.vx = vx;
        p.vy = vy;
        p.r = 0.5 + splashRand() * 0.5;
        p.age = 0;
        p.life = 0.25 + splashRand() * 0.2;
        p.willLand = false;
        p.landAt = 1;
        splashLive += 1;
        spawnedFine += 1;
        includeSplashBound(p.x, p.y);
      }
      for (let j = 0; j < streaks; j += 1) {
        if (splashLive + beadsLive >= SPLASH_POOL_MAX) break;
        const p = allocSplashSlot();
        if (!p) break;
        const side = j % 2 === 0 ? 1 : -1;
        const theta = side * (0.35 + splashRand() * 0.65) * SPLASH_FAN_RAD;
        const rise = 16 + splashRand() * 19;
        const vy = Math.sqrt(2 * SPLASH_GRAVITY * rise);
        const vx = vy * Math.tan(theta) * 0.72;
        p.active = true;
        p.kind = 1;
        p.x = cx + side * (3 + splashRand() * 6);
        p.y = cy + (splashRand() - 0.5) * 4;
        p.vx = vx;
        p.vy = vy;
        p.r = 0.8 + splashRand() * 0.45;
        p.age = 0;
        p.life = 0.35 + splashRand() * 0.18;
        p.willLand = false;
        p.landAt = 1;
        splashLive += 1;
        spawnedStreaks += 1;
        includeSplashBound(p.x, p.y);
      }
      splashLastBurstCount = spawnedDrops;
      splashLastFineCount = spawnedFine;
      splashLastBurstStreaks = spawnedStreaks;
    }

    function updateSplash(dt) {
      if (splashLive === 0 && beadsLive === 0) {
        splashWorldBounds.active = false;
        return;
      }
      const pt = writeContactWorldPoint(splashContactTmp);
      const cx = pt.x;
      const cy = pt.y;
      const drag = dt > 0 ? Math.max(0, 1 - SPLASH_DRAG * dt) : 1;
      splashWorldBounds.active = false;
      let liveCount = 0;
      for (let i = 0; i < SPLASH_POOL_MAX; i += 1) {
        const p = splashPool[i];
        if (!p.active) continue;
        if (dt > 0) {
          p.age += dt;
          if (p.willLand && p.age >= p.life * p.landAt) {
            p.active = false;
            if (beadsLive < BEAD_POOL_MAX && liveCount + beadsLive < SPLASH_POOL_MAX) {
              const b = allocBeadSlot();
              if (b) {
                b.active = true;
                b.x = Math.max(cx - 42, Math.min(cx + 42, p.x));
                b.y = Math.max(cy - 32, Math.min(cy + 16, p.y));
                b.r = Math.max(1.0, Math.min(2.2, p.r * 0.78));
                b.age = 0;
                b.life = 0.8 + splashRand() * 0.4;
                b.slideSpeed = (4 + splashRand() * 6) / b.life;
                beadsLive += 1;
              }
            }
            continue;
          }
          if (p.age >= p.life) {
            p.active = false;
            continue;
          }
          p.vx *= drag;
          p.vy -= SPLASH_GRAVITY * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        liveCount += 1;
        includeSplashBound(p.x, p.y);
      }
      splashLive = liveCount;
      let beadCount = 0;
      for (let i = 0; i < BEAD_POOL_MAX; i += 1) {
        const b = beadPool[i];
        if (!b.active) continue;
        if (dt > 0) {
          b.age += dt;
          if (b.age >= b.life) {
            b.active = false;
            continue;
          }
          b.y -= b.slideSpeed * dt;
        }
        beadCount += 1;
        includeSplashBound(b.x, b.y);
      }
      beadsLive = beadCount;
    }

    function renderSplash(ctx, view) {
      if (!ctx || (splashLive === 0 && beadsLive === 0)) return;
      const scale = view.scale;
      const ox = view.offsetX;
      const oy = view.offsetY;
      const tau = Math.PI * 2;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = 0; i < BEAD_POOL_MAX; i += 1) {
        const b = beadPool[i];
        if (!b.active) continue;
        const u = b.life > 0 ? b.age / b.life : 1;
        const fade = u <= 0.5 ? 1 : Math.max(0, 1 - (u - 0.5) * 2);
        if (fade <= 0.01) continue;
        const px = ox + b.x * scale;
        const py = oy - b.y * scale;
        const pr = b.r * scale;
        const rx = pr * 0.85;
        const ry = pr * 1.25;
        ctx.globalAlpha = 0.2 * fade;
        ctx.fillStyle = SPLASH_COLOR_RIM;
        ctx.beginPath();
        ctx.ellipse(px, py, rx + 0.45 * scale, ry + 0.45 * scale, 0, 0, tau);
        ctx.fill();
        ctx.globalAlpha = 0.52 * fade;
        ctx.fillStyle = SPLASH_COLOR_BODY;
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, 0, 0, tau);
        ctx.fill();
        ctx.globalAlpha = 0.85 * fade;
        ctx.fillStyle = SPLASH_COLOR_SPEC;
        ctx.beginPath();
        ctx.arc(px - rx * 0.24, py - ry * 0.28, Math.max(0.6, pr * 0.32), 0, tau);
        ctx.fill();
      }
      for (let i = 0; i < SPLASH_POOL_MAX; i += 1) {
        const p = splashPool[i];
        if (!p.active) continue;
        const u = p.life > 0 ? p.age / p.life : 1;
        const fade = u <= SPLASH_FADE_START ? 1 : Math.max(0, (1 - u) / (1 - SPLASH_FADE_START));
        if (fade <= 0.01) continue;
        const px = ox + p.x * scale;
        const py = oy - p.y * scale;
        const pr = p.r * scale;
        const svy = -p.vy;
        const spd = Math.hypot(p.vx, svy);
        const ang = Math.atan2(svy, p.vx);
        const rx = p.kind === 1
          ? pr * (3.4 + Math.min(2.6, spd / 95))
          : pr * (1.15 + Math.min(1.15, spd / 155));
        const ry = p.kind === 1 ? pr * 0.45 : pr * 0.85;
        ctx.setTransform(Math.cos(ang), Math.sin(ang), -Math.sin(ang), Math.cos(ang), px, py);
        ctx.globalAlpha = 0.22 * fade;
        ctx.fillStyle = SPLASH_COLOR_RIM;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx + 0.45 * scale, ry + 0.35 * scale, 0, 0, tau);
        ctx.fill();
        ctx.globalAlpha = (p.kind === 1 ? 0.5 : 0.55) * fade;
        ctx.fillStyle = SPLASH_COLOR_BODY;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, tau);
        ctx.fill();
        ctx.globalAlpha = 0.88 * fade;
        ctx.fillStyle = SPLASH_COLOR_SPEC;
        ctx.beginPath();
        ctx.arc(rx * 0.26, -ry * 0.22, Math.max(0.6, pr * (p.kind === 1 ? 0.28 : 0.34)), 0, tau);
        ctx.fill();
      }
      ctx.restore();
    }

    function spawnHeartsAtContact(count) {
      if (!steamNode || steamNode.hidden || !skeleton || !(lastCanvasW > 0 && lastCanvasH > 0)) return;
      if (still && still()) return;
      const existing = steamNode.querySelectorAll(".service-spine-heart").length;
      if (existing >= HEART_LIMIT) return;
      const pt = contactWorldPoint();
      const sx = lastCanvasW * 0.5 + (pt.x - lastCamX) * lastScale;
      const sy = lastCanvasH * 0.5 - (pt.y - lastCamY) * lastScale;
      const px = Math.max(8, Math.min(92, (sx / lastCanvasW) * 100));
      const py = Math.max(20, Math.min(90, (sy / lastCanvasH) * 100));
      const n = Math.min(count, HEART_LIMIT - existing);
      for (let i = 0; i < n; i += 1) {
        heartSeed = (heartSeed * 1103515245 + 12345) & 0x7fffffff;
        const r = heartSeed / 0x7fffffff;
        const r2 = ((heartSeed >> 7) % 1000) / 1000;
        const heart = doc.createElement("span");
        heart.className = "service-spine-heart";
        heart.textContent = "\u2665";
        heart.style.setProperty("--heart-x", px.toFixed(2) + "%");
        heart.style.setProperty("--heart-y", py.toFixed(2) + "%");
        heart.style.setProperty("--heart-dx", Math.round((r - 0.5) * 130) + "px");
        heart.style.setProperty("--heart-dy", Math.round(-45 - r2 * 85) + "px");
        heart.style.setProperty("--heart-size", Math.round(14 + r2 * 16) + "px");
        heart.style.setProperty("--heart-spin", Math.round((r - 0.5) * 50) + "deg");
        heart.style.setProperty("--heart-delay", (i * 40) + "ms");
        steamNode.appendChild(heart);
        heartCount += 1;
        win.setTimeout(() => heart.remove(), HEART_LIFE_MS + i * 40);
      }
    }

    function syncSteamMood(phase) {
      if (!steamNode) return;
      const moodMap = { slow: "intro", medium: "reward", fast: "punish", climax: "climax", after: "outro" };
      steamNode.dataset.mood = moodMap[phase] || "intro";
    }

    function loadScript(src) {
      return new Promise((resolve) => {
        const existing = doc.querySelector(`script[data-spine-src="${src}"]`);
        if (existing) {
          if (existing.dataset.loaded === "1") { resolve(true); return; }
          existing.addEventListener("load", () => resolve(true), { once: true });
          existing.addEventListener("error", () => resolve(false), { once: true });
          return;
        }
        const script = doc.createElement("script");
        script.src = src;
        script.dataset.spineSrc = src;
        script.onload = () => { script.dataset.loaded = "1"; resolve(true); };
        script.onerror = () => resolve(false);
        doc.head.appendChild(script);
      });
    }

    function loadImage(src) {
      return new Promise((resolve) => {
        const img = new win.Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
    }

    function ensureCanvas() {
      if (canvas) return canvas;
      bgCanvas = doc.createElement("canvas");
      bgCanvas.className = "true-end-ride-bg";
      bgCanvas.dataset.testid = "true-end-ride-bg";
      bgCanvas.setAttribute("aria-hidden", "true");
      bgCanvas.hidden = true;
      parent.appendChild(bgCanvas);
      bgCtx = bgCanvas.getContext("2d");
      canvas = doc.createElement("canvas");
      canvas.className = "ending-spine-canvas";
      canvas.dataset.testid = "true-end-spine-canvas";
      canvas.hidden = true;
      parent.appendChild(canvas);
      cumCanvas = doc.createElement("canvas");
      cumCanvas.className = "ending-cum-canvas";
      cumCanvas.dataset.testid = "true-end-cum-canvas";
      cumCanvas.hidden = true;
      parent.appendChild(cumCanvas);
      cumCtx = cumCanvas.getContext("2d");
      steamNode = doc.createElement("div");
      steamNode.className = "service-spine-steam true-end-steam";
      steamNode.dataset.testid = "true-end-steam";
      steamNode.setAttribute("aria-hidden", "true");
      steamNode.hidden = true;
      COWGIRL_SPINE.steamPoints.forEach(([sx, sy], index) => {
        for (let k = 0; k < 2; k += 1) {
          const puff = doc.createElement("span");
          puff.className = "service-spine-steam-puff";
          puff.style.setProperty("--steam-x", sx + "%");
          puff.style.setProperty("--steam-y", sy + "%");
          puff.style.setProperty("--steam-delay", (-(index * 0.53 + k * 1.3)).toFixed(2) + "s");
          puff.style.setProperty("--steam-drift", (((index * 37 + k * 23) % 21) - 10) + "%");
          steamNode.appendChild(puff);
        }
      });
      parent.appendChild(steamNode);
      return canvas;
    }

    function ensureLoaded() {
      if (loaded) return Promise.resolve(true);
      if (failed) return Promise.resolve(false);
      if (loading) return loading;
      loading = (async () => {
        if (typeof win.spine === "undefined") {
          const ok = await loadScript(COWGIRL_SPINE.runtimeSrc);
          if (!ok || typeof win.spine === "undefined") { failed = true; return false; }
        }
        const store = win.ChessServiceSpineData || {};
        if (!store[COWGIRL_SPINE.id]) {
          const ok = await loadScript(COWGIRL_SPINE.dataSrc);
          if (!ok) { failed = true; return false; }
        }
        const payload = (win.ChessServiceSpineData || {})[COWGIRL_SPINE.id];
        if (!payload) { failed = true; return false; }
        const img = await loadImage(payload.png);
        if (!img) { failed = true; return false; }
        const node = ensureCanvas();
        gl = new win.spine.webgl.ManagedWebGLRenderingContext(node, { alpha: true, premultipliedAlpha: true, antialias: true });
        if (!gl || !gl.gl) { failed = true; return false; }
        renderer = new win.spine.webgl.SceneRenderer(node, gl, false);
        const texture = new win.spine.webgl.GLTexture(gl, img);
        const atlas = new win.spine.TextureAtlas(payload.atlas, () => texture);
        const loader = new win.spine.AtlasAttachmentLoader(atlas);
        const json = new win.spine.SkeletonJson(loader);
        const skeletonData = json.readSkeletonData(payload.skeleton);
        skeleton = new win.spine.Skeleton(skeletonData);
        skeleton.setToSetupPose();
        skeleton.updateWorldTransform();
        const playerBone = skeleton.findBone("player");
        playerRef = playerBone ? { x: playerBone.worldX, y: playerBone.worldY } : null;
        const cp = RIDE_CLIMAX.climaxPaint;
        const images = await Promise.all([
          loadImage(RIDE_CLIMAX.paint.src),
          loadImage(cp.her.src),
          loadImage(cp.body.src),
          loadImage(COWGIRL_SPINE.backgroundSrc),
          loadImage(COWGIRL_SPINE.plainBackgroundSrc)
        ]);
        paintImage = images[0];
        climaxImages = { her: images[1], body: images[2] };
        if (images[3]) {
          bgImage = images[3];
          bgLoaded = true;
        }
        if (images[4]) {
          plainBgImage = images[4];
          plainBgLoaded = true;
        }
        if (win.ChessRideCumSim && cumCtx) {
          sim = win.ChessRideCumSim.create({ doc, seed: 0x51DE });
          if (!sim.attach(skeleton)) sim = null;
        }
        const stateData = new win.spine.AnimationStateData(skeletonData);
        animationState = new win.spine.AnimationState(stateData);
        impactMarks = sampleRideAnimation(skeleton, animationState);
        const entry = animationState.setAnimation(0, COWGIRL_SPINE.animation, true);
        if (entry) entry.trackTime = 0;
        // Bone positions in the deepest pose (loop start), where the climax paint was drawn.
        animationState.apply(skeleton);
        skeleton.updateWorldTransform();
        climaxRef = {};
        for (const name of ["pelvis", "player"]) {
          const bone = skeleton.findBone(name);
          climaxRef[name] = bone ? { x: bone.worldX, y: bone.worldY } : { x: 0, y: 0 };
        }
        loaded = true;
        return true;
      })().catch(() => {
        failed = true;
        return false;
      }).finally(() => {
        loading = null;
      });
      return loading;
    }

    function setFlash(alpha) {
      if (flashNode) flashNode.style.opacity = alpha > 0.002 ? alpha.toFixed(3) : "0";
    }

    function resetClimax() {
      climax = null;
      climaxShakePulse = 0;
      climaxDoneNotified = false;
      climaxStartNotified = false;
      setFlash(0);
    }

    function resetSim() {
      if (sim) sim.reset(0x51DE);
      if (cumCtx) cumCtx.clearRect(0, 0, cumCanvas.width, cumCanvas.height);
    }

    function advanceSpeed(dt) {
      if (easeElapsed < easeDuration) {
        easeElapsed = Math.min(easeDuration, easeElapsed + dt);
        const u = easeDuration > 0 ? easeElapsed / easeDuration : 1;
        const k = easeMode === "ease-in" ? u * u : u * u * (3 - 2 * u);
        currentSpeed = easeStartSpeed + (targetSpeed - easeStartSpeed) * k;
      } else {
        currentSpeed = targetSpeed;
      }
    }

    function pulseEnvelope(local) {
      if (local < 0) return 0;
      if (local < 0.06) return local / 0.06;
      return Math.exp(-(local - 0.06) / 0.2);
    }

    function firePulse(index, withSound) {
      const [, strength] = RIDE_CLIMAX.pulses[index];
      climaxCues += 1;
      if (withSound && onSound) onSound("serviceCum");
      if (sim) sim.pulse(index, strength);
      if (index === 0 && withSound) {
        spawnHeartsAtContact(12);
        if (!climaxStartNotified) {
          climaxStartNotified = true;
          if (onClimaxStart) { try { onClimaxStart(); } catch (_err) { /* cosmetic */ } }
        }
      }
    }

    // Runs the whole climax offline at the deepest pose (reduced motion, or a
    // reload / debug jump straight into the after phase).
    function settleClimaxOffline(entry) {
      const dur = COWGIRL_SPINE.duration;
      if (entry) entry.trackTime = Math.ceil((entry.trackTime || 0) / dur) * dur;
      animationState.timeScale = 0;
      animationState.update(0);
      animationState.apply(skeleton);
      skeleton.updateWorldTransform();
      let t = 0;
      RIDE_CLIMAX.pulses.forEach(([at], index) => {
        if (sim) sim.fastForward(Math.max(0, at - t));
        t = Math.max(t, at);
        firePulse(index, false);
      });
      if (sim) sim.fastForward(Math.max(0, RIDE_CLIMAX.settleSeconds - t));
      climax = { slammed: true, slamTrack: entry ? entry.trackTime : 0, t: RIDE_CLIMAX.settleSeconds, next: RIDE_CLIMAX.pulses.length, flash: 0 };
    }

    function poseClimax(dt, isStill, entry) {
      const dur = COWGIRL_SPINE.duration;
      if (!climax) climax = { slammed: false, slamTrack: -1, t: 0, next: 0, flash: 0 };
      if (!climax.slammed && isStill) settleClimaxOffline(entry);
      if (!climax.slammed) {
        if (climax.slamTrack < 0) {
          const now = entry ? entry.trackTime : 0;
          climax.slamTrack = (Math.floor(now / dur + 1e-6) + 1) * dur;
        }
        advanceSpeed(dt);
        animationState.timeScale = currentSpeed;
        animationState.update(dt);
        if (!entry || entry.trackTime >= climax.slamTrack) climax.slammed = true;
      }
      if (climax.slammed) {
        if (entry) entry.trackTime = climax.slamTrack;
        animationState.timeScale = 0;
        animationState.update(0);
        climax.t += dt;
        while (climax.next < RIDE_CLIMAX.pulses.length && climax.t >= RIDE_CLIMAX.pulses[climax.next][0]) {
          firePulse(climax.next, true);
          climax.next += 1;
        }
      }
      skeleton.setBonesToSetupPose();
      animationState.apply(skeleton);
      climax.flash = 0;
      climaxShakePulse = 0;
      if (climax.slammed && climax.t < RIDE_CLIMAX.settleSeconds) {
        let press = 0;
        let jolt = 0;
        let twitch = 0;
        for (let i = 0; i < climax.next; i += 1) {
          const [at, strength] = RIDE_CLIMAX.pulses[i];
          const k = pulseEnvelope(climax.t - at);
          press += 6 * strength * k;
          jolt += 3.2 * strength * k;
          twitch += 5 * strength * k;
          climax.flash = Math.max(climax.flash, RIDE_CLIMAX.flashPeak * strength * k);
          climaxShakePulse = Math.max(climaxShakePulse, strength * k);
        }
        const grind = Math.max(0, 1 - climax.t / RIDE_CLIMAX.settleSeconds);
        const pelvis = skeleton.findBone("pelvis");
        const player = skeleton.findBone("player");
        const base = skeleton.findBone("player2");
        if (pelvis) {
          pelvis.y -= press;
          pelvis.x += Math.sin(climax.t * 5.5) * 2.2 * grind;
        }
        if (player) player.y += jolt;
        if (base) base.rotation += twitch;
      }
      skeleton.updateWorldTransform();
      setFlash(isStill ? 0 : climax.flash);
      const lastPulseAt = RIDE_CLIMAX.pulses[RIDE_CLIMAX.pulses.length - 1][0];
      if (!climaxDoneNotified && climax.slammed && climax.next >= RIDE_CLIMAX.pulses.length && climax.t >= lastPulseAt + COWGIRL_SPINE.climaxAutoHoldSeconds) {
        climaxDoneNotified = true;
        if (onClimaxDone) { try { onClimaxDone(); } catch (_err) { /* flow only */ } }
      }
    }

    function poseAfter(dt, isStill, entry) {
      if (!after) after = { started: false, t: 0, hold: 0, prefill: true };
      if (after.prefill) {
        after.prefill = false;
        if (sim && sim.snapshot().pulses === 0) settleClimaxOffline(entry);
      }
      const dur = COWGIRL_SPINE.duration;
      const base = entry ? Math.round((climax ? climax.slamTrack : entry.trackTime) / dur) * dur : 0;
      if (isStill) {
        after.t = RIDE_CLIMAX.liftSeconds;
        after.hold = RIDE_CLIMAX.paint.delay + RIDE_CLIMAX.paint.fade;
      } else if (after.t >= RIDE_CLIMAX.liftSeconds) {
        after.hold += dt;
      } else {
        after.t = Math.min(RIDE_CLIMAX.liftSeconds, after.t + dt);
      }
      const u = after.t / RIDE_CLIMAX.liftSeconds;
      const eased = u * u * (3 - 2 * u);
      if (entry) entry.trackTime = base + eased * RIDE_CLIMAX.liftTrackTime;
      animationState.timeScale = 0;
      animationState.update(0);
      skeleton.setBonesToSetupPose();
      animationState.apply(skeleton);
      skeleton.updateWorldTransform();
      if (!after.started) {
        after.started = true;
        if (sim) sim.beginLift();
      }
      setFlash(0);
    }

    function poseLoop(dt, isStill, entry) {
      if (frozenAtZero) {
        currentSpeed = 0;
        if (entry) entry.trackTime = 0;
        skeleton.setToSetupPose();
        animationState.timeScale = 0;
        animationState.apply(skeleton);
        skeleton.updateWorldTransform();
        return;
      }
      advanceSpeed(dt);
      animationState.timeScale = isStill ? 0 : currentSpeed;
      animationState.update(dt);
      animationState.apply(skeleton);
      skeleton.updateWorldTransform();
      if (entry && !isStill && currentSpeed > 0) {
        const dur = entry.animation && entry.animation.duration > 0 ? entry.animation.duration : COWGIRL_SPINE.duration;
        const paused = !(currentSpeed > 0);
        const t1 = entry.trackTime;
        const t0 = strokeWindowStart(trackSeen && trackEntry === entry, lastTrackTime, t1, paused);
        trackEntry = entry;
        lastTrackTime = t1;
        trackSeen = true;
        const hits = crossedMarks(impactMarks, dur, t0, t1);
        const lead = paused ? 0 : SOUND_LEAD_SECONDS * currentSpeed;
        const soundHits = lead > 0 ? crossedMarks(impactMarks, dur, t0 + lead, t1 + lead) : hits;
        if (hits.length) {
          impactCount += 1;
          const spawnHearts = currentPhase !== "slow" || impactCount % 2 === 0;
          if (spawnHearts) spawnHeartsAtContact(4);
          if (currentPhase === "slow") {
            if (impactCount % 2 === 0) spawnSplashBurst("slow");
          } else if (currentPhase === "medium" || currentPhase === "fast") {
            spawnSplashBurst(currentPhase);
          }
        }
        if (soundHits.length) {
          wetCount += 1;
          if (onSound) onSound("serviceWet");
        }
      }
    }

    function shakeFactorForPhase() {
      if (currentPhase === "slow" || currentPhase === "after") return 0;
      if (currentPhase === "medium") return 0.45;
      if (currentPhase === "fast") return 1.0;
      if (currentPhase === "climax") {
        if (!climax || !climax.slammed) return 1.0;
        if (climax.t >= RIDE_CLIMAX.settleSeconds) return 0;
        return 0.6 + 2.2 * climaxShakePulse;
      }
      return 0;
    }

    function draw(deltaSeconds) {
      if (!loaded || !renderer || !gl || !canvas || canvas.hidden) return;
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
      const f = COWGIRL_SPINE.frame;
      const isStill = Boolean(still && still());
      const dt = isStill ? 0 : Math.min(0.1, Math.max(0, deltaSeconds));
      const entry = animationState.getCurrent(0);

      // Update cut-in entrance (fade-in + subtle overscan punch-in/settle like service spine cut-in).
      let entAlpha = 1;
      let entScale = 1;
      let entSink = 0;
      if (entrance && !entrance.done) {
        if (isStill) {
          entrance.t = COWGIRL_SPINE.entranceSeconds;
        } else {
          entrance.t = Math.min(COWGIRL_SPINE.entranceSeconds, entrance.t + dt);
        }
        const u = COWGIRL_SPINE.entranceSeconds > 0 ? entrance.t / COWGIRL_SPINE.entranceSeconds : 1;
        const eased = u * u * (3 - 2 * u);
        entAlpha = eased;
        entScale = 1.06 - 0.06 * eased;
        entSink = 6 * (1 - eased);
        if (entrance.t >= COWGIRL_SPINE.entranceSeconds) {
          entrance.done = true;
          if (!entranceSettled) {
            entranceSettled = true;
            if (onEntranceSettled) { try { onEntranceSettled(); } catch (_err) { /* flow only */ } }
          }
        }
      }
      if (canvas && !canvas.dataset.exiting) {
        const op = entAlpha < 0.999 ? entAlpha.toFixed(3) : "";
        canvas.style.opacity = op;
        if (bgCanvas) bgCanvas.style.opacity = op;
        if (cumCanvas) cumCanvas.style.opacity = op;
        if (steamNode) steamNode.style.opacity = op;
      }

      // Fixed portrait framing with slight overscan so camera shake never reveals canvas edges.
      // QA capture tools may widen the view (e.g. to export a full-frame PSD); the game never sets this.
      const viewOverride = win.__chessRideViewForQA;
      const bottomWorldY = viewOverride ? viewOverride.bottom : 55;
      const topWorldY = viewOverride ? viewOverride.top : 795;
      const visibleH = topWorldY - bottomWorldY;
      const overscan = viewOverride ? 1 : 1.05;
      const scale = (ch / visibleH) * overscan * entScale;
      const camX = f.x + f.width * 0.5;
      const camY = bottomWorldY + visibleH * 0.5 + entSink;
      lastCanvasW = cw;
      lastCanvasH = ch;
      lastScale = scale;
      lastCamX = camX;
      lastCamY = camY;

      if (currentPhase === "climax") poseClimax(dt, isStill, entry);
      else if (currentPhase === "after") poseAfter(dt, isStill, entry);
      else {
        updateSplash(isStill || frozenAtZero ? 0 : dt);
        poseLoop(dt, isStill, entry);
      }
      if (sim && (currentPhase === "climax" || currentPhase === "after")) sim.update(dt);

      shakeClock += dt;
      const shakeMult = isStill ? 0 : shakeFactorForPhase();
      const [shakeX, shakeY] = computeCameraShake(shakeClock, shakeMult);
      lastShakeMag = Math.hypot(shakeX, shakeY);
      const api = spinePortraitAPI();
      const bgParallax = api && typeof api.BACKGROUND_PARALLAX === "number" ? api.BACKGROUND_PARALLAX : 0.3;
      const shakeAmp = api && typeof api.SHAKE_AMPLITUDE === "number" ? api.SHAKE_AMPLITUDE : 4.5;

      // Update measured head bounds in canvas CSS fractions (for dialogue/floater avoidance).
      const hLeft = (cw * 0.5 + (headWorldBounds.minX - camX) * scale) / cw;
      const hRight = (cw * 0.5 + (headWorldBounds.maxX - camX) * scale) / cw;
      const hTop = (ch * 0.5 - (headWorldBounds.maxY - camY) * scale) / ch;
      const hBottom = (ch * 0.5 - (headWorldBounds.minY - camY) * scale) / ch;
      lastHeadScreenFrac = {
        left: Math.max(0, Math.min(1, hLeft)),
        right: Math.max(0, Math.min(1, hRight)),
        top: Math.max(0, Math.min(1, hTop)),
        bottom: Math.max(0, Math.min(1, hBottom))
      };

      if (steamNode) {
        steamNode.style.left = "0px";
        steamNode.style.top = "0px";
        steamNode.style.width = cw.toFixed(1) + "px";
        steamNode.style.height = ch.toFixed(1) + "px";
        steamNode.style.transform = "translate(" + (-shakeX * scale).toFixed(2) + "px, " + (shakeY * scale).toFixed(2) + "px)";
      }

      if (bgCanvas && bgCtx && (plainBgImage || bgImage)) {
        if (bgCanvas.width !== bw || bgCanvas.height !== bh) {
          bgCanvas.width = bw;
          bgCanvas.height = bh;
        }
        const bf = COWGIRL_SPINE.backgroundFrame;
        const stageEl = parent && parent.closest ? parent.closest('[data-testid="hostess-stage"]') : null;
        const cRect = canvas.getBoundingClientRect();
        const wRect = stageEl ? stageEl.getBoundingClientRect() : cRect;
        const sx = cRect.width / cw || 1;
        const sy = cRect.height / ch || 1;
        const vx = (wRect.left - cRect.left) / sx;
        const vy = (wRect.top - cRect.top) / sy;
        const vw = wRect.width / sx || cw;
        const vh = wRect.height / sy || ch;
        bgCtx.clearRect(0, 0, bw, bh);
        bgCtx.imageSmoothingEnabled = true;
        if (plainBgImage) {
          const pw = plainBgImage.naturalWidth || plainBgImage.width || 1000;
          const ph = plainBgImage.naturalHeight || plainBgImage.height || 832;
          const plainScale = Math.max(vw / pw, vh / ph);
          const plainW = pw * plainScale * dpr;
          const plainH = ph * plainScale * dpr;
          const plainX = (vx + vw * 0.5) * dpr - plainW * 0.5;
          const plainY = (vy + vh * 0.5) * dpr - plainH * 0.5;
          bgCtx.drawImage(plainBgImage, plainX, plainY, plainW, plainH);
        }
        if (bgImage) {
          const bgScale = Math.max(vw / (bf.width - 2 * shakeAmp), vh / (bf.height - 2 * shakeAmp));
          const drawW = bf.width * bgScale * dpr;
          const drawH = bf.height * bgScale * dpr;
          const drawX = (vx + vw * 0.5 - shakeX * bgParallax * bgScale) * dpr - drawW * 0.5;
          const drawY = (vy + vh * 0.5 + shakeY * bgParallax * bgScale) * dpr - drawH * 0.5;
          bgCtx.drawImage(bgImage, drawX, drawY, drawW, drawH);
        }
      }
      const ctx = gl.gl;
      ctx.clearColor(0, 0, 0, 0);
      ctx.clear(ctx.COLOR_BUFFER_BIT);
      renderer.camera.zoom = 1 / scale;
      renderer.camera.position.x = camX + shakeX;
      renderer.camera.position.y = camY + shakeY;
      renderer.begin();
      renderer.drawSkeleton(skeleton, true);
      renderer.end();
      if (cumCanvas && cumCtx) {
        if (cumCanvas.width !== bw || cumCanvas.height !== bh) {
          cumCanvas.width = bw;
          cumCanvas.height = bh;
        }
        viewTmp.scale = scale * dpr;
        viewTmp.offsetX = (cw / 2 - (camX + shakeX) * scale) * dpr;
        viewTmp.offsetY = (ch / 2 + (camY + shakeY) * scale) * dpr;
        if (sim) sim.render(cumCtx, viewTmp, paintOptions(viewTmp));
        else cumCtx.clearRect(0, 0, bw, bh);
        if (currentPhase !== "climax" && currentPhase !== "after") {
          renderSplash(cumCtx, viewTmp);
        }
      }
      drawCount += 1;
    }

    function smoothUnit(u) {
      const v = Math.max(0, Math.min(1, u));
      return v * v * (3 - 2 * v);
    }

    function paintFade() {
      if (currentPhase !== "after" || !after) return 0;
      const p = RIDE_CLIMAX.paint;
      return smoothUnit((after.hold - p.delay) / p.fade);
    }

    // How far the owner's climax painting has replaced the simulated overflow.
    function climaxPaintFade() {
      if ((currentPhase !== "climax" && currentPhase !== "after") || !climax || !climax.slammed) return 0;
      const p = RIDE_CLIMAX.climaxPaint;
      return smoothUnit((climax.t - p.start) / p.fade);
    }

    function drawPainted(ctx, view, img, spec, ref, alpha) {
      if (!img || alpha <= 0.002) return;
      const bone = skeleton.findBone(spec.bone);
      const dx = bone && ref ? bone.worldX - ref.x : 0;
      const dy = bone && ref ? bone.worldY - ref.y : 0;
      ctx.globalAlpha = alpha;
      ctx.drawImage(
        img,
        view.offsetX + (spec.worldLeft + dx) * view.scale,
        view.offsetY - (spec.worldTop + dy) * view.scale,
        spec.width * view.scale,
        spec.height * view.scale
      );
    }

    // Cross-fades between the simulation and the owner's paintings:
    //   climax: the simulated overflow on his shaft/body gives way to the climax painting;
    //   after:  the opening overflow lifts away with her as the shaft coating shows,
    //           then everything on him gives way to the lifted-pose painting.
    function paintOptions(view) {
      if (!skeleton) return null;
      const base = climaxPaintFade();
      const fade = paintFade();
      if (base <= 0 && fade <= 0) return null;
      const lift = currentPhase === "after" && after ? smoothUnit(after.t / RIDE_CLIMAX.climaxPaint.liftFade) : 0;
      const herAlpha = base * (1 - lift);
      const bodyAlpha = base * (1 - fade);
      const cp = RIDE_CLIMAX.climaxPaint;
      return {
        shaftAlpha: (1 - fade) * (1 - herAlpha),
        bodyAlpha: (1 - fade) * (1 - base),
        stringAlpha: 1 - fade,
        paint: (ctx) => {
          ctx.imageSmoothingEnabled = true;
          drawPainted(ctx, view, climaxImages.body, cp.body, climaxRef && climaxRef.player, bodyAlpha);
          drawPainted(ctx, view, climaxImages.her, cp.her, climaxRef && climaxRef.pelvis, herAlpha);
          drawPainted(ctx, view, paintImage, { bone: "player", worldLeft: RIDE_CLIMAX.paint.worldLeft, worldTop: RIDE_CLIMAX.paint.worldTop, width: RIDE_CLIMAX.paint.width, height: RIDE_CLIMAX.paint.height }, playerRef, fade);
        }
      };
    }

    function loop(ts) {
      raf = null;
      if (!active || !canvas || canvas.hidden || doc.visibilityState === "hidden") return;
      const dt = lastFrameAt ? (ts - lastFrameAt) / 1000 : 0;
      lastFrameAt = ts;
      draw(dt);
      if (active) raf = win.requestAnimationFrame(loop);
    }

    function startRaf() {
      if (raf !== null || !active || !canvas || canvas.hidden) return;
      lastFrameAt = 0;
      raf = win.requestAnimationFrame(loop);
    }

    function stopRaf() {
      if (raf !== null) win.cancelAnimationFrame(raf);
      raf = null;
      lastFrameAt = 0;
    }

    function show(phase, speed, opts = {}) {
      const wasActive = active;
      active = true;
      const nextFrozen = phase !== "after" && !(speed > 0);
      if (phase !== currentPhase) {
        const prevPhase = currentPhase;
        currentPhase = phase;
        frozenAtZero = nextFrozen;
        if (!wasActive && opts.rampFromZero && !nextFrozen) {
          easeStartSpeed = 0;
          currentSpeed = 0;
          targetSpeed = speed;
          easeDuration = COWGIRL_SPINE.rampSeconds;
          easeMode = "ease-in";
          easeElapsed = 0;
        } else {
          easeStartSpeed = wasActive ? currentSpeed : speed;
          targetSpeed = speed;
          easeDuration = COWGIRL_SPINE.easeSeconds;
          easeMode = "smooth";
          easeElapsed = wasActive && !nextFrozen ? 0 : easeDuration;
          if (!wasActive || nextFrozen) currentSpeed = speed;
        }
        if (!wasActive && opts.entrance) {
          entrance = { t: 0, done: false };
          entranceSettled = false;
        } else if (!wasActive) {
          entrance = null;
          entranceSettled = true;
        }
        if (phase === "climax") {
          resetClimax();
          after = null;
          resetSim();
          resetSplash();
        } else if (phase === "after") {
          after = { started: false, t: 0, hold: 0, prefill: prevPhase !== "climax" };
          if (prevPhase !== "climax") resetSim();
          resetSplash();
        } else {
          resetClimax();
          after = null;
          resetSim();
        }
      }
      ensureCanvas().hidden = false;
      if (bgCanvas) bgCanvas.hidden = false;
      cumCanvas.hidden = false;
      if (steamNode) {
        steamNode.hidden = false;
        syncSteamMood(phase);
      }
      if (canvas) delete canvas.dataset.exiting;
      ensureLoaded().then((ok) => {
        if (!active || !ok) return;
        draw(0);
        startRaf();
      });
    }

    function hide() {
      active = false;
      currentPhase = "";
      trackSeen = false;
      trackEntry = null;
      entrance = null;
      entranceSettled = false;
      lastShakeMag = 0;
      resetClimax();
      after = null;
      resetSim();
      resetSplash();
      stopRaf();
      if (bgCanvas) { bgCanvas.hidden = true; bgCanvas.style.opacity = ""; }
      if (canvas) { canvas.hidden = true; canvas.style.opacity = ""; delete canvas.dataset.exiting; }
      if (cumCanvas) { cumCanvas.hidden = true; cumCanvas.style.opacity = ""; }
      if (steamNode) {
        steamNode.hidden = true;
        steamNode.style.opacity = "";
        steamNode.querySelectorAll(".service-spine-heart").forEach((n) => n.remove());
      }
    }

    function destroy() {
      hide();
      if (bgCanvas) bgCanvas.remove();
      if (canvas) canvas.remove();
      if (cumCanvas) cumCanvas.remove();
      if (steamNode) steamNode.remove();
      bgCanvas = null;
      bgCtx = null;
      plainBgImage = null;
      bgImage = null;
      canvas = null;
      cumCanvas = null;
      cumCtx = null;
      steamNode = null;
      plainBgLoaded = false;
      bgLoaded = false;
      gl = null;
      renderer = null;
      skeleton = null;
      animationState = null;
      sim = null;
      loaded = false;
    }

    function snapshot() {
      return {
        active,
        loaded,
        failed,
        phase: currentPhase,
        currentSpeed,
        targetSpeed,
        frozenAtZero,
        drawCount,
        wetCount,
        impactCount,
        heartCount,
        splashBursts,
        splashLive,
        beads: beadsLive,
        splashLastBurst: splashLastBurstCount,
        splashLastFineCount,
        splashLastStreaks: splashLastBurstStreaks,
        splashBounds: splashWorldBounds.active && lastCanvasW > 0 && lastCanvasH > 0 ? {
          left: (lastCanvasW * 0.5 + (splashWorldBounds.minX - lastCamX) * lastScale) / lastCanvasW,
          right: (lastCanvasW * 0.5 + (splashWorldBounds.maxX - lastCamX) * lastScale) / lastCanvasW,
          top: (lastCanvasH * 0.5 - (splashWorldBounds.maxY - lastCamY) * lastScale) / lastCanvasH,
          bottom: (lastCanvasH * 0.5 - (splashWorldBounds.minY - lastCamY) * lastScale) / lastCanvasH
        } : null,
        contactFrac: lastCanvasW > 0 && lastCanvasH > 0 ? {
          x: (lastCanvasW * 0.5 + (writeContactWorldPoint(splashContactTmp).x - lastCamX) * lastScale) / lastCanvasW,
          y: (lastCanvasH * 0.5 - (splashContactTmp.y - lastCamY) * lastScale) / lastCanvasH
        } : null,
        impactMarks: impactMarks.map((m) => m[0]),
        shakeAmplitude: lastShakeMag,
        plainBackgroundLoaded: plainBgLoaded,
        backgroundLoaded: bgLoaded,
        entranceSettled,
        headBounds: { ...lastHeadScreenFrac },
        climaxCues,
        climaxDone: climaxDoneNotified,
        climaxSlammed: Boolean(climax && climax.slammed),
        climaxTime: climax ? climax.t : 0,
        liftProgress: after ? after.t / RIDE_CLIMAX.liftSeconds : 0,
        paintAlpha: paintFade(),
        paintLoaded: Boolean(paintImage),
        climaxPaintAlpha: climaxPaintFade(),
        climaxPaintLoaded: Boolean(climaxImages.her && climaxImages.body),
        cum: sim ? sim.snapshot() : null
      };
    }

    return { show, hide, destroy, snapshot };
  }

  function createView({ document: doc, stage, getLocale, onAdvance, onContinue, onSound = () => {}, footOnly = false }) {
    function make(tag, cls, parent) { const n = doc.createElement(tag); n.className = cls; parent.appendChild(n); return n; }
    const win = doc.defaultView;
    if (!footOnly) onSound("receiptPrintPrime");
    const layer = make("section", "pacing-ending", stage); layer.hidden = true; layer.dataset.testid = footOnly ? "pacing-foot-moment" : "pacing-ending";
    const veil = make("div", "ending-veil", layer);
    const still = () => doc.body.dataset.layoutReduced === "1" || doc.body.dataset.motion === "still" || doc.documentElement.dataset.motion === "still" || card.dataset.motion === "still";

    const dialogue = make("div", "wager-bankruptcy-dialogue ending-dialogue", layer); dialogue.setAttribute("aria-live", "polite");
    const left = make("div", "portrait-callout left", dialogue), right = make("div", "portrait-callout right", dialogue);

    const card = make("div", footOnly ? "pacing-foot-unused" : "ending-card", footOnly ? layer : doc.body); card.hidden = true; if (!footOnly) card.dataset.testid = "ending-card";
    const scroll = make("div", "ending-paper-scroll", card);
    const paper = make("article", "ending-paper", scroll);
    paper.setAttribute("aria-label", "Receipt");
    const glowTop = make("div", "ending-scroll-glow ending-scroll-glow-top", card);
    const glowBottom = make("div", "ending-scroll-glow ending-scroll-glow-bottom", card);
    glowTop.setAttribute("aria-hidden", "true"); glowBottom.setAttribute("aria-hidden", "true");
    function updateScrollHints() {
      const style = win.getComputedStyle(scroll);
      for (const glow of [glowTop, glowBottom]) {
        glow.style.left = style.paddingLeft; glow.style.right = style.paddingRight;
      }
      glowTop.style.top = scroll.offsetTop + "px";
      glowBottom.style.top = (scroll.offsetTop + scroll.clientHeight - 44) + "px";
      glowTop.classList.toggle("is-visible", scroll.scrollTop > 1);
      glowBottom.classList.toggle("is-visible", scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop > 1);
    }
    let timer = null, paperKey = "", rows = [], printed = 0, note = null;
    let receiptOwner = null, receiptPrinting = false;
    let manualScroll = false;
    function handwriting(parent, cls, src, text) {
      const image = make("img", cls + " handwritten-image", parent);
      image.dataset.cgSrc = src; image.src = src; image.alt = text; image.draggable = false;
      return image;
    }
    function notePart(parent, cls, src, text) {
      const frame = make("span", cls, parent);
      handwriting(frame, "", src, text);
      return frame;
    }
    function takeScrollControl() { manualScroll = true; scroll.scrollTo({ top: scroll.scrollTop, behavior: "instant" }); }
    scroll.addEventListener("wheel", takeScrollControl, { passive: true });
    scroll.addEventListener("pointerdown", takeScrollControl);
    scroll.tabIndex = 0;
    scroll.addEventListener("scroll", updateScrollHints, { passive: true });
    const scrollObserver = new win.ResizeObserver(updateScrollHints);
    scrollObserver.observe(scroll); scrollObserver.observe(paper);
    let drag = null;
    scroll.addEventListener("pointerdown", event => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      drag = { id: event.pointerId, y: event.clientY, top: scroll.scrollTop, active: false };
    });
    scroll.addEventListener("pointermove", event => {
      if (!drag || drag.id !== event.pointerId) return;
      if (!drag.active && Math.abs(event.clientY - drag.y) < 4) return;
      drag.active = true; scroll.setPointerCapture(event.pointerId);
      const scale = scroll.getBoundingClientRect().height / scroll.clientHeight;
      scroll.scrollTop = drag.top - (event.clientY - drag.y) / scale;
      event.preventDefault();
    });
    function endDrag(event) {
      if (!drag || drag.id !== event.pointerId) return;
      if (scroll.hasPointerCapture(event.pointerId)) scroll.releasePointerCapture(event.pointerId);
      drag = null;
    }
    scroll.addEventListener("pointerup", endDrag);
    scroll.addEventListener("pointercancel", endDrag);
    scroll.addEventListener("lostpointercapture", () => { drag = null; });
    scroll.addEventListener("keydown", event => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) takeScrollControl();
    });
    function followPrint() { if (!manualScroll) scroll.scrollTop = scroll.scrollHeight; updateScrollHints(); }
    function stopPrint(cancelSound = true) {
      if (timer !== null) win.clearTimeout(timer); timer = null;
      if (cancelSound && receiptOwner) {
        onSound("receiptPrintStop", { owner: receiptOwner }); receiptOwner = null; receiptPrinting = false;
      }
    }
    function finishReceiptSound() {
      if (!receiptPrinting) return;
      receiptPrinting = false;
      onSound("receiptPrintFinish", { owner: receiptOwner });
    }
    function finishPrint() {
      finishReceiptSound(); stopPrint(false); rows.forEach(n => { n.hidden = false; }); printed = rows.length;
      if (note) { note.hidden = false; note.classList.add("writing-done"); }
      paper.classList.add("writing-done");
      card.dataset.printing = "false"; button.hidden = false;
      if (!footOnly) stage.classList.add("ending-receipt-ready");
      if (!manualScroll) scroll.scrollTo({ top: 0, behavior: doc.body.dataset.layoutReduced === "1" ? "instant" : "smooth" });
    }
    function tick() {
      if (printed >= rows.length) {
        finishReceiptSound();
        if (note && note.hidden) {
          note.hidden = false; followPrint();
          timer = win.setTimeout(finishPrint, 3210); return;
        }
        finishPrint(); return;
      }
      rows[printed++].hidden = false;
      onSound("receiptPrintLine", { owner: receiptOwner }); followPrint();
      timer = win.setTimeout(tick, 60);
    }
    function buildPaper(progress, snapshot, locale) {
      stopPrint(); paper.classList.remove("writing-done"); paper.replaceChildren(); rows = []; printed = 0; note = null; manualScroll = false; scroll.scrollTop = 0;
      card.dataset.kind = progress.kind; card.dataset.printing = "true"; button.hidden = true;
      if (!footOnly) stage.classList.remove("ending-receipt-ready");
      const en = locale === "en", money = n => "¥" + (n * 10).toLocaleString(en ? "en-US" : "zh-TW", { maximumFractionDigits: 0 });
      const add = (text, cls = "") => { const n = make("div", "receipt-line " + cls, paper); n.textContent = text; rows.push(n); return n; };
      const pair = (label, amount, cls = "") => { const n = add("", "receipt-pair " + cls); make("span", "receipt-label", n).textContent = label; make("span", "receipt-amount", n).textContent = money(amount); };
      const rule = (double = false) => add("", "receipt-rule" + (double ? " receipt-double" : ""));
      const date = new Date(progress.at || (snapshot.lastResult && snapshot.lastResult.settledAt) || Date.now());
      const pad = n => String(n).padStart(2, "0");
      const started = new Date(snapshot.runStartedAt == null ? date.getTime() : snapshot.runStartedAt);
      const compact = started.getFullYear() + pad(started.getMonth()+1) + pad(started.getDate()) + pad(started.getHours()) + pad(started.getMinutes()) + pad(started.getSeconds());
      const opened = started.getFullYear() + "-" + pad(started.getMonth()+1) + "-" + pad(started.getDate()) + " " + pad(started.getHours()) + ":" + pad(started.getMinutes()) + ":" + pad(started.getSeconds());
      add(String(snapshot.runNumber || 1).padStart(4, "0"), "receipt-sequence");
      const logoRow = add("", "receipt-logo");
      const logo = make("img", "receipt-logo-image", logoRow);
      logo.dataset.cgSrc = "content-assets/ending-v1/receipt-logo.png";
      logo.src = logo.dataset.cgSrc; logo.alt = en ? "Chuhejian" : "楚河間"; logo.draggable = false; logo.width = 120; logo.height = 118;
      add(en ? "Chuhejian (Corner Table)" : "楚河間（角落檯）", "receipt-shop");
      add(en ? "Xiangqi · Tea · Hostess — Open late" : "彩棋・茶水・陪下　營業至深夜", "receipt-address");
      rule(true);
      add((en ? "Opened: " : "開檯時間：") + opened, "receipt-info");
      add((en ? "Receipt No.: " : "收據編號：") + compact + "C" + pad(snapshot.runNumber || 1), "receipt-info");
      add(en ? "Hostess: Zixuan" : "陪下員：紫瑄");
      add(en ? "Table: Corner" : "檯號：角落");
      add(en ? "Guests: 1" : "人數：1"); rule();
      const sum = snapshot.opponentWinnings + (snapshot.itemSpend || 0);
      const log = snapshot.runSpend || [];
      const item = (label, amount, modifier) => {
        const n = add("", "receipt-item");
        make("span", "receipt-qty", n).textContent = "1";
        make("span", "receipt-label", n).textContent = label;
        if (modifier) make("span", "receipt-modifier", n).textContent = modifier;
        make("span", "receipt-amount", n).textContent = money(amount);
      };
      if (!snapshot.runHistoryComplete || log.reduce((n, r) => n + r.amount, 0) !== sum || !log.length) item(en ? "This run" : "本輪消費", sum);
      else for (let i = 0; i < log.length; i++) {
        const row = log[i];
        const service = row.kind === "game" && log[i+1] && log[i+1].kind === "service" && log[i+1].game === row.game ? log[++i] : row.kind === "service" ? row : null;
        let label = row.kind === "game" ? (en ? "Game " + row.game : "彩棋 第" + row.game + "局") : ({ stockings: en ? "Stocking socks" : "短絲襪", panties: en ? "Panties" : "內褲", bra: en ? "Bra" : "胸罩" })[row.id] || row.id;
        let modifier = "";
        if (service) {
          const scene = (win.ChessServiceScenes || []).find(n => n.id === service.id);
          const names = { "scene-1": "Foot service", "scene-2": "Stocking scent and trampling", "scene-3": "Chest service", "scene-4": "Face sitting and foot massage" };
          modifier = (en ? "Request " : "指名 ") + (en ? names[service.id] || service.id : scene && scene.label || service.id) + " @" + money(service.amount);
          if (row.kind === "service") label = en ? "Game " + row.game : "彩棋 第" + row.game + "局";
        }
        item(label, row.amount + (service && service !== row ? service.amount : 0), modifier);
      }
      rule(); pair("", sum, "receipt-subtotal-amount"); add(en ? "Subtotal" : "小計");
      rule(true); pair(en ? "TOTAL" : "總額", sum, "receipt-total"); rule(true);
      pair(en ? "Paid (cash)" : "收款（現金）", sum); pair(en ? "Change" : "找零", 0);
      const lifetime = snapshot.archivedOpponentWinnings + snapshot.opponentWinnings + (snapshot.archivedItemSpend || 0) + (snapshot.itemSpend || 0);
      pair(en ? "Lifetime spend" : "累計消費", lifetime); rule();
      add(en ? "No refunds." : "本店概不退款", "receipt-footer"); add(en ? "Thank you." : "謝謝光臨", "receipt-footer");
      add(en ? "No. BAD END · Discarded" : "No. BAD END・棄子", "receipt-code");
      note = make("div", "receipt-handwriting", paper); note.hidden = true;
      notePart(note, "receipt-note-text", en ? "content-assets/ending-v1/hand-note-en.png" : "content-assets/ending-v1/hand-note-zh.png", en ? "Lost every last coin♡" : "全部被榨光了呢♡");
      notePart(note, "receipt-note-detail", en ? "content-assets/ending-v1/hand-note-en.png" : "content-assets/ending-v1/hand-note-zh.png", en ? "Come back once your wallet's full again." : "錢包裝滿了後再回來吧。");
      notePart(note, "receipt-signature", en ? "content-assets/ending-v1/hand-signature-en.png" : "content-assets/ending-v1/hand-signature-zh.png", en ? "Zixuan" : "紫瑄");
      for (let i = 1; i <= 3; i++) {
        notePart(note, "receipt-heart receipt-heart-" + i, en ? "content-assets/ending-v1/hand-signature-en.png" : "content-assets/ending-v1/hand-signature-zh.png", "");
      }
      rows.forEach(n => { n.hidden = true; }); if (still()) finishPrint(); else {
        receiptOwner = {}; receiptPrinting = true;
        onSound("receiptPrintStart", { owner: receiptOwner }); tick();
      }
    }
    const button = make("button", footOnly ? "pacing-foot-unused" : "ending-continue wager-surrender", footOnly ? layer : stage.parentElement);
    button.type = "button"; button.hidden = true;
    if (!footOnly) {
      button.dataset.testid = "ending-continue";
      button.innerHTML = '<img class="foil-icon" src="content-assets/ui-icons-v1/restart.png" width="192" height="192" alt="" aria-hidden="true" draggable="false">';
    }
    const error = make("small", "ending-error", layer); error.setAttribute("role", "alert");
    let current = null;
    button.addEventListener("click", event => { event.stopPropagation(); if (!button.hidden) onContinue(); });
    function render(progress, snapshot) {
      const visible = Boolean(progress && (progress.kind === "foot" || progress.kind === "bad"));
      current = visible ? progress : null;
      layer.hidden = !visible;
      if (!visible || !progress.card) { stopPrint(); paperKey = ""; button.hidden = true; if (!footOnly) stage.classList.remove("ending-receipt-ready"); }
      if (!visible) {
        stopPrint(); paperKey = ""; card.hidden = true;
        delete stage.dataset.ending;
        return;
      }
      const locale = getLocale() === "en" ? "en" : "zh-TW";
      const foot = progress.kind === "foot";
      stage.dataset.ending = foot ? "foot" : progress.kind;
      layer.dataset.kind = progress.kind; layer.dataset.card = String(Boolean(progress.card));

      const entry = foot ? moments[progress.moment - 1][progress.index]
        : endings[progress.kind][progress.index];

      veil.hidden = foot;
      card.hidden = !progress.card;
      dialogue.hidden = Boolean(progress.card);

      if (entry && !progress.card) {
        layer.dataset.speaker = entry.kind;
        const parts = entry[locale].split(locale === "en" ? "|" : "｜");
        left.textContent = parts[0].trim(); right.textContent = (parts[1] || "").trim();
        dialogue.classList.toggle("has-left-callout", Boolean(left.textContent)); dialogue.classList.toggle("has-right-callout", Boolean(right.textContent));
      }
      if (progress.card && progress.kind === "bad") {
        const nextKey = progress.kind + ":" + snapshot.runNumber + ":" + locale + ":" + (progress.at || 0);
        if (nextKey !== paperKey) { paperKey = nextKey; buildPaper(progress, snapshot, locale); }
        const label = locale === "en" ? "Play again" : "重新開始";
        button.setAttribute("aria-label", label); button.title = label;
        button.dataset.motion = still() ? "still" : "full";
        updateScrollHints();
      }
    }
    function key(event) {
      if (!current || current.kind === "foot" || ![" ", "Enter", "Escape"].includes(event.key) || event.repeat) return;
      if (event.target === button && current.card && !button.hidden) return;
      event.preventDefault(); event.stopImmediatePropagation();
      if (!current.card) {
        onAdvance(event.key === "Escape");
      } else if (card.dataset.printing === "true") {
        if (event.key === "Escape") finishPrint();
      } else if (event.key === "Enter" || event.key === " ") {
        onContinue();
      }
    }
    function click(event) {
      if (!current || current.kind === "foot" || !stage.contains(event.target) || event.target.closest("button,input,select,textarea")) return;
      event.preventDefault(); event.stopImmediatePropagation();
      if (current.card) {
        if (card.dataset.printing === "false") onContinue();
      } else onAdvance(false);
    }
    doc.defaultView.addEventListener("keydown", key, true); doc.addEventListener("click", click, true);
    return {
      render,
      error(message) { error.textContent = message; },
      destroy() {
        doc.defaultView.removeEventListener("keydown", key, true);
        doc.removeEventListener("click", click, true);
        stopPrint(); scrollObserver.disconnect();
        stage.classList.remove("ending-receipt-ready");
        button.remove(); card.remove(); layer.remove();
      }
    };
  }
  return { moments, endings, trueEndScript, cards, createRidingPlayer, createView };
});
