(function attachChessWagerCopy(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessWagerCopy = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createWagerCopyModule() {
  "use strict";

  const EVENTS = Object.freeze([
    "entry", "win", "loss", "forfeit", "bankruptcy", "resume", "accusationFeedback"
  ]);
  const EVENT_SET = new Set(EVENTS);
  const SETTLEMENT_EVENTS = Object.freeze(["settleTake", "settleShow"]);
  const ADDITIONAL_EVENTS = new Set(["betThreshold", ...SETTLEMENT_EVENTS]);
  const WINNERS = new Set([null, "red", "black", "forfeit"]);
  const ACCUSATION_RESULTS = new Set([null, "success", "failure"]);
  const ACCUSATION_CAUSES = new Set(["incorrect", "timeout", "rule"]);
  const TOKENS = Object.freeze(["wager", "balance", "opponentWinnings"]);
  const TOKEN_SET = new Set(TOKENS);
  const RECORD_KEYS = Object.freeze(["conditions", "event", "id", "locale", "text", "tierId", "variant"]);
  const CONDITION_KEYS = Object.freeze(["accusationResult", "winner"]);
  const HISTORY_LIMIT = 100;
  const ID_PATTERN = /^wager\.tier-(\d{2})\.(entry|win|loss|forfeit|bankruptcy|resume)\.(\d{2})$/;
  const ACCUSATION_ID_PATTERN = /^wager\.tier-(\d{2})\.accusation\.(success|failure)\.(\d{2})$/;
  const REACTION_EVENT = /^(onPlayerPieceCaptured|onCheckEnemyGeneral|onPlayerInDanger|onPlayerLowTime|onAILowTime)$/;

  function plainObject(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  }

  function exactKeys(value, expected) {
    if (!plainObject(value)) return false;
    const keys = Object.keys(value).sort();
    if (keys.length !== expected.length) return false;
    return keys.every((key, index) => key === expected[index]);
  }

  function tierNumber(tierId) {
    const match = /^tier-(10|[1-9])$/.exec(String(tierId || ""));
    return match ? Number(match[1]) : null;
  }

  function personaBand(tierId) {
    const tier = tierNumber(tierId);
    return tier === null ? null : tier <= 2 ? 1 : tier <= 4 ? 3 : tier <= 7 ? 5 : 8;
  }

  function expectedWinner(event) {
    if (event === "win") return "black";
    if (event === "loss") return "red";
    if (event === "forfeit") return "forfeit";
    return null;
  }

  function tokenNames(text) {
    const names = [];
    const pattern = /\{([^{}]+)\}/g;
    let match;
    while ((match = pattern.exec(text))) names.push(match[1]);
    return names;
  }

  function recordLabel(record, index) {
    return record && typeof record.id === "string" && record.id
      ? record.id
      : `record[${index}]`;
  }

  function validateRecord(record, index, errors, groups, ids) {
    const label = recordLabel(record, index);
    if (!exactKeys(record, RECORD_KEYS)) {
      errors.push(`${label}: schema must contain exactly ${RECORD_KEYS.join(", ")}`);
      return;
    }

    if (typeof record.id !== "string" || !record.id || record.id.length > 160) {
      errors.push(`${label}: invalid id`);
    } else if (ids.has(record.id)) {
      errors.push(`${label}: duplicate id`);
    } else {
      ids.add(record.id);
    }

    const tier = tierNumber(record.tierId);
    if (tier === null) errors.push(`${label}: invalid tierId`);
    if (!EVENT_SET.has(record.event)) errors.push(`${label}: invalid event`);
    if (!Number.isSafeInteger(record.variant) || record.variant < 1 || record.variant > 3) {
      errors.push(`${label}: variant must be an integer from 1 to 3`);
    }
    if (record.locale !== "zh-TW") errors.push(`${label}: locale must be zh-TW`);
    if (
      typeof record.text !== "string"
      || !record.text
      || record.text !== record.text.trim()
      || record.text.length > 500
      || /[<>\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(record.text)
    ) {
      errors.push(`${label}: text must be nonempty plain text without surrounding whitespace`);
    }

    if (!exactKeys(record.conditions, CONDITION_KEYS)) {
      errors.push(`${label}: conditions must contain exactly accusationResult and winner`);
      return;
    }

    const winner = record.conditions.winner;
    const accusationResult = record.conditions.accusationResult;
    if (!WINNERS.has(winner)) errors.push(`${label}: invalid winner condition`);
    if (!ACCUSATION_RESULTS.has(accusationResult)) errors.push(`${label}: invalid accusationResult condition`);

    if (record.event === "accusationFeedback") {
      if (winner !== null || (accusationResult !== "success" && accusationResult !== "failure")) {
        errors.push(`${label}: accusationFeedback requires winner=null and success/failure accusationResult`);
      }
    } else if (winner !== expectedWinner(record.event) || accusationResult !== null) {
      errors.push(`${label}: outcome conditions do not match ${record.event}`);
    }

    const idMatch = record.event === "accusationFeedback"
      ? ACCUSATION_ID_PATTERN.exec(record.id)
      : ID_PATTERN.exec(record.id);
    if (!idMatch) {
      errors.push(`${label}: id does not match event schema`);
    } else if (tier !== null) {
      const idTier = Number(idMatch[1]);
      const idVariant = Number(idMatch[idMatch.length - 1]);
      const idEventMatches = record.event === "accusationFeedback"
        ? idMatch[2] === accusationResult
        : idMatch[2] === record.event;
      if (idTier !== tier || idVariant !== record.variant || !idEventMatches) {
        errors.push(`${label}: id fields do not match record fields`);
      }
    }

    if (typeof record.text === "string") {
      const tokens = tokenNames(record.text);
      for (const token of tokens) {
        if (!TOKEN_SET.has(token)) errors.push(`${label}: unknown token {${token}}`);
      }
      const withoutTokens = record.text.replace(/\{[^{}]+\}/g, "");
      if (/[{}]/.test(withoutTokens)) errors.push(`${label}: malformed token braces`);
    }

    if (
      tier !== null
      && EVENT_SET.has(record.event)
      && Number.isSafeInteger(record.variant)
      && exactKeys(record.conditions, CONDITION_KEYS)
    ) {
      const groupKey = [record.tierId, record.event, winner || "", accusationResult || ""].join("|");
      if (!groups.has(groupKey)) groups.set(groupKey, { label, variants: [] });
      groups.get(groupKey).variants.push(record.variant);
    }
  }

  function validateRecords(records) {
    const errors = [];
    if (!Array.isArray(records) || records.length === 0) {
      return { ok: false, errors: ["records: expected a nonempty array"] };
    }
    const groups = new Map();
    const ids = new Set();
    records.forEach((record, index) => validateRecord(record, index, errors, groups, ids));

    for (const group of groups.values()) {
      const variants = group.variants.slice().sort((left, right) => left - right);
      const unique = new Set(variants);
      if (unique.size !== variants.length) {
        errors.push(`${group.label}: duplicate variant in condition group`);
        continue;
      }
    }
    return { ok: errors.length === 0, errors };
  }

  function freezeRecord(record) {
    const conditions = Object.freeze({
      winner: record.conditions.winner,
      accusationResult: record.conditions.accusationResult
    });
    return Object.freeze({
      id: record.id,
      tierId: record.tierId,
      event: record.event,
      variant: record.variant,
      locale: record.locale,
      text: record.text,
      conditions
    });
  }

  function stableHash(value) {
    let hash = 2166136261;
    const text = String(value);
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash >>> 0;
  }

  function safeKey(value) {
    return typeof value === "string" && value.length > 0 && value.length <= 300 && !/[\u0000-\u001F\u007F]/.test(value);
  }

  function copyLocale(locale) {
    if (typeof locale !== "string") return null;
    const lower = locale.toLowerCase();
    if (lower === "zh-tw" || lower === "zh-hant") return "zh-TW";
    return lower === "en" ? "en" : null;
  }

  function cloneValueMap(values) {
    const copy = {};
    for (const token of TOKENS) {
      if (Object.prototype.hasOwnProperty.call(values, token)) copy[token] = values[token];
    }
    return Object.freeze(copy);
  }

  function validateValues(values) {
    if (values === undefined) return { ok: true, value: Object.freeze({}) };
    if (!plainObject(values)) return { ok: false };
    for (const key of Object.keys(values)) {
      if (!TOKEN_SET.has(key) || !Number.isSafeInteger(values[key]) || values[key] < 0) return { ok: false };
    }
    return { ok: true, value: cloneValueMap(values) };
  }

  function interpolate(text, values, valueScale = 1) {
    const tokens = tokenNames(text);
    for (const token of tokens) {
      if (!Object.prototype.hasOwnProperty.call(values, token)) return { ok: false, reason: "missing-value" };
    }
    return {
      ok: true,
      text: text.replace(/\{([^{}]+)\}/g, (_match, token) => String(BigInt(values[token]) * BigInt(valueScale)))
    };
  }

  function cloneSnapshotEntry(entry) {
    if (!entry) return null;
    const copy = { ...entry };
    if (entry.values) copy.values = { ...entry.values };
    return copy;
  }

  function cloneHistory(history) {
    return history.map(cloneSnapshotEntry);
  }

  function createController(options = {}) {
    const config = plainObject(options) ? options : {};
    const validation = validateRecords(config.records);
    const callbacksReady = typeof config.getLocale === "function"
      && typeof config.isCampaign === "function"
      && typeof config.onLine === "function";
    const ready = validation.ok && callbacksReady;
    const records = validation.ok ? Object.freeze(config.records.map(freezeRecord)) : Object.freeze([]);
    const additional = Array.isArray(config.additionalRecords) ? config.additionalRecords : [];
    const additionalByEvent = new Map();
    for (const record of additional) {
      if (typeof config.isAdditionalRecordAllowed !== "function" || config.isAdditionalRecordAllowed(record) !== true) continue;
      const frozen = Object.freeze({
        ...record,
        tiers: Object.freeze([...record.tiers]),
        ...(record.winners && { winners: Object.freeze([...record.winners]) }),
        text: Object.freeze({ ...record.text })
      });
      if (!additionalByEvent.has(record.event)) additionalByEvent.set(record.event, []);
      additionalByEvent.get(record.event).push(frozen);
    }
    const seen = new Set();
    const history = [];
    let sequence = 0;
    let last = null;

    function recordHistory(entry) {
      sequence += 1;
      history.push(Object.freeze({ sequence, ...entry }));
      if (history.length > HISTORY_LIMIT) history.splice(0, history.length - HISTORY_LIMIT);
    }

    function reject(reason, details = {}) {
      recordHistory({ action: "not-played", reason, ...details });
      return { played: false, reason };
    }

    function extraCandidates(input, locale, values) {
      return (additionalByEvent.get(input.event) || []).filter((record) => (
        record.tiers.includes(input.tierId) && Object.prototype.hasOwnProperty.call(record.text, locale)
        && (!record.winners || record.winners.includes(input.winner))
        && (!record.accusationResult || record.accusationResult === input.accusationResult)
        && (!record.cause || record.cause === input.cause)
        && (!record.ruleId || record.ruleId === input.ruleId)
        && (!record.winnings || (record.winnings === "positive" ? values.opponentWinnings > 0 : values.opponentWinnings === 0))
      ));
    }

    function matchingAdditional(input, locale) {
      const values = input.values || {};
      return extraCandidates(input, locale, values).map((record) => ({
        id: record.id, event: record.event, tierId: input.tierId, locale, text: record.text[locale],
        variant: Number(record.id.split(".").at(-1)),
        specific: Boolean(record.cause || record.winnings)
      }));
    }

    function reactionLine({ event, tierId, locale, key, previous }) {
      if (!ready || !REACTION_EVENT.test(event)) return "";
      const choices = matchingAdditional({ event, tierId }, copyLocale(locale));
      if (!choices.length) return "";
      const index = stableHash(key) % choices.length;
      return choices.length > 1 && choices[index].text === previous
        ? choices[(index + 1) % choices.length].text
        : choices[index].text;
    }

    function hasSettlementCopy(input = {}) {
      if (!ready || !["black", "forfeit"].includes(input.winner) || !validateValues(input.values).ok) return false;
      const locale = copyLocale(config.getLocale());
      return SETTLEMENT_EVENTS.every((event) => (
        matchingAdditional({ ...input, event }, locale).some((record) => interpolate(record.text, input.values || {}).ok)
      ));
    }

    function dispatch(input = {}) {
      if (!ready) return reject("not-ready");
      if (!plainObject(input) || !(EVENT_SET.has(input.event) || ADDITIONAL_EVENTS.has(input.event))
        || tierNumber(input.tierId) === null) {
        return reject("invalid-request");
      }

      const explicitKey = input.key;
      if (explicitKey !== undefined && !safeKey(explicitKey)) return reject("invalid-request");
      if (explicitKey === undefined && !safeKey(input.matchId)) return reject("invalid-request");
      if (input.matchId !== undefined && input.matchId !== null && !safeKey(input.matchId)) return reject("invalid-request");
      const actionId = input.actionId === undefined ? null : input.actionId;
      const cause = input.cause === undefined ? null : input.cause;
      if (actionId !== null && !safeKey(actionId)) return reject("invalid-request");
      if (cause !== null && !ACCUSATION_CAUSES.has(cause)) return reject("invalid-request");

      const winner = input.winner === undefined ? null : input.winner;
      const accusationResult = input.accusationResult === undefined ? null : input.accusationResult;
      if (!WINNERS.has(winner) || !ACCUSATION_RESULTS.has(accusationResult)) return reject("invalid-request");
      if (input.ruleId !== undefined && !safeKey(input.ruleId)) return reject("invalid-request");
      if (input.event === "accusationFeedback") {
        if (winner !== null || (accusationResult !== "success" && accusationResult !== "failure")) {
          return reject("invalid-request");
        }
      } else if (accusationResult !== null) {
        return reject("invalid-request");
      }
      if (ADDITIONAL_EVENTS.has(input.event) && (input.event === "betThreshold"
        ? winner !== null
        : winner !== "black" && winner !== "forfeit")) return reject("invalid-request");

      const valueResult = validateValues(input.values);
      if (!valueResult.ok) return reject("invalid-request");
      const values = valueResult.value;
      const key = explicitKey === undefined
        ? `${input.matchId}:${input.event}:${accusationResult || ""}`
        : explicitKey;

      let campaign;
      try {
        campaign = config.isCampaign();
      } catch (_error) {
        return reject("campaign-unknown", { key });
      }
      if (typeof campaign !== "boolean") return reject("campaign-unknown", { key });
      if (campaign) return reject("campaign", { key });

      let locale;
      try {
        locale = config.getLocale();
      } catch (_error) {
        return reject("locale-unknown", { key });
      }
      if (typeof locale !== "string") return reject("locale-unknown", { key });
      locale = copyLocale(locale);
      if (!locale) return reject("locale", { key });

      if (seen.has(key)) return reject("duplicate", { key });

      const eventRecords = records.filter((record) => personaBand(record.tierId) === personaBand(input.tierId) && record.event === input.event);
      const candidates = eventRecords.filter((record) => (
        record.conditions.winner === winner
        && record.conditions.accusationResult === accusationResult
      )).sort((left, right) => left.variant - right.variant || left.id.localeCompare(right.id));

      // Editorial stage approval is independent of the immutable source pack.
      const approved = typeof config.isRecordAllowed === "function"
        ? candidates.filter((record) => {
          try { return config.isRecordAllowed(record) === true; }
          catch (_error) { return false; }
        })
        : candidates;
      const extras = matchingAdditional({ ...input, winner, accusationResult, cause, values }, locale);
      const conditional = extras.filter((item) => item.specific);
      const general = locale === "zh-TW" ? [...approved, ...extras] : extras;
      const pool = conditional.length ? conditional : general;
      if (!pool.length) {
        if (locale !== "zh-TW") return reject("locale", { key });
        if (!eventRecords.length) return reject("no-record", { key });
        if (!candidates.length) return reject("condition-mismatch", { key });
        return reject("stage-policy", { key, tierId: input.tierId, event: input.event });
      }
      const selected = pool[stableHash(key) % pool.length];
      const interpolated = interpolate(selected.text, values, Number.isSafeInteger(config.valueScale) && config.valueScale > 0 ? config.valueScale : 1);
      if (!interpolated.ok) return reject(interpolated.reason, { key, id: selected.id });

      const meta = Object.freeze({
        id: selected.id,
        tierId: input.tierId,
        event: selected.event,
        variant: selected.variant,
        locale: selected.locale,
        key,
        matchId: input.matchId === undefined ? null : input.matchId,
        actionId,
        cause,
        winner,
        accusationResult,
        values
      });
      try {
        config.onLine(interpolated.text, meta);
      } catch (_error) {
        return reject("present-failed", { key, id: selected.id });
      }

      // Preview deduplication belongs to the input editing session.
      if (input.event !== "betThreshold") seen.add(key);
      last = Object.freeze({
        id: selected.id,
        tierId: input.tierId,
        event: selected.event,
        variant: selected.variant,
        locale: selected.locale,
        key,
        matchId: meta.matchId,
        actionId,
        cause,
        winner,
        accusationResult,
        values,
        text: interpolated.text
      });
      recordHistory({
        action: "played",
        key,
        id: selected.id,
        event: selected.event,
        tierId: input.tierId,
        variant: selected.variant,
        locale: selected.locale,
        matchId: meta.matchId,
        actionId,
        cause,
        winner,
        accusationResult,
        values
      });
      return { played: true, id: selected.id, text: interpolated.text };
    }

    function resetVisible() {
      last = null;
      recordHistory({ action: "reset-visible", reason: "reset-visible" });
      return snapshot();
    }

    function suspend() {
      last = null;
      recordHistory({ action: "suspend", reason: "suspend" });
      return snapshot();
    }

    function snapshot() {
      return Object.freeze({
        ready,
        recordCount: records.length,
        last: cloneSnapshotEntry(last),
        history: cloneHistory(history),
        seenCount: seen.size
      });
    }

    return Object.freeze({ dispatch, hasSettlementCopy, reactionLine, resetVisible, snapshot, suspend });
  }

  return Object.freeze({ validateRecords, createController, SETTLEMENT_EVENTS });
});
