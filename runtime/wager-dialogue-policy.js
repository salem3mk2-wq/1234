(function attachChessWagerDialoguePolicy(root, factory) {
  "use strict";

  const serviceFingerprints = typeof module === "object" && module.exports
    ? require("../content/service-copy-fingerprints.v1.js") : root.ChessServiceCopyFingerprints;
  const api = factory(serviceFingerprints);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessWagerDialoguePolicy = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createWagerDialoguePolicy(serviceFingerprints) {
  "use strict";

  // Exact owner-approved text, bound to line position and locale.
  const INTRO_FINGERPRINTS = new Set(["6f66c86a","ba4527d7","9ccab5f2","5d3c2ad1","a368ca53","63971b0e","fa0e250b","789c1342","51adabc7","a3e64155","a9d9017e","eee6e51e","f30256f2","41ed0829","816c5ef4","5336b8e5","657b6b2c","dc25d276","384d57bd","66a1db10","3e120b96","878d51e2","e81090b9","c94e2971","9aef6d8a","5f7b6eed","20f32f5a","d898d948","963c7cfb","e75079d1","7899e3ac","c71e124f","f335dcc0","38113f1a","cfcbcfe5","182c0b93","7b48c449","2e60571d","4952c191","3c6dcff6","25760f6b","20c36804","1e99dfb3","5b17d72f","19c9f2d0","4e6690b1","e1b6022b","f24a07a5"]);
  function allowsIntroLine({ line, index, locale } = {}) {
    return typeof line === "string" && INTRO_FINGERPRINTS.has(fingerprint(JSON.stringify([index, locale, line])));
  }

  const VERSION = 1;
  const SERVICE_COPY_FINGERPRINTS = new Set(serviceFingerprints || []);

  function allowsServiceLine({ line, sceneId, field, locale } = {}) {
    return typeof line === "string" && line.length > 0
      && /^scene-[1-4]$/.test(sceneId || "") && typeof field === "string"
      && SERVICE_COPY_FINGERPRINTS.has(fingerprint(JSON.stringify(/^en/i.test(String(locale))
        ? [sceneId, field, line, "en"] : [sceneId, field, line])));
  }
  const ZH_TW = "zh-tw";
  const COPY_RECORD_KEYS = Object.freeze(["conditions", "event", "id", "locale", "text", "tierId", "variant"]);
  const COPY_CONDITION_KEYS = Object.freeze(["accusationResult", "winner"]);

  // Reviewed records stay within their original event. Source fingerprints below
  // link independently authored base DIALOGUE text to these tier-specific lines.
  const EARLY_LINES = freezeLineMap({
  "onCaptureEnemy": [
    "啊，被吃掉了……你、你好厲害喔。人家下次會小心一點的。"
  ]
});

  // Owner-selected E1 replacements, never appended to the shared DIALOGUE pool.
  // Legacy approval uses exact-text whitelists; COPY_FINGERPRINTS bind only copy records.
  const EARLY_CAPTURE_LINES = Object.freeze({
    "zh-TW": Object.freeze(["等、等一下！那顆是人家的……你好粗暴喔，好過分。"]),
    en: Object.freeze(["W-wait, I still needed that one!"])
  });

  const CHEST_TAUNT_LINES = Object.freeze({
    "zh-TW": Object.freeze(["眼睛又黏在我的巨乳上了？色狗。"]),
    en: Object.freeze(["Distracted? Your eyes keep wandering."])
  });

  function earlyCaptureLine(eventName, tierId, locale) {
    const tier = tierNumber(tierId);
    const key = isZhTw(locale) ? "zh-TW" : locale === "en" ? "en" : null;
    if (eventName !== "onCaptureEnemy" || tier === null || tier > 3 || !key) return null;
    return EARLY_CAPTURE_LINES[key][0];
  }

  // Tier 5-6 is intentionally independent from EARLY_LINES. Tightening the
  // opening stage must not silently remove an already-reviewed middle line.
  const MID_LINES = freezeLineMap({
  "onGameStart": [
    "紅方先手。讓你先走一步……反正最後跪下的，也是你。"
  ],
  "onSelectPiece": [
    "選這顆？好啊。……我會記得先從它吃起。"
  ],
  "onMovePiece": [
    "很平凡的一步呢。……是剛剛一直偷看我的腿，沒空好好想吧？"
  ],
  "onCaptureEnemy": [
    "一顆而已。……你吃掉的，只是我故意丟給狗啃的骨頭。"
  ],
  "onCheckEnemyGeneral": [
    "敢將我的軍？哼，看來你還有那麼一點本事。"
  ],
  "onPlayerWin": [
    "……這局算你走運。錢拿去吧，可別以為下一局還有這種好事。"
  ],
  "onAILowTime": [
    "我的時間是不多了。……可是慌的人，怎麼看都是你呢。"
  ]
});

  // Generated from original event/position links and the current base text.
  // Policy prose remains independent of its source DIALOGUE/portrait prose.
  const LEGACY_SOURCE_FINGERPRINTS = {
  "EARLY_LINES": {
    "onCaptureEnemy": [
      "c22df4fb"
    ]
  },
  "MID_LINES": {
    "onGameStart": [
      "5c4d091c"
    ],
    "onSelectPiece": [
      "ceb0e664"
    ],
    "onMovePiece": [
      "25f152ce"
    ],
    "onCaptureEnemy": [
      "c22df4fb"
    ],
    "onCheckEnemyGeneral": [
      "1757ed42"
    ],
    "onPlayerWin": [
      "0b7b7343"
    ],
    "onAILowTime": [
      "c6c6d720"
    ]
  }
};
  const CHEST_SOURCE_FINGERPRINTS = {
  "zh-TW": [
    "a9a78607",
    "a9a78607"
  ],
  "en": [
    "6ad34454",
    "6ad34454"
  ]
};

  const CONTENT_EVENT_MIN_TIERS = new Map([
    ["core.sensory-demo", 7],
    ["core.sensory-pressure-demo", 7],
    ["slice2.portrait-interaction", 7],
    ["slice2.portrait-taunt", 7],
    ["slice4.footrub", 3],
    ["slice4.footrub-vision", 3],
    ["slice5.footjob", 5],
    ["slice5.footjob-corruption", 5],
    ["seduction.stroke", 8],
    ["seduction.stroke-corruption", 8],
    ["slice8.advantage-reversal", 7],
    ["slice10.shoesniff", 7],
    ["slice10.shoesniff-max", 7]
  ]);

  const COPY_HELD_IDS = new Set([]);

  // FNV-1a fingerprints follow buildCopyMetadata's stable ID order. They bind
  // editorial approval to the exact shipped schema and text without retaining
  // a second copy of the prose in this policy module.
  const COPY_FINGERPRINTS = Object.freeze({
  "wager.tier-01.win.01": {
    "tier": 1,
    "event": "win",
    "variant": 1,
    "accusationResult": null,
    "winner": "black",
    "fingerprint": "b82c9087"
  },
  "wager.tier-01.loss.01": {
    "tier": 1,
    "event": "loss",
    "variant": 1,
    "accusationResult": null,
    "winner": "red",
    "fingerprint": "7fd78d8f"
  },
  "wager.tier-01.bankruptcy.01": {
    "tier": 1,
    "event": "bankruptcy",
    "variant": 1,
    "accusationResult": null,
    "winner": null,
    "fingerprint": "388cc8be"
  },
  "wager.tier-01.forfeit.01": {
    "tier": 1,
    "event": "forfeit",
    "variant": 1,
    "accusationResult": null,
    "winner": "forfeit",
    "fingerprint": "b9b94c4d"
  },
  "wager.tier-02.accusation.success.01": {
    "tier": 2,
    "event": "accusationFeedback",
    "variant": 1,
    "accusationResult": "success",
    "winner": null,
    "fingerprint": "d6919871"
  },
  "wager.tier-04.bankruptcy.02": {
    "tier": 4,
    "event": "bankruptcy",
    "variant": 2,
    "accusationResult": null,
    "winner": null,
    "fingerprint": "5304fe95"
  },
  "wager.tier-05.win.01": {
    "tier": 5,
    "event": "win",
    "variant": 1,
    "accusationResult": null,
    "winner": "black",
    "fingerprint": "327fc4d2"
  },
  "wager.tier-05.loss.01": {
    "tier": 5,
    "event": "loss",
    "variant": 1,
    "accusationResult": null,
    "winner": "red",
    "fingerprint": "e01d7ad5"
  },
  "wager.tier-05.accusation.success.01": {
    "tier": 5,
    "event": "accusationFeedback",
    "variant": 1,
    "accusationResult": "success",
    "winner": null,
    "fingerprint": "e1165903"
  },
  "wager.tier-05.bankruptcy.01": {
    "tier": 5,
    "event": "bankruptcy",
    "variant": 1,
    "accusationResult": null,
    "winner": null,
    "fingerprint": "dccfa868"
  },
  "wager.tier-05.forfeit.01": {
    "tier": 5,
    "event": "forfeit",
    "variant": 1,
    "accusationResult": null,
    "winner": "forfeit",
    "fingerprint": "cf30e7ea"
  },
  "wager.tier-08.win.01": {
    "tier": 8,
    "event": "win",
    "variant": 1,
    "accusationResult": null,
    "winner": "black",
    "fingerprint": "1eebfcde"
  },
  "wager.tier-09.loss.03": {
    "tier": 9,
    "event": "loss",
    "variant": 3,
    "accusationResult": null,
    "winner": "red",
    "fingerprint": "d8fa0ff7"
  },
  "wager.tier-10.accusation.success.01": {
    "tier": 10,
    "event": "accusationFeedback",
    "variant": 1,
    "accusationResult": "success",
    "winner": null,
    "fingerprint": "97a1e4da"
  },
  "wager.tier-08.bankruptcy.01": {
    "tier": 8,
    "event": "bankruptcy",
    "variant": 1,
    "accusationResult": null,
    "winner": null,
    "fingerprint": "ebe5cef1"
  },
  "wager.tier-08.forfeit.01": {
    "tier": 8,
    "event": "forfeit",
    "variant": 1,
    "accusationResult": null,
    "winner": "forfeit",
    "fingerprint": "c7677d49"
  }
});

  function freezeLineMap(source) {
    const result = {};
    for (const [eventName, lines] of Object.entries(source)) {
      result[eventName] = Object.freeze(lines.slice());
    }
    return Object.freeze(result);
  }

  function tierNumber(tierId) {
    const match = /^tier-(10|[1-9])$/.exec(typeof tierId === "string" ? tierId : "");
    return match ? Number(match[1]) : null;
  }

  function isZhTw(locale) {
    return typeof locale === "string" && locale.toLowerCase() === ZH_TW;
  }

  function stageLines(tier) {
    if (tier >= 1 && tier <= 4) return EARLY_LINES;
    if (tier >= 5 && tier <= 6) return MID_LINES;
    return null;
  }

  // Reuse the reviewed mid-tier impatience line for the dedicated idle beat.
  function playerIdleLine(locale) {
    return "";
  }

  function allowsLegacyLine({ line, eventName, tierId, locale } = {}) {
    if (eventName === "onIdle") return false;
    const replacement = earlyCaptureLine(eventName, tierId, locale);
    if (replacement !== null) return line === replacement;
    const tier = tierNumber(tierId);
    if (tier === null || !isZhTw(locale) || typeof line !== "string" || !line || typeof eventName !== "string") {
      return false;
    }
    if (tier >= 9 && (eventName === "onSelectPiece" || eventName === "onMovePiece")) return false;
    if (tier >= 7) return true;
    const approved = stageLines(tier)?.[eventName];
    return Boolean(approved && approved.includes(line));
  }

  function allowsChestTauntLine({ line, tierId, locale } = {}) {
    const tier = tierNumber(tierId);
    const key = isZhTw(locale) ? "zh-TW" : locale === "en" ? "en" : null;
    return Boolean(
      tier !== null
      && tier >= 5
      && key
      && typeof line === "string"
      && (CHEST_TAUNT_LINES[key].includes(line)
        || CHEST_SOURCE_FINGERPRINTS[key].includes(fingerprint(line)))
    );
  }

  function legacyLines({ eventName, lines, tierId, locale } = {}) {
    if (!Array.isArray(lines)) return Object.freeze([]);
    const replacement = earlyCaptureLine(eventName, tierId, locale);
    if (replacement !== null) return Object.freeze([replacement]);
    const source = lines.filter((line) => typeof line === "string");
    const tier = tierNumber(tierId);
    const reviewed = isZhTw(locale) ? stageLines(tier)?.[eventName] : null;
    const links = LEGACY_SOURCE_FINGERPRINTS[tier <= 4 ? "EARLY_LINES" : "MID_LINES"]?.[eventName];
    const mapped = source.map((line) => {
      const index = reviewed && links ? links.indexOf(fingerprint(line)) : -1;
      return index >= 0 ? reviewed[index] : line;
    });
    const filtered = mapped.filter((line) => allowsLegacyLine({ line, eventName, tierId, locale }));
    return Object.freeze(filtered);
  }

  function copyId(tier, event, variant, accusationResult = null) {
    const paddedTier = String(tier).padStart(2, "0");
    const paddedVariant = String(variant).padStart(2, "0");
    const family = event === "accusationFeedback" ? `accusation.${accusationResult}` : event;
    return `wager.tier-${paddedTier}.${family}.${paddedVariant}`;
  }

  function expectedWinner(event) {
    if (event === "win") return "black";
    if (event === "loss") return "red";
    if (event === "forfeit") return "forfeit";
    return null;
  }

  function buildCopyMetadata() {
    return new Map(Object.entries(COPY_FINGERPRINTS).map(([id, fields]) => [id, Object.freeze({ id, ...fields })]));
  }

  const COPY_METADATA = buildCopyMetadata();

  // Fingerprints bind both languages and the trigger conditions to the selected text.
  const ADDITIONAL_COPY_KEYS = new Set([
    "id", "event", "tiers", "winners", "accusationResult", "cause", "ruleId", "winnings", "text"
  ]);
  const ADDITIONAL_COPY_FINGERPRINTS = new Set(["c269f216","be554388","bb65ce0a","ab436271","fca6a007","ac065c04","5b6f2585","2c83b20c","20242013","c276310a","f94b2eda","24c8b220","ae1887bf","7ed570a8","bb952840","4b80e241","6c009496","db136336","7f206146","8e6af13d","4dfd6fa5","327b04c6","54cf1b26","7c646d25","dc197d84","062a4ea0","afb83899","49fa6cc8","3c42a9d9","c0437f53","5282d0ee","828c71d8","9d7a5f46","96c86aee","aa240520","c1f26337","a377afac","b8cb85de","28ea2f2c","c3ea74b9","dd8ac6e7","0527dd24","406ef6ee","96b37051","dd33fa6f","41f6f460","639c2797","b27fbc39","735f5fe1","9e8d02ba","fe7afce7"]);

  function plainObject(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  }

  function exactKeys(value, expected) {
    if (!plainObject(value)) return false;
    const keys = Object.keys(value).sort();
    return keys.length === expected.length && keys.every((key, index) => key === expected[index]);
  }

  function copyFingerprint(record) {
    const canonical = JSON.stringify([
      record.id,
      record.tierId,
      record.event,
      record.variant,
      record.locale,
      record.text,
      record.conditions.winner,
      record.conditions.accusationResult
    ]);
    return fingerprint(canonical);
  }

  function fingerprint(text) {
    let hash = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      hash = Math.imul(hash ^ text.charCodeAt(index), 16777619) >>> 0;
    }
    return hash.toString(16).padStart(8, "0");
  }

  function allowsAdditionalCopy(record) {
    if (!plainObject(record) || Object.keys(record).some((key) => !ADDITIONAL_COPY_KEYS.has(key))
      || !exactKeys(record.text, ["en", "zh-TW"])) return false;
    const canonical = JSON.stringify([
      record.id, record.event, record.tiers, record.winners, record.accusationResult,
      record.cause, record.ruleId, record.winnings,
      record.text["zh-TW"], record.text.en
    ]);
    return ADDITIONAL_COPY_FINGERPRINTS.has(fingerprint(canonical));
  }

  function validCopyRecord(record, metadata) {
    return exactKeys(record, COPY_RECORD_KEYS)
      && metadata
      && record.id === metadata.id
      && record.tierId === `tier-${metadata.tier}`
      && record.event === metadata.event
      && record.variant === metadata.variant
      && record.locale === "zh-TW"
      && typeof record.text === "string"
      && record.text.length > 0
      && exactKeys(record.conditions, COPY_CONDITION_KEYS)
      && record.conditions.winner === metadata.winner
      && record.conditions.accusationResult === metadata.accusationResult
      && copyFingerprint(record) === metadata.fingerprint;
  }

  function copyDecision(record) {
    if (!plainObject(record) || typeof record.id !== "string") return "unknown";
    const metadata = COPY_METADATA.get(record.id);
    if (!metadata) return "unknown";
    if (!validCopyRecord(record, metadata)) return "invalid";
    return COPY_HELD_IDS.has(record.id) ? "held" : "reviewed";
  }

  function allowsCopy(record) {
    return copyDecision(record) === "reviewed";
  }

  function allowsContent({ tierId, eventId } = {}) {
    const tier = tierNumber(tierId);
    const minimum = CONTENT_EVENT_MIN_TIERS.get(eventId);
    return tier !== null && minimum !== undefined && tier >= minimum;
  }

  function copyGroup(metadata) {
    const base = `tier-${metadata.tier}:${metadata.event}`;
    return metadata.accusationResult ? `${base}:${metadata.accusationResult}` : base;
  }

  function snapshot(records) {
    const source = Array.isArray(records) ? records : [];
    const counts = { reviewed: 0, held: 0, unknown: 0, invalid: 0 };
    const seenKnown = new Set();
    const approvedGroups = new Set();
    const unknownIds = new Set();
    const needsReviewIds = new Set();

    for (const record of source) {
      const decision = copyDecision(record);
      counts[decision] += 1;
      const metadata = plainObject(record) && typeof record.id === "string" ? COPY_METADATA.get(record.id) : null;
      if (metadata && decision !== "invalid") seenKnown.add(record.id);
      if (metadata && decision === "reviewed") approvedGroups.add(copyGroup(metadata));
      if (decision === "unknown") unknownIds.add(plainObject(record) && typeof record.id === "string" ? record.id : "(missing-id)");
      if (decision === "invalid" || decision === "unknown") {
        needsReviewIds.add(plainObject(record) && typeof record.id === "string" ? record.id : "(missing-id)");
      }
    }

    const expectedGroups = new Set([...COPY_METADATA.values()].map(copyGroup));
    const needsCopyGroups = [...expectedGroups].filter((group) => !approvedGroups.has(group)).sort();
    return Object.freeze({
      version: VERSION,
      copy: Object.freeze({
        total: source.length,
        expected: COPY_METADATA.size,
        reviewed: counts.reviewed,
        held: counts.held,
        unknown: counts.unknown,
        invalid: counts.invalid,
        missingKnown: COPY_METADATA.size - seenKnown.size,
        heldIds: Object.freeze([...COPY_HELD_IDS].sort()),
        unknownIds: Object.freeze([...unknownIds].sort()),
        needsReviewIds: Object.freeze([...needsReviewIds].sort())
      }),
      needsCopyGroups: Object.freeze(needsCopyGroups)
    });
  }

  return Object.freeze({
    tierNumber,
    legacyLines,
    allowsLegacyLine,
    playerIdleLine,
    allowsChestTauntLine,
    allowsCopy,
    allowsAdditionalCopy,
    allowsContent,
    allowsServiceLine,
    allowsIntroLine,
    snapshot
  });
});
