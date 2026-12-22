(function registerStrokePack(root) {
  "use strict";

  const pack = Object.freeze({
    schemaVersion: 1,
    id: "seduction.stroke",
    label: Object.freeze({ "zh-TW": "近身挑逗", en: "Close distraction" }),
    contentRating: "adult",
    enabledByDefault: true,
    events: Object.freeze([
      Object.freeze({
        id: "seduction.stroke-corruption",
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
          Object.freeze({ type: "arousalGain", amount: 18, source: "stroke" }),
          Object.freeze({ type: "sfx", cue: "heartbeat" })
        ]),
        beats: Object.freeze([
          Object.freeze({
            type: "image",
            src: "content-assets/stroke-v1/stroke.webp",
            alt: Object.freeze({ "zh-TW": "紫瑄靠過來分散玩家注意力", en: "Zixuan leans in to distract the player" }),
            focalPoint: "50% 50%",
            durationMs: 2250
          }),
          Object.freeze({
            type: "dialogue",
            speaker: Object.freeze({ "zh-TW": "紫瑄", en: "Zixuan" }),
            text: Object.freeze({ "zh-TW": "下面都硬成這樣了，還想繼續看？先在棋盤上贏我再說吧，廢物。", en: "Want another look? Then beat me first." }),
            durationMs: 2200
          })
        ])
      })
    ])
  });

  const existing = Array.isArray(root.CHESS_CONTENT_PACKS) ? root.CHESS_CONTENT_PACKS : [];
  root.CHESS_CONTENT_PACKS = Object.freeze([...existing, pack]);
})(window);
