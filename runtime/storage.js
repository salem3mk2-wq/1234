(function attachGameStorage(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessGameStorage = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createGameStorageModule() {
  "use strict";

  const DEFAULT_CONFIG = Object.freeze({
    localeKey: "xiangqi-locale-v2",
    recordKey: "xiangqi-femdom-defeat-record-v1",
    defaultLocale: "zh-TW",
    supportedLocales: Object.freeze(["zh-TW", "en"]),
    historyLimit: 24,
    eventLimit: 512,
    idleTimeoutMs: 1200,
    retryBaseMs: 500,
    retryLimit: 5,
    retryProbeMs: 60000
  });

  const RECORD_FIELDS = Object.freeze([
    "lossStreak",
    "totalLosses",
    "totalWins",
    "lastReason",
    "lastUpdatedAt",
    "history",
    "appliedEventIds"
  ]);
  const RECORD_FIELD_SET = new Set(RECORD_FIELDS);

  function requiredFunction(owner, name) {
    const value = owner && owner[name];
    if (typeof value !== "function") throw new TypeError(`game storage requires ${name}()`);
    return value;
  }

  function optionalFunction(owner, name, fallback) {
    const value = owner && owner[name];
    return typeof value === "function" ? value : fallback;
  }

  function normalizeLocale(locale, supportedLocales, defaultLocale) {
    const supported = Array.isArray(supportedLocales) && supportedLocales.length
      ? supportedLocales
      : DEFAULT_CONFIG.supportedLocales;
    const fallback = String(defaultLocale || DEFAULT_CONFIG.defaultLocale);
    const requested = String(locale || "").trim();
    if (supported.includes(requested)) return requested;
    return requested.toLowerCase().startsWith("en") && supported.includes("en") ? "en" : fallback;
  }

  function createFallbackRecord() {
    return {
      lossStreak: 0,
      totalLosses: 0,
      totalWins: 0,
      lastReason: "",
      lastUpdatedAt: 0,
      history: [],
      appliedEventIds: [],
      countedThisGame: false
    };
  }

  function normalizeDefeatHistory(rawHistory, totalLosses, historyLimit) {
    const limit = Math.max(1, Number(historyLimit) || DEFAULT_CONFIG.historyLimit);
    const fromStorage = Array.isArray(rawHistory)
      ? rawHistory
        .map((entry, index) => {
          const result = entry && entry.result === "win" ? "win" : "loss";
          const at = Math.max(0, Number(entry && entry.at) || 0);
          return {
            id: String(entry && entry.id || `legacy:${result}:${at}:${index}`),
            result,
            reason: String(entry && entry.reason || ""),
            at
          };
        })
        .slice(-limit)
      : [];
    if (fromStorage.length) return fromStorage;
    const losses = Math.max(0, Number(totalLosses) || 0);
    const syntheticLosses = Math.min(limit, losses);
    return Array.from({ length: syntheticLosses }, (_, index) => ({
      id: `legacy:loss:${losses - syntheticLosses + index + 1}`,
      result: "loss",
      reason: "legacy",
      at: 0
    }));
  }

  function normalizeDefeatResultEvent(event) {
    if (!event || typeof event !== "object") return null;
    const id = String(event.id || "");
    const at = Math.max(0, Number(event.at) || 0);
    if (!id || !at || (event.result !== "win" && event.result !== "loss")) return null;
    return { id, result: event.result, reason: String(event.reason || ""), at };
  }

  function normalizeStoredRecord(parsed, config) {
    const fallback = createFallbackRecord();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return fallback;
    const totalLosses = Math.max(0, Number(parsed.totalLosses) || 0);
    const history = normalizeDefeatHistory(parsed.history, totalLosses, config.historyLimit);
    const totalWins = Math.max(0, Number(parsed.totalWins) || history.filter((entry) => entry.result === "win").length);
    const appliedEventIds = Array.isArray(parsed.appliedEventIds)
      ? parsed.appliedEventIds.map(String).filter(Boolean).slice(-config.eventLimit)
      : history.map((entry) => entry.id).filter(Boolean).slice(-config.eventLimit);
    return {
      ...fallback,
      lossStreak: Math.max(0, Number(parsed.lossStreak) || 0),
      totalLosses,
      totalWins,
      lastReason: String(parsed.lastReason || ""),
      lastUpdatedAt: Math.max(0, Number(parsed.lastUpdatedAt) || 0),
      history,
      appliedEventIds
    };
  }

  function mergeDefeatResultEvents(record, events, config = DEFAULT_CONFIG) {
    const merged = { ...record };
    const appliedEventIds = new Set(record.appliedEventIds || []);
    const historyById = new Map(
      normalizeDefeatHistory(record.history, record.totalLosses, config.historyLimit)
        .map((event) => [event.id, event])
    );
    (events || [])
      .map(normalizeDefeatResultEvent)
      .filter(Boolean)
      .sort((a, b) => a.at - b.at || a.id.localeCompare(b.id))
      .forEach((event) => {
        if (appliedEventIds.has(event.id)) return;
        appliedEventIds.add(event.id);
        historyById.set(event.id, event);
        if (event.result === "win") {
          merged.totalWins += 1;
          if (event.at >= merged.lastUpdatedAt) merged.lossStreak = 0;
        } else {
          merged.totalLosses += 1;
          if (event.at >= merged.lastUpdatedAt) merged.lossStreak += 1;
        }
        if (event.at >= merged.lastUpdatedAt) {
          merged.lastReason = event.reason;
          merged.lastUpdatedAt = event.at;
        }
      });
    merged.history = [...historyById.values()]
      .sort((a, b) => a.at - b.at || a.id.localeCompare(b.id))
      .slice(-config.historyLimit);
    merged.appliedEventIds = [...appliedEventIds].slice(-config.eventLimit);
    return merged;
  }

  function createStorageController(options = {}) {
    const config = Object.freeze({ ...DEFAULT_CONFIG, ...(options.config || {}) });
    const eventPrefix = options.config && options.config.eventPrefix
      ? String(options.config.eventPrefix)
      : `${config.recordKey}:event:`;
    const statePort = options.state || {};
    const localePort = options.locale || {};
    const recordPort = options.record || {};
    const timers = options.timers || {};
    const environment = options.environment || {};
    const random = options.random || {};
    const getState = requiredFunction(statePort, "getState");
    const applyLocale = requiredFunction(localePort, "apply");
    const render = optionalFunction(recordPort, "render", () => {});
    const getStorage = typeof options.getStorage === "function"
      ? options.getStorage
      : () => options.storage;
    const setTimeoutFn = requiredFunction(timers, "setTimeout");
    const clearTimeoutFn = requiredFunction(timers, "clearTimeout");
    const requestIdleCallbackFn = typeof timers.requestIdleCallback === "function" ? timers.requestIdleCallback : null;
    const cancelIdleCallbackFn = typeof timers.cancelIdleCallback === "function" ? timers.cancelIdleCallback : null;
    const getVisibilityState = requiredFunction(environment, "getVisibilityState");
    const now = optionalFunction(environment, "now", () => Date.now());
    const randomUUID = optionalFunction(random, "randomUUID", () => "");
    const randomValue = optionalFunction(random, "value", () => Math.random());

    let scheduleGeneration = 0;
    let probeGeneration = 0;
    let disposed = false;

    function storage() {
      try {
        return getStorage() || null;
      } catch (error) {
        return null;
      }
    }

    function persistState() {
      const state = getState();
      return state && state.defeatRecordPersist;
    }

    function loadLocalePreference(documentLocale) {
      try {
        const target = getStorage() || null;
        if (!target) return config.defaultLocale;
        const stored = target.getItem(config.localeKey) || "";
        return normalizeLocale(stored || documentLocale, config.supportedLocales, config.defaultLocale);
      } catch (error) {
        return config.defaultLocale;
      }
    }

    function persistLocale(locale) {
      const normalized = normalizeLocale(locale, config.supportedLocales, config.defaultLocale);
      try {
        const target = storage();
        if (!target) return false;
        target.setItem(config.localeKey, normalized);
        return true;
      } catch (error) {
        return false;
      }
    }

    function readAggregateEnvelope() {
      let parsed = null;
      try {
        const target = storage();
        const raw = target && target.getItem(config.recordKey);
        if (raw) parsed = JSON.parse(raw);
      } catch (error) {}
      const valid = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
      const unknown = Object.create(null);
      if (valid) {
        Object.keys(valid).forEach((key) => {
          if (!RECORD_FIELD_SET.has(key)) unknown[key] = valid[key];
        });
      }
      return { record: normalizeStoredRecord(valid, config), unknown };
    }

    function defeatEventJournalKeys() {
      const keys = [];
      try {
        const target = storage();
        if (!target) return keys;
        for (let index = 0; index < target.length; index += 1) {
          const key = target.key(index);
          if (key && key.startsWith(eventPrefix)) keys.push(key);
        }
      } catch (error) {}
      return keys;
    }

    function readDefeatEventJournalEntry(key) {
      if (!key || !key.startsWith(eventPrefix)) return null;
      const target = storage();
      try {
        const event = normalizeDefeatResultEvent(JSON.parse(target && target.getItem(key) || "null"));
        if (event) return event;
      } catch (error) {}
      try {
        if (target) target.removeItem(key);
      } catch (error) {}
      return null;
    }

    function loadDefeatEventJournal() {
      return defeatEventJournalKeys()
        .map(readDefeatEventJournalEntry)
        .filter(Boolean)
        .sort((a, b) => a.at - b.at || a.id.localeCompare(b.id))
        .slice(-config.eventLimit);
    }

    function loadDefeatRecord() {
      const envelope = readAggregateEnvelope();
      return mergeDefeatResultEvents(envelope.record, loadDefeatEventJournal(), config);
    }

    function journalDefeatResultEvent(event) {
      const normalized = normalizeDefeatResultEvent(event);
      if (!normalized) return false;
      try {
        const target = storage();
        if (!target) return false;
        target.setItem(`${eventPrefix}${normalized.id}`, JSON.stringify(normalized));
        return true;
      } catch (error) {
        return false;
      }
    }

    function compactDefeatEventJournal() {
      defeatEventJournalKeys()
        .map((key) => ({ key, event: readDefeatEventJournalEntry(key) }))
        .filter((entry) => Boolean(entry.event))
        .sort((a, b) => b.event.at - a.event.at || b.event.id.localeCompare(a.event.id))
        .slice(config.eventLimit)
        .forEach((entry) => {
          try {
            const target = storage();
            if (target) target.removeItem(entry.key);
          } catch (error) {}
        });
    }

    function createDefeatResultEvent(result, reason) {
      const at = now();
      let id = "";
      try {
        id = String(randomUUID() || "");
      } catch (error) {}
      if (!id) id = `${at.toString(36)}-${randomValue().toString(36).slice(2, 10)}`;
      return { id, result: result === "win" ? "win" : "loss", reason: String(reason || ""), at };
    }

    function pushDefeatHistory(result, reason) {
      const state = getState();
      const event = createDefeatResultEvent(result, reason);
      state.defeatRecord.history = normalizeDefeatHistory(state.defeatRecord.history, 0, config.historyLimit);
      state.defeatRecord.history.push(event);
      state.defeatRecord.history = state.defeatRecord.history.slice(-config.historyLimit);
      journalDefeatResultEvent(event);
      state.defeatRecordPersist.pendingEvents.push(event);
      return event;
    }

    function writeAggregate(unknown, record) {
      const snapshot = Object.assign(Object.create(null), unknown);
      RECORD_FIELDS.forEach((key) => { snapshot[key] = record[key]; });
      const target = storage();
      if (!target) throw new Error("storage unavailable");
      target.setItem(config.recordKey, JSON.stringify(snapshot));
    }

    function persistDefeatRecord() {
      const state = getState();
      const persist = state.defeatRecordPersist;
      try {
        const envelope = readAggregateEnvelope();
        const latest = mergeDefeatResultEvents(envelope.record, loadDefeatEventJournal(), config);
        const countedThisGame = state.defeatRecord.countedThisGame;
        const pendingEvents = persist.pendingEvents.slice().sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
        if (pendingEvents.some((event) => !journalDefeatResultEvent(event))) {
          throw new Error("defeat journal write unavailable");
        }
        const merged = mergeDefeatResultEvents(latest, pendingEvents, config);
        writeAggregate(envelope.unknown, merged);
        compactDefeatEventJournal();
        state.defeatRecord = { ...loadDefeatRecord(), countedThisGame };
        persist.pendingEvents = [];
        persist.pending = false;
        persist.retryCount = 0;
        persist.lastError = "";
        cancelDefeatRecordRetryProbe();
      } catch (error) {
        persist.pending = true;
        persist.lastError = String(error && error.message || error || "storage unavailable");
        scheduleDefeatRecordPersist({ retry: true });
        return false;
      }
      return true;
    }

    function cancelDefeatRecordRetryProbe() {
      const persist = persistState();
      probeGeneration += 1;
      if (!persist || persist.probeHandle === null) return false;
      clearTimeoutFn(persist.probeHandle);
      persist.probeHandle = null;
      return true;
    }

    function cancelScheduledDefeatRecordPersist() {
      const persist = persistState();
      scheduleGeneration += 1;
      if (persist && persist.handle !== null) {
        if (persist.handleType === "idle" && cancelIdleCallbackFn) cancelIdleCallbackFn(persist.handle);
        else clearTimeoutFn(persist.handle);
        persist.handle = null;
        persist.handleType = "";
      }
      cancelDefeatRecordRetryProbe();
    }

    function runScheduledDefeatRecordPersist(handle, generation) {
      const persist = persistState();
      if (disposed || !persist || persist.handle !== handle || generation !== scheduleGeneration) return false;
      persist.handle = null;
      persist.handleType = "";
      persist.pending = false;
      return persistDefeatRecord();
    }

    function scheduleDefeatRecordPersist(options = {}) {
      const persist = persistState();
      if (!persist || disposed) return false;
      persist.pending = true;
      if (persist.handle !== null) return true;
      const retry = options.retry === true;
      if (retry) {
        if (getVisibilityState() === "hidden") return false;
        if (persist.retryCount >= config.retryLimit) {
          if (persist.probeHandle === null) {
            const generation = ++probeGeneration;
            let handle = null;
            handle = setTimeoutFn(() => {
              const current = persistState();
              if (disposed || !current || current.probeHandle !== handle || generation !== probeGeneration) return;
              current.probeHandle = null;
              if (getVisibilityState() === "hidden" || !current.pendingEvents.length) return;
              current.retryCount = 0;
              scheduleDefeatRecordPersist({ retry: true });
            }, config.retryProbeMs);
            persist.probeHandle = handle;
          }
          return true;
        }
        const delay = config.retryBaseMs * Math.pow(2, persist.retryCount);
        persist.retryCount += 1;
        const generation = ++scheduleGeneration;
        let handle = null;
        handle = setTimeoutFn(() => runScheduledDefeatRecordPersist(handle, generation), delay);
        persist.handle = handle;
        persist.handleType = "timeout";
        return true;
      }
      cancelDefeatRecordRetryProbe();
      persist.retryCount = 0;
      const generation = ++scheduleGeneration;
      let handle = null;
      if (requestIdleCallbackFn) {
        handle = requestIdleCallbackFn(() => runScheduledDefeatRecordPersist(handle, generation), { timeout: config.idleTimeoutMs });
        persist.handleType = "idle";
      } else {
        handle = setTimeoutFn(() => runScheduledDefeatRecordPersist(handle, generation), 0);
        persist.handleType = "timeout";
      }
      persist.handle = handle;
      return true;
    }

    function flushDefeatRecordPersist() {
      const persist = persistState();
      if (!persist || !persist.pending && persist.handle === null) return true;
      cancelScheduledDefeatRecordPersist();
      persist.pending = false;
      return persistDefeatRecord();
    }

    function suspendDefeatRecordPersistence() {
      const persisted = flushDefeatRecordPersist();
      if (!persisted) cancelScheduledDefeatRecordPersist();
      return persisted;
    }

    function resumeDefeatRecordPersistence() {
      const persist = persistState();
      if (!persist || !persist.pendingEvents.length || persist.handle !== null) return false;
      cancelDefeatRecordRetryProbe();
      persist.retryCount = 0;
      return scheduleDefeatRecordPersist({ retry: true });
    }

    function retryPendingDefeatRecordAfterStorageEvent() {
      const persist = persistState();
      if (!persist || !persist.pendingEvents.length || persist.handle !== null || getVisibilityState() === "hidden") return false;
      cancelDefeatRecordRetryProbe();
      persist.retryCount = 0;
      return scheduleDefeatRecordPersist({ retry: true });
    }

    function refreshDefeatRecord() {
      const state = getState();
      const countedThisGame = state.defeatRecord.countedThisGame;
      state.defeatRecord = { ...loadDefeatRecord(), countedThisGame };
      if (state.pieces && state.pieces.length) render();
      return state.defeatRecord;
    }

    function handleStorageEvent(event) {
      if (!event) return false;
      const state = getState();
      const persist = state.defeatRecordPersist;
      if (event.key === null) {
        applyLocale(config.defaultLocale, { persist: false });
        if (persist.pendingEvents.length) retryPendingDefeatRecordAfterStorageEvent();
        else refreshDefeatRecord();
        return true;
      }
      if (event.key === config.localeKey) {
        applyLocale(event.newValue || config.defaultLocale, { persist: false });
        if (event.newValue === null) retryPendingDefeatRecordAfterStorageEvent();
        return true;
      }
      if (event.newValue === null && persist.pendingEvents.length) {
        retryPendingDefeatRecordAfterStorageEvent();
        return true;
      }
      const relevantKey = event.key === config.recordKey || typeof event.key === "string" && event.key.startsWith(eventPrefix);
      if (!relevantKey || !event.newValue && event.key !== config.recordKey) return false;
      if (persist.pendingEvents.length) {
        retryPendingDefeatRecordAfterStorageEvent();
        return true;
      }
      refreshDefeatRecord();
      return true;
    }

    function recordPlayerDefeat(reason = "loss") {
      const state = getState();
      if (state.defeatRecord.countedThisGame) return { ...state.defeatRecord };
      state.defeatRecord.lossStreak += 1;
      state.defeatRecord.totalLosses += 1;
      state.defeatRecord.lastReason = reason;
      state.defeatRecord.lastUpdatedAt = now();
      state.defeatRecord.countedThisGame = true;
      pushDefeatHistory("loss", reason);
      scheduleDefeatRecordPersist();
      return { ...state.defeatRecord };
    }

    function resetDefeatStreakOnPlayerWin(reason = "win") {
      const state = getState();
      state.defeatRecord.lossStreak = 0;
      state.defeatRecord.totalWins = Math.max(0, Number(state.defeatRecord.totalWins) || 0) + 1;
      state.defeatRecord.lastReason = reason;
      state.defeatRecord.lastUpdatedAt = now();
      state.defeatRecord.countedThisGame = false;
      pushDefeatHistory("win", reason);
      scheduleDefeatRecordPersist();
      return { ...state.defeatRecord };
    }

    function dispose() {
      if (disposed) return false;
      cancelScheduledDefeatRecordPersist();
      disposed = true;
      return true;
    }

    return Object.freeze({
      cancelScheduledDefeatRecordPersist,
      compactDefeatEventJournal,
      createDefeatResultEvent,
      defeatEventJournalKeys,
      dispose,
      flushDefeatRecordPersist,
      handleStorageEvent,
      journalDefeatResultEvent,
      loadDefeatEventJournal,
      loadDefeatRecord,
      loadLocalePreference,
      persistDefeatRecord,
      persistLocale,
      pushDefeatHistory,
      readDefeatEventJournalEntry,
      recordPlayerDefeat,
      resetDefeatStreakOnPlayerWin,
      resumeDefeatRecordPersistence,
      retryPendingDefeatRecordAfterStorageEvent,
      scheduleDefeatRecordPersist,
      suspendDefeatRecordPersistence
    });
  }

  return Object.freeze({
    DEFAULT_CONFIG,
    createFallbackRecord,
    createStorageController,
    mergeDefeatResultEvents,
    normalizeDefeatHistory,
    normalizeDefeatResultEvent,
    normalizeLocale
  });
});
