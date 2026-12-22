(function registerAdvantageReversalPack(root) {
  "use strict";

  const imageBeat = (src, zhAlt, enAlt, durationMs = 900) => Object.freeze({
    type: "image",
    src,
    alt: Object.freeze({ "zh-TW": zhAlt, en: enAlt }),
    focalPoint: "50% 50%",
    durationMs
  });

  const pack = Object.freeze({
    schemaVersion: 1,
    id: "slice8.advantage-reversal",
    label: Object.freeze({
      "zh-TW": "Slice 8：優勢逆轉",
      en: "Slice 8: advantage reversal"
    }),
    contentRating: "adult",
    enabledByDefault: true,
    events: Object.freeze([
      Object.freeze({
        id: "slice8.advantage-reversal",
        rating: "adult",
        triggers: Object.freeze(["eventDirector"]),
        window: "turn",
        presentation: "advantageReversalInteractive",
        weight: 1,
        chance: 1,
        cooldownTurns: 10,
        once: false,
        results: Object.freeze([
          Object.freeze({ type: "advantageReversal" }),
          Object.freeze({
            type: "arousalGain",
            amount: 15,
            source: "advantage-reversal"
          })
        ]),
        beats: Object.freeze([
          imageBeat("generated-assets/move_body.png", "紫瑄把一枚棋子推向棋桌邊緣", "Zixuan pushes a chess piece toward the edge of the table"),
          imageBeat("generated-assets/move_hand.png", "紫瑄伸手移動棋子", "Zixuan reaches forward to move the piece"),
          imageBeat("generated-assets/under_table/chess_big.png", "棋子從桌面向下墜落", "A chess piece drops from the table"),
          imageBeat("generated-assets/taunt.png", "紫瑄帶著挑釁神情等候玩家彎腰撿棋", "Zixuan waits with a taunting expression for the player to retrieve the piece"),
          imageBeat("generated-assets/under_table/background.png", "棋桌下方的地板", "The floor beneath the chess table"),
          imageBeat("generated-assets/under_table/feet_up.png", "紫瑄在桌下抬起穿著絲襪的腳", "Zixuan raises her stockinged feet under the table"),
          imageBeat("generated-assets/under_table/chess_floor.png", "掉在地板上的棋子", "The chess piece lying on the floor"),
          imageBeat("generated-assets/under_table/feet_close.png", "紫瑄的腳迅速逼近玩家視野", "Zixuan's feet rapidly close in on the player"),
          imageBeat("generated-assets/under_table/sniff_side/her.png", "紫瑄用腳壓住玩家的臉", "Zixuan presses her foot against the player's face"),
          imageBeat("generated-assets/under_table/sniff_feet.png", "貼近玩家臉部的絲襪腳", "Stockinged feet held close to the player's face"),
          imageBeat("generated-assets/under_table/sniff_boy.png", "被迫貼近嗅聞的玩家", "The player forced close to inhale"),
          Object.freeze({
            type: "dialogue",
            speaker: Object.freeze({ "zh-TW": "紫瑄", en: "Zixuan" }),
            text: Object.freeze({
              "zh-TW": "哎呀，棋子掉到我腳邊了。……趴下去撿啊，順便聞一下也沒關係喔，Ｍ男。",
              en: "The piece fell. Aren't you going to pick it up for me?"
            }),
            durationMs: 2400
          }),
          Object.freeze({
            type: "dialogue",
            speaker: Object.freeze({ "zh-TW": "紫瑄", en: "Zixuan" }),
            text: Object.freeze({
              "zh-TW": "在女人的腳下待得很舒服吧？等你抬頭，局勢早已被翻盤了。",
              en: "Stay right there. By the time you look up, this will no longer be the same game."
            }),
            durationMs: 2600
          })
        ])
      })
    ])
  });

  const existing = Array.isArray(root.CHESS_CONTENT_PACKS) ? root.CHESS_CONTENT_PACKS : [];
  root.CHESS_CONTENT_PACKS = Object.freeze([...existing, pack]);
})(window);
