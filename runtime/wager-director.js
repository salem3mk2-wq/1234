(function attachChessWagerDirector(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessWagerDirector = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createWagerDirectorModule() {
  "use strict";

  const CANDIDATE_ID = /^[a-z][A-Za-z0-9-]{0,63}$/;

  function normalizedChance(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) return 0;
    return Math.max(0, Math.min(1, value));
  }

  function normalizedTurn(value) {
    return Number.isSafeInteger(value) && value >= 0 ? value : 0;
  }

  function uniqueCandidates(source) {
    if (!Array.isArray(source)) return [];
    const seen = new Set();
    const result = [];
    for (const value of source) {
      if (typeof value !== "string" || !CANDIDATE_ID.test(value) || seen.has(value)) continue;
      seen.add(value);
      result.push(value);
    }
    return result;
  }

  function sample(rng) {
    let value;
    try {
      value = rng();
    } catch (_error) {
      return null;
    }
    return typeof value === "number" && Number.isFinite(value) && value >= 0 && value < 1
      ? value
      : null;
  }

  function createRound(options = {}) {
    if (!options || typeof options !== "object" || Array.isArray(options)) options = {};
    const turn = normalizedTurn(options.turn);
    const chance = normalizedChance(options.chance);
    const rng = typeof options.rng === "function" ? options.rng : Math.random;
    const candidates = uniqueCandidates(options.candidates);
    const chanceSample = sample(rng);
    if (chanceSample === null || chanceSample >= chance || candidates.length === 0) {
      return { turn, permitted: false, order: [], selected: null, spent: null };
    }

    const order = candidates.slice();
    for (let index = order.length - 1; index > 0; index -= 1) {
      const shuffleSample = sample(rng);
      if (shuffleSample === null) {
        return { turn, permitted: false, order: [], selected: null, spent: null };
      }
      const target = Math.floor(shuffleSample * (index + 1));
      [order[index], order[target]] = [order[target], order[index]];
    }
    const preferredIndex = order.indexOf(options.preferred);
    if (preferredIndex > 0) order.unshift(...order.splice(preferredIndex, 1));
    return { turn, permitted: true, order, selected: order[0], spent: null };
  }

  function skip(round, id) {
    if (!round || round.permitted !== true || round.spent !== null || round.selected !== id) return false;
    if (!Array.isArray(round.order) || round.order[0] !== id) return false;
    round.order.shift();
    round.selected = round.order.length ? round.order[0] : null;
    return true;
  }

  function spend(round, id) {
    if (!round || round.permitted !== true || round.spent !== null || round.selected !== id) return false;
    if (!Array.isArray(round.order) || round.order[0] !== id) return false;
    round.spent = id;
    return true;
  }

  return Object.freeze({ createRound, skip, spend });
});
