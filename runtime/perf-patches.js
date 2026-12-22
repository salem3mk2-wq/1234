/* Local performance patch -- not part of the original game.
 *
 * 1) Three CSS rules used :has() in a way that made Chrome restyle most of the page
 *    whenever any element's `hidden` attribute changed (~25-30 ms each time, many
 *    times per second on the wager screen). Those rules now test marker attributes
 *    that this script keeps in sync instead:
 *      body[data-shim-taunting]          <=> a .wager-bankruptcy-taunting element exists
 *      .hostess-stage[data-shim-dogeza]  <=> it contains a visible dogeza taunt layer
 *      .board[data-shim-sniff]           <=> it contains .fetish-board-fabric[data-sniff="true"]
 *
 * 2) Every board square was a CSS size container (only so pieces could size to
 *    94% of their square), which made each layout pass cost ~20-30 ms. This script
 *    publishes the square size as --cell-w / --cell-h on the board and marks it
 *    with data-cell-size; styles/perf-patches.css then drops the containers.
 *    Without the marker the original styling applies unchanged.
 */
(function () {
  "use strict";
  var doc = document;

  function mark(el, name, on) {
    if (!el) return;
    if (on) { if (!el.hasAttribute(name)) el.setAttribute(name, ""); }
    else if (el.hasAttribute(name)) el.removeAttribute(name);
  }

  var observed = typeof WeakSet === "function" ? new WeakSet() : null;
  var resize = typeof ResizeObserver === "function" ? new ResizeObserver(function (entries) {
    for (var i = 0; i < entries.length; i += 1) {
      var board = entries[i].target, rect = entries[i].contentRect;
      if (rect.width > 0 && rect.height > 0) {
        board.style.setProperty("--cell-w", (rect.width / 9) + "px");
        board.style.setProperty("--cell-h", (rect.height / 10) + "px");
        mark(board, "data-cell-size", true);
      } else {
        mark(board, "data-cell-size", false);
      }
    }
  }) : null;

  function sync() {
    var body = doc.body;
    if (!body) return;
    mark(body, "data-shim-taunting", !!doc.querySelector(".wager-bankruptcy-taunting"));
    var stages = doc.querySelectorAll(".hostess-stage");
    for (var i = 0; i < stages.length; i += 1) {
      mark(stages[i], "data-shim-dogeza",
        !!stages[i].querySelector('.wager-bankruptcy-taunt[data-scene="dogeza"]:not([hidden])'));
    }
    var boards = doc.querySelectorAll(".board");
    for (var j = 0; j < boards.length; j += 1) {
      mark(boards[j], "data-shim-sniff", !!boards[j].querySelector('.fetish-board-fabric[data-sniff="true"]'));
      if (resize && observed && !observed.has(boards[j])) { observed.add(boards[j]); resize.observe(boards[j]); }
    }
  }

  function start() {
    sync();
    new MutationObserver(sync).observe(doc.body, {
      subtree: true, childList: true, attributes: true,
      attributeFilter: ["class", "hidden", "data-scene", "data-sniff"]
    });
  }

  if (doc.body) start();
  else doc.addEventListener("DOMContentLoaded", start);
})();
