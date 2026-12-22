(function attachBoardView(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessBoardView = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createBoardViewModule() {
  "use strict";

  const OPPONENT_CHEAT_STALL_MS = 40;
  const NEW_RUN_TRANSITION_MS = 600;

  function requiredFunction(owner, name) {
    const value = owner && owner[name];
    if (typeof value !== "function") throw new TypeError(`board view requires ${name}()`);
    return value;
  }

  function finiteNumber(value, fallback) {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : fallback;
  }

  function pointKey(point) {
    return point ? `${point.x},${point.y}` : "";
  }

  function valueKey(value) {
    return value == null ? "" : String(value);
  }

  function pointMatches(point, x, y) {
    return Boolean(point && point.x === x && point.y === y);
  }

  function counterLabel(piece, options) {
    return piece.label || "";
  }

  function animationFlightItemKey(item) {
    if (!item) return "";
    return [
      item.pieceId || "",
      item.label || "",
      item.type || "",
      pointKey(item.from),
      pointKey(item.target),
      valueKey(item.startX),
      valueKey(item.startY),
      valueKey(item.midX),
      valueKey(item.midY),
      valueKey(item.endX),
      valueKey(item.endY),
      valueKey(item.pathW),
      valueKey(item.pathRotate)
    ].join(",");
  }

  function switchAnimationKey(animation) {
    if (!animation) return "";
    return [
      animation.blackPieceId || "",
      animation.redPieceId || "",
      animation.blackLabel || "",
      animation.redLabel || "",
      animation.blackType || "",
      animation.redType || "",
      pointKey(animation.from),
      pointKey(animation.to),
      valueKey(animation.durationMs),
      valueKey(animation.startedAt)
    ].join(",");
  }

  function reviveAnimationKey(animation) {
    if (!animation) return "";
    return [
      animationFlightItemKey(animation),
      valueKey(animation.durationMs),
      valueKey(animation.startedAt)
    ].join(",");
  }

  function advantageAnimationKey(animation) {
    if (!animation) return "";
    return [
      (animation.victims || []).map(animationFlightItemKey).join("/"),
      (animation.revivals || []).map(animationFlightItemKey).join("/"),
      valueKey(animation.before && animation.before.blackScore),
      valueKey(animation.after && animation.after.blackScore),
      valueKey(animation.finalEndgame),
      valueKey(animation.durationMs),
      valueKey(animation.startedAt)
    ].join(",");
  }

  function boardMoveAnimationKey(animation) {
    if (!animation) return "";
    const captured = animation.captured;
    return [
      animation.sequence || 0,
      animation.pieceId || "",
      animation.side || "",
      animation.type || "",
      animation.label || "",
      pointKey(animation.from),
      pointKey(animation.to),
      pointKey(animation.moveShift?.intended),
      animation.actor || "",
      animation.opponentCheatTell ? 1 : 0,
      captured ? `${captured.pieceId || ""}:${captured.side || ""}:${captured.type || ""}:${captured.label || ""}` : "",
      valueKey(animation.durationMs),
      valueKey(animation.captureDurationMs),
      animation.impact ? [animation.impact.weight, animation.impact.hitStopMs, animation.impact.shakePx,
        animation.impact.shakeMs, animation.impact.delayMs, animation.impact.exitDurationMs].join(":") : ""
    ].join(",");
  }

  function opponentCheatTellTiming(durationMs, enabled) {
    const duration = Math.max(1, Number(durationMs) || 1);
    const stallMs = enabled ? Math.min(OPPONENT_CHEAT_STALL_MS, duration * 0.2) : 0;
    const stallStartMs = duration * 0.07802106064161768;
    return Object.freeze({
      durationMs: duration,
      stallMs,
      stallStartMs,
      stallEndMs: stallStartMs + stallMs,
      travelProgress: 0.24
    });
  }

  function fatalBlunderKey(presentation) {
    if (!presentation || !presentation.active) return "";
    const playerMove = presentation.playerMove || {};
    const killer = presentation.killer || {};
    return [
      presentation.sequence,
      presentation.phase,
      playerMove.pieceId || "",
      pointKey(playerMove.to),
      killer.pieceId || "",
      pointKey(killer.from),
      pointKey(killer.to),
      pointKey(killer.general)
    ].join(":");
  }

  function boardStateKey(pieces) {
    return (pieces || [])
      .filter((piece) => piece.alive)
      .map((piece) => `${piece.id}:${piece.x},${piece.y}`)
      .join("|");
  }

  function createBoardRenderKey(model) {
    const legalTargets = model.legalTargets || [];
    const falseOpening = model.falseOpening;
    const temptation = model.temptationTarget || {};
    const serviceSuggestion = model.serviceSuggestion || {};
    const corruption = model.pieceNameCorruption || {};
    const pressure = model.losingPressure || {};
    const contract = model.contractResult || {};
    const declaration = model.cheatDeclaration || {};
    const lastMove = model.lastMove;
    return [
      boardStateKey(model.pieces),
      model.locale || "",
      model.selectedId || "",
      model.hideMoveHints ? 1 : 0,
      model.stockingsActive ? 1 : 0,
      legalTargets.map((move) => `${move.x},${move.y},${move.captureId || ""}`).join(";"),
      lastMove ? `${pointKey(lastMove.from)}>${pointKey(lastMove.to)}:${lastMove.actor || ""}:${lastMove.pieceId || ""}:${lastMove.capturedId || ""}` : "",
      model.gameOver ? 1 : 0,
      model.winner || "",
      model.lastEvent || "",
      model.defeatReplayOpen ? 1 : 0,
      falseOpening ? `${falseOpening.pieceId || ""}:${falseOpening.x},${falseOpening.y}` : "",
      temptation.active ? `${temptation.x},${temptation.y}:${temptation.whisper || ""}` : "",
      serviceSuggestion.to ? `${serviceSuggestion.pieceId || ""}:${pointKey(serviceSuggestion.from)}>${pointKey(serviceSuggestion.to)}:${model.serviceWhisper || ""}` : "",
      (Array.isArray(corruption.entries) ? corruption.entries : []).map((entry) => `${entry.pieceId}:${entry.fakeLabel}:${entry.level}`).join(";"),
      [pressure.active ? 1 : 0, pressure.level || 0, pressure.redInCheck ? 1 : 0].join(","),
      contract.active ? `${contract.kind || ""}:${contract.label || ""}:${contract.detail || ""}` : "",
      declaration.active && !model.gameOver ? `${declaration.kind || ""}:${declaration.label || ""}:${declaration.detail || ""}:${declaration.line || ""}` : "",
      boardMoveAnimationKey(model.boardMoveAnimation),
      switchAnimationKey(model.switchAnimation),
      reviveAnimationKey(model.reviveAnimation),
      advantageAnimationKey(model.advantageAnimation),
      fatalBlunderKey(model.fatalBlunder)
    ].join("|");
  }

  function boardPointPercent(point, rows, cols) {
    return {
      x: (point.x + 0.5) / cols * 100,
      y: (point.y + 0.5) / rows * 100
    };
  }

  function boardDeltaUnit(delta, axis) {
    const numeric = Number(delta);
    const unit = axis === "y" ? "cqh" : "cqw";
    if (!Number.isFinite(numeric) || Math.abs(numeric) < 0.001) return `0${unit}`;
    return `${Number(numeric.toFixed(3))}${unit}`;
  }

  function renderCheckmateTrianglesHTML(attacker, target, options) {
    if (!attacker || !target) return "";
    const rows = options.rows;
    const cols = options.cols;
    const escapeHTML = options.escapeHTML;
    const startX = attacker.x + 0.5;
    const startY = attacker.y + 0.5;
    const endX = target.x + 0.5;
    const endY = target.y + 0.5;
    const dx = endX - startX;
    const dy = endY - startY;
    const distance = Math.hypot(dx, dy);
    if (!distance) return "";
    const ux = dx / distance;
    const uy = dy / distance;
    const px = -uy;
    const py = ux;
    const count = Math.max(3, Math.min(8, Math.round(distance * 1.15)));
    const triangles = Array.from({ length: count }, (_, index) => {
      const progress = (index + 1) / (count + 1);
      const x = startX + dx * progress;
      const y = startY + dy * progress;
      const length = 0.54 + progress * 0.16;
      const halfWidth = 0.18 + progress * 0.04;
      const tipX = x + ux * length * 0.5;
      const tipY = y + uy * length * 0.5;
      const backX = x - ux * length * 0.5;
      const backY = y - uy * length * 0.5;
      const leftX = backX + px * halfWidth;
      const leftY = backY + py * halfWidth;
      const rightX = backX - px * halfWidth;
      const rightY = backY - py * halfWidth;
      const hot = index === count - 1 ? " hot" : "";
      return `<polygon class="checkmate-triangle${hot}" style="--triangle-index:${index}" points="${leftX},${leftY} ${rightX},${rightY} ${tipX},${tipY}"></polygon>`;
    }).join("");
    const extraClass = options.className ? ` ${escapeHTML(options.className)}` : "";
    const testId = escapeHTML(options.testId || "checkmate-line");
    return `
      <svg class="checkmate-attack${extraClass}" data-testid="${testId}" viewBox="0 0 ${cols} ${rows}" preserveAspectRatio="none" aria-hidden="true">
        ${triangles}
        <circle class="checkmate-impact" cx="${endX}" cy="${endY}" r="0.2"></circle>
      </svg>`;
  }

  function renderBoardMoveAnimationHTML(animation, options) {
    if (!animation || !animation.from || !animation.to) return "";
    const { rows, cols, escapeHTML, durations } = options;
    const from = boardPointPercent(animation.from, rows, cols);
    const to = boardPointPercent(animation.to, rows, cols);
    const duration = animation.durationMs || durations.boardMove;
    const opponentTell = animation.actor === "ai" && animation.opponentCheatTell === true;
    const tellTiming = opponentCheatTellTiming(duration, opponentTell);
    const captureDuration = animation.captureDurationMs || durations.boardCapture;
    const intended = animation.moveShift?.intended;
    const shifts = Boolean(intended && !pointMatches(intended, animation.to.x, animation.to.y));
    const slipPoint = shifts ? boardPointPercent(intended, rows, cols) : null;
    const flightStyle = [
      `--move-start-x:${from.x}%`,
      `--move-start-y:${from.y}%`,
      `--move-end-dx:${boardDeltaUnit(to.x - from.x, "x")}`,
      `--move-end-dy:${boardDeltaUnit(to.y - from.y, "y")}`,
      ...(slipPoint ? [
        `--move-intended-dx:${boardDeltaUnit(slipPoint.x - from.x, "x")}`,
        `--move-intended-dy:${boardDeltaUnit(slipPoint.y - from.y, "y")}`
      ] : []),
      `--opponent-cheat-stall-dx:${boardDeltaUnit((to.x - from.x) * 0.24, "x")}`,
      `--opponent-cheat-stall-dy:${boardDeltaUnit((to.y - from.y) * 0.24, "y")}`,
      `--board-move-duration:${duration}ms`,
      `--opponent-cheat-stall-ms:${tellTiming.stallMs}ms`,
      `--opponent-cheat-stall-start:${Number((tellTiming.stallStartMs / duration * 100).toFixed(4))}%`,
      `--opponent-cheat-stall-end:${Number((tellTiming.stallEndMs / duration * 100).toFixed(4))}%`
    ].join(";");
    const impact = animation.impact;
    const captureDelay = impact ? impact.delayMs + impact.hitStopMs : 0;
    const captureExitDuration = impact ? impact.exitDurationMs : captureDuration;
    const captureStyle = `--capture-x:${to.x}%;--capture-y:${to.y}%;--board-capture-duration:${captureDuration}ms;--capture-exit-delay:${captureDelay}ms;--capture-exit-duration:${captureExitDuration}ms`;
    const landingStyle = `--landing-x:${to.x}%;--landing-y:${to.y}%;--board-move-duration:${duration}ms`;
    const captured = animation.captured;
    const capturedHTML = captured
      ? `<span class="board-move-fx-piece board-capture-exit-piece ${escapeHTML(captured.side || "")} ${escapeHTML(captured.type || "")}" style="${captureStyle}" data-testid="board-capture-exit-piece"><span class="board-move-fx-label">${escapeHTML(counterLabel(captured, options))}</span></span>`
      : "";
    const slipHTML = shifts ? `
        <span class="board-move-slip-intent" style="--slip-x:${slipPoint.x}%;--slip-y:${slipPoint.y}%;--board-move-duration:${duration}ms" data-testid="board-move-slip-intent"></span>
        <svg class="board-move-slip-track" viewBox="0 0 ${cols} ${rows}" preserveAspectRatio="none" style="--board-move-duration:${duration}ms" aria-hidden="true">
          <line x1="${intended.x + 0.5}" y1="${intended.y + 0.5}" x2="${animation.to.x + 0.5}" y2="${animation.to.y + 0.5}"></line>
        </svg>` : "";
    return `
      <div class="board-move-fx-layer${shifts ? " is-move-slip" : ""}${impact ? ` is-capture-impact impact-${escapeHTML(impact.weight)} capture-by-${escapeHTML(animation.actor || "")}` : ""}${animation.isRollback ? " is-rollback" : ""}" data-testid="board-move-fx-layer" aria-hidden="true">
        ${capturedHTML}
        ${slipHTML}
        <span class="board-move-landing-cue${captured ? " is-capture" : ""}" style="${landingStyle}" data-testid="board-move-landing-cue"></span>
        <span class="board-move-flight-carrier${opponentTell ? " has-opponent-cheat-stall" : ""}" style="${flightStyle}" data-testid="board-move-flight-carrier" data-opponent-cheat-stall-ms="${tellTiming.stallMs}">
          <span class="board-move-fx-piece board-move-flight-piece ${escapeHTML(animation.side || "")} ${escapeHTML(animation.type || "")}" data-testid="board-move-flight-piece"><span class="board-move-fx-label">${escapeHTML(counterLabel(animation, options))}</span></span>
        </span>
      </div>`;
  }

  function captureNewRunPieceLayout(documentLike) {
    if (!documentLike || typeof documentLike.querySelectorAll !== "function") return [];
    const nodes = documentLike.querySelectorAll('[data-testid="board"] [data-piece-id],.dead-piece[data-piece-id]');
    return Array.from(nodes).map((node) => {
      if (!node || typeof node.getBoundingClientRect !== "function") return null;
      const rect = node.getBoundingClientRect();
      const className = String(node.className || "");
      const labelNode = typeof node.querySelector === "function" ? node.querySelector(".piece-label,.board-move-fx-label") : null;
      return {
        id: String(node.dataset && node.dataset.pieceId || ""),
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        side: /(?:^|\s)red(?:\s|$)/.test(className) ? "red" : "black",
        type: ["general", "advisor", "elephant", "horse", "chariot", "cannon", "soldier"].find((name) => className.split(/\s+/).includes(name)) || "",
        label: String(labelNode ? labelNode.textContent : node.textContent || "").trim()
      };
    }).filter((item) => item && item.id);
  }

  function playNewRunTransition(documentLike, beforeLayout, options = {}) {
    const board = documentLike && documentLike.querySelector && documentLike.querySelector('[data-testid="board"]');
    const layer = board && board.querySelector && board.querySelector('[data-testid="board-dynamic-layer"]');
    if (!board || !layer || typeof board.getBoundingClientRect !== "function") return null;
    const destinationNodes = Array.from(board.querySelectorAll('[data-piece-id]'));
    if (!destinationNodes.length) return null;
    const boardRect = board.getBoundingClientRect();
    const layoutScale = documentLike.defaultView && documentLike.defaultView.ChessLayout ? documentLike.defaultView.ChessLayout.scale : 1;
    const starts = new Map((beforeLayout || []).map((item) => [item.id, item]));
    const targets = destinationNodes.map((node) => {
      const rect = node.getBoundingClientRect();
      const id = String(node.dataset && node.dataset.pieceId || "");
      const source = starts.get(id) || { x: boardRect.left + boardRect.width / 2, y: boardRect.top + boardRect.height / 2 };
      return { node, id, source, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }).sort((a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id));
    const overlay = documentLike.createElement("div");
    overlay.className = "board-move-fx-layer new-run-flight-layer";
    overlay.dataset.testid = "new-run-flight-layer";
    const perPieceMs = Math.max(1, NEW_RUN_TRANSITION_MS - Math.max(0, targets.length - 1) * 6);
    targets.forEach((target, index) => {
      const sourceNode = starts.get(target.id);
      const carrier = documentLike.createElement("span");
      carrier.className = "board-move-flight-carrier new-run-flight-carrier";
      carrier.style.setProperty("--move-start-x", `${(target.source.x - boardRect.left) / layoutScale}px`);
      carrier.style.setProperty("--move-start-y", `${(target.source.y - boardRect.top) / layoutScale}px`);
      carrier.style.setProperty("--move-end-dx", `${(target.x - target.source.x) / layoutScale}px`);
      carrier.style.setProperty("--move-end-dy", `${(target.y - target.source.y) / layoutScale}px`);
      carrier.style.setProperty("--new-run-piece-duration", `${perPieceMs}ms`);
      carrier.style.setProperty("--new-run-piece-delay", `${index * 6}ms`);
      const piece = documentLike.createElement("span");
      const className = String(target.node.className || "");
      const side = /(?:^|\s)red(?:\s|$)/.test(className) ? "red" : "black";
      const type = sourceNode && sourceNode.type || ["general", "advisor", "elephant", "horse", "chariot", "cannon", "soldier"].find((name) => className.split(/\s+/).includes(name)) || "";
      piece.className = `board-move-fx-piece board-move-flight-piece ${side} ${type}`;
      const label = documentLike.createElement("span");
      label.className = "board-move-fx-label";
      const targetLabel = target.node.querySelector?.(".piece-label")?.textContent || target.node.textContent;
      label.textContent = String(targetLabel || sourceNode?.label || "").trim();
      piece.appendChild(label);
      carrier.appendChild(piece);
      overlay.appendChild(carrier);
    });
    const body = documentLike.body;
    const transitionId = String(Date.now()) + ":" + String(targets.length);
    if (body && body.dataset) body.dataset.newRunTransition = transitionId;
    layer.appendChild(overlay);
    const view = documentLike.defaultView || globalThis;
    const setTimer = typeof options.setTimeout === "function" ? options.setTimeout : view.setTimeout.bind(view);
    const clearTimer = typeof options.clearTimeout === "function" ? options.clearTimeout : view.clearTimeout.bind(view);
    const timers = [];
    const onSound = typeof options.onSound === "function" ? options.onSound : function () {};
    for (let index = 0; index < 6; index += 1) timers.push(setTimer(() => onSound(index % 2 ? "aiMove" : "playerMove"), index * 100));
    let active = true;
    function cancel() {
      if (!active) return false;
      active = false;
      timers.splice(0).forEach(clearTimer);
      overlay.remove();
      if (body && body.dataset && body.dataset.newRunTransition === transitionId) delete body.dataset.newRunTransition;
      return true;
    }
    timers.push(setTimer(cancel, NEW_RUN_TRANSITION_MS + 40));
    return Object.freeze({ cancel, get active() { return active; }, durationMs: NEW_RUN_TRANSITION_MS, pieceCount: targets.length });
  }

  function renderSwitchChessFlightHTML(animation, options) {
    if (!animation) return "";
    const { rows, cols, escapeHTML, durations } = options;
    const from = boardPointPercent(animation.from, rows, cols);
    const to = boardPointPercent(animation.to, rows, cols);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    const pathW = Math.max(18, Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    const duration = animation.durationMs || durations.switchChess;
    const commonPathStyle = `--mid-x:${midX}%;--mid-y:${midY}%;--path-w:${pathW}%;--path-rotate:${angle}deg;--switch-duration:${duration}ms`;
    const blackStyle = [
      `--start-x:${from.x}%`, `--start-y:${from.y}%`,
      `--mid-flight-dx:${boardDeltaUnit(dx * 0.52, "x")}`, `--mid-flight-dy:${boardDeltaUnit(dy * 0.52, "y")}`,
      `--end-flight-dx:${boardDeltaUnit(dx, "x")}`, `--end-flight-dy:${boardDeltaUnit(dy, "y")}`,
      `--switch-duration:${duration}ms`
    ].join(";");
    const redStyle = [
      `--start-x:${to.x}%`, `--start-y:${to.y}%`,
      `--mid-flight-dx:${boardDeltaUnit(-dx * 0.52, "x")}`, `--mid-flight-dy:${boardDeltaUnit(-dy * 0.52, "y")}`,
      `--end-flight-dx:${boardDeltaUnit(-dx, "x")}`, `--end-flight-dy:${boardDeltaUnit(-dy, "y")}`,
      `--switch-duration:${duration}ms`
    ].join(";");
    return `
      <div class="switch-cheat-flight-layer" data-testid="switch-cheat-flight-layer" aria-hidden="true">
        <span class="switch-cheat-path" style="${commonPathStyle}"></span>
        <span class="switch-cheat-flight-piece black ${escapeHTML(animation.blackType || "")}" style="${blackStyle}"><span>${escapeHTML(counterLabel({ type: animation.blackType, label: animation.blackLabel }, options))}</span></span>
        <span class="switch-cheat-flight-piece red ${escapeHTML(animation.redType || "")}" style="${redStyle}"><span>${escapeHTML(counterLabel({ type: animation.redType, label: animation.redLabel }, options))}</span></span>
      </div>`;
  }

  function renderReviveCheatFlightHTML(animation, options) {
    if (!animation) return "";
    const { escapeHTML, durations } = options;
    const duration = animation.durationMs || durations.reviveCheat;
    const style = [
      `--revive-start-x:${animation.startX}%`, `--revive-start-y:${animation.startY}%`,
      `--revive-mid-x:${animation.midX}%`, `--revive-mid-y:${animation.midY}%`,
      `--revive-end-x:${animation.endX}%`, `--revive-end-y:${animation.endY}%`,
      `--revive-mid-dx:${boardDeltaUnit(animation.midX - animation.startX, "x")}`,
      `--revive-mid-dy:${boardDeltaUnit(animation.midY - animation.startY, "y")}`,
      `--revive-end-dx:${boardDeltaUnit(animation.endX - animation.startX, "x")}`,
      `--revive-end-dy:${boardDeltaUnit(animation.endY - animation.startY, "y")}`,
      `--revive-path-w:${animation.pathW}%`, `--revive-path-rotate:${animation.pathRotate}deg`,
      `--revive-duration:${duration}ms`
    ].join(";");
    return `
      <div class="revive-cheat-flight-layer" data-testid="revive-cheat-flight-layer" aria-hidden="true">
        <span class="revive-cheat-source-flare" style="${style}"></span><span class="revive-cheat-path" style="${style}"></span>
        <span class="revive-cheat-arrival-seal" style="${style}"></span><span class="revive-cheat-rift" style="${style}"></span>
        <span class="revive-cheat-flight-piece black ${escapeHTML(animation.type || "")}" style="${style}"><span>${escapeHTML(counterLabel(animation, options))}</span></span>
      </div>`;
  }

  function renderAdvantageReversalFlightHTML(animation, options) {
    if (!animation) return "";
    const { escapeHTML, durations } = options;
    const duration = animation.durationMs || durations.advantageReversal;
    const ghostStyle = (item) => `--ghost-start-x:${item.startX}%;--ghost-start-y:${item.startY}%;--ghost-end-x:${item.endX}%;--ghost-end-y:${item.endY}%;--ghost-dx:${boardDeltaUnit(item.endX - item.startX, "x")};--ghost-dy:${boardDeltaUnit(item.endY - item.startY, "y")};--tray-scale:${Number.isFinite(item.trayScale) ? item.trayScale : .56};--advantage-duration:${duration}ms`;
    const stolen = (animation.victims || []).map((victim) => {
      const style = ghostStyle(victim);
      return `<span class="advantage-reversal-absence-ping" style="${style}"></span>
        <span class="advantage-reversal-missing-outline ${escapeHTML(victim.type || "")}" style="${style}"><span>${escapeHTML(counterLabel(victim, options))}</span></span>
        <span class="advantage-reversal-stolen-ghost ${escapeHTML(victim.type || "")}" data-piece-id="${escapeHTML(victim.pieceId || "")}" style="${style}"><span>${escapeHTML(counterLabel(victim, options))}</span></span>`;
    }).join("");
    const revived = (animation.revivals || []).map((revival) => {
      const style = ghostStyle(revival);
      return `<span class="advantage-reversal-arrival-sigil" style="${style}"></span>
        <span class="advantage-reversal-revive-ghost ${escapeHTML(revival.type || "")}" data-piece-id="${escapeHTML(revival.pieceId || "")}" style="${style}"><span>${escapeHTML(counterLabel(revival, options))}</span></span>`;
    }).join("");
    return `
      <div class="advantage-reversal-layer" data-testid="advantage-reversal-layer" style="--advantage-duration:${duration}ms" aria-hidden="true">
        <span class="advantage-reversal-sweep"></span>${stolen}${revived}
      </div>`;
  }

  function renderServiceSuggestionHTML(suggestion, whisper, { rows = 10, cols = 9, escapeHTML }) {
    const valid = point => point && Number.isInteger(point.x) && Number.isInteger(point.y)
      && point.x >= 0 && point.x < cols && point.y >= 0 && point.y < rows;
    if (!suggestion || !valid(suggestion.from) || !valid(suggestion.to)) return "";
    const from = { x: (suggestion.from.x + .5) * 100, y: (suggestion.from.y + .5) * 100 };
    const to = { x: (suggestion.to.x + .5) * 100, y: (suggestion.to.y + .5) * 100 };
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    if (!distance) return "";
    const dx = (to.x - from.x) / distance, dy = (to.y - from.y) / distance;
    const line = `M ${from.x + dx * 40} ${from.y + dy * 40} L ${to.x - dx * 46} ${to.y - dy * 46}`;
    const labelX = Math.max(80, Math.min(cols * 100 - 80, to.x));
    const labelY = to.y < 110 ? to.y + 82 : to.y - 74;
    const heart = (cx, cy, r) => `M ${cx} ${cy + r * .9} C ${cx - r * 1.5} ${cy - r * .1} ${cx - r * .8} ${cy - r * 1.25} ${cx} ${cy - r * .45} C ${cx + r * .8} ${cy - r * 1.25} ${cx + r * 1.5} ${cy - r * .1} ${cx} ${cy + r * .9} Z`;
    const travellers = [0, 1, 2].map(i => `<path class="service-suggestion-traveller" d="${heart(0, 0, 13)}"><animateMotion dur="1.6s" begin="${-i * .53}s" repeatCount="indefinite" path="${line}" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".45 0 .55 1"/></path>`).join("");
    // Pink, animated "go here" guide: glowing source ring, flowing dashed path with travelling hearts,
    // and a heartbeat target with ripples and a heart at its centre.
    return `<svg class="service-suggestion-map" viewBox="0 0 ${cols * 100} ${rows * 100}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="service-arrow-grad" gradientUnits="userSpaceOnUse" x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"><stop offset="0" stop-color="#ffb3d9"/><stop offset="1" stop-color="#ff3d93"/></linearGradient>
        <marker id="service-arrow-tip" markerUnits="userSpaceOnUse" markerWidth="44" markerHeight="44" refX="22" refY="24" orient="auto-start-reverse"><path class="service-suggestion-tip" d="${heart(22, 22, 15)}" transform="rotate(-90 22 22)"/></marker>
      </defs>
      <g class="service-suggestion-source-group"><circle class="service-suggestion-source-glow" cx="${from.x}" cy="${from.y}" r="46"/><circle class="service-suggestion-source" data-testid="service-suggestion-source" cx="${from.x}" cy="${from.y}" r="42"/></g>
      <path class="service-suggestion-arrow-shadow" d="${line}"/>
      <path class="service-suggestion-arrow-glow" d="${line}"/>
      <path class="service-suggestion-arrow" data-testid="service-suggestion-arrow" d="${line}" marker-end="url(#service-arrow-tip)"/>
      ${travellers}
      <g data-testid="service-suggestion">
        <circle class="service-suggestion-ripple" cx="${to.x}" cy="${to.y}" r="38"/><circle class="service-suggestion-ripple is-late" cx="${to.x}" cy="${to.y}" r="38"/>
        <circle class="service-suggestion-target" cx="${to.x}" cy="${to.y}" r="36"/>
        <path class="service-suggestion-target-heart" d="${heart(to.x, to.y, 15)}"/>
        ${whisper ? `<g class="service-suggestion-caption-group">
          <rect class="service-suggestion-caption" x="${labelX - 74}" y="${labelY - 24}" width="148" height="48" rx="24"/>
          <path class="service-suggestion-caption-heart" d="${heart(labelX - 50, labelY + 1, 9)}"/>
          <text class="service-suggestion-whisper" x="${labelX + 10}" y="${labelY}" dominant-baseline="central" text-anchor="middle">${escapeHTML(whisper)}</text>
        </g>` : ""}
      </g>
    </svg>`;
  }

  function createBoardView(options) {
    const elements = options.elements || {};
    const board = elements.board;
    if (!board || typeof board.querySelector !== "function") throw new TypeError("board view requires a board element");
    const rows = Math.max(1, Number(options.rows) || 10);
    const cols = Math.max(1, Number(options.cols) || 9);
    const red = options.red;
    const black = options.black;
    const dom = options.dom || {};
    const setHTML = requiredFunction(dom, "setHTML");
    const setText = requiredFunction(dom, "setText");
    const setAttribute = requiredFunction(dom, "setAttribute");
    const removeAttribute = requiredFunction(dom, "removeAttribute");
    const setStyleProperty = requiredFunction(dom, "setStyleProperty");
    const removeStyleProperty = requiredFunction(dom, "removeStyleProperty");
    const toggleClass = requiredFunction(dom, "toggleClass");
    const getCache = requiredFunction(options, "getCache");
    const t = requiredFunction(options, "translate");
    const escapeHTML = requiredFunction(options, "escapeHTML");
    const requestFrame = requiredFunction(options, "requestFrame");
    const cancelFrame = requiredFunction(options, "cancelFrame");
    const format = options.format || {};
    const displayLabel = requiredFunction(format, "displayLabel");
    const pieceClass = requiredFunction(format, "pieceClass");
    const pieceLabelClass = requiredFunction(format, "pieceLabelClass");
    const corruptionBadgeHTML = requiredFunction(format, "corruptionBadgeHTML");
    const localizedPieceName = requiredFunction(format, "localizedPieceName");
    const localizedPieceGlyph = requiredFunction(format, "localizedPieceGlyph");
    const sideName = requiredFunction(format, "sideName");
    const durations = options.durations || {};
    const words = options.losingPressureWords || [];
    const wallRows = Math.max(0, Number(options.losingPressureWallRows) || 0);
    const wallRowStep = finiteNumber(options.losingPressureWallRowStep, 7.1);
    const renderOptions = { rows, cols, escapeHTML, durations, translate: t };
    let cellNodes = [];
    let layers = { atmosphere: null, dynamic: null, lock: null, popup: null, service: null };
    let keyboardFocus = { x: 0, y: rows - 1 };
    let focusFrame = null;
    let disposed = false;

    function cache() {
      const current = getCache();
      if (!current || typeof current !== "object") throw new TypeError("board view render cache must be an object");
      return current;
    }

    function cellIndex(x, y) {
      return y * cols + x;
    }

    function layer(name) {
      const selectors = {
        atmosphere: '[data-testid="board-atmosphere-layer"]',
        dynamic: '[data-testid="board-dynamic-layer"]',
        lock: '[data-testid="advantage-reversal-board-lock"]',
        popup: '[data-testid="board-popup-layer"]',
        service: '[data-testid="board-service-layer"]'
      };
      if (!selectors[name]) return null;
      if (!layers[name] || !layers[name].isConnected) layers[name] = board.querySelector(selectors[name]);
      return layers[name];
    }

    function cellAt(x, y) {
      const index = cellIndex(x, y);
      if (!cellNodes[index] || !cellNodes[index].isConnected) {
        cellNodes[index] = board.querySelector(`[data-testid="cell-${x}-${y}"]`);
      }
      return cellNodes[index];
    }

    function resetNodeCache() {
      const current = cache();
      current.boardRenderKey = "";
      current.boardCellHTML = Array(rows * cols).fill(null);
      current.boardCellClass = Array(rows * cols).fill(null);
      current.boardAtmosphereHTML = "";
      current.boardDynamicHTML = "";
      current.boardPopupHTML = "";
      current.boardServiceHTML = "";
      cellNodes = [];
      layers = { atmosphere: null, dynamic: null, lock: null, popup: null, service: null };
    }

    function staticShellReady() {
      if (!layer("atmosphere") || !layer("dynamic") || !layer("lock") || !layer("popup") || !layer("service")) return false;
      for (let index = 0; index < rows * cols; index += 1) {
        const x = index % cols;
        const y = Math.floor(index / cols);
        if (!cellAt(x, y)) return false;
      }
      return true;
    }

    function staticShellHTML() {
      let cells = "";
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          const tabIndex = keyboardFocus.x === x && keyboardFocus.y === y ? 0 : -1;
          cells += `<button type="button" class="cell" data-testid="cell-${x}-${y}" data-x="${x}" data-y="${y}" tabindex="${tabIndex}" aria-label="${escapeHTML(t("board.cell", { x, y }))}"></button>`;
        }
      }
      return `
        ${options.gridLinesHTML || ""}
        ${options.palaceLinesHTML || ""}
        <div class="board-atmosphere-layer" data-testid="board-atmosphere-layer" aria-hidden="true"></div>
        <div class="board-dynamic-layer" data-testid="board-dynamic-layer" aria-hidden="true"></div>
        <div class="advantage-reversal-board-lock" data-testid="advantage-reversal-board-lock" data-lock-phase="" aria-hidden="true" hidden><span class="advantage-reversal-board-lock-symbol" aria-hidden="true"></span></div>
        <div class="advantage-reversal-board-lock wager-board-lock" data-testid="wager-board-lock" aria-hidden="true"><span class="advantage-reversal-board-lock-symbol" aria-hidden="true"></span></div>
        ${cells}
        <div class="board-popup-layer" data-testid="board-popup-layer"></div>
        <div class="board-service-layer" data-testid="board-service-layer" aria-hidden="true"></div>
        <div class="board-river-labels" data-testid="board-river-labels" aria-hidden="true">
          <span class="board-river-phrase"><span data-river-glyph="楚" data-pressure-glyph="敗"></span><span data-river-glyph="河" data-pressure-glyph="北"></span></span>
          <span class="board-river-phrase"><span data-river-glyph="漢" data-pressure-glyph="奴"></span><span data-river-glyph="界" data-pressure-glyph="隸"></span></span>
        </div>`;
    }

    function ensureStaticShell() {
      const current = cache();
      if (current.boardStaticHTML && staticShellReady()) return;
      const html = current.boardStaticHTML || staticShellHTML();
      current.boardStaticHTML = "";
      setHTML(board, html, "boardStaticHTML");
      resetNodeCache();
    }

    function syncLayerCache(name) {
      const node = layer(name);
      const keys = { atmosphere: "boardAtmosphereHTML", dynamic: "boardDynamicHTML", popup: "boardPopupHTML", service: "boardServiceHTML" };
      if (node && keys[name]) cache()[keys[name]] = node.innerHTML;
    }

    function losingPressureLayerHTML(pressure) {
      if (!pressure || !pressure.active) return "";
      const wall = `<div class="losing-pressure-board-wall" data-testid="losing-pressure-board-wall">`
        + Array.from({ length: wallRows }, (_, rowIndex) => {
          const seed = words.length ? (pressure.level * 3) % words.length : 0;
          const offset = words.length ? (seed + rowIndex * 3) % words.length : 0;
          const rotated = words.map((_, index) => words[(index + offset) % words.length]);
          const text = [...rotated, ...rotated, ...rotated, ...rotated].join("    ");
          const y = `${rowIndex * wallRowStep - 8}%`;
          const speedMs = 11200 + (rowIndex % 5) * 950;
          const delayMs = -((rowIndex * 1730) % speedMs);
          return `<div class="losing-pressure-board-row" style="--row-y:${y};--row-speed:${speedMs}ms;--row-delay:${delayMs}ms">${escapeHTML(text)}</div>`;
        }).join("") + `</div>`;
      return `<div class="losing-pressure-layer" data-testid="losing-pressure-layer" aria-hidden="true"><span class="losing-pressure-tint"></span><span class="losing-pressure-heartbeat"></span>${wall}</div>`;
    }

    function renderPieceHTML(piece) {
      if (!piece) return "";
      const normalLabel = displayLabel(piece);
      const label = normalLabel;
      return `<span class="piece-motion"><div class="${pieceClass(piece)}" data-testid="piece-${piece.id}" data-piece-id="${piece.id}" data-counter-normal-glyph="${escapeHTML(normalLabel)}" aria-hidden="true">${corruptionBadgeHTML(piece)}<span class="${pieceLabelClass(piece)}" data-display-label="${escapeHTML(label)}">${escapeHTML(label)}</span></div></span>`;
    }

    function renderCell(x, y, context) {
      const key = `${x},${y}`;
      const piece = context.pieceBySquare.get(key) || null;
      const classes = ["cell"];
      if (pointMatches(context.selected, x, y)) classes.push("selected");
      if (context.legalKey.has(key)) classes.push("legal");
      if (context.captureKey.has(key)) classes.push("capture-target");
      if (context.falseOpeningKey === key) classes.push("false-opening");
      if (context.temptationKey === key) classes.push("temptation-target");
      if (context.serviceSuggestionKey === key) classes.push("service-suggestion");
      if (context.switchAnimation && pointMatches(context.switchAnimation.from, x, y)) classes.push("switch-cheat-source");
      if (context.switchAnimation && pointMatches(context.switchAnimation.to, x, y)) classes.push("switch-cheat-target");
      if (context.reviveAnimation && pointMatches(context.reviveAnimation.target, x, y)) classes.push("revive-cheat-target");
      if (context.advantageAnimation && (context.advantageAnimation.victims || []).some((item) => pointMatches(item.from, x, y))) classes.push("advantage-reversal-stolen");
      if (context.advantageAnimation && (context.advantageAnimation.revivals || []).some((item) => pointMatches(item.target, x, y))) classes.push("advantage-reversal-revived");
      if (context.fatalBlunder && context.fatalBlunder.playerMove && pointMatches(context.fatalBlunder.playerMove.to, x, y)) classes.push("fatal-blunder-mistake");
      if (!context.hideMoveHints && context.fatalBlunder && context.fatalBlunder.phase === "killerPreview" && context.fatalBlunder.killer) {
        if (pointMatches(context.fatalBlunder.killer.from, x, y)) classes.push("fatal-blunder-killer-source");
        if (pointMatches(context.fatalBlunder.killer.to, x, y)) classes.push("fatal-blunder-killer-target");
      }
      if (context.moveAnimation && piece && piece.id === context.moveAnimation.pieceId && pointMatches(context.moveAnimation.to, x, y)) classes.push("board-move-arrival");
      if (context.lastMove && pointMatches(context.lastMove.from, x, y)) classes.push("last-from");
      if (context.lastMove && pointMatches(context.lastMove.to, x, y)) classes.push("last-to");
      if (context.lastMove && context.lastMove.actor === "ai" && pointMatches(context.lastMove.from, x, y)) classes.push("ai-last-from");
      if (context.lastMove && context.lastMove.actor === "ai" && pointMatches(context.lastMove.to, x, y)) classes.push("ai-last-to");
      if ((context.generalInCheck || context.redInCheck) && pointMatches(context.redGeneral, x, y)) classes.push("checked-general");
      if (context.isPlayerCheckmated && !context.isPlayerTimeoutLoss && !context.isPlayerFinalDefeat && pointMatches(context.redGeneral, x, y)) classes.push("checkmated-general");
      if (context.isPlayerCheckmated && context.attackers.some((attacker) => pointMatches(attacker, x, y))) classes.push("checkmate-attacker");
      const temptationHTML = context.temptationKey === key
        ? `<span class="temptation-sigil" data-testid="temptation-sigil" aria-hidden="true"><span class="temptation-whisper">${escapeHTML(context.temptationWhisper)}</span></span>`
        : "";
      const html = temptationHTML + renderPieceHTML(piece);
      const index = cellIndex(x, y);
      const node = cellAt(x, y);
      const current = cache();
      const className = classes.join(" ");
      if (node && current.boardCellClass[index] !== className) {
        node.className = className;
        current.boardCellClass[index] = className;
      }
      if (node && current.boardCellHTML[index] !== html) {
        node.innerHTML = html;
        current.boardCellHTML[index] = html;
      }
      if (!node) return;
      const states = [];
      if (pointMatches(context.selected, x, y)) states.push(t("board.cell.selected"));
      if (context.legalKey.has(key)) states.push(t("board.cell.legal"));
      if (context.captureKey.has(key)) states.push(t("board.cell.capture"));
      if (context.serviceSuggestionKey === key) states.push(context.serviceWhisper || "suggested move");
      const accessibleLabel = [
        t("board.cell", { x, y }),
        piece ? `${sideName(piece.side)} ${localizedPieceName(piece)}` : "",
        ...states
      ].filter(Boolean).join(", ");
      setAttribute(node, "aria-label", accessibleLabel);
      if (node.disabled !== context.gameOver) node.disabled = context.gameOver;
      setAttribute(node, "tabindex", context.gameOver ? "-1" : keyboardFocus.x === x && keyboardFocus.y === y ? "0" : "-1");
    }

    function dynamicHTML(context) {
      const flightOptions = renderOptions;
      let html = "";
      if (context.lastMove && context.lastMove.actor === "ai") {
        const from = context.lastMove.from;
        const to = context.lastMove.to;
        html += `<svg class="ai-move-arrow" data-testid="ai-move-arrow" viewBox="0 0 ${cols} ${rows}" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="ai-arrow-head" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto" markerUnits="strokeWidth"><path class="ai-move-arrow-head" d="M0,0 L9,4.5 L0,9 Z"></path></marker></defs><line class="ai-move-arrow-line" data-testid="ai-move-arrow-line" x1="${from.x + 0.5}" y1="${from.y + 0.5}" x2="${to.x + 0.5}" y2="${to.y + 0.5}" marker-end="url(#ai-arrow-head)"></line></svg>`;
      }
      html += renderBoardMoveAnimationHTML(context.moveAnimation, flightOptions);
      html += renderSwitchChessFlightHTML(context.switchAnimation, flightOptions);
      html += renderReviveCheatFlightHTML(context.reviveAnimation, flightOptions);
      html += renderAdvantageReversalFlightHTML(context.advantageAnimation, flightOptions);
      const fatal = context.fatalBlunder;
      if (!context.hideMoveHints && fatal && fatal.active && fatal.phase === "killerPreview" && fatal.killer) {
        const target = boardPointPercent(fatal.killer.to, rows, cols);
        html += `<div class="fatal-blunder-killer-preview" data-testid="fatal-blunder-killer-preview" aria-hidden="true">${renderCheckmateTrianglesHTML(fatal.killer.from, fatal.killer.to, { rows, cols, escapeHTML, className: "fatal-blunder-killer-line", testId: "fatal-blunder-killer-line" })}<span class="fatal-blunder-killer-ghost" style="--killer-target-x:${target.x}%;--killer-target-y:${target.y}%" data-testid="fatal-blunder-killer-ghost"><span class="board-move-fx-piece black ${escapeHTML(fatal.killer.pieceType || "")}"><span class="board-move-fx-label">${escapeHTML(fatal.killer.label || "")}</span></span></span></div>`;
      }
      if (context.isPlayerCheckmated && context.redGeneral && context.primaryAttacker) {
        html += renderCheckmateTrianglesHTML(context.primaryAttacker, context.redGeneral, { rows, cols, escapeHTML });
      }
      return html;
    }

    function popupHTML(context) {
      let html = "";
      const contract = context.contractResult || {};
      if (contract.active) html += `<div class="contract-result-banner ${escapeHTML(contract.kind || "")}" data-testid="contract-result-banner"><strong>${escapeHTML(contract.label)}</strong><span>${escapeHTML(contract.detail)}</span></div>`;
      if (context.isPlayerCheckmated) {
        const lossTitle = t(context.isPlayerFinalDefeat ? "result.loss.finalDefeat" : context.isPlayerTimeoutLoss ? "result.loss.timeout" : context.isPlayerSurrenderLoss ? "result.loss.surrender" : "result.loss.checkmate");
        html += `<div class="checkmate-banner" data-testid="checkmate-banner" role="status" tabindex="-1" aria-label="${escapeHTML(t("result.loss.aria", { title: lossTitle }))}"><strong>${escapeHTML(lossTitle)}</strong></div>${context.defeatReplayHTML || ""}`;
      }
      if (context.isPlayerWinner) {
        const victoryTitle = t("result.win.title");
        const victoryDetail = t(context.lastEvent === "aiTimeout" ? "result.win.timeoutDetail" : "result.win.generalDetail");
        html += `<div class="victory-banner" data-testid="victory-banner" role="status" tabindex="-1" aria-label="${escapeHTML(t("result.win.aria"))}"><strong>${escapeHTML(victoryTitle)}</strong><span>${escapeHTML(victoryDetail)}</span></div>`;
      }
      return html;
    }

    function applyBoardState(context) {
      toggleClass(board, "checkmate-loss", context.isPlayerCheckmated);
      toggleClass(board, "check-pressure", context.redInCheck);
      toggleClass(board, "player-win", context.isPlayerWinner);
      toggleClass(board, "advantage-reversal-active", Boolean(context.advantageAnimation));
      toggleClass(board, "fatal-blunder-active", Boolean(context.fatalBlunder && context.fatalBlunder.active));
      toggleClass(board, "losing-pressure", Boolean(context.losingPressure.active));
      toggleClass(board, "move-hints-hidden", Boolean(context.hideMoveHints));
      toggleClass(board, "move-slip-active", Boolean(context.moveAnimation?.moveShift));
      const captureImpact = context.moveAnimation && context.moveAnimation.impact;
      toggleClass(board, "capture-impact", Boolean(captureImpact));
      if (captureImpact) {
        setAttribute(board, "data-capture-impact", captureImpact.weight);
        setAttribute(board, "data-capture-actor", context.moveAnimation.actor || "");
        setStyleProperty(board, "--capture-impact-delay", `${captureImpact.delayMs}ms`);
        setStyleProperty(board, "--capture-shake-duration", `${captureImpact.shakeMs}ms`);
        setStyleProperty(board, "--capture-shake-positive", `${captureImpact.shakePx}px`);
        setStyleProperty(board, "--capture-shake-negative", `${-captureImpact.shakePx}px`);
      } else {
        removeAttribute(board, "data-capture-impact");
        removeAttribute(board, "data-capture-actor");
        removeStyleProperty(board, "--capture-impact-delay");
        removeStyleProperty(board, "--capture-shake-duration");
        removeStyleProperty(board, "--capture-shake-positive");
        removeStyleProperty(board, "--capture-shake-negative");
      }
      if (context.losingPressure.active) setAttribute(board, "data-losing-pressure-level", context.losingPressure.level);
      else removeAttribute(board, "data-losing-pressure-level");
      const declaration = context.cheatDeclaration || {};
      const declarationActive = Boolean(declaration.active && !context.gameOver);
      toggleClass(board, "cheat-declaring", declarationActive);
      if (elements.boardPanel) {
        toggleClass(elements.boardPanel, "cheat-declaration-active", declarationActive);
        toggleClass(elements.boardPanel, "check-pressure-active", context.redInCheck);
        if (declarationActive) setAttribute(elements.boardPanel, "data-cheat-declaration-kind", declaration.kind || "director");
        else removeAttribute(elements.boardPanel, "data-cheat-declaration-kind");
      }
      if (elements.hostPanel) {
        toggleClass(elements.hostPanel, "cheat-declaration-active", declarationActive);
        toggleClass(elements.hostPanel, "check-pressure-active", context.redInCheck);
      }
      if (declarationActive) {
        const label = declaration.label || t("cheat.director.label");
        const detail = declaration.detail || t("cheat.director.detail");
        setAttribute(board, "data-cheat-declaration-kind", declaration.kind || "director");
        setAttribute(board, "data-cheat-declaration-label", label);
        setAttribute(board, "data-cheat-declaration-detail", declaration.detail || "");
        setAttribute(board, "aria-label", t("cheat.aria", { label, detail }));
      } else {
        removeAttribute(board, "data-cheat-declaration-kind");
        removeAttribute(board, "data-cheat-declaration-label");
        removeAttribute(board, "data-cheat-declaration-detail");
        setAttribute(board, "aria-label", t("board.label"));
      }
      setAttribute(board, "aria-live", context.gameOver ? "assertive" : "polite");
    }

    function render(renderKey, snapshotFactory) {
      if (disposed) return false;
      ensureStaticShell();
      const current = cache();
      if (current.boardRenderKey === renderKey) return false;
      current.boardRenderKey = renderKey;
      const context = snapshotFactory();
      context.pieceBySquare = new Map((context.pieces || []).filter((piece) => piece.alive).map((piece) => [`${piece.x},${piece.y}`, piece]));
      const visibleTargets = context.hideMoveHints ? [] : context.legalTargets || [];
      context.legalKey = new Set(visibleTargets.map((move) => `${move.x},${move.y}`));
      context.captureKey = new Set(visibleTargets.filter((move) => move.captureId).map((move) => `${move.x},${move.y}`));
      context.falseOpeningKey = !context.hideMoveHints && context.falseOpening ? `${context.falseOpening.x},${context.falseOpening.y}` : null;
      context.temptationKey = !context.hideMoveHints && context.temptationTarget?.active ? `${context.temptationTarget.x},${context.temptationTarget.y}` : null;
      context.temptationWhisper = context.temptationTarget && context.temptationTarget.whisper || "";
      // Service suggestions are an independent contract and remain visible when
      // the equipped item suppresses ordinary legal-move hints.
      context.serviceSuggestionKey = context.serviceSuggestion?.to
        ? `${context.serviceSuggestion.to.x},${context.serviceSuggestion.to.y}` : null;
      context.serviceWhisper = context.serviceWhisper || "";
      context.losingPressure = context.losingPressure || { active: false, level: 0 };
      context.attackers = context.attackers || [];
      context.primaryAttacker = context.attackers[0] || null;
      const activeElement = options.getActiveElement ? options.getActiveElement() : null;
      const shouldHandoffFocus = context.gameOver && Boolean(activeElement && activeElement.classList && activeElement.classList.contains("cell"));
      applyBoardState(context);
      setHTML(layer("atmosphere"), losingPressureLayerHTML(context.losingPressure), "boardAtmosphereHTML");
      setHTML(layer("dynamic"), dynamicHTML(context), "boardDynamicHTML");
      for (let y = 0; y < rows; y += 1) for (let x = 0; x < cols; x += 1) renderCell(x, y, context);
      setHTML(layer("popup"), popupHTML(context), "boardPopupHTML");
      setHTML(layer("service"), renderServiceSuggestionHTML(context.serviceSuggestion, context.serviceWhisper, { rows, cols, escapeHTML }), "boardServiceHTML");
      if (focusFrame !== null) cancelFrame(focusFrame);
      focusFrame = null;
      if (shouldHandoffFocus) {
        const handle = requestFrame(() => {
          if (disposed || focusFrame !== handle || cache().boardRenderKey !== renderKey) return;
          focusFrame = null;
          const result = board.querySelector('[data-testid="checkmate-banner"], [data-testid="victory-banner"]');
          const target = result || elements.hostess;
          if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
        });
        focusFrame = handle;
      }
      return true;
    }

    function renderCaptured(side, pieces, tray, testPrefix, cacheKey) {
      if (!tray) return;
      const dead = pieces || [];
      toggleClass(tray, "has-pieces", dead.length > 0);
      const html = dead.map((piece) => {
        const ariaLabel = t("captured", { side: sideName(side), piece: localizedPieceName(piece) });
        const label = localizedPieceGlyph(piece);
        return `<div class="dead-piece ${side} ${piece.type}" data-testid="${testPrefix}-${piece.id}" data-piece-id="${piece.id}" aria-label="${escapeHTML(ariaLabel)}"><span class="dead-piece-label">${escapeHTML(label)}</span></div>`;
      }).join("");
      setHTML(tray, html, cacheKey);
    }

    function renderCapturedPieces(model) {
      renderCaptured(red, model.red || [], elements.deadRedTray, "dead-red-piece", "capturedRedHTML");
      renderCaptured(black, model.black || [], elements.deadBlackTray, "dead-black-piece", "capturedBlackHTML");
    }

    function renderMoveLog(entries) {
      if (!elements.moveLog) return;
      if (!entries || entries.length === 0) {
        setText(elements.moveLog, t("moveLog.empty"));
        cache().moveLogHTML = "";
        return;
      }
      const html = entries.slice().reverse().map((entry) => {
        const piece = entry.pieceType && entry.pieceSide ? localizedPieceName({ side: entry.pieceSide, type: entry.pieceType, label: entry.piece }) : entry.piece;
        const captured = entry.capturedType && entry.capturedSide ? localizedPieceName({ side: entry.capturedSide, type: entry.capturedType, label: entry.captured }) : entry.captured;
        const capture = captured ? t("moveLog.capture", { piece: captured }) : "";
        const actor = t(entry.actor === "player" ? "moveLog.actor.player" : "moveLog.actor.ai");
        return `<div>${escapeHTML(t("moveLog.entry", { actor, piece, from: entry.from, to: entry.to, capture }))}</div>`;
      }).join("");
      setHTML(elements.moveLog, html, "moveLogHTML");
    }

    function setKeyboardFocus(x, y, focus, disabled) {
      const nextX = Math.max(0, Math.min(cols - 1, Number(x) || 0));
      const nextY = Math.max(0, Math.min(rows - 1, Number(y) || 0));
      const previous = cellAt(keyboardFocus.x, keyboardFocus.y);
      const next = cellAt(nextX, nextY);
      if (previous && previous !== next) setAttribute(previous, "tabindex", "-1");
      keyboardFocus = { x: nextX, y: nextY };
      if (next && !disabled) {
        setAttribute(next, "tabindex", "0");
        if (focus && typeof next.focus === "function") next.focus({ preventScroll: true });
      }
      return next;
    }

    function invalidate() {
      if (focusFrame !== null) cancelFrame(focusFrame);
      focusFrame = null;
      resetNodeCache();
    }

    function destroy() {
      if (disposed) return;
      disposed = true;
      if (focusFrame !== null) cancelFrame(focusFrame);
      focusFrame = null;
      cellNodes = [];
      layers = { atmosphere: null, dynamic: null, lock: null, popup: null, service: null };
    }

    return {
      render,
      renderCapturedPieces,
      renderMoveLog,
      invalidate,
      cellAt,
      setKeyboardFocus,
      getKeyboardFocus: () => ({ ...keyboardFocus }),
      layer,
      syncLayerCache,
      destroy
    };
  }

  return {
    OPPONENT_CHEAT_STALL_MS,
    NEW_RUN_TRANSITION_MS,
    createBoardView,
    createBoardRenderKey,
    boardPointPercent,
    boardDeltaUnit,
    renderCheckmateTrianglesHTML,
    renderServiceSuggestionHTML,
    renderBoardMoveAnimationHTML,
    opponentCheatTellTiming,
    captureNewRunPieceLayout,
    playNewRunTransition,
    renderSwitchChessFlightHTML,
    renderReviveCheatFlightHTML,
    renderAdvantageReversalFlightHTML
  };
});
