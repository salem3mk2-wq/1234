(function attachDefeatDeclaration(root, factory) {
  "use strict";
  const content = typeof module === "object" && module.exports
    ? require("../content/defeat-declaration.v1.js") : root.ChessDefeatDeclarationContent;
  const api = factory(content);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessDefeatDeclaration = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createDefeatDeclarationModule(defaultContent) {
  "use strict";
  const DECLARATION_ART = Object.freeze({
    boy: "content-assets/declare-v1/boy.png",
    stand: "content-assets/declare-v1/stand.png"
  });

  function normalizeProgress(value, stepCount) {
    const count = Number.isSafeInteger(stepCount) && stepCount > 0 ? stepCount : 1;
    const status = value && value.status === "completed" ? "completed" : "pending";
    const phases = new Set(["typing", "kneel", "stomp", "finale", "complete"]);
    const phase = status === "completed" ? "complete" : phases.has(value && value.phase) ? value.phase : "typing";
    const rawIndex = Number(value && value.stepIndex);
    const stepIndex = Math.max(0, Math.min(count, Number.isSafeInteger(rawIndex) ? rawIndex : 0));
    return Object.freeze({ status, stepIndex, phase, ...(phase === "kneel" && value && value.kneelState === "knelt" ? { kneelState: "knelt" } : {}) });
  }


  function validContent(value) {
    return Boolean(value && Array.isArray(value.wallText) && value.wallText.length
      && Array.isArray(value.knelt) && value.knelt.length && value.knelt.every(line => typeof line === "string")
      && Array.isArray(value.opening) && Array.isArray(value.steps) && value.steps.length
      && value.steps.every(step => step && typeof step.prompt === "string"
        && typeof step.required === "string" && typeof step.onRight === "string"));
  }
  // Optional English input adapter. Current declaration playback has no input gate.
  // Accept a complete answer, or every keyword group (any alternative in each group).
  function matchesEnglishAnswer(value, answer) {
    const normalize = text => String(text || "").normalize("NFKC").toLowerCase()
      .replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
    const text = normalize(value);
    if (!text || !answer) return false;
    if ((answer.accepted || []).some(item => normalize(item) === text)) return true;
    return Boolean(answer.keywords?.length && answer.keywords.every(group => Array.isArray(group) && group.some(item => {
      const keyword = normalize(item);
      return keyword && (" " + text + " ").includes(" " + keyword + " ");
    })));
  }
  function createController(options = {}) {
    const doc = options.document, stage = options.stage;
    const source = validContent(options.content) ? options.content : defaultContent;
    const locale = () => options.getLocale ? options.getLocale() : doc?.documentElement?.lang || "zh-TW";
    let content = source.forLocale ? source.forLocale(locale()) : source;
    const ui = key => defaultContent.ui(locale(), key);
    if (!doc || !stage || !validContent(content)) throw new TypeError("defeat declaration requires document, stage, and valid content");
    const view = doc.defaultView;
    const splitDialogue = options.splitDialogue || (text => ({ left: text, right: "" }));
    const onProgress = options.onProgress || (() => ({ ok: true }));
    let destroyed = false, timer = null, next = null, stepIndex = 0, failed = false, stompStarted = false;
    function make(tag, className, parent, attributes = {}) {
      const node = doc.createElement(tag);
      node.className = className;
      for (const [name, value] of Object.entries(attributes)) {
        if (name === "text") node.textContent = value;
        else node.setAttribute(name, value);
      }
      parent.appendChild(node);
      return node;
    }

    const layer = make("section", "defeat-declaration", stage, {
      role: "region", "aria-label": ui("title"), "data-testid": "defeat-declaration"
    });
    layer.hidden = true;
    const art = make("div", "defeat-declaration-art", layer, { "aria-hidden": "true" });
    const wall = make("div", "losing-pressure-board-wall wager-bankruptcy-wall defeat-declaration-wall", art, { "aria-hidden": "true" });
    for (let rowIndex = 0; rowIndex < 24; rowIndex += 1) {
      const row = make("div", "losing-pressure-board-row", wall);
      row.textContent = (content.wallText.join("\u2009") + "\u2009").repeat(12);
      row.style.setProperty("--row-y", `${rowIndex * 4.85 - 5}%`);
      row.style.setProperty("--row-speed", `${21500 + rowIndex % 4 * 1300}ms`);
      row.style.setProperty("--row-delay", `${-rowIndex * 1100}ms`);
    }
    let standArt = null;
    for (const className of ["boy", "stand"]) {
      const image = make("img", `defeat-declaration-${className}`, art);
      if (className === "stand") standArt = image;
      image.dataset.cgSrc = DECLARATION_ART[className];
      image.src = DECLARATION_ART[className];
      image.alt = "";
      image.draggable = false;
    }
    const hearts = make("div", "defeat-edge-hearts", art, { "aria-hidden": "true" });
    for (let i = 0; i < 6; i += 1) {
      const heart = make("span", "wager-bankruptcy-spark is-heart", hearts, { text: "\u2665" });
      heart.style.setProperty("--spark-x", (i % 2 ? 96 : 4) + "%");
      heart.style.setProperty("--spark-size", "6px");
      heart.style.setProperty("--spark-duration", "8000ms");
      heart.style.setProperty("--spark-delay", (i * -1300) + "ms");
      heart.style.setProperty("--spark-drift", "0px");
    }
    const panel = make("div", "defeat-declaration-panel", layer);
    const dialogue = make("div", "wager-bankruptcy-dialogue defeat-declaration-dialogue", panel, { role: "status", "aria-live": "polite" });
    const left = make("div", "portrait-callout left", dialogue);
    const right = make("div", "portrait-callout right", dialogue);

    const sentence = make("button", "defeat-declaration-sentence", layer, { "data-testid": "defeat-declaration-sentence", "aria-live": "polite", type: "button" });
    let choosing = false;
    sentence.addEventListener("click", () => {
      if (choosing || !next || sentence.hidden) return;
      const callback = next; clearTimer(); choosing = true;
      sentence.dataset.chosen = "true"; sentence.setAttribute("aria-disabled", "true");
      options.onSound?.("ui");
      timer = view.setTimeout(() => {
        timer = null;
        if (destroyed || layer.hidden) return;
        choosing = false; delete sentence.dataset.chosen;
        sentence.removeAttribute("aria-disabled"); callback();
      }, 250);
    });
    function clearTimer() { if (timer !== null) view.clearTimeout(timer); timer = null; next = null; choosing = false;
      delete sentence.dataset.chosen; sentence.removeAttribute("aria-disabled"); }
    function renderHearts(node, text) {
      node.textContent = "";
      String(text || "").split("♡").forEach((part, index) => {
        if (index) make("span", "defeat-spoken-heart", node, { text: "♡" });
        make("span", "", node, { text: part });
      });
    }
    function setLine(text) {
      const parts = splitDialogue(text);
      renderHearts(left, parts.left); renderHearts(right, parts.right);
      dialogue.classList.toggle("has-left-callout", Boolean(parts.left));
      dialogue.classList.toggle("has-right-callout", Boolean(parts.right));
    }
    function persist(phase, status = "pending", index = stepIndex, kneelState) {
      const saved = onProgress({ status, stepIndex: index, phase, ...(kneelState ? { kneelState } : {}) });
      if (saved && saved.ok === false) {
        clearTimer(); failed = true; layer.dataset.state = "save-error";
        setLine(ui("saveError")); return false;
      }
      layer.dataset.phase = phase; return true;
    }
    // Whole lines use existing callouts with a readable hold; no text entry.
    function hold(text, done) {
      clearTimer(); next = done;
      timer = view.setTimeout(advance, Math.max(1200, Array.from(text || "").length * 65));
    }
    function playLines(lines, done, index = 0) {
      if (index >= lines.length) { done(); return; }
      setLine(lines[index]); hold(lines[index], () => playLines(lines, done, index + 1));
    }
    function playKnelt() {
      layer.dataset.kneelState = "knelt";
      playLines(content.knelt, () => { next = () => options.onAdvanceBeat?.("stomp"); advance(); });
    }
    function swapKneel() {
      if (!persist("kneel", "pending", content.steps.length, "knelt")) return;
      options.onAdvanceBeat?.("kneel");
      playKnelt();
    }
    function kneel() {
      if (!persist("kneel", "pending", content.steps.length)) return;
      sentence.hidden = true; layer.dataset.kneelState = "lines";
      options.onSequenceComplete?.();
      playLines(content.kneel || [], () => { layer.dataset.kneelState = "awaiting"; next = swapKneel; });
    }
    function renderStep() {
      if (stepIndex >= content.steps.length) { kneel(); return; }
      layer.dataset.step = String(stepIndex);
      const step = content.steps[stepIndex];
      sentence.hidden = true; setLine(step.prompt);
      hold(step.prompt, () => {
        sentence.hidden = false; renderHearts(sentence, step.required.replace(/｜/g, ""));
        hold(step.required, () => {
          setLine(step.onRight);
          hold(step.onRight, () => {
            const index = stepIndex + 1;
            if (!persist("typing", "pending", index)) return;
            stepIndex = index; renderStep();
          });
        });
      });
    }
    function finish() {
      if (!persist("complete", "completed", content.steps.length)) return;
      clearTimer(); layer.hidden = true; options.onComplete?.();
    }
    function handleStomp() {
      if (destroyed || failed || layer.hidden || stompStarted || layer.dataset.phase === "complete") return false;
      clearTimer(); stompStarted = true; sentence.hidden = true;
      if (!persist("stomp", "pending", content.steps.length)) return false;
      playLines(content.stomp || [], () => {
        if (persist("finale", "pending", content.steps.length)) playLines(content.finale || [], finish);
      }); return true;
    }
    function advance() {
      if (destroyed || failed || choosing || layer.hidden || !next) return false;
      const callback = next; clearTimer(); callback();

      return true;
    }
    function isControl(target) {
      return !target.closest?.('[data-testid="hostess"]')
        && target.closest?.("button,input,textarea,select,a,[contenteditable=true]");
    }
    function handleClick(event) {
      if (stage.contains(event.target) && !isControl(event.target)
        && !(["kneel", "stomp"].includes(layer.dataset.phase) && timer === null && !event.target.closest?.('[data-testid="hostess"]'))) {
        if (advance()) { event.preventDefault(); event.stopPropagation(); }
      }
    }
    function handleKey(event) {
      if (![" ", "Enter"].includes(event.key) || event.repeat || event.isComposing
        || isControl(event.target)
        || doc.querySelector('[data-testid="qa-panel"]')?.getClientRects().length) return;
      if (advance()) { event.preventDefault(); event.stopImmediatePropagation(); return true; }
      return false;
    }
    doc.addEventListener("click", handleClick, true); doc.addEventListener("keydown", handleKey, true);
    function setOutfit(outfit) {
      const source = outfit === "lingerie"
        ? "content-assets/wager-bankruptcy-lingerie-v1/stand.png" : DECLARATION_ART.stand;
      if (standArt.dataset.cgSrc === source) return;
      standArt.dataset.cgSrc = source;
      standArt.src = source;
    }
    function resume(progress = {}, showOptions = {}) {
      if (destroyed) return false;
      content = source.forLocale ? source.forLocale(locale()) : source;
      layer.setAttribute("aria-label", ui("title"));
      for (const row of wall.children) row.textContent = (content.wallText.join("\u2009") + "\u2009").repeat(12);
      setOutfit(showOptions.outfit);
      clearTimer(); failed = false; stompStarted = false; delete layer.dataset.state;
      const normalized = normalizeProgress(progress, content.steps.length);
      stepIndex = normalized.stepIndex;
      layer.hidden = false; sentence.hidden = true;
      layer.dataset.motion = showOptions.reducedMotion ? "still" : "full";
      layer.dataset.phase = normalized.phase;
      if (normalized.phase === "complete") { setLine((content.finale || [""])[0]); return true; }
      if (normalized.phase === "typing") {
        if (stepIndex === 0) playLines(content.opening, renderStep); else renderStep();
      } else if (normalized.phase === "finale") {
        stompStarted = true;
        options.onSequenceComplete?.("finale"); playLines(content.finale || [], finish);
      } else if (normalized.phase === "stomp") {
        options.onSequenceComplete?.("finale"); handleStomp();
      } else if (normalized.kneelState === "knelt") {
        options.onSequenceComplete?.("knelt"); playKnelt();
      } else { kneel(); }
      return true;
    }
    return Object.freeze({ show: resume, resume, advance, handleKey, handleStomp, setOutfit,
      checkAnswer: value => /^en/i.test(String(locale()))
        && matchesEnglishAnswer(value, source.answers?.en?.[stepIndex]),
      hide() { clearTimer(); layer.hidden = true; },
      snapshot: () => Object.freeze({ visible: !layer.hidden, stepIndex, phase: layer.dataset.phase || "" }),
      destroy() { if (destroyed) return; destroyed = true; clearTimer();
        doc.removeEventListener("click", handleClick, true); doc.removeEventListener("keydown", handleKey, true); layer.remove(); }
    });
  }
  return Object.freeze({ normalizeProgress, validContent, matchesEnglishAnswer, createController });
});
