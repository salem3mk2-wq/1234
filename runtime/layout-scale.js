(function () {
  "use strict";
  const body = document.body;
  // Chromium cannot fetch external CSS image masks from an opaque file origin.
  if (window.location.protocol === "file:") document.documentElement.classList.add("local-file");
  let scale = 1;
  // Viewport rects are physical CSS px; positioning inside the zoomed stage uses design px.
  function rect(node) {
    const r = node.getBoundingClientRect(), origin = body.getBoundingClientRect();
    if (body.dataset.layoutDesktop !== "1") return r;
    const left = (r.left - origin.left) / scale, top = (r.top - origin.top) / scale;
    return { x: left, y: top, left, top, width: r.width / scale, height: r.height / scale,
      right: (r.right - origin.left) / scale, bottom: (r.bottom - origin.top) / scale };
  }
  window.ChessLayout = { rect, get scale() { return scale; } };
  function resize() {
    body.dataset.layoutResizing = "1";
    requestAnimationFrame(function () { requestAnimationFrame(function () { delete body.dataset.layoutResizing; }); });
    body.dataset.layoutDesktop = innerWidth > 960 ? "1" : "0";
    scale = innerWidth <= 960 ? 1 : Math.max(.75, Math.min(2.5, Math.min(innerWidth / 1440, innerHeight / 900)));
    body.style.zoom = String(scale);
    body.style.setProperty("--layout-scale", String(scale));
    body.style.setProperty("--layout-origin-x", innerWidth <= 960 ? "0px" : ((innerWidth / scale - 1440) / 2) + "px");
    body.style.setProperty("--layout-origin-y", innerWidth <= 960 ? "0px" : ((innerHeight / scale - 900) / 2) + "px");
    body.style.left = innerWidth <= 960 ? "" : ((innerWidth / scale - 1440) / 2) + "px";
    body.style.top = innerWidth <= 960 ? "" : ((innerHeight / scale - 900) / 2) + "px";
    focus();
    body.dataset.layoutReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "1" : "0";
  }
  function focus() {
    // All scenes retain the gameplay portrait rectangle.
    if (body.dataset.layoutFocus !== "0") body.dataset.layoutFocus = "0";
  }
  resize();
  window.addEventListener("resize", resize);
})();
