(function attachChessRules(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessRules = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createChessRulesModule() {
  "use strict";

  function createRules(options = {}) {
    const rows = Number.isInteger(options.rows) ? options.rows : 10;
    const cols = Number.isInteger(options.cols) ? options.cols : 9;
    const red = options.red || "red";
    const black = options.black || "black";
    const palaceCenterX = Math.floor(cols / 2);
    const riverTopY = Math.floor(rows / 2) - 1;
    const riverBottomY = riverTopY + 1;
    const defaultOrderScore = typeof options.defaultOrderScore === "function"
      ? options.defaultOrderScore
      : () => 0;

    const clonedBoards = new WeakSet();
    const occupancyCache = new WeakMap();
    const pieceByIdCache = new WeakMap();
    const threatCache = new WeakMap();
    const generalCaptureCache = new WeakMap();
    const attackersCache = new WeakMap();

    function inBounds(x, y) {
      return x >= 0 && x < cols && y >= 0 && y < rows;
    }

    function insidePalace(side, x, y) {
      if (x < palaceCenterX - 1 || x > palaceCenterX + 1) return false;
      return side === red ? y >= rows - 3 && y < rows : y >= 0 && y <= 2;
    }

    function crossedRiver(piece) {
      return piece.side === red ? piece.y <= riverTopY : piece.y >= riverBottomY;
    }

    function shouldCache(board) {
      return clonedBoards.has(board);
    }

    function squareKey(x, y) {
      return y * cols + x;
    }

    function cachedOccupancy(board) {
      let occupancy = occupancyCache.get(board);
      if (occupancy) return occupancy;
      occupancy = new Map();
      board.forEach((piece) => {
        if (piece.alive) occupancy.set(squareKey(piece.x, piece.y), piece);
      });
      occupancyCache.set(board, occupancy);
      return occupancy;
    }

    function cachedPiecesById(board) {
      let piecesById = pieceByIdCache.get(board);
      if (piecesById) return piecesById;
      piecesById = new Map();
      board.forEach((piece) => piecesById.set(piece.id, piece));
      pieceByIdCache.set(board, piecesById);
      return piecesById;
    }

    function cachedAnalysisValue(cache, board, key, compute) {
      if (!shouldCache(board)) return compute();
      let boardCache = cache.get(board);
      if (!boardCache) {
        boardCache = new Map();
        cache.set(board, boardCache);
      }
      if (boardCache.has(key)) return boardCache.get(key);
      const value = compute();
      boardCache.set(key, value);
      return value;
    }

    function invalidateBoard(board) {
      if (!shouldCache(board)) return;
      occupancyCache.delete(board);
      pieceByIdCache.delete(board);
      threatCache.delete(board);
      generalCaptureCache.delete(board);
      attackersCache.delete(board);
    }

    function getPieceAt(x, y, board) {
      if (shouldCache(board)) return cachedOccupancy(board).get(squareKey(x, y)) || null;
      return board.find((piece) => piece.alive && piece.x === x && piece.y === y) || null;
    }

    function getPieceById(id, board) {
      if (shouldCache(board)) return cachedPiecesById(board).get(id) || null;
      return board.find((piece) => piece.id === id) || null;
    }

    function opponent(side) {
      return side === red ? black : red;
    }

    function cloneBoard(board) {
      const nextBoard = board.map((piece) => ({ ...piece }));
      clonedBoards.add(nextBoard);
      return nextBoard;
    }

    function pushMove(moves, piece, x, y, board) {
      if (!inBounds(x, y)) return;
      const target = getPieceAt(x, y, board);
      if (target && target.side === piece.side) return;
      moves.push({
        x,
        y,
        captureId: target ? target.id : null,
        captureType: target ? target.type : null,
        captureValue: target ? target.value : 0
      });
    }

    function generateLineMoves(piece, board, moves, mode) {
      const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      directions.forEach(([dx, dy]) => {
        let x = piece.x + dx;
        let y = piece.y + dy;
        let screens = 0;
        while (inBounds(x, y)) {
          const target = getPieceAt(x, y, board);
          if (mode === "chariot") {
            if (!target) {
              moves.push({ x, y, captureId: null, captureType: null, captureValue: 0 });
            } else {
              if (target.side !== piece.side) {
                moves.push({
                  x,
                  y,
                  captureId: target.id,
                  captureType: target.type,
                  captureValue: target.value
                });
              }
              break;
            }
          } else if (!target && screens === 0) {
            moves.push({ x, y, captureId: null, captureType: null, captureValue: 0 });
          } else if (target) {
            screens += 1;
            if (screens === 2) {
              if (target.side !== piece.side) {
                moves.push({
                  x,
                  y,
                  captureId: target.id,
                  captureType: target.type,
                  captureValue: target.value
                });
              }
              break;
            }
          }
          x += dx;
          y += dy;
        }
      });
    }

    function generateRawMoves(piece, board) {
      if (!piece || !piece.alive) return [];
      const moves = [];
      const side = piece.side;

      if (piece.type === "general") {
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
          const x = piece.x + dx;
          const y = piece.y + dy;
          if (insidePalace(side, x, y)) pushMove(moves, piece, x, y, board);
        });

        let y = piece.y + (side === red ? -1 : 1);
        while (inBounds(piece.x, y)) {
          const target = getPieceAt(piece.x, y, board);
          if (target) {
            if (target.type === "general" && target.side !== side) {
              moves.push({
                x: piece.x,
                y,
                captureId: target.id,
                captureType: target.type,
                captureValue: target.value
              });
            }
            break;
          }
          y += side === red ? -1 : 1;
        }
      }

      if (piece.type === "advisor") {
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dx, dy]) => {
          const x = piece.x + dx;
          const y = piece.y + dy;
          if (insidePalace(side, x, y)) pushMove(moves, piece, x, y, board);
        });
      }

      if (piece.type === "elephant") {
        [[2, 2], [2, -2], [-2, 2], [-2, -2]].forEach(([dx, dy]) => {
          const x = piece.x + dx;
          const y = piece.y + dy;
          const eyeX = piece.x + dx / 2;
          const eyeY = piece.y + dy / 2;
          const riverOk = side === red ? y >= riverBottomY : y <= riverTopY;
          if (riverOk && !getPieceAt(eyeX, eyeY, board)) pushMove(moves, piece, x, y, board);
        });
      }

      if (piece.type === "horse") {
        [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]].forEach(([dx, dy]) => {
          const legX = Math.abs(dx) === 2 ? piece.x + dx / 2 : piece.x;
          const legY = Math.abs(dy) === 2 ? piece.y + dy / 2 : piece.y;
          if (!getPieceAt(legX, legY, board)) pushMove(moves, piece, piece.x + dx, piece.y + dy, board);
        });
      }

      if (piece.type === "chariot") generateLineMoves(piece, board, moves, "chariot");
      if (piece.type === "cannon") generateLineMoves(piece, board, moves, "cannon");

      if (piece.type === "soldier") {
        const forward = side === red ? -1 : 1;
        pushMove(moves, piece, piece.x, piece.y + forward, board);
        if (crossedRiver(piece)) {
          pushMove(moves, piece, piece.x - 1, piece.y, board);
          pushMove(moves, piece, piece.x + 1, piece.y, board);
        }
      }

      return moves;
    }

    function applyMoveToBoard(board, pieceId, move) {
      const moving = getPieceById(pieceId, board);
      const captured = getPieceAt(move.x, move.y, board);
      if (captured && captured.id !== moving.id) captured.alive = false;
      moving.x = move.x;
      moving.y = move.y;
      invalidateBoard(board);
      return { moving, captured };
    }

    function countScreensBetween(piece, x, y, board) {
      if (piece.x !== x && piece.y !== y) return -1;
      const stepX = x === piece.x ? 0 : (x > piece.x ? 1 : -1);
      const stepY = y === piece.y ? 0 : (y > piece.y ? 1 : -1);
      let cx = piece.x + stepX;
      let cy = piece.y + stepY;
      let screens = 0;
      while (cx !== x || cy !== y) {
        if (getPieceAt(cx, cy, board)) screens += 1;
        cx += stepX;
        cy += stepY;
      }
      return screens;
    }

    function targetBlockedByAlly(piece, x, y, board) {
      const target = getPieceAt(x, y, board);
      return Boolean(target && target.side === piece.side);
    }

    function pieceThreatensSquare(piece, x, y, board) {
      if (!piece || !piece.alive || !inBounds(x, y)) return false;
      if (piece.x === x && piece.y === y) return false;

      const dx = x - piece.x;
      const dy = y - piece.y;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      const side = piece.side;

      if (piece.type === "general") {
        if (absX + absY === 1 && insidePalace(side, x, y)) return !targetBlockedByAlly(piece, x, y, board);
        const forward = side === red ? -1 : 1;
        if (dx !== 0 || dy * forward <= 0) return false;
        const target = getPieceAt(x, y, board);
        return Boolean(target && target.type === "general" && target.side !== side && countScreensBetween(piece, x, y, board) === 0);
      }

      if (piece.type === "advisor") {
        return absX === 1 && absY === 1 && insidePalace(side, x, y) && !targetBlockedByAlly(piece, x, y, board);
      }

      if (piece.type === "elephant") {
        const riverOk = side === red ? y >= riverBottomY : y <= riverTopY;
        return absX === 2 && absY === 2 && riverOk
          && !getPieceAt(piece.x + dx / 2, piece.y + dy / 2, board)
          && !targetBlockedByAlly(piece, x, y, board);
      }

      if (piece.type === "horse") {
        if (!((absX === 1 && absY === 2) || (absX === 2 && absY === 1))) return false;
        const legX = absX === 2 ? piece.x + dx / 2 : piece.x;
        const legY = absY === 2 ? piece.y + dy / 2 : piece.y;
        return !getPieceAt(legX, legY, board) && !targetBlockedByAlly(piece, x, y, board);
      }

      if (piece.type === "chariot") {
        return (dx === 0 || dy === 0)
          && countScreensBetween(piece, x, y, board) === 0
          && !targetBlockedByAlly(piece, x, y, board);
      }

      if (piece.type === "cannon") {
        if (dx !== 0 && dy !== 0) return false;
        const screens = countScreensBetween(piece, x, y, board);
        if (screens < 0) return false;
        const target = getPieceAt(x, y, board);
        if (target && target.side === side) return false;
        if (screens === 0) return !target;
        return screens === 1 && Boolean(target);
      }

      if (piece.type === "soldier") {
        const forward = side === red ? -1 : 1;
        const canStep = (dx === 0 && dy === forward) || (crossedRiver(piece) && absX === 1 && dy === 0);
        return canStep && !targetBlockedByAlly(piece, x, y, board);
      }

      return false;
    }

    function isGeneralThreatened(side, board) {
      return cachedAnalysisValue(threatCache, board, side, () => {
        const general = board.find((piece) => piece.alive && piece.side === side && piece.type === "general");
        if (!general) return true;
        return board.some((enemy) => enemy.alive && enemy.side !== side
          && pieceThreatensSquare(enemy, general.x, general.y, board));
      });
    }

    function wouldLeaveGeneralThreatened(piece, move, board) {
      const moving = getPieceById(piece && piece.id, board);
      if (!moving || !move) return true;
      const captured = getPieceAt(move.x, move.y, board);
      const fromX = moving.x;
      const fromY = moving.y;
      const capturedAlive = captured ? captured.alive : false;
      try {
        if (captured && captured.id !== moving.id) captured.alive = false;
        moving.x = move.x;
        moving.y = move.y;
        invalidateBoard(board);
        return isGeneralThreatened(moving.side, board);
      } finally {
        moving.x = fromX;
        moving.y = fromY;
        if (captured && captured.id !== moving.id) captured.alive = capturedAlive;
        invalidateBoard(board);
      }
    }

    function getLegalMoves(piece, board, respectSelfCheck = true) {
      const raw = generateRawMoves(piece, board);
      if (!respectSelfCheck) return raw;
      return raw.filter((move) => !wouldLeaveGeneralThreatened(piece, move, board));
    }

    function limitCandidates(candidates, limit, orderScore) {
      if (!limit || candidates.length <= limit) return candidates;
      return candidates
        .map((candidate) => ({ candidate, score: orderScore(candidate) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(({ candidate }) => candidate);
    }

    function legalMovesForSide(side, board, options = {}) {
      const rawCandidates = board
        .filter((piece) => piece.alive && piece.side === side)
        .flatMap((piece) => generateRawMoves(piece, board).map((move) => ({ piece, move })));
      const mustSearchAllEvasions = Boolean(options.prelimit && isGeneralThreatened(side, board));
      const candidates = mustSearchAllEvasions
        ? rawCandidates
        : limitCandidates(rawCandidates, options.prelimit || 0, options.orderScore || defaultOrderScore);
      const filtered = candidates.filter(({ piece, move }) => !wouldLeaveGeneralThreatened(piece, move, board));
      if (options.prelimit && rawCandidates.length > candidates.length && filtered.length === 0) {
        return rawCandidates.filter(({ piece, move }) => !wouldLeaveGeneralThreatened(piece, move, board));
      }
      return filtered;
    }

    function hasLegalMoveForSide(side, board) {
      const pieces = board.filter((piece) => piece.alive && piece.side === side);
      for (const piece of pieces) {
        const rawMoves = generateRawMoves(piece, board);
        for (const move of rawMoves) {
          if (!wouldLeaveGeneralThreatened(piece, move, board)) return true;
        }
      }
      return false;
    }

    function attackersOfSquare(side, x, y, board) {
      return cachedAnalysisValue(attackersCache, board, `${side}:${x},${y}`, () => (
        board.filter((piece) => piece.alive && piece.side === side && pieceThreatensSquare(piece, x, y, board))
      ));
    }

    function minAttackerValue(side, x, y, board) {
      return cachedAnalysisValue(attackersCache, board, `${side}:min:${x},${y}`, () => {
        let minValue = 0;
        board.forEach((piece) => {
          if (!piece.alive || piece.side !== side) return;
          if (!pieceThreatensSquare(piece, x, y, board)) return;
          minValue = minValue ? Math.min(minValue, piece.value) : piece.value;
        });
        return minValue;
      });
    }

    function sideHasSquareAttacker(side, x, y, board, ignoredPieceId = "") {
      const compute = () => board.some((piece) => (
        piece.alive
        && piece.side === side
        && piece.id !== ignoredPieceId
        && pieceThreatensSquare(piece, x, y, board)
      ));
      if (!ignoredPieceId) {
        return cachedAnalysisValue(attackersCache, board, `${side}:has:${x},${y}`, compute);
      }
      const ignoredPiece = getPieceById(ignoredPieceId, board);
      if (!ignoredPiece || !ignoredPiece.alive || ignoredPiece.x !== x || ignoredPiece.y !== y) return compute();
      const originalSide = ignoredPiece.side;
      try {
        ignoredPiece.side = opponent(originalSide);
        invalidateBoard(board);
        return compute();
      } finally {
        ignoredPiece.side = originalSide;
        invalidateBoard(board);
      }
    }

    function sideCanCaptureGeneral(side, targetSide, board) {
      return cachedAnalysisValue(generalCaptureCache, board, `${side}>${targetSide}`, () => {
        if (side === targetSide) return false;
        const general = board.find((piece) => piece.alive && piece.side === targetSide && piece.type === "general");
        if (!general) return false;
        return board.some((piece) => piece.alive && piece.side === side
          && pieceThreatensSquare(piece, general.x, general.y, board));
      });
    }

    return Object.freeze({
      inBounds,
      insidePalace,
      crossedRiver,
      opponent,
      cloneBoard,
      invalidateBoard,
      getPieceAt,
      getPieceById,
      generateRawMoves,
      applyMoveToBoard,
      pieceThreatensSquare,
      isGeneralThreatened,
      wouldLeaveGeneralThreatened,
      getLegalMoves,
      legalMovesForSide,
      hasLegalMoveForSide,
      attackersOfSquare,
      minAttackerValue,
      sideHasSquareAttacker,
      sideCanCaptureGeneral
    });
  }

  return Object.freeze({ createRules });
});
