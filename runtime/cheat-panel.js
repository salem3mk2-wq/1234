/* Local cheat panel -- not part of the original game.
 * Uses the hooks added to runtime/game.js (window.ChessCheat) and
 * runtime/wager-progression.js (cheatSetBalance). Toggle: corner button or F8.
 */
(function () {
  "use strict";
  var doc = document;
  var FREEZE_KEY = "chess-cheat-freeze", TIME_KEY = "chess-cheat-time";

  window.ChessCheatState = window.ChessCheatState || { freeze: false, unlimitedTime: false };
  try {
    if (sessionStorage.getItem(FREEZE_KEY) === "1") window.ChessCheatState.freeze = true;
    if (sessionStorage.getItem(TIME_KEY) === "1") window.ChessCheatState.unlimitedTime = true;
  } catch (_e) {}

  var css = doc.createElement("style");
  css.textContent = [
    /* Mounted on <html>, not <body>: the game gives <body> zoom and contain:layout, which would move a fixed panel. */
    ".cheat-toggle,.qa-panel.cheat-panel{font-family:\"Microsoft JhengHei\",\"Noto Sans TC\",system-ui,sans-serif}",
    ".cheat-toggle{position:fixed;left:10px;top:10px;z-index:12001;padding:6px 11px;border:1px solid #dc99b766;border-radius:10px 3px 10px 3px;",
    "background:linear-gradient(150deg,#30172fe6,#1a0d23e6);color:#f0cde2;font-size:12px;letter-spacing:.08em;cursor:pointer;opacity:.55;transition:opacity .15s}",
    ".cheat-toggle:hover,.cheat-toggle[aria-expanded=true]{opacity:1}",
    ".cheat-toggle[data-frozen=true]{border-color:#ed8bc0;color:#ffe8f5;opacity:.9}",
    ".qa-panel.cheat-panel{left:10px;right:auto;top:46px;transform:none;height:auto;max-height:calc(100dvh - 76px);width:min(340px,calc(100vw - 32px))}",
    ".qa-panel.cheat-panel.open{animation:none}",
    ".cheat-panel .qa-session{padding-top:2px}",
    ".cheat-panel .qa-cash-presets{grid-template-columns:repeat(4,minmax(0,1fr))}",
    ".cheat-panel .qa-actions button{min-height:38px}",
    ".cheat-panel .qa-actions input{min-height:38px}",
    ".cheat-panel .qa-result-area{font-size:.7rem;color:#e7c3d8;min-height:1.2em}",
    ".cheat-panel .cheat-hint{color:#b98aa8;font-size:.64rem;line-height:1.4}",
    ".cheat-panel .cheat-slider{display:grid;gap:4px;color:#f0cde2;font-size:.72rem}",
    ".cheat-panel .qa-cash-presets.cheat-two{grid-template-columns:repeat(2,minmax(0,1fr))}",
    ".cheat-panel .qa-actions select{min-height:38px}",
    ".cheat-panel .cheat-slider span{display:flex;justify-content:space-between}",
    ".cheat-panel .cheat-slider b{font-weight:500;color:#f0ce9c;font-variant-numeric:tabular-nums}",
    ".cheat-panel.qa-panel .qa-actions input[type=range]{min-height:0;height:22px;padding:0;border:0;background:none;accent-color:#e692bd;cursor:pointer}"
  ].join("");
  doc.head.appendChild(css);

  var toggle = doc.createElement("button");
  toggle.type = "button";
  toggle.className = "cheat-toggle qa-toggle";
  toggle.setAttribute("aria-expanded", "false");
  toggle.textContent = "Cheats (F8)";

  var panel = doc.createElement("aside");
  panel.className = "qa-panel cheat-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Cheats");
  panel.innerHTML = [
    '<div class="qa-panel-header">',
    '  <div class="qa-panel-title"><strong>CHEATS</strong><span>LOCAL MOD · F8</span></div>',
    '  <button type="button" class="qa-close" data-cheat="close" aria-label="Close">×</button>',
    '</div>',
    '<div class="qa-session"><span class="qa-cash-display" data-cheat="cash">¥ —</span><span data-cheat="status"></span></div>',
    '<div class="qa-scroll qa-actions">',
    '  <section class="qa-section"><span class="qa-step-number">1</span><h3 class="qa-section-title">Money</h3>',
    '    <div class="qa-step-body">',
    '      <div class="qa-control-row"><label class="qa-money-field">¥<input data-cheat="amount" inputmode="numeric" autocomplete="off" placeholder="999900"></label>',
    '        <button type="button" class="qa-primary" data-cheat="set-money">Set</button></div>',
    '      <div class="qa-cash-presets">',
    '        <button type="button" data-cheat-preset="1000">1,000</button><button type="button" data-cheat-preset="10000">10,000</button>',
    '        <button type="button" data-cheat-preset="100000">100,000</button><button type="button" data-cheat-preset="999900">999,900</button>',
    '      </div>',
    '    </div></section>',
    '  <section class="qa-section"><span class="qa-step-number">2</span><h3 class="qa-section-title">Requests</h3>',
    '    <div class="qa-step-body"><button type="button" data-cheat="unlock-requests">Unlock all requests</button>',
    '      <span class="cheat-hint">All 4 scenes appear in the Request (指名) menu on the betting screen. Each still costs its normal price.</span></div></section>',
    '  <section class="qa-section"><span class="qa-step-number">3</span><h3 class="qa-section-title">Board</h3>',
    '    <div class="qa-step-body"><button type="button" class="qa-danger" data-cheat="reset">Reset board to start position</button>',
    '      <button type="button" class="qa-danger" data-cheat="reset-rooks">Reset with 5 rooks in each side column</button>',
    '      <span class="cheat-hint">Keeps the current match and bet; you move first.</span></div></section>',
    '  <section class="qa-section"><span class="qa-step-number">4</span><h3 class="qa-section-title">Debuffs &amp; events</h3>',
    '    <div class="qa-step-body"><select data-cheat="effect" aria-label="Effect to trigger"></select>',
    '      <div class="qa-cash-presets cheat-two"><button type="button" class="qa-primary" data-cheat="trigger">Trigger</button><button type="button" data-cheat="clear-debuffs">Clear debuffs</button></div>',
    '      <span class="cheat-hint">Plays her animation and applies the effect. Works during a match, best on your turn; it may refuse while another scene is playing.</span></div></section>',
    '  <section class="qa-section"><span class="qa-step-number">5</span><h3 class="qa-section-title">Opponent</h3>',
    '    <div class="qa-step-body"><button type="button" data-cheat="freeze" aria-pressed="false"></button>',
    '      <span class="cheat-hint">While frozen she skips every turn, so only you move.</span></div></section>',
    '  <section class="qa-section"><span class="qa-step-number">6</span><h3 class="qa-section-title">Time</h3>',
    '    <div class="qa-step-body"><button type="button" data-cheat="time" aria-pressed="false"></button>',
    '      <span class="cheat-hint">Your clock stops counting down (refilled to full when turned on).</span></div></section>',
    '  <section class="qa-section"><span class="qa-step-number">7</span><h3 class="qa-section-title">Portrait size</h3>',
    '    <div class="qa-step-body">',
    '      <label class="cheat-slider"><span>Width <b data-cheat="width-value"></b></span><input type="range" data-cheat="width" min="0" max="100" step="1"></label>',
    '      <label class="cheat-slider"><span>Height <b data-cheat="height-value"></b></span><input type="range" data-cheat="height" min="720" max="880" step="4"></label>',
    '      <button type="button" data-cheat="size-reset">Reset size</button>',
    '      <span class="cheat-hint">Width stops at the full picture, so the head and bottom never get cut. Height makes the picture bigger; the board keeps its size.</span></div></section>',
    '</div>',
    '<div class="qa-result-area" data-cheat="result" role="status"></div>'
  ].join("\n");

  function $(name) { return panel.querySelector('[data-cheat="' + name + '"]'); }
  function api() { return window.ChessCheat || null; }
  function fmt(n) { return Number(n).toLocaleString("en-US"); }
  function say(text) { $("result").textContent = text; }

  function refresh() {
    var a = api(), snap = a ? a.snapshot() : null, frozen = Boolean(window.ChessCheatState.freeze);
    $("cash").textContent = snap && snap.balance != null ? "¥ " + fmt(snap.balance) : "¥ —";
    $("status").textContent = !snap ? "game not ready" : snap.gameOver ? "game over" : (snap.turn === "you" ? "your turn" : "her turn");
    var freeze = $("freeze");
    freeze.setAttribute("aria-pressed", String(frozen));
    freeze.classList.toggle("qa-primary", frozen);
    freeze.textContent = frozen ? "Opponent FROZEN — click to unfreeze" : "Freeze opponent";
    var unlimited = Boolean(window.ChessCheatState.unlimitedTime), time = $("time");
    time.setAttribute("aria-pressed", String(unlimited));
    time.classList.toggle("qa-primary", unlimited);
    time.textContent = unlimited ? "Unlimited time ON — click to turn off" : "Unlimited time";
    toggle.dataset.frozen = String(frozen || unlimited);
    syncSize(false);
    fillEffects();
  }

  function layout() { return window.ChessLayoutPatch || null; }
  function syncSize(force) {
    var l = layout(), w = $("width"), h = $("height");
    w.disabled = h.disabled = !l;
    if (!l) return;
    var s = l.get();
    if (force || doc.activeElement !== w) w.value = s.width;
    if (force || doc.activeElement !== h) h.value = s.height;
    $("width-value").textContent = s.width + "%";
    $("height-value").textContent = s.height + (s.height === 720 ? " (original)" : "");
  }

  function fillEffects() {
    var a = api(), select = $("effect");
    if (!a || !a.effects || select.options.length) return;
    var groups = {};
    a.effects.forEach(function (effect) {
      if (!groups[effect.group]) {
        groups[effect.group] = doc.createElement("optgroup");
        groups[effect.group].label = effect.group;
        select.appendChild(groups[effect.group]);
      }
      var option = doc.createElement("option");
      option.value = effect.id;
      option.textContent = effect.label;
      groups[effect.group].appendChild(option);
    });
  }

  function triggerEffect() {
    var a = api(), select = $("effect");
    if (!a || !a.triggerEffect) return say("Game not ready yet.");
    var label = select.options[select.selectedIndex] ? select.options[select.selectedIndex].textContent : select.value;
    var r = a.triggerEffect(select.value);
    if (r && r.ok) { say("Triggered: " + label + "."); setOpen(false); }
    else say(r && r.error === "game-over" ? "Start a match first." : "Can't trigger that right now (" + (r && r.error) + "). Try on your turn, with no other scene playing.");
  }

  function clearDebuffs() {
    var a = api();
    if (!a || !a.clearDebuffs) return say("Game not ready yet.");
    a.clearDebuffs();
    say("Debuffs cleared.");
  }

  function unlockRequests() {
    var a = api();
    if (!a) return say("Game not ready yet.");
    var r = a.unlockAllRequests();
    say(r && r.ok ? "All 4 requests unlocked. Open Request (指名) on the betting screen." : "Could not unlock (" + (r && r.error) + ").");
  }

  function toggleTime() {
    var on = !window.ChessCheatState.unlimitedTime, a = api();
    if (a) a.setUnlimitedTime(on); else window.ChessCheatState.unlimitedTime = on;
    try { sessionStorage.setItem(TIME_KEY, on ? "1" : "0"); } catch (_e) {}
    say(on ? "Unlimited time: your clock is stopped." : "Your clock runs normally again.");
    refresh();
  }

  function setMoney(value) {
    var a = api();
    if (!a) return say("Game not ready yet.");
    var amount = Math.floor(Number(String(value).replace(/[^\d]/g, "")));
    if (!Number.isSafeInteger(amount)) return say("Enter a whole number.");
    var r = a.setMoney(amount);
    say(r && r.ok ? "Money set to ¥ " + fmt(amount) + "." : "Could not set money (" + (r && r.error) + ").");
    refresh();
  }

  var RESET_LABELS = { "reset": "Reset board to start position", "reset-rooks": "Reset with 5 rooks in each side column" };
  var resetArmTimer = null;
  function resetBoard(name) {
    var btn = $(name), a = api();
    if (!a) return say("Game not ready yet.");
    if (btn.dataset.wipeArmed !== "true") {
      disarm();
      btn.dataset.wipeArmed = "true";
      btn.textContent = "Click again to reset";
      resetArmTimer = setTimeout(disarm, 3000);
      return;
    }
    disarm();
    var rooks = name === "reset-rooks", r = a.resetBoard({ rooks: rooks });
    say(r && r.ok ? (rooks ? "Board reset with 5 rooks in each side column. Your move." : "Board reset. Your move.")
      : "Can't reset now (" + (r && r.error) + ").");
    refresh();
  }
  function disarm() {
    clearTimeout(resetArmTimer);
    Object.keys(RESET_LABELS).forEach(function (name) {
      var b = $(name);
      delete b.dataset.wipeArmed;
      b.textContent = RESET_LABELS[name];
    });
  }

  function toggleFreeze() {
    var on = !window.ChessCheatState.freeze, a = api();
    if (a) a.setFreeze(on); else window.ChessCheatState.freeze = on;
    try { sessionStorage.setItem(FREEZE_KEY, on ? "1" : "0"); } catch (_e) {}
    say(on ? "Opponent frozen: only you move." : "Opponent unfrozen.");
    refresh();
  }

  var timer = null;
  function setOpen(open) {
    panel.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    clearInterval(timer);
    if (open) { refresh(); timer = setInterval(refresh, 500); }
  }

  panel.addEventListener("click", function (event) {
    var t = event.target.closest("[data-cheat],[data-cheat-preset]");
    if (t) {
      if (t.dataset.cheatPreset) { $("amount").value = t.dataset.cheatPreset; setMoney(t.dataset.cheatPreset); }
      else if (t.dataset.cheat === "set-money") setMoney($("amount").value);
      else if (t.dataset.cheat === "reset" || t.dataset.cheat === "reset-rooks") resetBoard(t.dataset.cheat);
      else if (t.dataset.cheat === "freeze") toggleFreeze();
      else if (t.dataset.cheat === "time") toggleTime();
      else if (t.dataset.cheat === "unlock-requests") unlockRequests();
      else if (t.dataset.cheat === "trigger") triggerEffect();
      else if (t.dataset.cheat === "clear-debuffs") clearDebuffs();
      else if (t.dataset.cheat === "size-reset" && layout()) { layout().reset(); syncSize(true); say("Portrait size reset."); }
      else if (t.dataset.cheat === "close") setOpen(false);
    }
    event.stopPropagation();
  });
  panel.addEventListener("input", function (event) {
    var l = layout();
    if (!l) return;
    if (event.target === $("width")) l.setWidth(event.target.value);
    else if (event.target === $("height")) l.setHeight(event.target.value);
    syncSize(false);
  });
  ["pointerdown", "mousedown", "pointerup", "mouseup", "keyup"].forEach(function (type) {
    panel.addEventListener(type, function (event) { event.stopPropagation(); });
  });
  panel.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && event.target === $("amount")) setMoney(event.target.value);
    if (event.key === "Escape") setOpen(false);
    if (event.key !== "F8") event.stopPropagation();
  });
  toggle.addEventListener("click", function (event) { event.stopPropagation(); setOpen(!panel.classList.contains("open")); });
  window.addEventListener("keydown", function (event) {
    if (event.key === "F8") { event.preventDefault(); setOpen(!panel.classList.contains("open")); }
  });

  function mount() {
    doc.documentElement.appendChild(toggle);
    doc.documentElement.appendChild(panel);
    if (window.ChessCheatState.freeze && api()) api().setFreeze(true);
    if (window.ChessCheatState.unlimitedTime && api()) api().setUnlimitedTime(true);
    refresh();
  }
  if (doc.body) mount(); else doc.addEventListener("DOMContentLoaded", mount);
})();
