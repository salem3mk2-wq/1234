(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ChessFetishItemScene = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const WAGER_POSES = ".wager-handing,.wager-opponent-winning";
  const WAGER_TRANSITIONS = new Set(["take", "count", "show", "stack", "bankrupt"]);
  const SHOP = '[data-testid="fetish-item-shop"]';

  function isReversalCutaway(scene) {
    // The falling piece replaces the table, and the side shot switches to a view of both characters.
    // The other reversal beats retain either the tabletop or the player's view from under it.
    return Boolean(scene && !scene.hidden && ["dropping", "sniffing"].includes(scene.dataset.phase));
  }

  function createSceneGate({ document, onChange }) {
    const view = document.defaultView;
    const body = document.body;
    const app = document.querySelector('[data-testid="app"]');
    const stage = document.querySelector('[data-testid="hostess-stage"]');
    const portrait = document.querySelector('[data-testid="hostess"]');
    const scene = document.querySelector('[data-testid="hostess-scene"]');
    const hostPanel = stage?.closest(".host-panel");
    const content = document.querySelector(".content-event-overlay");
    const reversal = document.querySelector('[data-testid="advantage-reversal-scene"]');
    let pageHidden = false;
    let destroyed = false;

    function canShow() {
      if (destroyed || pageHidden || document.visibilityState === "hidden" ||
          !stage?.isConnected || stage.hidden || !portrait?.isConnected || portrait.hidden ||
          !scene?.isConnected || scene.hidden || app?.hidden || hostPanel?.hidden ||
          body.classList.contains("cg-preloading")) return false;
      if (isReversalCutaway(reversal) || (content && !content.hidden) ||
          stage.classList.contains("wager-bankruptcy-taunting") || scene.matches(WAGER_POSES)) return false;
      if (document.querySelector(`.wager-settlement-scene:not([hidden]),${SHOP}:not([hidden])`)) return false;
      const wagerDock = document.querySelector(".wager-dock:not([hidden])");
      return !WAGER_TRANSITIONS.has(wagerDock?.dataset.phase);
    }

    let eligible = canShow();
    function sync() {
      const next = canShow();
      if (!destroyed && next !== eligible) {
        eligible = next;
        onChange?.(next);
      }
      return next;
    }

    const observer = view?.MutationObserver ? new view.MutationObserver((changes) => {
      if (changes.some(({ type }) => type === "childList")) observeDynamicLayers();
      sync();
    }) : null;
    function observeAttributes(node, attributeFilter, childList = false) {
      if (node && observer) observer.observe(node, { attributes: true, attributeFilter, childList });
    }

    function observeDynamicLayers() {
      for (const node of document.querySelectorAll(`.wager-dock,.wager-settlement-scene,${SHOP}`)) {
        observeAttributes(node, ["hidden", "data-phase"]);
      }
    }

    // Watch each presentation owner without observing board renders,
    // ordinary camera pan frames, or the mask's own visibility changes.
    observeAttributes(body, ["class"]);
    observeAttributes(app, ["hidden"]);
    observeAttributes(hostPanel, ["hidden"], true);
    observeAttributes(stage, ["class", "hidden"], true);
    observeAttributes(scene, ["class", "hidden"]);
    observeAttributes(portrait, ["hidden"]);
    observeAttributes(content, ["hidden"]);
    observeAttributes(reversal, ["hidden", "data-phase"]);
    observeDynamicLayers();

    function onPageHide() {
      pageHidden = true;
      sync();
    }

    function onPageShow() {
      pageHidden = false;
      sync();
    }

    document.addEventListener("visibilitychange", sync);
    view?.addEventListener("pagehide", onPageHide);
    view?.addEventListener("pageshow", onPageShow);

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      view?.removeEventListener("pagehide", onPageHide);
      view?.removeEventListener("pageshow", onPageShow);
    }

    return Object.freeze({ canShow, sync, destroy });
  }

  return Object.freeze({ createSceneGate, isReversalCutaway });
});
