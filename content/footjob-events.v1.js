(function registerFootjobPack(root) {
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
    id: "slice5.footjob",
    label: Object.freeze({
      "zh-TW": "Slice 5：棋名污染",
      en: "Slice 5: piece-name corruption"
    }),
    contentRating: "adult",
    enabledByDefault: true,
    events: Object.freeze([
      Object.freeze({
        id: "slice5.footjob-corruption",
        rating: "adult",
        triggers: Object.freeze(["eventDirector"]),
        window: "turn",
        presentation: "seductionParallel",
        weight: 1,
        chance: 1,
        cooldownTurns: 12,
        once: false,
        results: Object.freeze([
          Object.freeze({ type: "pieceNameCorruption", level: 2 }),
          Object.freeze({ type: "arousalGain", amount: 18, source: "footjob" }),
          Object.freeze({ type: "sfx", cue: "heartbeat" })
        ]),
        beats: Object.freeze([
          imageBeat("generated-assets/under_table/footjob_body.png", "玩家在棋桌下被紫瑄以雙腳持續干擾", "Zixuan continuously distracts the player with both feet beneath the table"),
          imageBeat("generated-assets/under_table/footjob_leg_left.png", "紫瑄在桌下移動左腿", "Zixuan moves her left leg beneath the table"),
          imageBeat("generated-assets/under_table/footjob_leg_right.png", "紫瑄在桌下移動右腿", "Zixuan moves her right leg beneath the table"),
          imageBeat("generated-assets/under_table/penis.png", "隨雙腿動作起伏的玩家視角", "The player's viewpoint reacting to the motion of both legs"),
          dialogueBeat("眼睛一直往下飄，在看我的腳吧？再抬頭的時候，那些棋你還認得幾顆？", "Do not stare down here too long. Will you still recognize the pieces when you look back up?"),
          dialogueBeat("棋名開始混在一起了吧？沒關係，就照你那顆昏掉的Ｍ男腦袋走。", "The names are starting to blur together, aren't they? Just move what you think you see."),
          dialogueBeat("棋子一顆都沒變喔。是你被我的腳弄到，連字都看不懂了。", "The pieces have not changed. You are the one misreading them."),
          dialogueBeat("被黑絲腳掌夾著肉棒擼管…你還能分得清哪顆是車、哪顆是馬嗎？", "Stroked between my black-stockinged soles... can you still tell a chariot from a horse?")
        ])
      })
    ])
  });

  const existing = Array.isArray(root.CHESS_CONTENT_PACKS) ? root.CHESS_CONTENT_PACKS : [];
  root.CHESS_CONTENT_PACKS = Object.freeze([...existing, pack]);
})(window);
