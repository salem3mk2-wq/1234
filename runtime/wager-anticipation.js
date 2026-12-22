(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessWagerAnticipation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const ASSETS = Object.freeze({
    invite: "content-assets/wager-extra-poses-v1/inviting-wager.png",
    intrigue: "content-assets/wager-extra-poses-v1/intrigue.png",
    seduce: "generated-assets/seduce.png"
  });
  const SEDUCE_MIN_STEP = 6;
  function createController({ document: doc, nodes, onSeduceStateChange }) {
    const poses = new Map();
    let requested = '', showing = '', destroyed = false;
    // A scene sibling shares the pose canvas without inheriting her sway.
    const existingChair = nodes.scene.querySelector?.('[data-testid="wager-anticipation-chair"]');
    const chair = existingChair || doc.createElement('img');
    if (!existingChair) {
      chair.className = 'wager-anticipation-pose wager-anticipation-chair';
      chair.dataset.testid = 'wager-anticipation-chair';
      chair.alt = ''; chair.draggable = false; chair.hidden = true;
      chair.setAttribute('aria-hidden', 'true');
      chair.src = 'generated-assets/seduce_chair_back.png';
      nodes.scene.appendChild(chair);
    }
    const ghost = doc.createElement('img');
    ghost.className = 'wager-anticipation-pose wager-anticipation-ghost';
    ghost.dataset.testid = 'wager-anticipation-ghost';
    ghost.alt = ''; ghost.draggable = false; ghost.hidden = true;
    ghost.setAttribute('aria-hidden', 'true');
    ghost.src = ASSETS.seduce;
    nodes.scene.appendChild(ghost);
    function present() {
      showing = !destroyed && poses.get(requested)?.ready ? requested
        : !destroyed && requested === 'seduce' && poses.get('intrigue').ready ? 'intrigue' : '';
      for (const [name, pose] of poses) pose.image.hidden = name !== showing;
      ghost.hidden = showing !== 'seduce';
      chair.hidden = showing !== 'seduce';
      nodes.scene.classList.toggle('wager-anticipating', Boolean(showing));
      nodes.hostPanel?.classList.toggle('wager-seducing', showing === 'seduce');
    }
    for (const [name, source] of Object.entries(ASSETS)) {
      const image = doc.createElement('img'), pose = { image, ready: false, failed: false };
      image.className = 'wager-anticipation-pose';
      image.dataset.testid = 'wager-anticipation-' + name;
      image.alt = ''; image.draggable = false; image.hidden = true;
      image.setAttribute('aria-hidden', 'true');
      poses.set(name, pose); nodes.scene.appendChild(image);
      image.onload = () => {
        if (destroyed) return;
        pose.ready = true; pose.failed = false; present();
        if (name === 'seduce') onSeduceStateChange?.();
      };
      image.onerror = () => {
        if (destroyed) return;
        pose.ready = false; pose.failed = true; present();
        if (name === 'seduce') onSeduceStateChange?.();
      };
      image.src = source;
    }
    function cancel() { requested = ''; present(); }
    return Object.freeze({
      sync({ phase, selecting, valid, step }) {
        if (destroyed) return;
        // The open-palm art now belongs to the confirmed wager pickup. Showing
        // it before confirmation made the collection beat conditional on the
        // previous match result and could duplicate it at submit time.
        requested = '';
        if (phase === 'wagering' && selecting && valid && step >= 2) {
          requested = step >= SEDUCE_MIN_STEP ? 'seduce' : 'intrigue';
        }
        present();
      },
      isSeducing: () => showing === 'seduce',
      cancel,
      snapshot: () => ({ requested, showing, active: Boolean(showing),
        availability: [...poses].reduce((result, [name, pose]) => {
          result[name] = pose.ready && !destroyed; return result;
        }, {}),
        failed: [...poses].filter(([, pose]) => pose.failed).map(([name]) => name) }),
      destroy() {
        if (destroyed) return;
        destroyed = true; cancel();
        for (const { image } of poses.values()) { image.onload = image.onerror = null; image.remove(); }
        ghost.remove();
        if (!existingChair) chair.remove();
      }
    });
  }
  return Object.freeze({ ASSETS, createController });
});
