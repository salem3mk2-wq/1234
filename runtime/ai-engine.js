(function attachChessAIEngine(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessAIEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createChessAIEngineModule() {
  "use strict";

  const DEFAULT_LEVELS = {
    1: { label: "入門", scorer: "soft", plies: 1, rootLimit: 4, branchLimit: 2, legalLimit: 10, quiescenceDepth: 0, quiescenceBranch: 0, aggression: 0 },
    2: { label: "休閒", scorer: "material", plies: 1, rootLimit: 5, branchLimit: 3, legalLimit: 14, quiescenceDepth: 0, quiescenceBranch: 0, aggression: 0.05 },
    3: { label: "熟練", scorer: "search", plies: 2, rootLimit: 6, branchLimit: 4, legalLimit: 16, quiescenceDepth: 1, quiescenceBranch: 3, aggression: 0.08 },
    4: { label: "專家", scorer: "search", plies: 3, rootLimit: 6, branchLimit: 4, legalLimit: 18, quiescenceDepth: 1, quiescenceBranch: 3, aggression: 0.1 },
    5: { label: "大師", scorer: "search", plies: 3, rootLimit: 8, branchLimit: 4, legalLimit: 24, quiescenceDepth: 2, quiescenceBranch: 3, aggression: 0.12 }
  };

  const DEFAULT_CONFIG = {
    rows: 10,
    red: "red",
    black: "black",
    winScore: 1000000,
    minLevel: 1,
    maxLevel: 5,
    activityMoveWeights: {
      chariot: 0.55,
      cannon: 0.48,
      horse: 0.72,
      elephant: 0.3,
      advisor: 0.3,
      soldier: 0.42,
      general: 0
    },
    levels: DEFAULT_LEVELS
  };

  function deepFreeze(value) {
    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  }

  function mergeConfig(overrides = {}) {
    const levels = {};
    const configuredLevels = overrides.levels || {};
    Object.keys(DEFAULT_LEVELS).forEach((key) => {
      levels[key] = { ...DEFAULT_LEVELS[key], ...(configuredLevels[key] || {}) };
    });
    Object.keys(configuredLevels).forEach((key) => {
      if (!levels[key]) levels[key] = { ...configuredLevels[key] };
    });
    return deepFreeze({
      ...DEFAULT_CONFIG,
      ...overrides,
      activityMoveWeights: {
        ...DEFAULT_CONFIG.activityMoveWeights,
        ...(overrides.activityMoveWeights || {})
      },
      levels
    });
  }

  function assertRules(rules) {
    const required = [
      "opponent", "cloneBoard", "generateRawMoves", "applyMoveToBoard",
      "isGeneralThreatened", "getLegalMoves", "legalMovesForSide",
      "hasLegalMoveForSide", "minAttackerValue", "sideHasSquareAttacker",
      "sideCanCaptureGeneral", "crossedRiver"
    ];
    const missing = required.filter((name) => !rules || typeof rules[name] !== "function");
    if (missing.length) throw new TypeError(`ChessAIEngine requires ChessRules methods: ${missing.join(", ")}`);
  }

  function createMetrics(profile) {
    if (!profile || typeof profile !== "object") {
      throw new TypeError("ChessAIEngine.createMetrics requires an AI profile");
    }
    const numericFields = [
      "level", "plies", "rootLimit", "branchLimit", "legalLimit",
      "quiescenceDepth", "quiescenceBranch"
    ];
    if (typeof profile.scorer !== "string" || numericFields.some((key) => !Number.isFinite(profile[key]))) {
      throw new TypeError("ChessAIEngine.createMetrics received an invalid AI profile");
    }
    return {
      level: profile.level,
      profile: profile.scorer,
      plies: profile.plies,
      rootLimit: profile.rootLimit,
      branchLimit: profile.branchLimit,
      legalLimit: profile.legalLimit,
      quiescenceDepth: profile.quiescenceDepth,
      quiescenceBranch: profile.quiescenceBranch,
      rootLegalMoves: 0,
      nodes: 0,
      cutoffs: 0,
      quiescenceNodes: 0,
      quiescenceCutoffs: 0,
      quiescenceMoves: 0,
      quiescenceMaxDepth: 0,
      scoredCandidates: 0,
      forcedEvasionOverflow: 0,
      maxEffectiveBranch: 0,
      thinkMs: 0
    };
  }

  function createEngine(options = {}) {
    const rules = options.rules;
    assertRules(rules);
    const config = mergeConfig(options.config);
    const readProfile = typeof options.getProfile === "function" ? options.getProfile : null;
    const readContext = typeof options.getContext === "function" ? options.getContext : () => ({});
    const { rows, red, black, winScore } = config;

    function normalizeLevel(level) {
      return Math.max(
        config.minLevel,
        Math.min(config.maxLevel, Math.round(Number(level) || config.minLevel))
      );
    }

    function profile(level) {
      const supplied = level === undefined && readProfile ? readProfile() : null;
      const normalizedLevel = normalizeLevel(level === undefined ? supplied && supplied.level : level);
      const base = config.levels[normalizedLevel] || config.levels[config.minLevel];
      return Object.freeze({
        level: normalizedLevel,
        ...base,
        ...(supplied || {}),
        level: normalizedLevel
      });
    }

    function context(activeProfile = profile()) {
      const supplied = readContext() || {};
      return {
        pressureLevel: normalizeLevel(
          supplied.pressureLevel === undefined ? activeProfile.level : supplied.pressureLevel
        ),
        cheatUnlocked: Boolean(supplied.cheatUnlocked)
      };
    }

    function profileKey(activeProfile = profile()) {
      return `${activeProfile.level}:${activeProfile.scorer}:${activeProfile.plies}:${activeProfile.rootLimit}:${activeProfile.branchLimit}:${activeProfile.legalLimit}:${activeProfile.quiescenceDepth}:${activeProfile.quiescenceBranch}`;
    }

    function createEngineMetrics(activeProfile = profile()) {
      return createMetrics(activeProfile);
    }

    function terminalScore(board) {
      const redGeneralAlive = board.some((piece) => piece.alive && piece.side === red && piece.type === "general");
      const blackGeneralAlive = board.some((piece) => piece.alive && piece.side === black && piece.type === "general");
      if (!redGeneralAlive) return winScore;
      if (!blackGeneralAlive) return -winScore;
      return null;
    }

    function positionalBonus(piece) {
      const center = 8 - Math.abs(4 - piece.x);
      const advancement = piece.side === black ? piece.y : rows - 1 - piece.y;
      if (piece.type === "soldier") return advancement * 3 + center;
      if (piece.type === "horse" || piece.type === "cannon") return center * 2 + Math.min(advancement, 5);
      if (piece.type === "chariot") return center;
      if (piece.type === "advisor" || piece.type === "elephant") return 2;
      return 0;
    }

    function pieceActivityBonus(piece, board) {
      if (!piece || !piece.alive || piece.type === "general") return 0;
      const moves = rules.generateRawMoves(piece, board);
      const quietMoves = moves.filter((move) => !move.captureId).length;
      const captures = moves.filter((move) => move.captureId && move.captureType !== "general");
      let score = moves.length * (config.activityMoveWeights[piece.type] || 0);
      if (piece.type === "chariot") score += Math.max(0, quietMoves - 6) * 0.32;
      if (piece.type === "cannon") {
        score += captures.reduce((total, move) => total + Math.min(8, move.captureValue * 0.16), 0);
      }
      if (piece.type === "horse") score -= Math.max(0, 4 - moves.length) * 1.15;
      if (piece.type === "soldier" && rules.crossedRiver(piece)) score += 3.5;
      return score;
    }

    function evaluateSideTacticalStructure(side, board) {
      const enemy = rules.opponent(side);
      const pieces = board.filter((piece) => piece.alive && piece.side === side);
      let activity = 0;
      let hangingPenalty = 0;
      let defendedUnderAttack = 0;
      pieces.forEach((piece) => {
        if (piece.type === "general") return;
        activity += pieceActivityBonus(piece, board);
        if (!rules.sideHasSquareAttacker(enemy, piece.x, piece.y, board)) return;
        if (rules.sideHasSquareAttacker(side, piece.x, piece.y, board, piece.id)) {
          defendedUnderAttack += Math.min(5, piece.value * 0.08);
        } else {
          hangingPenalty += Math.min(58, piece.value * 0.62);
        }
      });

      const general = pieces.find((piece) => piece.type === "general");
      const advisors = pieces.filter((piece) => piece.type === "advisor").length;
      const elephants = pieces.filter((piece) => piece.type === "elephant").length;
      const generalEscapes = general ? Math.min(4, rules.getLegalMoves(general, board).length) : 0;
      const generalSafety = advisors * 3.2 + elephants * 1.8 + generalEscapes * 1.4;
      return {
        side,
        activity,
        hangingPenalty,
        defendedUnderAttack,
        generalSafety,
        total: activity + defendedUnderAttack + generalSafety - hangingPenalty
      };
    }

    function boardEvaluationBreakdown(board) {
      let materialScore = 0;
      let positionalScore = 0;
      board.forEach((piece) => {
        if (!piece.alive || piece.type === "general") return;
        const sign = piece.side === black ? 1 : -1;
        materialScore += sign * piece.value * 10;
        positionalScore += sign * positionalBonus(piece);
      });
      const blackStructure = evaluateSideTacticalStructure(black, board);
      const redStructure = evaluateSideTacticalStructure(red, board);
      const checkScore = (rules.isGeneralThreatened(red, board) ? 90 : 0)
        - (rules.isGeneralThreatened(black, board) ? 120 : 0);
      const structureScore = blackStructure.total - redStructure.total;
      return {
        materialScore,
        positionalScore,
        structureScore,
        checkScore,
        blackStructure,
        redStructure,
        total: materialScore + positionalScore + structureScore + checkScore
      };
    }

    function evaluateBoardForBlack(board) {
      const terminal = terminalScore(board);
      return terminal === null ? boardEvaluationBreakdown(board).total : terminal;
    }

    function moveTacticalBonus(side, piece, move, boardAfter) {
      let score = 0;
      if (move.captureType === "general") score += winScore / 2;
      score += move.captureValue * 2;
      if (piece.type === "soldier") score += side === black ? move.y : rows - 1 - move.y;
      score += 8 - Math.abs(4 - move.x);
      if (rules.sideCanCaptureGeneral(side, rules.opponent(side), boardAfter)) score += 60;

      const cheapestEnemyAttacker = rules.minAttackerValue(rules.opponent(side), move.x, move.y, boardAfter);
      if (cheapestEnemyAttacker) {
        const exchangeLoss = Math.max(0, piece.value - move.captureValue);
        score -= exchangeLoss * 6;
        score -= piece.value * 2;
        if (cheapestEnemyAttacker > piece.value) score += 12;
      } else {
        score += Math.min(24, piece.value / 3);
      }
      if (rules.sideHasSquareAttacker(side, move.x, move.y, boardAfter, piece.id)) {
        score += Math.min(18, piece.value / 4);
      }
      return side === black ? score : -score;
    }

    function deterministicMoveTieBreak(piece, move) {
      const seed = piece.x * 13 + piece.y * 17 + move.x * 19 + move.y * 23 + piece.value;
      return (seed % 97) / 1000;
    }

    function cheapMoveOrderScore(candidate) {
      const { piece, move } = candidate;
      if (move.captureType === "general") return winScore;
      const movedPiece = { ...piece, x: move.x, y: move.y };
      const advancement = piece.side === black ? move.y : rows - 1 - move.y;
      return move.captureValue * 120
        + positionalBonus(movedPiece) * 4
        + advancement * 3
        + Math.min(piece.value, 90) * 0.08
        + deterministicMoveTieBreak(piece, move);
    }

    function cheapSoftMoveOrderScore(candidate) {
      const { piece, move } = candidate;
      if (move.captureType === "general") return winScore;
      const movedPiece = { ...piece, x: move.x, y: move.y };
      return (move.captureId ? -move.captureValue * 120 : 180)
        + (piece.type === "soldier" ? 24 : 0)
        + positionalBonus(movedPiece) * 0.4
        + deterministicMoveTieBreak(piece, move);
    }

    function stableRank(items, scorer) {
      return items
        .map((item, index) => ({ item, index, score: scorer(item) }))
        .sort((a, b) => b.score - a.score || a.index - b.index)
        .map(({ item }) => item);
    }

    function bumpMetric(metrics, key, amount = 1) {
      if (metrics) metrics[key] = (Number(metrics[key]) || 0) + amount;
    }

    function limitRootCandidates(moves, board, metrics = null, activeProfile = profile()) {
      const side = moves[0] && moves[0].piece ? moves[0].piece.side : black;
      const limit = Math.min(moves.length, activeProfile.rootLimit);
      if (moves.length && rules.isGeneralThreatened(side, board)) {
        if (metrics && moves.length > limit) bumpMetric(metrics, "forcedEvasionOverflow", moves.length - limit);
        if (metrics) metrics.maxEffectiveBranch = Math.max(metrics.maxEffectiveBranch || 0, moves.length);
        return moves.slice();
      }
      if (moves.length <= limit) return moves.slice();
      const liveContext = context(activeProfile);
      const orderScore = activeProfile.scorer === "soft" && !liveContext.cheatUnlocked
        ? cheapSoftMoveOrderScore
        : cheapMoveOrderScore;
      return stableRank(moves, orderScore).slice(0, limit);
    }

    function limitSearchBranches(moves, board, metrics = null, activeProfile = profile()) {
      const side = moves[0] && moves[0].piece ? moves[0].piece.side : black;
      const limit = Math.min(moves.length, activeProfile.branchLimit);
      if (moves.length && rules.isGeneralThreatened(side, board)) {
        if (metrics && moves.length > limit) bumpMetric(metrics, "forcedEvasionOverflow", moves.length - limit);
        if (metrics) metrics.maxEffectiveBranch = Math.max(metrics.maxEffectiveBranch || 0, moves.length);
        return moves.slice();
      }
      return stableRank(moves, cheapMoveOrderScore).slice(0, limit);
    }

    function quiescenceMoveOrderScore(entry) {
      const { candidate, givesCheck } = entry;
      const captureScore = candidate.move.captureType === "general"
        ? winScore
        : candidate.move.captureValue * 150 - candidate.piece.value * 0.7;
      return captureScore + (givesCheck ? 110 : 0)
        + deterministicMoveTieBreak(candidate.piece, candidate.move);
    }

    function quiescenceTacticalMoves(board, sideToMove, legalMoves, metrics, activeProfile) {
      const inCheck = rules.isGeneralThreatened(sideToMove, board);
      const decorated = [];
      legalMoves.forEach((candidate) => {
        const nextBoard = rules.cloneBoard(board);
        rules.applyMoveToBoard(nextBoard, candidate.piece.id, candidate.move);
        const givesCheck = rules.isGeneralThreatened(rules.opponent(sideToMove), nextBoard);
        if (inCheck || candidate.move.captureId || givesCheck) decorated.push({ candidate, nextBoard, givesCheck });
      });
      const ordered = stableRank(decorated, quiescenceMoveOrderScore);
      if (inCheck) {
        if (metrics && ordered.length > activeProfile.quiescenceBranch) {
          bumpMetric(metrics, "forcedEvasionOverflow", ordered.length - activeProfile.quiescenceBranch);
        }
        return ordered;
      }
      return ordered.slice(0, activeProfile.quiescenceBranch);
    }

    function quiescenceSearch(board, sideToMove, depth, alpha = -Infinity, beta = Infinity, metrics = null, rootDepth = depth, activeProfile = profile()) {
      bumpMetric(metrics, "nodes");
      bumpMetric(metrics, "quiescenceNodes");
      if (metrics) {
        metrics.quiescenceMaxDepth = Math.max(Number(metrics.quiescenceMaxDepth) || 0, Math.max(0, rootDepth - depth));
      }
      const terminal = terminalScore(board);
      if (terminal !== null) return terminal;
      if (depth <= 0) {
        if (!rules.hasLegalMoveForSide(sideToMove, board)) return sideToMove === black ? -winScore / 2 : winScore / 2;
        return evaluateBoardForBlack(board);
      }

      const legalMoves = rules.legalMovesForSide(sideToMove, board, { orderScore: cheapMoveOrderScore });
      if (!legalMoves.length) return sideToMove === black ? -winScore / 2 : winScore / 2;
      const inCheck = rules.isGeneralThreatened(sideToMove, board);
      const standPat = evaluateBoardForBlack(board);
      const tacticalMoves = quiescenceTacticalMoves(board, sideToMove, legalMoves, metrics, activeProfile);
      bumpMetric(metrics, "quiescenceMoves", tacticalMoves.length);
      if (!tacticalMoves.length) return standPat;

      if (sideToMove === black) {
        let best = inCheck ? -Infinity : standPat;
        if (!inCheck) {
          if (best >= beta) {
            bumpMetric(metrics, "quiescenceCutoffs");
            return best;
          }
          alpha = Math.max(alpha, best);
        }
        for (const entry of tacticalMoves) {
          const value = quiescenceSearch(entry.nextBoard, red, depth - 1, alpha, beta, metrics, rootDepth, activeProfile);
          best = Math.max(best, value);
          alpha = Math.max(alpha, best);
          if (beta <= alpha) {
            bumpMetric(metrics, "quiescenceCutoffs");
            break;
          }
        }
        return best;
      }

      let best = inCheck ? Infinity : standPat;
      if (!inCheck) {
        if (best <= alpha) {
          bumpMetric(metrics, "quiescenceCutoffs");
          return best;
        }
        beta = Math.min(beta, best);
      }
      for (const entry of tacticalMoves) {
        const value = quiescenceSearch(entry.nextBoard, black, depth - 1, alpha, beta, metrics, rootDepth, activeProfile);
        best = Math.min(best, value);
        beta = Math.min(beta, best);
        if (beta <= alpha) {
          bumpMetric(metrics, "quiescenceCutoffs");
          break;
        }
      }
      return best;
    }

    function search(board, sideToMove, depth, alpha = -Infinity, beta = Infinity, metrics = null, activeProfile = profile()) {
      bumpMetric(metrics, "nodes");
      const terminal = terminalScore(board);
      if (terminal !== null) return terminal;
      if (depth <= 0) {
        if (activeProfile.quiescenceDepth > 0) {
          return quiescenceSearch(board, sideToMove, activeProfile.quiescenceDepth, alpha, beta, metrics, activeProfile.quiescenceDepth, activeProfile);
        }
        if (!rules.hasLegalMoveForSide(sideToMove, board)) return sideToMove === black ? -winScore / 2 : winScore / 2;
        return evaluateBoardForBlack(board);
      }

      const moves = rules.legalMovesForSide(sideToMove, board, {
        prelimit: board && board.length ? activeProfile.legalLimit : 0,
        orderScore: cheapMoveOrderScore
      });
      if (!moves.length) return sideToMove === black ? -winScore / 2 : winScore / 2;
      const orderedMoves = limitSearchBranches(moves, board, metrics, activeProfile);
      if (metrics) metrics.maxEffectiveBranch = Math.max(metrics.maxEffectiveBranch || 0, orderedMoves.length);

      if (sideToMove === black) {
        let best = -Infinity;
        for (const candidate of orderedMoves) {
          const nextBoard = rules.cloneBoard(board);
          rules.applyMoveToBoard(nextBoard, candidate.piece.id, candidate.move);
          const value = search(nextBoard, red, depth - 1, alpha, beta, metrics, activeProfile);
          best = Math.max(best, value);
          alpha = Math.max(alpha, best);
          if (beta <= alpha) {
            bumpMetric(metrics, "cutoffs");
            break;
          }
        }
        return best;
      }

      let best = Infinity;
      for (const candidate of orderedMoves) {
        const nextBoard = rules.cloneBoard(board);
        rules.applyMoveToBoard(nextBoard, candidate.piece.id, candidate.move);
        const value = search(nextBoard, black, depth - 1, alpha, beta, metrics, activeProfile);
        best = Math.min(best, value);
        beta = Math.min(beta, best);
        if (beta <= alpha) {
          bumpMetric(metrics, "cutoffs");
          break;
        }
      }
      return best;
    }

    function scoreSearchMove(candidate, board, metrics = null, activeProfile = profile()) {
      const { piece, move } = candidate;
      const nextBoard = rules.cloneBoard(board);
      const { moving, captured } = rules.applyMoveToBoard(nextBoard, piece.id, move);
      if (captured && captured.type === "general") return winScore;
      const lookahead = search(nextBoard, red, activeProfile.plies - 1, -Infinity, Infinity, metrics, activeProfile);
      const tactics = moveTacticalBonus(black, moving, move, nextBoard);
      const aggressionBonus = move.captureValue * activeProfile.aggression
        + (rules.isGeneralThreatened(red, nextBoard) ? 28 * activeProfile.aggression : 0);
      return lookahead + tactics * 0.14 + aggressionBonus + deterministicMoveTieBreak(piece, move);
    }

    function scoreSoftMove(candidate, board) {
      const { piece, move } = candidate;
      const nextBoard = rules.cloneBoard(board);
      rules.applyMoveToBoard(nextBoard, piece.id, move);
      if (move.captureType === "general") return winScore;
      let score = positionalBonus({ ...piece, x: move.x, y: move.y }) * 0.6;
      score += deterministicMoveTieBreak(piece, move) * 20;
      score -= move.captureValue * 6;
      if (rules.isGeneralThreatened(red, nextBoard)) score -= 260;
      if (rules.sideCanCaptureGeneral(black, red, nextBoard)) score -= 360;
      const enemyCanTake = rules.minAttackerValue(red, move.x, move.y, nextBoard);
      if (enemyCanTake && piece.value <= 45) score += 18;
      if (piece.type === "soldier") score += 12;
      return score;
    }

    function scoreMaterialMove(candidate, board, activeProfile = profile()) {
      const { piece, move } = candidate;
      if (move.captureType === "general") return winScore;
      const liveContext = context(activeProfile);
      const advancement = piece.side === black ? move.y : rows - 1 - move.y;
      let score = cheapMoveOrderScore(candidate);
      score += move.captureValue * (liveContext.pressureLevel >= 3 ? liveContext.pressureLevel * 14 : 4);
      const nextBoard = rules.cloneBoard(board);
      rules.applyMoveToBoard(nextBoard, piece.id, move);
      score += evaluateBoardForBlack(nextBoard) * 0.32;
      const enemyCanTake = rules.minAttackerValue(piece.side === black ? red : black, move.x, move.y, nextBoard);
      if (enemyCanTake) {
        score -= Math.max(0, piece.value - move.captureValue) * 150;
        score -= piece.value * 20;
      }
      if (rules.isGeneralThreatened(piece.side === black ? red : black, nextBoard)) score += 160;
      if (piece.type === "soldier") score += advancement * 5;
      if (piece.type === "chariot" || piece.type === "cannon" || piece.type === "horse") {
        score += Math.max(0, 4 - Math.abs(4 - move.x)) * 2;
      }
      return score;
    }

    function selectScorer(metrics = null, board, activeProfile = profile()) {
      const liveContext = context(activeProfile);
      if (activeProfile.scorer === "soft" && !liveContext.cheatUnlocked) {
        return (candidate) => scoreSoftMove(candidate, board);
      }
      if (activeProfile.scorer === "material" && !liveContext.cheatUnlocked) {
        return (candidate) => scoreMaterialMove(candidate, board, activeProfile);
      }
      return (candidate) => scoreSearchMove(candidate, board, metrics, activeProfile);
    }

    // Root width is a performance heuristic, not evidence that omitted quiet
    // defences or checking moves are safe to ignore. Verify mate-in-one against
    // the complete legal set before accepting a mid/high-level decision.
    function immediateWin(side, board) {
      const enemy = rules.opponent(side);
      for (const piece of board) {
        if (!piece.alive || piece.side !== side) continue;
        for (const move of rules.generateRawMoves(piece, board)) {
          const next = rules.cloneBoard(board);
          rules.applyMoveToBoard(next, piece.id, move);
          if (rules.isGeneralThreatened(side, next)) continue;
          if (move.captureType === "general"
            || rules.isGeneralThreatened(enemy, next) && !rules.hasLegalMoveForSide(enemy, next)) {
            return { piece, move };
          }
        }
      }
      return null;
    }

    function forcingMateThreat(side, board) {
      const enemy = rules.opponent(side);
      for (const piece of board) {
        if (!piece.alive || piece.side !== side) continue;
        for (const move of rules.generateRawMoves(piece, board)) {
          const next = rules.cloneBoard(board);
          rules.applyMoveToBoard(next, piece.id, move);
          if (!rules.isGeneralThreatened(enemy, next) || rules.isGeneralThreatened(side, next)) continue;
          const evasions = rules.legalMovesForSide(enemy, next);
          if (!evasions.length) return true;
          if (evasions.every((reply) => {
            const response = rules.cloneBoard(next);
            rules.applyMoveToBoard(response, reply.piece.id, reply.move);
            return Boolean(immediateWin(side, response));
          })) return true;
        }
      }
      return false;
    }

    function rankMoves(moves, scorer, board, metrics = null, activeProfile = profile()) {
      let candidates = limitRootCandidates(moves, board, metrics, activeProfile);
      if (metrics) {
        bumpMetric(metrics, "scoredCandidates", candidates.length);
        metrics.maxEffectiveBranch = Math.max(metrics.maxEffectiveBranch || 0, candidates.length);
      }
      let ranked = stableRank(candidates, scorer);
      if (activeProfile.level < 2 || !ranked.length) return ranked;
      const winningMove = immediateWin(black, board);
      if (winningMove) {
        return [winningMove, ...ranked.filter(({ piece, move }) => (
          piece.id !== winningMove.piece.id || move.x !== winningMove.move.x || move.y !== winningMove.move.y
        ))];
      }
      const permitsMate = (candidate) => {
        const next = rules.cloneBoard(board);
        rules.applyMoveToBoard(next, candidate.piece.id, candidate.move);
        return Boolean(immediateWin(red, next))
          || activeProfile.level >= 3 && forcingMateThreat(red, next);
      };
      if (!permitsMate(ranked[0])) return ranked;
      // A defensive move may have been omitted by both legalLimit and rootLimit.
      // Only expand when the preferred move actually loses to a one-move mate.
      const safe = rules.legalMovesForSide(black, board).filter(candidate => !permitsMate(candidate));
      if (!safe.length) return ranked;
      candidates = limitRootCandidates(safe, board, metrics, activeProfile);
      bumpMetric(metrics, "scoredCandidates", candidates.length);
      ranked = stableRank(candidates, scorer);
      return ranked;
    }

    function chooseMove(board, options = {}) {
      const activeProfile = options.profile || profile();
      const metrics = options.metrics || createMetrics(activeProfile);
      const liveContext = context(activeProfile);
      const moves = options.moves || rules.legalMovesForSide(black, board, {
        prelimit: activeProfile.legalLimit,
        orderScore: activeProfile.scorer === "soft" && !liveContext.cheatUnlocked
          ? cheapSoftMoveOrderScore
          : cheapMoveOrderScore
      });
      metrics.rootLegalMoves = moves.length;
      const rankedMoves = moves.length
        ? rankMoves(moves, selectScorer(metrics, board, activeProfile), board, metrics, activeProfile)
        : [];
      return { choice: rankedMoves[0] || null, rankedMoves, moves, metrics, profile: activeProfile };
    }

    return Object.freeze({
      config,
      profile,
      profileKey,
      createMetrics: createEngineMetrics,
      terminalScore,
      positionalBonus,
      pieceActivityBonus,
      evaluateSideTacticalStructure,
      boardEvaluationBreakdown,
      evaluateBoardForBlack,
      moveTacticalBonus,
      deterministicMoveTieBreak,
      cheapMoveOrderScore,
      cheapSoftMoveOrderScore,
      limitRootCandidates,
      limitSearchBranches,
      quiescenceSearch,
      search,
      scoreSearchMove,
      scoreSoftMove,
      scoreMaterialMove,
      selectScorer,
      immediateWin,
      rankMoves,
      chooseMove
    });
  }

  return Object.freeze({
    DEFAULT_CONFIG: mergeConfig(),
    DEFAULT_LEVELS: deepFreeze(DEFAULT_LEVELS),
    createMetrics,
    createEngine
  });
});
