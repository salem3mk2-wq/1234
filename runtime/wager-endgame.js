(function attachWagerEndgame(root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessWagerEndgame = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const REMOVED_RED_DEFENDERS = 2;
  const RECALLED_BLACK_CHARIOTS = 1;

  function boardKey(board) {
    return board.filter(piece => piece.alive).map(piece => `${piece.id}:${piece.side}:${piece.type}:${piece.x},${piece.y}`).sort().join("|");
  }

  function createPlanner({ rules, playerMoves = (piece, board) => rules.getLegalMoves(piece, board, false) }) {
    const copy = board => board.map(piece => ({ ...piece }));
    const hasGeneral = (board, side) => board.some(piece => piece.alive && piece.side === side && piece.type === "general");
    const descriptor = ({ piece, move }) => ({ pieceId: piece.id, move: { ...move } });
    const afterMove = (board, action) => {
      const next = copy(board);
      rules.applyMoveToBoard(next, action.pieceId, action.move);
      return next;
    };

    // AND over every playable red response, OR over legal black checking moves.
    // Red includes the game's self-check moves and any earned player cheats.
    // Exhausting the search budget is failure, never evidence of forced mate.
    function prove(board, maxBlackMoves = 2, maxNodes = 4000) {
      let nodes = 0;
      const cache = new Map();
      function solve(position, side, remaining) {
        if (++nodes > maxNodes || !hasGeneral(position, "black")) return null;
        const key = `${side}:${remaining}:${boardKey(position)}`;
        if (cache.has(key)) return cache.get(key);
        let proof = null;
        if (!hasGeneral(position, "red")) proof = { side, terminal: "generalCaptured", distance: 0 };
        else if (side === "red" && !rules.hasLegalMoveForSide("red", position)) {
          if (rules.isGeneralThreatened("red", position)) proof = { side, terminal: "checkmate", distance: 0 };
        } else if (remaining > 0 && side === "red") {
          const replies = [];
          const moves = position.filter(piece => piece.alive && piece.side === "red")
            .flatMap(piece => playerMoves(piece, position).map(move => ({ piece, move })));
          for (const candidate of moves) {
            const action = descriptor(candidate);
            const next = solve(afterMove(position, action), "black", remaining);
            if (!next) { replies.length = 0; break; }
            replies.push({ ...action, next });
          }
          if (replies.length) proof = { side, replies, distance: Math.max(...replies.map(reply => reply.next.distance)) };
        } else if (remaining > 0) {
          const candidates = rules.legalMovesForSide("black", position).map(descriptor)
            .map(action => ({ action, board: afterMove(position, action) }))
            .filter(entry => !hasGeneral(entry.board, "red") || rules.isGeneralThreatened("red", entry.board));
          // Inspect immediate finishes first; every selected move is still legal.
          candidates.sort((a, b) => Number(!hasGeneral(b.board, "red") || !rules.hasLegalMoveForSide("red", b.board))
            - Number(!hasGeneral(a.board, "red") || !rules.hasLegalMoveForSide("red", a.board)));
          for (const entry of candidates) {
            const next = solve(entry.board, "red", remaining - 1);
            if (next) { proof = { side, ...entry.action, next, distance: next.distance + 1 }; break; }
          }
        }
        cache.set(key, proof);
        return proof;
      }
      const proof = solve(board, "red", maxBlackMoves);
      return proof ? { proof, nodes } : null;
    }

    function prepare(board, { createReserve, maxBlackMoves = 3 } = {}) {
      if (typeof createReserve !== "function") return null;
      const live = board.filter(piece => piece.alive);
      const occupied = new Set(live.map(piece => `${piece.x},${piece.y}`));
      if (occupied.size !== live.length || live.some(piece => !rules.inBounds(piece.x, piece.y))) return null;
      if (["red", "black"].some(side => live.filter(piece => piece.side === side && piece.type === "general").length !== 1)) return null;
      const general = live.find(piece => piece.side === "red" && piece.type === "general");
      if (!rules.insidePalace("red", general.x, general.y)) return null;
      const defenders = live.filter(piece => piece.side === "red" && piece.type !== "general")
        .sort((a, b) => Number(b.type === "soldier") - Number(a.type === "soldier") || a.value - b.value || a.y - b.y || String(a.id).localeCompare(String(b.id)));
      const fallen = board.filter(piece => !piece.alive && piece.side === "black" && piece.type === "chariot");
      const rooks = Array.from({ length: RECALLED_BLACK_CHARIOTS }, (_, index) => fallen[index] || createReserve(index));
      if (rooks.some(piece => !piece || piece.alive || piece.side !== "black" || piece.type !== "chariot")
        || new Set(rooks.map(piece => piece.id)).size !== rooks.length || rooks.some(piece => !fallen.includes(piece) && board.some(existing => existing.id === piece.id))) return null;

      // Same reversal operations as the existing game: remove red defenders,
      // recall one black chariot. Only this final-tier variant selects attacking
      // recall squares, rather than the ordinary back-row recall squares.
      if (defenders.length < REMOVED_RED_DEFENDERS) return null;
      const keepCount = defenders.length - REMOVED_RED_DEFENDERS;
      const kept = new Set(defenders.slice(0, keepCount).map(piece => piece.id));
      const victims = defenders.filter(piece => !kept.has(piece.id));
      const base = copy(board);
      victims.forEach(victim => { base.find(piece => piece.id === victim.id).alive = false; });
      const files = [0, 8, 1, 7, 2, 6, 3, 5, 4];
      const targets = [6, 7, 5, 8, 9].flatMap(y => files.map(x => ({ x, y })))
        .filter(point => !rules.getPieceAt(point.x, point.y, base));
      let attempts = 0;
      for (let first = 0; first < targets.length && attempts < 100; first += 1) {
        attempts += 1;
        const candidate = copy(base);
        const revivals = rooks.map(rook => {
          const target = targets[first];
          let piece = candidate.find(piece => piece.id === rook.id);
          if (!piece) { piece = { ...rook }; candidate.push(piece); }
          Object.assign(piece, target, { alive: true });
          return { pieceId: rook.id, label: rook.label, type: rook.type, value: rook.value, reserve: !fallen.includes(rook), target: { ...target } };
        });
        if (rules.isGeneralThreatened("black", candidate)
          || !rules.hasLegalMoveForSide("red", candidate)) continue;
        if (prove(candidate, maxBlackMoves)) continue;
        return {
          mechanicId: "advantageReversal", finalEndgame: true, boardKey: boardKey(board), afterBoardKey: boardKey(candidate),
          victims: victims.map(piece => ({ pieceId: piece.id, label: piece.label, type: piece.type, value: piece.value, from: { x: piece.x, y: piece.y } })),
          revivals, boardAfter: candidate
        };
      }
      return null;
    }

    function chooseMove(plan, board) {
      const action = plan?.policy?.[boardKey(board)];
      if (!action) return null;
      return rules.legalMovesForSide("black", board).find(({ piece, move }) => piece.id === action.pieceId
        && move.x === action.move.x && move.y === action.move.y && (move.captureId || null) === (action.move.captureId || null)) || null;
    }

    return Object.freeze({ prepare, prove, chooseMove });
  }

  return Object.freeze({ boardKey, createPlanner, REMOVED_RED_DEFENDERS, RECALLED_BLACK_CHARIOTS });
});
