(function attachChessServiceMatch(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessServiceMatch = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createServiceMatchModule() {
  "use strict";

  const SCENE_IDS = Object.freeze(["scene-1", "scene-2", "scene-3", "scene-4"]);
  const MANIFEST = Object.freeze(SCENE_IDS.reduce((manifest, sceneId) => {
    manifest[sceneId] = Object.freeze({
      animated: `content-assets/service-v1/${sceneId}/scene.webp`,
      still: `content-assets/service-v1/${sceneId}/scene-still.webp`,
      fallback: "generated-assets/idle.png"
    });
    return manifest;
  }, {}));

  // Reading time after a full ending line is visible (also used under reduced motion).
  const ENDING_READING_MS = 1800;
  const ENDING_POLL_MS = 100;

  function point(value) {
    return value && Number.isInteger(value.x) && Number.isInteger(value.y)
      ? { x: value.x, y: value.y } : null;
  }

  function samePoint(a, b) {
    return Boolean(a && b && a.x === b.x && a.y === b.y);
  }

  function legalSuggestion(suggestion, moves) {
    if (!suggestion) return null;
    const found = (moves || []).find(({ piece, move }) => piece && move
      && piece.id === suggestion.pieceId
      && samePoint(move, suggestion.to)
      && samePoint({ x: piece.x, y: piece.y }, suggestion.from));
    return found ? { pieceId: found.piece.id, from: point(found.piece), to: point(found.move) } : null;
  }

  function chooseSuggestion(moves, scoreMove = () => 0) {
    const ranked = (moves || []).filter(({ piece, move }) => piece && move)
      .map((candidate) => ({
        ...candidate,
        score: Number(scoreMove(candidate.piece, candidate.move)) || 0,
        temptation: (candidate.move.captureValue || 0) * 20
          + (candidate.move.captureId ? 200 : 0)
          + Math.max(0, 8 - Math.abs(4 - candidate.move.x))
      }))
      // Low strategic score is deliberately preferred, with visible captures and
      // central moves used only as a temptation tie-breaker.
      .sort((a, b) => a.score - b.score || b.temptation - a.temptation
        || String(a.piece.id).localeCompare(String(b.piece.id))
        || a.move.y - b.move.y || a.move.x - b.move.x);
    if (!ranked.length) return null;
    const choice = ranked[Math.min(2, ranked.length - 1)];
    return { pieceId: choice.piece.id, from: point(choice.piece), to: point(choice.move) };
  }

  function localized(value, locale = "zh-TW") {
    if (typeof value === "string") return value;
    if (!value || typeof value !== "object") return "";
    return value[locale] || value["zh-TW"] || value.en || "";
  }

  function list(value) {
    return Array.isArray(value) ? value.filter((line) => typeof line === "string" && line) : [];
  }

  function dialogueForMove(scene, context, cursor) {
    const lines = list(scene && scene.beats);
    const index = Math.min(cursor, lines.length - 1);
    return { line: lines[index] || "", kind: "beat", field: `beats.${index}`, nextCursor: cursor + 1 };
  }

  function createState() {
    return {
      active: false, sceneId: null, matchId: null, cursor: 0, moveSequence: 0, suggestion: null,
      whisper: "", lastDialogueKind: "", profileApplied: false, completed: false,
      mediaMode: "hidden", mediaError: false, outcome: null, finishing: false, endingLine: "", pacing: "", pacedLine: "",
      profile: null
    };
  }

  function createController(options = {}) {
    const getState = options.getState;
    const getScene = id => {
      const scene = options.getScene ? options.getScene(id) : null;
      const locale = options.getLocale ? options.getLocale() : getState()?.locale;
      return scene?.forLocale ? scene.forLocale(locale) : scene;
    };
    const legalMoves = options.legalMoves || (() => []);
    const scoreMove = options.scoreMove || (() => 0);
    const setDialogueLine = options.setDialogueLine || (() => {});
    const render = options.render || (() => {});
    const markSeen = options.markSeen || (() => {});
    const showThought = options.showThought || (() => {});
    const setTimeoutFn = options.setTimeout || ((callback, delay) => setTimeout(callback, delay));
    const clearTimeoutFn = options.clearTimeout || ((handle) => clearTimeout(handle));
    const documentLike = options.document || null;
    const elements = options.elements || {};
    const prefersReducedMotion = options.prefersReducedMotion || (() => false);
    // Ending/outro pacing: the host reports typewriter duration and full-line state.
    const isLineFullyShown = options.isLineFullyShown || (() => true);
    const revealLine = options.revealLine || (() => {});
    const onEndingComplete = options.onEndingComplete || (() => {});
    let sequenceTimer = null;
    let pacedTimer = null;
    // Paced playback (opening = confirmLine + intro, ending = result lines + outro).
    let paced = null;
    // A move reaction that arrived while the opening still owned the callouts.
    let deferredLine = null;

    function clearSequenceTimer() {
      if (sequenceTimer !== null) clearTimeoutFn(sequenceTimer);
      sequenceTimer = null;
    }

    function clearPacedTimer() {
      if (pacedTimer !== null) clearTimeoutFn(pacedTimer);
      pacedTimer = null;
    }

    function schedulePacedCheck(delay) {
      pacedTimer = setTimeoutFn(checkPacedLine, delay);
    }

    function startReading() {
      paced.stage = "reading";
      schedulePacedCheck(ENDING_READING_MS);
    }

    // typing -> (line fully visible) -> reading for ENDING_READING_MS -> next line.
    function checkPacedLine() {
      pacedTimer = null;
      if (!paced) return;
      if (documentLike && documentLike.visibilityState === "hidden") {
        // A hidden tab pauses playback; the reader gets a fresh reading window on return.
        paced.paused = true;
        schedulePacedCheck(ENDING_POLL_MS);
        return;
      }
      if (paced.paused) {
        paced.paused = false;
        revealLine();
        startReading();
        return;
      }
      if (paced.stage === "typing") {
        if (isLineFullyShown()) startReading();
        else schedulePacedCheck(ENDING_POLL_MS);
        return;
      }
      nextPacedLine();
    }

    function nextPacedLine() {
      if (!paced) return;
      const { kind, entries, sceneId, onComplete, index } = paced;
      playPaced(kind, entries, sceneId, onComplete, index + 1);
    }

    function entriesFor(lines, field) {
      return lines.map((line, index) => ({ line, field: field + "." + index }));
    }

    function playPaced(kind, entries, sceneId, onComplete, index = 0) {
      clearPacedTimer();
      const current = domain();
      if (index >= entries.length) {
        paced = null;
        current.pacing = "";
        current.pacedLine = "";
        if (kind === "ending") current.endingLine = "";
        if (onComplete) onComplete();
        return;
      }
      paced = { kind, entries, sceneId, onComplete, index, paused: false, stage: "typing" };
      current.pacing = kind;
      current.pacedLine = entries[index].field;
      if (kind === "ending") current.endingLine = entries[index].field;
      setDialogueLine(entries[index].line, "serviceScene", { source: "service", sceneId, field: entries[index].field });
      render();
      if (prefersReducedMotion()) revealLine();
      schedulePacedCheck(ENDING_POLL_MS);
    }

    function playEnding(lines, sceneId, field, onComplete) {
      playPaced("ending", entriesFor(lines, field), sceneId, onComplete);
    }

    function flushDeferredLine() {
      const current = domain();
      const pending = deferredLine;
      deferredLine = null;
      if (!pending || !current.active || current.finishing || current.completed || current.sceneId !== pending.sceneId) return;
      setDialogueLine(pending.line, "serviceScene", { source: "service", sceneId: pending.sceneId, field: pending.field });
      render();
    }

    // Opening lines own the callouts; a move made meanwhile speaks once they finish.
    function speakMoveLine(line, sceneId, field) {
      if (paced && paced.kind === "intro") {
        deferredLine = { line, sceneId, field };
        return false;
      }
      setDialogueLine(line, "serviceScene", { source: "service", sceneId, field });
      return true;
    }

    // Tap/click/Enter: first completes the typing line, then moves to the next line.
    function advancePaced() {
      const current = domain();
      if (!paced || !current.active || current.completed) return { ok: false, reason: "no-pacing" };
      const kind = paced.kind;
      if (paced.stage !== "reading" || !isLineFullyShown()) {
        clearPacedTimer();
        revealLine();
        paced.paused = false;
        startReading();
        return { ok: true, action: "revealed", kind, line: current.pacedLine };
      }
      const from = current.pacedLine;
      nextPacedLine();
      return { ok: true, action: "advanced", kind, from };
    }

    function advanceEnding() {
      if (!paced || paced.kind !== "ending" || !domain().finishing) return { ok: false, reason: "no-ending" };
      return advancePaced();
    }

    function domain() {
      const state = getState();
      if (!state.serviceMatch) state.serviceMatch = createState();
      return state.serviceMatch;
    }

    function syncMedia() {
      const current = domain();
      const visible = current.active && !(documentLike && documentLike.visibilityState === "hidden");
      const stillOnly = prefersReducedMotion() || current.mediaError || !visible;
      const spine = current.active && options.spineMedia?.(current.sceneId);
      if (spine) {
        for (const image of [elements.animated, elements.still]) {
          if (image) { image.hidden = true; image.removeAttribute("src"); }
        }
        current.mediaMode = "spine";
        if (documentLike?.body) documentLike.body.dataset.serviceMatch = current.sceneId;
        return current.mediaMode;
      }
      if (current.active && elements.still && !elements.still.getAttribute("src")) elements.still.src = MANIFEST[current.sceneId].fallback;
      if (elements.animated) {
        elements.animated.hidden = !visible || stillOnly;
        if (!visible || stillOnly) elements.animated.removeAttribute("src");
        else if (!elements.animated.getAttribute("src")) elements.animated.src = MANIFEST[current.sceneId].animated;
      }
      if (elements.still) elements.still.hidden = !current.active || !stillOnly && visible;
      current.mediaMode = current.active ? stillOnly ? "still" : "animated" : "hidden";
      if (documentLike && documentLike.body) {
        if (current.active) documentLike.body.dataset.serviceMatch = current.sceneId;
        else delete documentLike.body.dataset.serviceMatch;
      }
      return current.mediaMode;
    }

    function start(sceneId, matchId = null) {
      if (!SCENE_IDS.includes(sceneId)) return { ok: false, error: "invalid-scene" };
      const state = getState();
      state.serviceMatch = { ...createState(), active: true, sceneId, matchId };
      const scene = getScene(sceneId);
      const manifest = MANIFEST[sceneId];
      if (elements.animated) { if (!options.spineMedia?.(sceneId)) elements.animated.src = manifest.animated; elements.animated.dataset.serviceScene = sceneId; }
      if (elements.still) { if (!options.spineMedia?.(sceneId)) elements.still.src = manifest.still; elements.still.dataset.serviceFallback = manifest.fallback; elements.still.dataset.serviceScene = sceneId; }
      const intro = list(scene && scene.intro).slice(0, 1);
      const confirmLine = typeof scene?.confirmLine === "string" ? scene.confirmLine : "";
      clearSequenceTimer();
      deferredLine = null;
      const opening = (confirmLine ? [{ line: confirmLine, field: "confirmLine" }] : []).concat(entriesFor(intro, "intro"));
      if (opening.length) playPaced("intro", opening, sceneId, flushDeferredLine);
      else { paced = null; clearPacedTimer(); }
      refreshSuggestion();
      syncMedia();
      render();
      return { ok: true, sceneId };
    }

    function resumeEnding(sceneId, matchId, winner) {
      if (!SCENE_IDS.includes(sceneId) || !["red", "black"].includes(winner)) {
        return { ok: false, error: "invalid-ending" };
      }
      clearSequenceTimer();
      clearPacedTimer();
      paced = null;
      deferredLine = null;
      getState().serviceMatch = { ...createState(), active: true, sceneId, matchId };
      const manifest = MANIFEST[sceneId];
      if (elements.animated) {
        if (!options.spineMedia?.(sceneId)) elements.animated.src = manifest.animated;
        elements.animated.dataset.serviceScene = sceneId;
      }
      if (elements.still) {
        if (!options.spineMedia?.(sceneId)) elements.still.src = manifest.still;
        elements.still.dataset.serviceFallback = manifest.fallback;
        elements.still.dataset.serviceScene = sceneId;
      }
      syncMedia();
      return finish(winner) ? { ok: true, sceneId, winner } : { ok: false, error: "ending-start-failed" };
    }

    function applyProfile(prepare, commit) {
      const current = domain();
      if (!current.active) return { ok: false, error: "inactive" };
      if (current.profileApplied) return { ok: true, duplicate: true };
      const prepared = prepare ? prepare(current.sceneId) : { ok: true };
      if (!prepared || prepared.ok === false) return prepared || { ok: false, error: "profile-preflight" };
      const result = commit ? commit(prepared) : { ok: true };
      if (!result || result.ok === false) return result || { ok: false, error: "profile-commit" };
      current.profileApplied = true;
      current.profile = result.profile || prepared.profile || null;
      return { ok: true };
    }

    function refreshSuggestion() {
      const current = domain();
      if (!current.active || getState().gameOver) { current.suggestion = null; return null; }
      const candidates = legalMoves();
      current.suggestion = chooseSuggestion(candidates, scoreMove);
      current.whisper = "";
      render();
      return current.suggestion ? { ...current.suggestion, from: { ...current.suggestion.from }, to: { ...current.suggestion.to } } : null;
    }

    function afterPlayerMove(context = {}) {
      const current = domain();
      if (!current.active || current.finishing) return null;
      clearSequenceTimer();
      const intendedTo = point(context.intendedTo || context.actualTo);
      const followed = Boolean(current.suggestion && current.suggestion.pieceId === context.pieceId
        && samePoint(current.suggestion.to, intendedTo));
      current.moveSequence += 1;
      current.suggestion = null;
      const scene = getScene(current.sceneId);
      const beats = list(scene?.beats);
      // 4, 13, 21 player moves: approximately 15%, 50%, 85% of 25.
      // Extra approved beats retain authored order within that same interval.
      const due = beats.length <= 1 ? 4 : Math.round(4 + current.cursor * 17 / (beats.length - 1));
      if (current.cursor >= beats.length || current.moveSequence < due) {
        render();
        return { line: "", kind: "silent", followed, nextCursor: current.cursor };
      }
      const resolved = dialogueForMove(getScene(current.sceneId), context, current.cursor);
      current.cursor = resolved.nextCursor;
      current.lastDialogueKind = resolved.kind;
      if (resolved.line) speakMoveLine(resolved.line, current.sceneId, resolved.field);
      const thoughts = list(scene?.thoughts);
      const beatIndex = current.cursor - 1;
      // Thoughts accompany the first and last beat. Preserve extra approved thoughts.
      if (thoughts.length && (beatIndex === 0 || beatIndex === beats.length - 1)) {
        const seed = Array.from(String(current.matchId || "")).reduce((sum, char) => sum + char.charCodeAt(0), 0);
        const thoughtIndex = (seed + (beatIndex === 0 ? 0 : 1)) % thoughts.length;
        showThought(thoughts[thoughtIndex], current.sceneId, `thoughts.${thoughtIndex}`);
      }
      render();
      return { ...resolved, followed };
    }

    function afterHerMove(context = {}) {
      return null;
    }

    function finish(winner) {
      const current = domain();
      if (!current.active || current.finishing || current.completed) return false;
      const scene = getScene(current.sceneId);
      const field = winner === "red" ? "playerWin" : "climaxHerWin";
      const lines = list(scene && scene[field]);
      current.outcome = winner;
      current.finishing = true;
      deferredLine = null;
      current.lastDialogueKind = "game-end";
      current.suggestion = null;
      const outro = list(scene && scene.outro).slice(0, 1);
      const sceneId = current.sceneId;
      const finishOutro = () => playEnding(outro, sceneId, "outro", () => {
        const active = domain();
        if (active.sceneId !== sceneId) return;
        const finishSeen = (attempt = 0) => {
          const latest = domain();
          if (latest !== current || !latest.active || latest.sceneId !== sceneId) return;
          // Wait only for the last spurt to start, without extending normal playback.
          if (options.canCompleteEnding && !options.canCompleteEnding(latest)) {
            sequenceTimer = setTimeoutFn(() => { sequenceTimer = null; finishSeen(attempt); }, 20);
            return;
          }
          const saved = markSeen(sceneId, latest.matchId);
          if (saved && saved.ok === false && attempt < 2) {
            latest.seenError = saved.error || "save-failed";
            sequenceTimer = setTimeoutFn(() => { sequenceTimer = null; finishSeen(attempt + 1); }, 500);
            return;
          }
          if (saved && saved.ok === false) {
            latest.completed = false;
            latest.finishing = false;
            latest.seenError = saved.error || "save-failed";
            syncMedia();
            render();
            onEndingComplete({ sceneId, ok: false });
            return;
          }
          latest.completed = true;
          latest.finishing = false;
          latest.active = false;
          latest.seenError = null;
          if (elements.thought) elements.thought.hidden = true;
          syncMedia();
          render();
          onEndingComplete({ sceneId, ok: true });
        };
        finishSeen();
      });
      if (lines.length) playEnding(lines, sceneId, field, finishOutro);
      else finishOutro();
      syncMedia();
      render();
      return true;
    }

    function clear() {
      const state = getState();
      clearSequenceTimer();
      clearPacedTimer();
      paced = null;
      deferredLine = null;
      state.serviceMatch = createState();
      if (elements.thought) {
        elements.thought.textContent = "";
        elements.thought.hidden = true;
      }
      syncMedia();
      render();
    }

    function handleMediaError() {
      domain().mediaError = true;
      return syncMedia();
    }

    function handleStillError() {
      const image = elements.still;
      if (!image) return false;
      const fallback = image.dataset.serviceFallback;
      if (!fallback || image.src.endsWith(fallback)) return false;
      image.src = fallback;
      return true;
    }

    function snapshot() {
      const current = domain();
      return JSON.parse(JSON.stringify(current));
    }

    return Object.freeze({ start, resumeEnding, applyProfile, refreshSuggestion, afterPlayerMove, afterHerMove, finish, advanceEnding, advancePaced, clear,
      syncMedia, handleMediaError, handleStillError, snapshot });
  }

  return Object.freeze({ SCENE_IDS, MANIFEST, ENDING_READING_MS, createState, chooseSuggestion, legalSuggestion,
    dialogueForMove, createController, localized });
});
