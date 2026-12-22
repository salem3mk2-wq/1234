/* Local layout patch -- not part of the original game. See styles/layout-patch.css.
 * Portrait panel size, adjustable from the cheat panel (window.ChessLayoutPatch):
 *   width  0-100 %: from the minimum (300px) up to the width at which the whole
 *                   portrait art (1000x832) still fits its full height. Any wider
 *                   and the game would scale the art to the width, cropping head/bottom.
 *   height 720-880: game-area height in design px (720 = original, 880 = most that
 *                   fits the 900px stage). The portrait and its art grow with it.
 * Settings are saved in localStorage.
 */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var KEY = "chess-layout-portrait";
  var ART_RATIO = 1000 / 832, MIN_WIDTH = 300;
  var HEIGHT_MIN = 720, HEIGHT_MAX = 880;
  var DEFAULTS = { width: 100, height: 720 };
  var settings = load(), lastWidth = "";

  function clamp(v, lo, hi, fallback) {
    v = Math.round(Number(v));
    return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fallback;
  }
  function load() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (_e) {}
    return { width: clamp(s.width, 0, 100, DEFAULTS.width), height: clamp(s.height, HEIGHT_MIN, HEIGHT_MAX, DEFAULTS.height) };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (_e) {}
  }

  function applyHeight() {
    root.style.setProperty("--portrait-app-h", settings.height + "px");
  }

  function updateWidth() {
    var panel = doc.querySelector(".host-panel"), stage = doc.querySelector('[data-testid="hostess-stage"]');
    if (!panel || !stage || !doc.body || doc.body.dataset.layoutDesktop !== "1") return;
    // Rects are in zoomed screen px; the grid works in the stage's design px.
    var scale = (window.ChessLayout && window.ChessLayout.scale) || 1;
    var p = panel.getBoundingClientRect(), s = stage.getBoundingClientRect();
    if (!(s.height > 0) || !(p.width > 0)) return;
    var frame = Math.max(0, p.width - s.width);
    var full = Math.max(MIN_WIDTH, Math.floor((s.height * ART_RATIO + frame) / scale));
    var value = Math.round(MIN_WIDTH + (full - MIN_WIDTH) * settings.width / 100) + "px";
    if (value !== lastWidth) {
      lastWidth = value;
      root.style.setProperty("--portrait-panel-max", value);
    }
  }

  window.ChessLayoutPatch = Object.freeze({
    limits: Object.freeze({ widthMin: 0, widthMax: 100, heightMin: HEIGHT_MIN, heightMax: HEIGHT_MAX }),
    get: function () { return { width: settings.width, height: settings.height }; },
    setWidth: function (pct) { settings.width = clamp(pct, 0, 100, settings.width); save(); updateWidth(); return this.get(); },
    setHeight: function (px) { settings.height = clamp(px, HEIGHT_MIN, HEIGHT_MAX, settings.height); save(); applyHeight(); updateWidth(); return this.get(); },
    reset: function () { settings = { width: DEFAULTS.width, height: DEFAULTS.height }; save(); applyHeight(); updateWidth(); return this.get(); }
  });

  applyHeight();
  function start() {
    updateWidth();
    if (typeof ResizeObserver === "function") {
      var observer = new ResizeObserver(updateWidth);
      var panel = doc.querySelector(".host-panel"), stage = doc.querySelector('[data-testid="hostess-stage"]');
      if (panel) observer.observe(panel);
      if (stage) observer.observe(stage);
    }
    window.addEventListener("resize", updateWidth);
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start);
  else start();
})();
