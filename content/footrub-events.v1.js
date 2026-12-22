(function registerFootrubPack(root) {
  "use strict";

  const pack = Object.freeze({
    schemaVersion: 1,
    id: "slice4.footrub",
    label: Object.freeze({
      "zh-TW": "Slice 4：視野干擾",
      en: "Slice 4: vision interference"
    }),
    contentRating: "adult",
    enabledByDefault: true,
    events: Object.freeze([
      Object.freeze({
        id: "slice4.footrub-vision",
        rating: "adult",
        triggers: Object.freeze(["eventDirector"]),
        window: "turn",
        presentation: "footrubParallel",
        weight: 1,
        chance: 1,
        cooldownTurns: 10,
        once: false,
        results: Object.freeze([
          Object.freeze({
            type: "arousalGain",
            amount: 12,
            source: "footrub"
          }),
          Object.freeze({
            type: "visionDebuff",
            level: 1,
            turns: 3
          })
        ]),
        beats: Object.freeze([
          Object.freeze({
            type: "image",
            src: "generated-assets/under_table/rub.png",
            alt: Object.freeze({
              "zh-TW": "紫瑄在棋桌下伸腳磨蹭玩家，棋盤仍在視野之中",
              en: "Zixuan distracts the player with her foot beneath the table while the board remains in view"
            }),
            focalPoint: "50% 50%",
            durationMs: 900
          }),
          Object.freeze({
            type: "fx",
            preset: "heartbeatPulse",
            intensity: 0.78,
            durationMs: 1300
          }),
          Object.freeze({
            type: "dialogue",
            speaker: Object.freeze({ "zh-TW": "紫瑄", en: "Zixuan" }),
            text: Object.freeze({
              "zh-TW": "腿別亂動。才用腳輕輕磨你幾下，就看不清棋盤了吧？",
              en: "Keep your legs still. A few light strokes and you already can't focus on the board?"
            }),
            durationMs: 2200
          }),
          Object.freeze({
            type: "sfx",
            cue: "breath",
            durationMs: 620
          }),
          Object.freeze({
            type: "dialogue",
            speaker: Object.freeze({ "zh-TW": "紫瑄", en: "Zixuan" }),
            text: Object.freeze({
              "zh-TW": "繼續下啊。被女人的腳磨著，還認得下一步要走哪嗎？",
              en: "Keep playing. Let's see whether you can still tell where your next move should go."
            }),
            durationMs: 2100
          })
        ])
      })
    ])
  });

  const existing = Array.isArray(root.CHESS_CONTENT_PACKS) ? root.CHESS_CONTENT_PACKS : [];
  root.CHESS_CONTENT_PACKS = Object.freeze([...existing, pack]);
})(window);
