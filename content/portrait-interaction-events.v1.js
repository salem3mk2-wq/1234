(function registerPortraitInteractionPack(root) {
  "use strict";

  const pack = Object.freeze({
    schemaVersion: 1,
    id: "slice2.portrait-interaction",
    label: Object.freeze({
      "zh-TW": "Slice 2：立繪點擊嘲諷",
      en: "Slice 2: portrait-click taunt"
    }),
    contentRating: "suggestive",
    enabledByDefault: true,
    events: Object.freeze([
      Object.freeze({
        id: "slice2.portrait-taunt",
        rating: "suggestive",
        triggers: Object.freeze(["onPortraitClick"]),
        window: "turn",
        weight: 1,
        chance: 1,
        cooldownTurns: 0,
        once: false,
        results: Object.freeze([
          Object.freeze({
            type: "arousalGain",
            amount: 2,
            source: "portraitTaunt",
            oncePerTurn: true
          })
        ]),
        beats: Object.freeze([
          Object.freeze({
            type: "image",
            src: "generated-assets/lend.png",
            alt: Object.freeze({
              "zh-TW": "紫瑄托著臉，以慵懶的目光看向玩家",
              en: "Zixuan rests her cheek on one hand and gives the player a languid look"
            }),
            focalPoint: "50% 45%",
            durationMs: 850
          }),
          Object.freeze({
            type: "dialogue",
            speaker: Object.freeze({ "zh-TW": "紫瑄", en: "Zixuan" }),
            text: Object.freeze({
              "zh-TW": "才看我一眼就忘了棋盤？男人的定力也太差了吧，色狗。",
              en: "What is it? One glance at me and you've forgotten the board? Is that all the focus you have?"
            }),
            durationMs: 1650
          }),
          Object.freeze({
            type: "fx",
            preset: "vignette",
            intensity: 0.45,
            durationMs: 650
          })
        ])
      })
    ])
  });

  const existing = Array.isArray(root.CHESS_CONTENT_PACKS) ? root.CHESS_CONTENT_PACKS : [];
  root.CHESS_CONTENT_PACKS = Object.freeze([...existing, pack]);
})(window);
