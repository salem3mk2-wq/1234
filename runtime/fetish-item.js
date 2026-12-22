(function attachChessFetishItem(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessFetishItem = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createFetishItemModule() {
  "use strict";

  const catalog = Object.freeze([
    Object.freeze({ id: "stockings", priceYuan: 400 }),
    Object.freeze({ id: "panties", priceYuan: 2000 }),
    Object.freeze({ id: "bra", priceYuan: 4000 })
  ]);

  function getItem(id) {
    return catalog.find((item) => item.id === id) || null;
  }

  function selectShiftedMove(piece, intended, board, rules, evaluateBoardForBlack) {
    const dx = Math.sign(intended.x - piece.x);
    const dy = Math.sign(intended.y - piece.y);
    if (dx === 0 && dy === 0) return null;

    const legalMoves = rules.getLegalMoves(piece, board);
    const shifted = legalMoves.find((move) => move.x === intended.x + dx && move.y === intended.y + dy);
    // The bra must not turn an intended self-check into a safe move.
    if (!shifted || !legalMoves.some((move) => move.x === intended.x && move.y === intended.y)) return null;

    const opponent = rules.opponent(piece.side);
    function scoreAfter(move) {
      const next = rules.cloneBoard(board);
      const { captured } = rules.applyMoveToBoard(next, piece.id, move);
      if (captured?.type === "general" || !rules.hasLegalMoveForSide(opponent, next)) return -Infinity;
      return evaluateBoardForBlack(next);
    }

    const shiftedScore = scoreAfter(shifted);
    return Number.isFinite(shiftedScore) && shiftedScore >= scoreAfter(intended) ? shifted : null;
  }

  return Object.freeze({ catalog, getItem, selectShiftedMove });
});
