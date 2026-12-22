(function registerRandomTemptationPack(root) {
  "use strict";

  const pack = Object.freeze({
    schemaVersion: 1,
    id: "core.sensory-demo",
    label: "Sensory event reference pack",
    contentRating: "suggestive",
    enabledByDefault: false,
    events: Object.freeze([
      Object.freeze({
        id: "core.sensory-pressure-demo",
        rating: "suggestive",
        triggers: Object.freeze(["qa"]),
        window: "turn",
        weight: 0,
        cooldownTurns: 6,
        once: false,
        beats: Object.freeze([
          Object.freeze({
            type: "image",
            src: "generated-assets/hostess-clean-text-hidden.dark-wood.png",
            alt: Object.freeze({
              "zh-TW": "紫髮女棋手靠近棋盤的示意畫面",
              en: "The purple-haired chess opponent leans closer to the board"
            }),
            focalPoint: "50% 36%",
            durationMs: 900
          }),
          Object.freeze({
            type: "fx",
            preset: "heartbeatPulse",
            intensity: 0.72,
            durationMs: 1500
          }),
          Object.freeze({
            type: "sfx",
            cue: "heartbeat",
            durationMs: 760
          }),
          Object.freeze({
            type: "fx",
            preset: "scentTrail",
            intensity: 0.55,
            durationMs: 1700
          }),
          Object.freeze({
            type: "fx",
            preset: "sniffFocus",
            intensity: 0.62,
            durationMs: 1200
          }),
          Object.freeze({
            type: "sfx",
            cue: "sniff",
            durationMs: 680
          }),
          Object.freeze({
            type: "choice",
            prompt: Object.freeze({
              "zh-TW": "要怎麼把節奏搶回來？",
              en: "How do you recover your rhythm?"
            }),
            options: Object.freeze([
              Object.freeze({
                id: "steady",
                text: Object.freeze({ "zh-TW": "咬緊牙關，穩住呼吸", en: "Steady your breath" }),
                results: Object.freeze([
                  Object.freeze({ type: "flag", key: "sensory_demo_response", value: "steady" }),
                  Object.freeze({ type: "sfx", cue: "ui" })
                ])
              }),
              Object.freeze({
                id: "follow",
                text: Object.freeze({ "zh-TW": "任由她擺布", en: "Follow her rhythm" }),
                results: Object.freeze([
                  Object.freeze({ type: "flag", key: "sensory_demo_response", value: "follow" }),
                  Object.freeze({ type: "sfx", cue: "heartbeat" })
                ])
              })
            ])
          })
        ])
      })
    ])
  });

  const existing = Array.isArray(root.CHESS_CONTENT_PACKS) ? root.CHESS_CONTENT_PACKS : [];
  root.CHESS_CONTENT_PACKS = Object.freeze([...existing, pack]);
})(window);
