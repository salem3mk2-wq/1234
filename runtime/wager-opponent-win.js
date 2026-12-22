(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessWagerOpponentWin = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const ASSET = "content-assets/wager-opponent-win-v1/pose.png";
  const PHASE_ASSETS = Object.freeze({
    count: "content-assets/wager-extra-poses-v1/counting-money.png",
    show: "content-assets/wager-extra-poses-v1/showing-money.png"
  });
  function createController({ document: doc, nodes, onSound, onReady }) {
    const pose = doc.createElement('img');
    pose.className = 'wager-opponent-win-pose'; pose.dataset.testid = 'wager-opponent-win';
    pose.alt = ''; pose.draggable = false; pose.hidden = true;
    pose.setAttribute('aria-hidden', 'true'); nodes.scene.appendChild(pose);
    let destroyed = false, active = null, soundedId = '', displayedAsset = '';
    const assets = new Map();
    const soundedKinds = new Set();
    function selectedAsset() {
      const preferred = PHASE_ASSETS[active?.phase];
      if (assets.get(preferred)?.ready) return preferred;
      if (active?.phase === 'stack' && assets.get(displayedAsset)?.ready) return displayedAsset;
      return assets.get(ASSET)?.ready ? ASSET : '';
    }
    function sound(kind) {
      if (doc.visibilityState === 'hidden' || !active) return;
      if (soundedId !== active.id) { soundedId = active.id; soundedKinds.clear(); }
      if (soundedKinds.has(kind)) return;
      soundedKinds.add(kind);
      try { if (typeof onSound === 'function') onSound(kind); } catch (_error) { /* Settlement is already authoritative. */ }
    }
    function present() {
      const selected = selectedAsset(), showing = Boolean(active && selected && active.phase !== 'stack');
      if (selected && displayedAsset !== selected) {
        displayedAsset = selected;
        pose.src = selected;
        // The new torso cutoffs sit above the original table edge. Register
        // them in source pixels, preserving the authored artwork and scale.
        const offsetY = selected === PHASE_ASSETS.count ? 24 : selected === PHASE_ASSETS.show ? 36 : 0;
        pose.style.transform = offsetY ? `translateY(calc(var(--portrait-source-scale, 1) * ${offsetY}px))` : '';
      }
      pose.hidden = !active || !selected;
      pose.style.opacity = showing ? '1' : '0';
      nodes.scene.classList.toggle('wager-opponent-winning', Boolean(active && selected));
      nodes.scene.style.setProperty('--wager-opponent-win-body-opacity', showing ? '0' : '1');
      // Her held pot replaces the shared table pile until it joins her winnings.
      nodes.activePot.style.visibility = active && selected ? 'hidden' : '';
      if (active && selected) sound(showing ? 'paperMove' : 'paperPlace');
    }
    function cancel() {
      active = null; present(); delete pose.dataset.phase;
    }
    function sync({ phase, id, opponentWin, wager }) {
      if (destroyed) return;
      if (!opponentWin || !['count', 'show', 'stack'].includes(phase) || !Number.isSafeInteger(wager) || wager <= 0) {
        if (active) cancel();
        return;
      }
      const key = String(id || '');
      if (active && active.id === key && active.phase === phase && active.wager === wager) return;
      active = { id: key, phase, wager };
      pose.dataset.phase = phase;
      present();
    }
    pose.onerror = () => {
      if (destroyed) return;
      const asset = assets.get(displayedAsset);
      if (asset) { asset.ready = false; asset.failed = true; }
      present();
      if (typeof onReady === 'function') onReady();
    };
    pose.src = ASSET;
    for (const source of [ASSET, ...Object.values(PHASE_ASSETS)]) {
      const image = doc.createElement('img'), asset = { image, ready: false, failed: false };
      assets.set(source, asset);
      image.onload = () => {
        if (destroyed) return;
        asset.ready = true; asset.failed = false;
        present();
        if (typeof onReady === 'function') onReady();
      };
      image.onerror = () => {
        if (destroyed) return;
        asset.ready = false; asset.failed = true;
        present();
        if (typeof onReady === 'function') onReady();
      };
      image.src = source;
    }
    return Object.freeze({ sync, cancel,
      canPresentStoryboard: () => !destroyed && Boolean(
        assets.get(PHASE_ASSETS.count)?.ready && (assets.get(PHASE_ASSETS.show)?.ready || assets.get(ASSET)?.ready)
      ),
      snapshot: () => ({ ready: !destroyed && (active ? Boolean(selectedAsset()) : [...assets.values()].some(asset => asset.ready)),
        failed: [...assets.values()].every(asset => asset.failed), active: Boolean(active),
        showing: Boolean(active && selectedAsset() && active.phase !== 'stack'), asset: selectedAsset(),
        usingFallback: Boolean(active && selectedAsset() === ASSET),
        availability: [...assets].reduce((result, [source, asset]) => {
          result[source] = asset.ready && !destroyed; return result;
        }, {}),
        phase: active?.phase || '', id: active?.id || '', wonUnits: active?.wager || 0, potUnits: active ? active.wager * 2 : 0, fixedFan: true }),
      destroy() {
        if (destroyed) return;
        cancel(); destroyed = true; pose.onload = pose.onerror = null; pose.remove();
        for (const { image } of assets.values()) image.onload = image.onerror = null;
        nodes.scene.style.removeProperty('--wager-opponent-win-body-opacity');
      }
    });
  }
  return Object.freeze({ ASSET, PHASE_ASSETS, createController });
});
