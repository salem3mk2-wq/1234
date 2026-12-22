(function attachChessWagerProgression(root, factory) {
  "use strict";

  const fetishItems = typeof module === "object" && module.exports
    ? require("./fetish-item.js") : root.ChessFetishItem;
  const api = factory(root, fetishItems);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessWagerProgression = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createWagerProgressionModule(root, fetishItems) {
  "use strict";

  const STORAGE_KEY = "chess.zixuan.wager.v1";
  const VERSION = 2;
  const LEGACY_VERSION = 1;
  // Keep the saved ledger units. One unit now represents ¥10 in the scaled economy.
  const YUAN_PER_UNIT = 10;
  const START_BALANCE = 10;
  const MIN_STAKE = 5;
  const MAX_STAKE = 1000000000;
  const TIER_MINIMA = Object.freeze([MIN_STAKE, 12, 20, 35, 60, 100, 160, 240, 350, 500]);
  const LEGACY_TIER_MINIMA = Object.freeze([1, 20, 40, 80, 160, 320, 640, 1280, 2560, 5120]);
  const AI_LEVELS = Object.freeze([1, 1, 1, 2, 2, 3, 3, 4, 5, 5]);
  const CHEAT_CHANCES = Object.freeze([0, 0.10, 0.14, 0.18, 0.22, 0.25, 0.30, 0.36, 0.45, 0.50]);
  const STARTING_AROUSAL = Object.freeze([0, 0, 16, 18, 20, 20, 20, 20, 30, 30]);
  const PORTRAIT_TEASE_INTERVALS = Object.freeze([5, 4]);

  const CHEAT_RULES_BY_TIER = Object.freeze([
    Object.freeze([]),
    Object.freeze(["horse-leg"]),
    Object.freeze(["horse-leg"]),
    Object.freeze(["horse-leg", "rook-path"]),
    Object.freeze(["horse-leg", "rook-path", "cannon-screen"]),
    Object.freeze(["horse-leg", "rook-path", "cannon-screen"]),
    Object.freeze(["horse-leg", "rook-path", "cannon-screen"]),
    Object.freeze(["horse-leg", "rook-path", "cannon-screen"]),
    Object.freeze(["horse-leg", "rook-path", "cannon-screen"]),
    Object.freeze(["horse-leg", "rook-path", "cannon-screen"])
  ]);

  const FEATURES_BY_TIER = Object.freeze([
    Object.freeze([]),
    Object.freeze([]),
    Object.freeze(["eventDirector", "visionDebuff"]),
    Object.freeze(["eventDirector", "visionDebuff"]),
    Object.freeze(["eventDirector", "visionDebuff", "pieceNameCorruption"]),
    Object.freeze(["eventDirector", "visionDebuff", "pieceNameCorruption", "switchChess", "aiTimeCheat"]),
    Object.freeze(["eventDirector", "visionDebuff", "pieceNameCorruption", "switchChess", "aiTimeCheat"]),
    Object.freeze(["eventDirector", "visionDebuff", "pieceNameCorruption", "switchChess", "aiTimeCheat", "reviveCheat", "advantageReversal"]),
    Object.freeze(["eventDirector", "visionDebuff", "pieceNameCorruption", "switchChess", "aiTimeCheat", "reviveCheat", "advantageReversal"]),
    Object.freeze(["eventDirector", "visionDebuff", "pieceNameCorruption", "switchChess", "aiTimeCheat", "reviveCheat", "advantageReversal", "accusationBlur", "colorblind"])
  ]);

  const TIERS = Object.freeze(TIER_MINIMA.map((minWager, index) => Object.freeze({
    id: `tier-${index + 1}`,
    minWager,
    aiLevel: AI_LEVELS[index],
    cheatChance: CHEAT_CHANCES[index],
    startingArousal: STARTING_AROUSAL[index],
    portraitTeaseInterval: PORTRAIT_TEASE_INTERVALS[index] || 0,
    cheatRules: CHEAT_RULES_BY_TIER[index],
    features: FEATURES_BY_TIER[index],
    colorblindTurns: index === 9 ? 3 : 0,
    // Legacy metadata name: this now starts a playable reversal, never a result.
    finalDefeatAfterAI: index === 9 ? 8 : 0
  })));
  const TIER_IDS = new Set(TIERS.map((tier) => tier.id));
  const WINNERS = new Set(["red", "black", "draw", "forfeit"]);
  const SERVICE_OFFERS = Object.freeze([
    Object.freeze({ id: "scene-1", costYuan: 500, costUnits: 50, unlock: Object.freeze({ type: "winAtTier", minTier: 2 }), themeItemId: "stockings" }),
    Object.freeze({ id: "scene-2", costYuan: 1000, costUnits: 100, unlock: Object.freeze({ type: "winWithItem", itemId: "stockings" }), themeItemId: "stockings" }),
    Object.freeze({ id: "scene-3", costYuan: 1000, costUnits: 100, unlock: Object.freeze({ type: "winWithItem", itemId: "bra" }), themeItemId: "bra" }),
    Object.freeze({ id: "scene-4", costYuan: 2000, costUnits: 200, unlock: Object.freeze({ type: "winWithItem", itemId: "panties" }), themeItemId: "panties" })
  ]);
  const SERVICE_OFFERS_BY_ID = new Map(SERVICE_OFFERS.map((offer) => [offer.id, offer]));
  const DECLARATION_PHASES = new Set(["typing", "kneel", "stomp", "finale", "complete"]);
  const LEGACY_TRUE_END_STAGES = Object.freeze({
    buildup: 14,
    choice: 14,
    refuse: 3,
    accept: 2,
    "final-match": 1,
    result: 2,
    riding: 8
  });

  function clone(value) {
    if (value === undefined) return undefined;
    return JSON.parse(JSON.stringify(value));
  }

  function safeNonNegativeInteger(value) {
    return Number.isSafeInteger(value) && value >= 0;
  }

  function validStake(value) {
    return Number.isSafeInteger(value) && value > 0 && value <= MAX_STAKE;
  }

  function saveError(status) {
    if (status === "unsupported") return "unsupported-save";
    if (status === "corrupt") return "corrupt-save";
    if (status === "locked") return "locked";
    if (status === "overflow") return "revision-overflow";
    return "storage-unavailable";
  }

  function fetishItemPurchaseStatus(snapshot, itemId) {
    const item = fetishItems.getItem(itemId);
    if (!item) return { ok: false, error: "invalid-item" };
    const status = snapshot?.saveStatus;
    if (status !== "ok" && status !== "conflict") return { ok: false, error: saveError(status) };
    if (snapshot.active) return { ok: false, error: "match-active" };
    if (snapshot.pendingServiceId) return { ok: false, error: "service-already-pending" };
    if (snapshot.pendingFetishItemId) return { ok: false, error: "item-already-pending" };
    if (!snapshot.fetishShopUnlocked) return { ok: false, error: "shop-locked" };
    const priceUnits = item.priceYuan / YUAN_PER_UNIT;
    // Keep one ledger unit available for the existing short all-in wager.
    if (!safeNonNegativeInteger(snapshot.balance) || snapshot.balance <= priceUnits) {
      return { ok: false, error: "insufficient-balance" };
    }
    return { ok: true, priceUnits };
  }

  function tierForWager(amount) {
    if (!validStake(amount)) return null;
    for (let index = TIERS.length - 1; index > 0; index -= 1) {
      if (amount >= TIERS[index].minWager) return TIERS[index];
    }
    return TIERS[0]; // A short all-in also uses the opening tier.
  }

  function legacyTierId(wager) {
    for (let index = LEGACY_TIER_MINIMA.length - 1; index >= 0; index -= 1) {
      if (wager >= LEGACY_TIER_MINIMA[index]) return TIERS[index].id;
    }
    return null;
  }

  function recordedTierMatches(record, version) {
    if (!validStake(record.wager)) return false;
    if ((record.trueEndMatch === true || record.trueEndFinal === true) && record.tierId === "tier-10") return true;
    const versionAtWager = version === LEGACY_VERSION ? version
      : record.stakeVersion === undefined ? VERSION : record.stakeVersion;
    if (versionAtWager === VERSION) return tierForWager(record.wager)?.id === record.tierId;
    return versionAtWager === LEGACY_VERSION && legacyTierId(record.wager) === record.tierId;
  }

  // Only bankruptcy creates this beat; existing in-progress saves keep their cash.
  function returnVisitLines(visit) {
    return [
      { kind: "narration", "zh-TW": "這次，多帶了一點錢來。｜……照她說的。", en: "This time I brought a little more money. | ...Just like she said." },
      visit === 2
        ? { kind: "dialogue", "zh-TW": "……又是你。｜錢，帶夠了嗎？", en: "...You again. | Did you bring enough this time?" }
        : { kind: "dialogue", "zh-TW": "坐吧。｜……老位子。", en: "Sit. | ...Your usual seat." }
    ];
  }

  function initialEnvelope() {
    return {
      version: VERSION,
      revision: 0,
      introSeen: false,
      strokeIntroShown: false,
      shopIntroShown: false,
      returnVisitBeat: null,
      fetishShopUnlocked: false,
      balance: START_BALANCE,
      opponentWinnings: 0,
      totalLost: 0,
      totalWon: 0,
      bailouts: 0,
      runNumber: 1, runStartedAt: null,
      lastRun: null,
      active: null,
      lastResult: null,
      serviceProgress: { unlockedOfferIds: [], seenSceneIds: [], rotation: initialRotation() },
      declaration: null,
      pacing: { games: 0, played: [], wins: 0 },
      runSpend: [], runGames: 0, runHistoryComplete: true, itemSpend: 0, archivedItemSpend: 0,
      bankruptcyOutfit: "uniform", ending: null, trueEndSeen: false, trueEndOffer: false, trueEndClimax: null, archivedOpponentWinnings: 0
    };
  }

  function validActive(value, version) {
    if (value === null) return true;
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    if (typeof value.id !== "string" || !value.id || value.id.length > 200) return false;
    if (!TIER_IDS.has(value.tierId) || !recordedTierMatches(value, version)) return false;
    const serviceOffer = value.serviceId === undefined ? null : SERVICE_OFFERS_BY_ID.get(value.serviceId);
    return safeNonNegativeInteger(value.startedAt)
      && (value.trueEndFinal === undefined || value.trueEndFinal === true)
      && (value.trueEndMatch === undefined || value.trueEndMatch === true)
      && (value.lapsedTrueEndOffer === undefined || value.lapsedTrueEndOffer === true)
      && (value.openingGame === undefined || ([1, 2].includes(value.openingGame)
        && ["tier-1", "tier-2"].includes(value.tierId) && value.serviceId === undefined))
      && (value.lapsedOfferId === undefined || SERVICE_OFFERS_BY_ID.has(value.lapsedOfferId))
      && (value.inviteBeforeStart === undefined || validRotation(value.inviteBeforeStart))
      && (value.fetishItemId === undefined || Boolean(fetishItems.getItem(value.fetishItemId)))
      && (value.serviceId === undefined
        ? value.themeItemId === undefined
        : Boolean(serviceOffer) && value.themeItemId === serviceOffer.themeItemId && value.fetishItemId === serviceOffer.themeItemId);
  }

  function validLastResult(value, version) {
    if (value === null) return true;
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    if (typeof value.matchId !== "string"
      || !value.matchId
      || value.matchId.length > 200
      || !WINNERS.has(value.winner)
      || !TIER_IDS.has(value.tierId)
      || !recordedTierMatches(value, version)
      || !safeNonNegativeInteger(value.payout)
      || !Number.isSafeInteger(value.net)
      || !safeNonNegativeInteger(value.settledAt)) return false;
    if (value.trueEndFinal !== undefined && value.trueEndFinal !== true) return false;
    if (value.trueEndMatch !== undefined && value.trueEndMatch !== true) return false;
    const expectedPayout = value.trueEndFinal ? 0 : (value.winner === "red" ? value.wager * 2 : value.winner === "draw" ? value.wager : 0);
    const expectedNet = value.trueEndFinal ? -value.wager : (value.winner === "red" ? value.wager : value.winner === "draw" ? 0 : -value.wager);
    return Number.isSafeInteger(expectedPayout)
      && Number.isSafeInteger(expectedNet)
      && value.payout === expectedPayout
      && value.net === expectedNet
      && (value.serviceId === undefined || SERVICE_OFFERS_BY_ID.has(value.serviceId));
  }

  function validTrueEndClimax(value) {
    if (value === undefined || value === null) return true;
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    if (typeof value.matchId !== "string" || !value.matchId || value.matchId.length > 200) return false;
    if (value.phase === "climax") return value.index === 0;
    if (value.phase === "after") return value.index === 0 || value.index === 1;
    return false;
  }

  function validIdList(value) {
    return Array.isArray(value) && value.length <= SERVICE_OFFERS.length
      && new Set(value).size === value.length && value.every((id) => SERVICE_OFFERS_BY_ID.has(id));
  }

  // unlockedOfferIds = every service ever earned (history); offerId = the one-time offer
  // currently on the table (at most one, earned by the last win, gone once a match starts).
  function initialRotation(acceptedIds = []) {
    return { offeredIds: [], acceptedIds: [...acceptedIds], declines: {}, lastDeclinedId: "", shownOfferId: "" };
  }

  function validRotation(value) {
    return value && validIdList(value.offeredIds) && validIdList(value.acceptedIds)
      && value.declines && typeof value.declines === "object" && !Array.isArray(value.declines)
      && Object.entries(value.declines).every(([id, count]) => SERVICE_OFFERS_BY_ID.has(id) && Number.isInteger(count) && count >= 0 && count <= 2)
      && [value.lastDeclinedId, value.shownOfferId].every(id => id === "" || SERVICE_OFFERS_BY_ID.has(id));
  }

  // Oldest offer first; acceptance history breaks ties between never-offered types.
  function chooseServiceOffer(ids, balance, rotation) {
    return SERVICE_OFFERS.filter(offer => ids.includes(offer.id) && balance >= offer.costUnits
      && (rotation.declines[offer.id] || 0) < 2
      && !(offer.id === rotation.lastDeclinedId && rotation.offeredIds.at(-1) === offer.id))
      .sort((a, b) => rotation.offeredIds.indexOf(a.id) - rotation.offeredIds.indexOf(b.id)
        || Number(rotation.acceptedIds.includes(a.id)) - Number(rotation.acceptedIds.includes(b.id)))[0];
  }

  function validServiceProgress(value) {
    return value === undefined || (value && typeof value === "object" && !Array.isArray(value)
      && validIdList(value.unlockedOfferIds) && validIdList(value.seenSceneIds)
      && (value.rotation === undefined || validRotation(value.rotation))
      && value.seenSceneIds.every((id) => value.unlockedOfferIds.includes(id))
      && (value.offerId === undefined || (SERVICE_OFFERS_BY_ID.has(value.offerId) && value.unlockedOfferIds.includes(value.offerId))));
  }

  function validDeclaration(value) {
    if (value === undefined || value === null) return true;
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    if (!new Set(["pending", "completed"]).has(value.status)
      || !Number.isSafeInteger(value.stepIndex) || value.stepIndex < 0 || value.stepIndex > 100
      || !DECLARATION_PHASES.has(value.phase)
      || (value.kneelState !== undefined && !["awaiting", "knelt"].includes(value.kneelState))) return false;
    return value.status !== "completed" || value.phase === "complete";
  }

  function validateEnvelope(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return { ok: false, error: "corrupt-save" };
    if (!Number.isSafeInteger(value.version)) return { ok: false, error: "corrupt-save" };
    if (value.version > VERSION) return { ok: false, error: "unsupported-save" };
    if (value.version !== VERSION && value.version !== LEGACY_VERSION) return { ok: false, error: "corrupt-save" };
    if (value.returnVisitBeat != null && (![0, 1].includes(value.returnVisitBeat) || !(value.runNumber >= 2) || value.active || value.balance === 0)) return { ok: false, error: "corrupt-save" };
    for (const key of ["strokeIntroShown", "shopIntroShown"]) {
      if (value[key] !== undefined && typeof value[key] !== "boolean") return { ok: false, error: "corrupt-save" };
    }
    if (value.introSeen !== undefined && typeof value.introSeen !== "boolean") return { ok: false, error: "corrupt-save" };
    if (value.fetishShopUnlocked !== undefined && typeof value.fetishShopUnlocked !== "boolean") return { ok: false, error: "corrupt-save" };
    if (value.trueEndSeen !== undefined && typeof value.trueEndSeen !== "boolean") return { ok: false, error: "corrupt-save" };
    if (value.trueEndOffer !== undefined && typeof value.trueEndOffer !== "boolean") return { ok: false, error: "corrupt-save" };
    if (value.bankruptcyOutfit !== undefined && !["uniform", "lingerie"].includes(value.bankruptcyOutfit)) return { ok: false, error: "corrupt-save" };
    if (!validTrueEndClimax(value.trueEndClimax)) return { ok: false, error: "corrupt-save" };
    if (value.archivedOpponentWinnings !== undefined && !safeNonNegativeInteger(value.archivedOpponentWinnings)) return { ok: false, error: "corrupt-save" };
    if (value.pacing !== undefined && (!value.pacing || !safeNonNegativeInteger(value.pacing.games)
      || value.pacing.games > 2
      || !safeNonNegativeInteger(value.pacing.wins) || !Array.isArray(value.pacing.played)
      || value.pacing.played.length > 2 || new Set(value.pacing.played).size !== value.pacing.played.length
      || value.pacing.played.some(n => n !== 1 && n !== 2))) return { ok: false, error: "corrupt-save" };
    if (value.ending != null) {
      if (!value.ending || !["bad", "true"].includes(value.ending.kind) || typeof value.ending.card !== "boolean"
        || !safeNonNegativeInteger(value.ending.index)) return { ok: false, error: "corrupt-save" };
      if (value.ending.kind === "bad") {
        if (value.ending.index > 4 || (!value.ending.card && value.ending.index === 4)) return { ok: false, error: "corrupt-save" };
      } else if (value.ending.stage !== undefined) {
        const limit = LEGACY_TRUE_END_STAGES[value.ending.stage];
        if (!limit || value.ending.index >= limit) return { ok: false, error: "corrupt-save" };
        if (value.ending.outcome !== undefined && !["win", "lose"].includes(value.ending.outcome)) return { ok: false, error: "corrupt-save" };
      } else if (value.ending.index > 7 || (!value.ending.card && value.ending.index === 7)) {
        return { ok: false, error: "corrupt-save" };
      }
    }
    if (value.runHistoryComplete !== undefined && typeof value.runHistoryComplete !== "boolean") return { ok: false, error: "corrupt-save" };
    if (value.runStartedAt != null && (!safeNonNegativeInteger(value.runStartedAt) || value.runStartedAt > 8640000000000000)) return { ok: false, error: "corrupt-save" };
    for (const key of ["runGames", "itemSpend", "archivedItemSpend"]) {
      if (value[key] !== undefined && !safeNonNegativeInteger(value[key])) return { ok: false, error: "corrupt-save" };
    }
    if (value.runSpend !== undefined && (!Array.isArray(value.runSpend) || value.runSpend.some(row =>
      !row || !["game", "service", "item"].includes(row.kind) || !safeNonNegativeInteger(row.amount)
      || !safeNonNegativeInteger(row.game) || typeof row.id !== "string"))) return { ok: false, error: "corrupt-save" };
    if (value.ending) {
      for (const key of ["at", "game", "amount"]) {
        if (value.ending[key] !== undefined && !safeNonNegativeInteger(value.ending[key])) return { ok: false, error: "corrupt-save" };
      }
    }
    const counters = ["revision", "balance", "opponentWinnings", "totalLost", "totalWon", "bailouts"];
    if (counters.some((key) => !safeNonNegativeInteger(value[key]))) return { ok: false, error: "corrupt-save" };
    if (value.runNumber !== undefined && (!Number.isSafeInteger(value.runNumber) || value.runNumber < 1)) return { ok: false, error: "corrupt-save" };
    if (!validActive(value.active, value.version) || !validLastResult(value.lastResult, value.version)) return { ok: false, error: "corrupt-save" };
    if (value.pendingFetishItemId !== undefined && (value.active || !fetishItems.getItem(value.pendingFetishItemId))) {
      return { ok: false, error: "corrupt-save" };
    }
    if (!validServiceProgress(value.serviceProgress) || !validDeclaration(value.declaration)) {
      return { ok: false, error: "corrupt-save" };
    }
    if (value.pendingServiceId !== undefined && (value.active || value.pendingFetishItemId
      || !SERVICE_OFFERS_BY_ID.has(value.pendingServiceId)
      || !value.serviceProgress?.unlockedOfferIds.includes(value.pendingServiceId))) {
      return { ok: false, error: "corrupt-save" };
    }
    return { ok: true };
  }

  function normalizeOptionalFields(value) {
    const progress = value.serviceProgress || { unlockedOfferIds: [], seenSceneIds: [] };
    const serviceProgress = { ...progress, rotation: progress.rotation || initialRotation(progress.seenSceneIds) };
    const declaration = value.declaration === undefined && value.balance === 0 && !value.active && value.ending?.kind !== "true"
      ? { status: "pending", stepIndex: 0, phase: "typing" }
      : value.declaration === undefined ? null : value.declaration;
    // Old saves retain only current/last match and the last archived run. Use every
    // surviving progression/item record; cash alone is not evidence of reaching a tier.
    const records = [value.active, value.lastResult, value.lastRun?.lastResult];
    const reachedTierFive = records.some(record => record && TIER_IDS.has(record.tierId)
      && Number(record.tierId.slice(5)) >= 5);
    const ownedItem = Boolean(value.pendingFetishItemId || records.some(record => record?.fetishItemId)
      || serviceProgress.unlockedOfferIds.some(id => SERVICE_OFFERS_BY_ID.get(id)?.unlock.type === "winWithItem"));
    const fetishShopUnlocked = value.fetishShopUnlocked === true || reachedTierFive || ownedItem;
    return { ...value, serviceProgress, declaration, fetishShopUnlocked,
      strokeIntroShown: value.strokeIntroShown === true, shopIntroShown: value.shopIntroShown === true,
      bankruptcyOutfit: value.bankruptcyOutfit || (value.lastResult?.trueEndMatch && value.balance === 0 ? "lingerie" : "uniform"),
      runStartedAt: value.runStartedAt == null ? (value.ending && value.ending.at != null ? value.ending.at : null) : value.runStartedAt,
      runSpend: value.runSpend || [], runGames: value.runGames || 0, runHistoryComplete: value.runHistoryComplete === true,
      itemSpend: value.itemSpend || 0, archivedItemSpend: value.archivedItemSpend || 0,
      pacing: value.pacing || { games: 0, played: [], wins: 0 },
      ending: value.ending && value.ending.kind === "true" ? null : (value.ending || null),
      trueEndSeen: value.trueEndSeen === true,
      trueEndOffer: value.trueEndOffer === true,
      trueEndClimax: value.trueEndClimax ? clone(value.trueEndClimax) : null,
      archivedOpponentWinnings: value.archivedOpponentWinnings === undefined
        ? (value.lastRun && safeNonNegativeInteger(value.lastRun.opponentWinnings) ? value.lastRun.opponentWinnings : 0)
        : value.archivedOpponentWinnings };
  }

  function migrateLegacyEnvelope(value) {
    const next = { ...value, version: VERSION };
    if (next.active) next.active = { ...next.active, stakeVersion: LEGACY_VERSION };
    if (next.lastResult) next.lastResult = { ...next.lastResult, stakeVersion: LEGACY_VERSION };
    const archived = next.lastRun?.lastResult;
    if (archived && typeof archived === "object" && !Array.isArray(archived)) {
      next.lastRun = { ...next.lastRun, lastResult: { ...archived, stakeVersion: LEGACY_VERSION } };
    }
    return next;
  }

  function parseEnvelope(raw) {
    try {
      const value = JSON.parse(raw);
      const validation = validateEnvelope(value);
      if (!validation.ok) return validation;
      const migrated = value.version === LEGACY_VERSION ? migrateLegacyEnvelope(value) : value;
      const normalized = normalizeOptionalFields(migrated);
      return { ok: true, value: normalized };
    } catch (_error) {
      return { ok: false, error: "corrupt-save" };
    }
  }

  function defaultStorage() {
    try {
      return root && root.localStorage ? root.localStorage : null;
    } catch (_error) {
      return null;
    }
  }

  function createController(options = {}) {
    const storage = Object.prototype.hasOwnProperty.call(options, "storage") ? options.storage : defaultStorage();
    const now = typeof options.now === "function" ? options.now : Date.now;
    let sequence = 0;
    const idFactory = typeof options.idFactory === "function"
      ? options.idFactory
      : () => {
        sequence += 1;
        const cryptoId = root && root.crypto && typeof root.crypto.randomUUID === "function"
          ? root.crypto.randomUUID()
          : `${now()}-${sequence}`;
        return cryptoId;
      };

    let envelope = initialEnvelope();
    let rawSnapshot = null;
    let saveStatus = "unavailable";

    function storageReady() {
      return Boolean(storage && typeof storage.getItem === "function" && typeof storage.setItem === "function");
    }

    function readRaw() {
      if (!storageReady()) return { ok: false, error: "storage-unavailable" };
      try {
        return { ok: true, raw: storage.getItem(STORAGE_KEY) };
      } catch (_error) {
        return { ok: false, error: "storage-unavailable" };
      }
    }

    function applyReadFailure(error) {
      saveStatus = error === "unsupported-save" ? "unsupported" : error === "corrupt-save" ? "corrupt" : "unavailable";
      return { ok: false, error };
    }

    function loadExisting() {
      const read = readRaw();
      if (!read.ok) return applyReadFailure(read.error);
      if (read.raw === null) {
        const candidate = { ...initialEnvelope(), runStartedAt: timestamp() };
        const serialized = JSON.stringify(candidate);
        try {
          // A second read narrows the create race. True atomicity requires Web Locks
          // or a transactional store at the UI integration boundary.
          const current = storage.getItem(STORAGE_KEY);
          if (current !== null) {
            const parsedCurrent = parseEnvelope(current);
            if (!parsedCurrent.ok) return applyReadFailure(parsedCurrent.error);
            envelope = parsedCurrent.value;
            rawSnapshot = current;
            saveStatus = "ok";
            return { ok: true };
          }
          storage.setItem(STORAGE_KEY, serialized);
          envelope = candidate;
          rawSnapshot = serialized;
          saveStatus = "ok";
          return { ok: true };
        } catch (_error) {
          return applyReadFailure("storage-unavailable");
        }
      }
      const parsed = parseEnvelope(read.raw);
      if (!parsed.ok) return applyReadFailure(parsed.error);
      envelope = parsed.value;
      rawSnapshot = read.raw;
      saveStatus = "ok";
      return { ok: true };
    }

    function reloadAfterConflict(raw) {
      const parsed = parseEnvelope(raw);
      if (parsed.ok) {
        envelope = parsed.value;
        rawSnapshot = raw;
        saveStatus = "conflict";
        return { ok: false, error: "stale-revision" };
      }
      return applyReadFailure(parsed.error);
    }

    function commit(changes) {
      if (saveStatus !== "ok" && saveStatus !== "conflict") {
        return { ok: false, error: saveError(saveStatus) };
      }
      const read = readRaw();
      if (!read.ok) return applyReadFailure(read.error);
      if (read.raw === null) return reloadAfterConflict(JSON.stringify(initialEnvelope()));
      const persisted = parseEnvelope(read.raw);
      if (!persisted.ok) return applyReadFailure(persisted.error);
      if (read.raw !== rawSnapshot || persisted.value.revision !== envelope.revision) {
        return reloadAfterConflict(read.raw);
      }
      if (envelope.revision >= Number.MAX_SAFE_INTEGER) {
        saveStatus = "overflow";
        return { ok: false, error: "revision-overflow" };
      }
      const next = { ...envelope, ...changes, version: VERSION, revision: envelope.revision + 1 };
      if (next.runStartedAt == null && next.ending && next.ending.at != null) next.runStartedAt = next.ending.at;
      const validation = validateEnvelope(next);
      if (!validation.ok) return { ok: false, error: validation.error };
      const serialized = JSON.stringify(next);
      try {
        storage.setItem(STORAGE_KEY, serialized);
        envelope = next;
        rawSnapshot = serialized;
        const confirmed = storage.getItem(STORAGE_KEY);
        if (confirmed !== serialized) return reloadAfterConflict(confirmed);
        saveStatus = "ok";
        return { ok: true };
      } catch (_error) {
        saveStatus = "unavailable";
        return { ok: false, error: "storage-unavailable" };
      }
    }

    function snapshot() {
      return clone({ ...envelope, runNumber: envelope.runNumber || 1, runOver: envelope.balance === 0 && !envelope.active, saveStatus });
    }

    function needsIntro() {
      return saveStatus === "ok" && !envelope.introSeen && !envelope.active
        && !envelope.lastResult && !envelope.lastRun && (envelope.runNumber || 1) === 1
        && !envelope.totalWon && !envelope.totalLost && !envelope.bailouts
        && !envelope.pendingServiceId && !envelope.serviceProgress.unlockedOfferIds.length;
    }

    function advanceReturnVisit(finish = false) {
      if (envelope.returnVisitBeat == null) return { ok: false, error: "no-return-visit" };
      return commit({ returnVisitBeat: finish || envelope.returnVisitBeat === 1 ? null : 1 });
    }

    function markUnlockIntroShown(kind) {
      const key = kind === "stroke" ? "strokeIntroShown" : kind === "shop" ? "shopIntroShown" : "";
      if (!key) return { ok: false, error: "invalid-intro" };
      return envelope[key] ? { ok: true, duplicate: true } : commit({ [key]: true });
    }

    function markIntroSeen() {
      return envelope.introSeen ? { ok: true, duplicate: true } : commit({ introSeen: true });
    }

/* release:test-mutators-0 */
    // QA shortcut: mark every service as earned and put one offer on the table.
    // Refused mid-match; an accepted offer for a different service is dropped so the pending
    // service and the offer on the table never disagree.
/* release:test-mutators-1 */
    function makeMatchId() {
      let value;
      try {
        value = idFactory("match");
      } catch (_error) {
        return null;
      }
      return typeof value === "string" && value.length > 0 && value.length <= 200 ? value : null;
    }

    function timestamp() {
      let value;
      try {
        value = now();
      } catch (_error) {
        return null;
      }
      return safeNonNegativeInteger(value) ? value : null;
    }

/* release:test-mutators-2 */
    function purchaseFetishItem(itemId) {
      const status = fetishItemPurchaseStatus({ ...envelope, saveStatus }, itemId);
      if (!status.ok) return status;
      if (!safeNonNegativeInteger(envelope.itemSpend + status.priceUnits)) return { ok: false, error: "overflow" };
      const committed = commit({ balance: envelope.balance - status.priceUnits, pendingFetishItemId: itemId,
        itemSpend: envelope.itemSpend + status.priceUnits,
        runSpend: [...envelope.runSpend, { kind: "item", id: itemId, game: 0, amount: status.priceUnits }] });
      return committed.ok ? { ok: true, itemId } : committed;
    }

    // A repeat request creates the same pending offer; begin() remains the only debit.
    function requestSeenService(serviceId) {
      const offer = SERVICE_OFFERS_BY_ID.get(serviceId);
      if (!offer || !envelope.serviceProgress.seenSceneIds.includes(serviceId)) return { ok: false, error: "service-unseen" };
      if (envelope.active) return { ok: false, error: "match-active" };
      if (envelope.pendingFetishItemId) return { ok: false, error: "item-already-pending" };
      if (envelope.balance < offer.costUnits) return { ok: false, error: "insufficient-balance" };
      const committed = commit({ pendingServiceId: serviceId,
        serviceProgress: { ...envelope.serviceProgress, offerId: serviceId,
          rotation: { ...envelope.serviceProgress.rotation,
            acceptedIds: [...new Set([...envelope.serviceProgress.rotation.acceptedIds, serviceId])] } } });
      return committed.ok ? { ok: true, serviceId } : committed;
    }

    function markServiceOffered(serviceId) {
      const progress = envelope.serviceProgress, rotation = progress.rotation;
      if (envelope.active || envelope.pendingFetishItemId || progress.offerId !== serviceId) return { ok: false, error: "service-locked" };
      if (rotation.shownOfferId === serviceId) return { ok: true, duplicate: true };
      return commit({ serviceProgress: { ...progress, rotation: { ...rotation,
        offeredIds: [...rotation.offeredIds.filter(id => id !== serviceId), serviceId], shownOfferId: serviceId } } });
    }

    function selectService(serviceId) {
      const offer = SERVICE_OFFERS_BY_ID.get(serviceId);
      if (!offer) return { ok: false, error: "invalid-service" };
      if (envelope.active) return { ok: false, error: "match-active" };
      if (envelope.pendingFetishItemId) return { ok: false, error: "item-already-pending" };
      if (!envelope.serviceProgress.unlockedOfferIds.includes(serviceId)
        || (envelope.serviceProgress.offerId !== serviceId && envelope.pendingServiceId !== serviceId)) return { ok: false, error: "service-locked" };
      const rotation = envelope.serviceProgress.rotation;
      const committed = commit({ pendingServiceId: serviceId, serviceProgress: { ...envelope.serviceProgress,
        rotation: { ...rotation, acceptedIds: [...new Set([...rotation.acceptedIds, serviceId])] } } });
      return committed.ok ? { ok: true, serviceId, minimumWager: offer.costUnits } : committed;
    }

    // Declining (or backing out after accepting) spends the one-time offer.
    function cancelPendingService() {
      if (envelope.active) return { ok: false, error: "match-active" };
      if (!envelope.pendingServiceId && !envelope.serviceProgress.offerId) return { ok: true, cancelled: false };
      const { offerId: _spent, ...serviceProgress } = envelope.serviceProgress;
      serviceProgress.rotation = { ...serviceProgress.rotation, shownOfferId: "" };
      const committed = commit({ pendingServiceId: undefined, serviceProgress });
      return committed.ok ? { ok: true, cancelled: true } : committed;
    }

    function begin(wager, options = {}) {
      const trueEndMatch = options && options.trueEndMatch === true;
      if (!validStake(wager)) return { ok: false, error: "invalid-wager" };
      if (envelope.active) return { ok: false, error: "match-active" };
      if (wager > envelope.balance) return { ok: false, error: "insufficient-balance" };
      if (trueEndMatch && wager !== envelope.balance) return { ok: false, error: "invalid-wager" };
      if (!trueEndMatch && wager < MIN_STAKE && wager !== envelope.balance) return { ok: false, error: "invalid-wager" };
      const pendingService = !trueEndMatch && envelope.pendingServiceId && SERVICE_OFFERS_BY_ID.get(envelope.pendingServiceId);
      if (pendingService && wager < pendingService.costUnits) {
        return { ok: false, error: "service-minimum-wager", minimumWager: pendingService.costUnits, serviceId: pendingService.id };
      }
      if (!safeNonNegativeInteger(envelope.runGames + 1)) return { ok: false, error: "overflow" };
      const tier = trueEndMatch ? TIERS[9] : tierForWager(wager);
      const id = makeMatchId();
      const startedAt = timestamp();
      if (!tier || !id || startedAt === null) return { ok: false, error: "invalid-runtime-value" };
      const fetishItemId = trueEndMatch ? undefined : envelope.pendingFetishItemId;
      const activeItemId = pendingService ? pendingService.themeItemId : fetishItemId;
      // Starting a match lapses the one-time offer; remember it so a start that never happens can return it.
      const { offerId: lapsedOfferId, ...serviceProgress } = envelope.serviceProgress;
      const beforeRotation = serviceProgress.rotation;
      const declined = !trueEndMatch && !pendingService && lapsedOfferId && beforeRotation.shownOfferId === lapsedOfferId;
      serviceProgress.rotation = { ...beforeRotation, shownOfferId: "",
        ...(declined && { lastDeclinedId: lapsedOfferId,
          declines: { ...beforeRotation.declines, [lapsedOfferId]: Math.min(2, (beforeRotation.declines[lapsedOfferId] || 0) + 1) } }) };
      const openingGame = !trueEndMatch && TIERS.indexOf(tier) < 2 && envelope.pacing.games < 2 ? envelope.pacing.games + 1 : 0;
      const lapsedTrueEndOffer = Boolean(envelope.trueEndOffer);
      const match = { id, wager, gameNumber: envelope.runGames + 1, tierId: tier.id, startedAt,
        ...(trueEndMatch && { trueEndMatch: true }),
        ...(lapsedTrueEndOffer && { lapsedTrueEndOffer: true }),
        ...(openingGame && { openingGame }), ...(activeItemId && { fetishItemId: activeItemId }),
        ...(pendingService && { serviceId: pendingService.id, themeItemId: pendingService.themeItemId }),
        ...(!trueEndMatch && lapsedOfferId && { lapsedOfferId, inviteBeforeStart: clone(beforeRotation) }) };
      const nextChanges = { bankruptcyOutfit: "uniform", returnVisitBeat: null, balance: envelope.balance - wager, active: match, runGames: envelope.runGames + 1,
        pacing: { ...envelope.pacing, games: envelope.pacing.games + (openingGame ? 1 : 0) },
        fetishShopUnlocked: envelope.fetishShopUnlocked || TIERS.indexOf(tier) >= 4,
        pendingFetishItemId: undefined, pendingServiceId: undefined, serviceProgress,
        trueEndOffer: false, trueEndClimax: null };
      const committed = commit(nextChanges);
      return committed.ok ? { ok: true, match: clone(match) } : committed;
    }

    function settlementFor(active, winner) {
      const payout = winner === "red" ? active.wager * 2 : winner === "draw" ? active.wager : 0;
      const net = winner === "red" ? active.wager : winner === "draw" ? 0 : -active.wager;
      const balance = envelope.balance + payout;
      const forfeited = winner === "black" || winner === "forfeit" ? active.wager : 0;
      const opponentWinnings = envelope.opponentWinnings + forfeited;
      const totalLost = envelope.totalLost + forfeited;
      const totalWon = envelope.totalWon + (winner === "red" ? active.wager : 0);
      if (![payout, balance, opponentWinnings, totalLost, totalWon].every(safeNonNegativeInteger)) return null;
      const settledAt = timestamp();
      if (settledAt === null) return null;
      return {
        changes: { balance, opponentWinnings, totalLost, totalWon, active: null,
          ...(balance === 0 && { declaration: { status: "pending", stepIndex: 0, phase: "typing" } }) },
        result: {
          matchId: active.id,
          winner,
          wager: active.wager,
          tierId: active.tierId,
          ...(active.trueEndMatch && { trueEndMatch: true }),
          ...(active.serviceId && { serviceId: active.serviceId }),
          ...(active.stakeVersion === LEGACY_VERSION && { stakeVersion: LEGACY_VERSION }),
          payout,
          net,
          settledAt
        }
      };
    }

    function settleMatch(winner, matchId, restoreItem = false) {
      if (!WINNERS.has(winner)) return { ok: false, error: "invalid-winner" };
      if (!envelope.active) {
        if (envelope.lastResult && (!matchId || envelope.lastResult.matchId === matchId)) {
          return { ok: true, result: clone(envelope.lastResult), duplicate: true };
        }
        return { ok: false, error: "no-active-match" };
      }
      if (matchId && matchId !== envelope.active.id) return { ok: false, error: "match-mismatch" };
      const effectiveWinner = envelope.active.trueEndMatch && !restoreItem && (winner === "red" || winner === "draw")
        ? "black" : winner;
      const settlement = settlementFor(envelope.active, effectiveWinner);
      if (!settlement) return { ok: false, error: "overflow" };
      settlement.changes.bankruptcyOutfit = envelope.active.trueEndMatch && !restoreItem ? "lingerie" : "uniform";
      if (restoreItem && envelope.active.openingGame && !envelope.pacing.played.includes(envelope.active.openingGame)) {
        settlement.changes.pacing = { ...envelope.pacing, games: Math.max(0, envelope.pacing.games - 1) };
      }
      if (envelope.active.trueEndMatch && !restoreItem) {
        settlement.changes.trueEndOffer = false;
        settlement.changes.trueEndClimax = { matchId: envelope.active.id, phase: "climax", index: 0 };
      } else if (effectiveWinner === "red") {
        settlement.changes.pacing = { ...envelope.pacing, wins: envelope.pacing.wins + 1 };
        const tierNumber = Number.parseInt(envelope.active.tierId.slice(5), 10);
        if (tierNumber >= 8) {
          settlement.changes.trueEndOffer = true;
        }
      }
      // Wins unlock eligible services; invitations rotate only among earned, affordable types.
      // A Tier 8+ win prioritizes the TRUE END invitation over any service invite.
      if (effectiveWinner === "red" && !envelope.active.serviceId && !envelope.active.trueEndMatch) {
        const tierNumber = Number.parseInt(envelope.active.tierId.slice(5), 10);
        const progress = envelope.serviceProgress;
        const unlocked = new Set(progress.unlockedOfferIds);
        const itemOffer = SERVICE_OFFERS.find(offer => offer.unlock.type === "winWithItem" && envelope.active.fetishItemId === offer.unlock.itemId);
        const tierOffer = SERVICE_OFFERS.find(offer => offer.unlock.type === "winAtTier"
          && (tierNumber >= offer.unlock.minTier || (envelope.pacing.wins + 1 >= 3 && !unlocked.has(offer.id))));
        const earned = itemOffer || tierOffer;
        if (earned && settlement.changes.balance >= earned.costUnits) unlocked.add(earned.id);
        const ids = SERVICE_OFFERS.map(offer => offer.id).filter(id => unlocked.has(id));
        const next = tierNumber >= 8 ? null : (earned && chooseServiceOffer(ids, settlement.changes.balance, progress.rotation));
        settlement.changes.serviceProgress = { ...progress, unlockedOfferIds: ids,
          offerId: next ? next.id : undefined };
      } else if (effectiveWinner === "red" && envelope.active.serviceId && Number.parseInt(envelope.active.tierId.slice(5), 10) >= 8) {
        settlement.changes.serviceProgress = { ...envelope.serviceProgress, offerId: undefined };
      }
      if (restoreItem && (envelope.active.lapsedTrueEndOffer || envelope.active.trueEndMatch)) {
        settlement.changes.trueEndOffer = true;
      }
      if (restoreItem && envelope.active.serviceId) {
        settlement.changes.pendingServiceId = envelope.active.serviceId;
        settlement.changes.serviceProgress = { ...(settlement.changes.serviceProgress || envelope.serviceProgress), offerId: envelope.active.serviceId };
      }
      else if (restoreItem) {
        settlement.changes.pendingFetishItemId = envelope.active.fetishItemId;
        // A match that never started gives back the offer it lapsed.
        const lapsed = envelope.active.lapsedOfferId;
        if (lapsed && envelope.serviceProgress.unlockedOfferIds.includes(lapsed)) {
          settlement.changes.serviceProgress = { ...(settlement.changes.serviceProgress || envelope.serviceProgress), offerId: lapsed };
        }
      }
      if (restoreItem && envelope.active.inviteBeforeStart) {
        settlement.changes.serviceProgress = { ...(settlement.changes.serviceProgress || envelope.serviceProgress),
          rotation: envelope.active.inviteBeforeStart };
      }
      if (restoreItem) settlement.changes.runGames = Math.max(0, envelope.runGames - 1);
      if (effectiveWinner === "black" || effectiveWinner === "forfeit") {
        const active = envelope.active, game = active.gameNumber || envelope.runGames;
        const service = active.serviceId && SERVICE_OFFERS_BY_ID.get(active.serviceId);
        // Service cost is contained in the lost stake, never a second debit.
        const cost = service ? Math.min(service.costUnits, active.wager) : 0;
        const rows = [{ kind: "game", id: cost ? "service-stake" : "", game, amount: active.wager - cost }];
        if (service) rows.push({ kind: "service", id: service.id, game, amount: cost });
        settlement.changes.runSpend = [...envelope.runSpend, ...rows];
      }
      if (settlement.changes.ending) settlement.changes.ending = { ...settlement.changes.ending,
        at: settlement.result.settledAt, game: envelope.active.gameNumber || envelope.runGames, amount: envelope.active.wager };
      const committed = commit({ ...settlement.changes, lastResult: settlement.result });
      return committed.ok ? { ok: true, result: clone(settlement.result) } : committed;
    }

    function settle(winner, matchId) {
      return settleMatch(winner, matchId);
    }

    function abortStart(matchId) {
      if (typeof matchId !== "string" || !matchId) return { ok: false, error: "match-mismatch" };
      return settleMatch("draw", matchId, true);
    }

    function recoverAbandonedMatch() {
      if (!envelope.active) return { ok: true, recovered: false };
      const result = settle("forfeit", envelope.active.id);
      return result.ok ? { ...result, recovered: true } : result;
    }

    function markServiceSeen(serviceId, matchId) {
      if (!SERVICE_OFFERS_BY_ID.has(serviceId)) return { ok: false, error: "invalid-service" };
      const record = envelope.lastResult;
      const recordMatchId = record?.matchId;
      if (!record || record.serviceId !== serviceId || (matchId && recordMatchId !== matchId)) {
        return { ok: false, error: "service-match-mismatch" };
      }
      if (envelope.serviceProgress.seenSceneIds.includes(serviceId)) return { ok: true, duplicate: true };
      const committed = commit({ serviceProgress: { ...envelope.serviceProgress,
        seenSceneIds: [...envelope.serviceProgress.seenSceneIds, serviceId] } });
      return committed.ok ? { ok: true, serviceId } : committed;
    }

    function beginDeclaration() {
      if (envelope.active || envelope.balance !== 0) return { ok: false, error: "declaration-unavailable" };
      if (envelope.declaration?.status === "completed") return { ok: true, duplicate: true };
      const progress = envelope.declaration || { status: "pending", stepIndex: 0, phase: "typing" };
      if (envelope.declaration) return { ok: true, progress: clone(progress), resumed: true };
      const committed = commit({ declaration: progress });
      return committed.ok ? { ok: true, progress: clone(progress), resumed: false } : committed;
    }

    function updateDeclaration(progress) {
      if (envelope.active || envelope.balance !== 0 || !envelope.declaration) {
        return { ok: false, error: "declaration-unavailable" };
      }
      if (!validDeclaration(progress) || progress === null || progress === undefined) {
        return { ok: false, error: "invalid-declaration" };
      }
      if (envelope.declaration.status === "completed") {
        return progress.status === "completed" && progress.stepIndex === envelope.declaration.stepIndex
          ? { ok: true, progress: clone(envelope.declaration), duplicate: true }
          : { ok: false, error: "declaration-completed" };
      }
      const phaseRank = { typing: 0, kneel: 1, stomp: 2, finale: 3, complete: 4 };
      if (progress.stepIndex < envelope.declaration.stepIndex
        || (progress.stepIndex === envelope.declaration.stepIndex
          && phaseRank[progress.phase] < phaseRank[envelope.declaration.phase])) {
        return { ok: false, error: "declaration-regression" };
      }
      if (envelope.declaration.phase === "kneel" && envelope.declaration.kneelState === "knelt"
        && progress.phase === "kneel" && progress.kneelState !== "knelt") return { ok: false, error: "declaration-regression" };
      const committed = commit({ declaration: clone(progress) });
      return committed.ok ? { ok: true, progress: clone(progress) } : committed;
    }

    function markOpeningMoment(matchId) {
      const match = envelope.active;
      if (!match || match.id !== matchId || !match.openingGame || envelope.pacing.played.includes(match.openingGame)) return { ok: false };
      const saved = commit({ pacing: { ...envelope.pacing, played: [...envelope.pacing.played, match.openingGame] } });
      return saved.ok ? { ok: true, index: match.openingGame } : saved;
    }

    function beginEnding(kind) {
      if (envelope.ending) return { ok: true };
      if (kind !== "bad" || envelope.declaration?.status !== "completed" || envelope.balance !== 0) return { ok: false };
      return commit({ ending: { kind, index: 0, card: false, at: timestamp() } });
    }
/* release:test-mutators-3 */    function advanceTrueEndClimax() {
      const climax = envelope.trueEndClimax;
      if (!climax) return { ok: false, error: "no-climax" };
      if (climax.phase === "climax") {
        const saved = commit({ trueEndClimax: { ...climax, phase: "after", index: 0 } });
        return saved.ok ? { ok: true, climax: clone(envelope.trueEndClimax) } : saved;
      }
      if (climax.phase === "after" && climax.index === 0) {
        const saved = commit({ trueEndClimax: { ...climax, phase: "after", index: 1 } });
        return saved.ok ? { ok: true, climax: clone(envelope.trueEndClimax) } : saved;
      }
      const saved = commit({ trueEndClimax: null, trueEndSeen: true, bankruptcyOutfit: "lingerie" });
      return saved.ok ? { ok: true, finished: true } : saved;
    }
    function advanceEnding(card = false) {
      const ending = envelope.ending;
      if (!ending || ending.kind !== "bad") return { ok: false };
      const index = Math.min(4, ending.index + 1);
      return commit({ ending: { ...ending, index, card: card || index === 4 || ending.card } });
    }
    function finishEnding() {
      if (!envelope.ending || envelope.ending.kind !== "bad" || !envelope.ending.card) return { ok: false };
      return startNewRun();
    }

    function startNewRun() {
      if (envelope.active) return { ok: false, error: "match-active" };
      if (envelope.balance !== 0) return { ok: false, error: "balance-not-empty" };
      if (envelope.declaration?.status !== "completed") return { ok: false, error: "declaration-required" };
      const runNumber = envelope.runNumber || 1;
      const endedAt = timestamp();
      if (runNumber >= Number.MAX_SAFE_INTEGER || endedAt === null) return { ok: false, error: "overflow" };
      if (!safeNonNegativeInteger(envelope.archivedItemSpend + envelope.itemSpend)) return { ok: false, error: "overflow" };
      if (!safeNonNegativeInteger(envelope.archivedOpponentWinnings + envelope.opponentWinnings)) return { ok: false, error: "overflow" };
      const lastRun = {
        runNumber, endedAt, opponentWinnings: envelope.opponentWinnings,
        totalLost: envelope.totalLost, totalWon: envelope.totalWon,
        lastResult: clone(envelope.lastResult)
      };
      const { offerId: _lapsed, ...serviceProgress } = envelope.serviceProgress;
      serviceProgress.rotation = initialRotation(serviceProgress.rotation.acceptedIds);
      const committed = commit({
        balance: runNumber === 1 ? 30 : 50, returnVisitBeat: 0, opponentWinnings: 0, totalLost: 0, totalWon: 0, serviceProgress,
        active: null, pendingFetishItemId: undefined, pendingServiceId: undefined, lastResult: null,
        declaration: null, runNumber: runNumber + 1, runStartedAt: endedAt, lastRun,
        bankruptcyOutfit: "uniform", ending: null, trueEndSeen: envelope.trueEndSeen, trueEndOffer: false, trueEndClimax: null, pacing: { games: 0, played: [], wins: 0 },
        runSpend: [], runGames: 0, runHistoryComplete: true, itemSpend: 0, archivedItemSpend: envelope.archivedItemSpend + envelope.itemSpend,
        archivedOpponentWinnings: envelope.archivedOpponentWinnings + envelope.opponentWinnings
      });
      return committed.ok ? { ok: true, startedNewRun: true, amount: envelope.balance } : committed;
    }

    const loaded = loadExisting();
    if (loaded.ok && envelope.runStartedAt != null && JSON.parse(rawSnapshot).runStartedAt == null) commit({ runStartedAt: envelope.runStartedAt });
    if (loaded.ok && envelope.active) recoverAbandonedMatch();

    // Keep the legacy method name for integrations; it now starts a fresh run.
    /* local cheat panel: set the balance through the normal validated save path */
    function cheatSetBalance(amount) {
      const value = Math.floor(Number(amount));
      if (!Number.isSafeInteger(value) || value < 0) return { ok: false, error: "invalid-amount" };
      return commit({ balance: value });
    }
    /* local cheat panel: every service scene unlocked and marked seen, so the Request menu lists them all */
    function cheatUnlockAllRequests() {
      const ids = SERVICE_OFFERS.map((offer) => offer.id);
      return commit({ serviceProgress: { ...(envelope.serviceProgress || {}), unlockedOfferIds: ids, seenSceneIds: ids } });
    }

    return Object.freeze({ snapshot, cheatSetBalance, cheatUnlockAllRequests, needsIntro, markIntroSeen, markUnlockIntroShown, advanceReturnVisit, markServiceOffered, purchaseFetishItem, requestSeenService, selectService, cancelPendingService, begin, abortStart,
      settle, markOpeningMoment, beginEnding, advanceEnding, advanceTrueEndClimax, finishEnding, /* release:test-exports-0 */markServiceSeen, beginDeclaration, updateDeclaration, startNewRun, recover: startNewRun, /* release:test-exports-1 *//* release:test-exports-2 *//* release:test-exports-3 */});
  }

  function createIntroController({ economy, lines, onLine, onFinish, onError = () => {} }) {
    let index = -1;
    let active = false;
    let returnVisit = false;
    let currentLines = lines;
    function snapshot() { return { active, index }; }
    function refresh() { if (active) onLine(currentLines[index], index); }
    function start() {
      if (active) return true;
      const saved = economy.snapshot();
      returnVisit = saved.returnVisitBeat != null;
      if (!returnVisit && !economy.needsIntro()) return false;
      currentLines = returnVisit ? returnVisitLines(saved.runNumber) : lines;
      active = true; index = returnVisit ? saved.returnVisitBeat : 0; refresh(); return true;
    }
    function skip() {
      if (!active) return false;
      const saved = returnVisit ? economy.advanceReturnVisit(true) : economy.markIntroSeen();
      if (!saved.ok) { onError(saved.error); return false; }
      active = false; onFinish(); return true;
    }
    function advance() {
      if (!active) return false;
      if (index + 1 === currentLines.length) return skip();
      if (returnVisit) {
        const saved = economy.advanceReturnVisit();
        if (!saved.ok) { onError(saved.error); return false; }
      }
      index += 1; refresh(); return true;
    }
    return Object.freeze({ snapshot, start, refresh, advance, skip });
  }

  return Object.freeze({
    createIntroController,
    returnVisitLines,
    STORAGE_KEY,
    VERSION,
    START_BALANCE,
    MIN_STAKE,
    YUAN_PER_UNIT,
    MAX_STAKE,
    tiers: TIERS,
    serviceOffers: SERVICE_OFFERS,
    tierForWager,
    fetishItemPurchaseStatus,
    chooseServiceOffer,
    createController
  });
});
