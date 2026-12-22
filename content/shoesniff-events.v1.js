(function registerShoesniffPack(root) {
  "use strict";

  const imageBeat = (src, zhAlt, enAlt) => Object.freeze({
    type: "image",
    src,
    alt: Object.freeze({ "zh-TW": zhAlt, en: enAlt }),
    focalPoint: "50% 50%",
    durationMs: 900
  });

  const dialogueBeat = (zh, en) => Object.freeze({
    type: "dialogue",
    speaker: Object.freeze({ "zh-TW": "紫瑄", en: "Zixuan" }),
    text: Object.freeze({ "zh-TW": zh, en }),
    durationMs: 2200
  });

  const pack = Object.freeze({
    schemaVersion: 1,
    id: "slice10.shoesniff",
    label: Object.freeze({
      "zh-TW": "Slice 10：Shoesniff",
      en: "Slice 10: Shoesniff"
    }),
    contentRating: "adult",
    enabledByDefault: true,
    events: Object.freeze([
      Object.freeze({
        id: "slice10.shoesniff-max",
        rating: "adult",
        triggers: Object.freeze(["eventDirector"]),
        window: "turn",
        presentation: "seductionParallel",
        weight: 1,
        chance: 1,
        cooldownTurns: 14,
        once: false,
        results: Object.freeze([
          Object.freeze({ type: "visionDebuff", level: 3, turns: 3 }),
          Object.freeze({ type: "pieceNameCorruption", level: 3 }),
          Object.freeze({ type: "sfx", cue: "heartbeat" })
        ]),
        beats: Object.freeze([
          imageBeat("generated-assets/back_reach.png", "紫瑄在棋盤後伸手拿起鞋子", "Zixuan reaches for her shoe behind the board"),
          imageBeat("generated-assets/back_shoe.png", "紫瑄把鞋子伸到玩家面前", "Zixuan pushes her shoe toward the player"),
          imageBeat("generated-assets/under_table/footjob_body.png", "玩家被迫在桌下承受持續干擾", "The player is kept distracted beneath the table"),
          imageBeat("generated-assets/under_table/footjob_leg_left_front.png", "紫瑄從下方收緊正面腳掌", "Zixuan presses upward with the lower-facing foot"),
          imageBeat("generated-assets/under_table/footjob_leg_left_right.png", "紫瑄從上方壓下橫向腳掌", "Zixuan presses downward with the upper-facing foot"),
          imageBeat("generated-assets/under_table/penis_front.png", "被上下腳掌夾在中央的玩家視角", "The player's viewpoint sandwiched between both feet"),
          dialogueBeat("鞋裡悶了一整天的味道，很爽吧？", "The scent stewing in my shoe all day. Feels good, doesn't it?"),
          dialogueBeat("棋名都混成一團了？那就再用力吸，說不定會清醒過來喲。", "Piece names all blurring together? Then breathe in harder. Maybe it'll clear your head."),
          dialogueBeat("不准移開視線啊。", "Don't you dare look away.")
        ])
      })
    ])
  });

  const existing = Array.isArray(root.CHESS_CONTENT_PACKS) ? root.CHESS_CONTENT_PACKS : [];
  root.CHESS_CONTENT_PACKS = Object.freeze([...existing, pack]);
})(window);
