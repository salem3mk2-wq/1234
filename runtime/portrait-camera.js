(function attachChessPortraitCamera(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessPortraitCamera = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createPortraitCameraModule() {
  "use strict";

  const ART_ASPECT_WIDTH = 1000;
  const ART_ASPECT_HEIGHT = 832;
  const MIN_WING_WIDTH = 220;
  const MAX_WING_WIDTH = 310;
  const MAX_ELAPSED_MS = 50;
  const DEFAULT_SPEED = 0.075;
  const DESKTOP_MIN_OFFSET = 60;
  const DESKTOP_MAX_OFFSET = 90;
  const COMPACT_MIN_OFFSET = 32;
  const COMPACT_MAX_OFFSET = 52;

  function finiteNonNegative(value) {
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : 0;
  }

  function geometry({ viewportWidth, viewportHeight, compact = false } = {}) {
    const width = finiteNonNegative(viewportWidth);
    const height = finiteNonNegative(viewportHeight);
    const artWidth = Math.max(width, height * ART_ASPECT_WIDTH / ART_ASPECT_HEIGHT);
    const wingWidth = Math.max(MIN_WING_WIDTH, Math.min(MAX_WING_WIDTH, width * 0.85));
    const worldWidth = artWidth + wingWidth * 2;
    const centerX = worldWidth / 2;
    const worldMaxOffset = Math.max(0, (worldWidth - width) / 2);
    const compactViewport = compact === true;
    const minimumOffset = compactViewport ? COMPACT_MIN_OFFSET : DESKTOP_MIN_OFFSET;
    const maximumOffset = compactViewport ? COMPACT_MAX_OFFSET : DESKTOP_MAX_OFFSET;
    const visualOffset = width > 0 && height > 0
      ? Math.max(minimumOffset, Math.min(maximumOffset, Math.max(width, height) * 0.1))
      : 0;
    const maxOffset = Math.min(worldMaxOffset, visualOffset);
    return Object.freeze({
      viewportWidth: width,
      viewportHeight: height,
      compact: compactViewport,
      artWidth,
      wingWidth,
      worldWidth,
      centerX,
      worldMaxOffset,
      maxOffset
    });
  }

  function maxOffsetOf(layout) {
    return layout && Number.isFinite(layout.maxOffset) && layout.maxOffset >= 0
      ? layout.maxOffset
      : 0;
  }

  // Positive offset means the camera looks right. The DOM integration should
  // therefore translate the world by the negative of this value.
  function clampPan(offset, layout) {
    const limit = maxOffsetOf(layout);
    const value = Number(offset);
    if (!Number.isFinite(value)) return 0;
    return Math.max(-limit, Math.min(limit, value));
  }

  function targetOffset(view, layout) {
    const limit = maxOffsetOf(layout);
    if (view === "left") return -limit;
    if (view === "right") return limit;
    return 0;
  }

  function edgeIntent({ localX, portraitWidth } = {}) {
    const width = Number(portraitWidth);
    const x = Number(localX);
    if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(x) || x < 0 || x > width) return 0;
    const edgeWidth = Math.min(64, Math.max(32, width * 0.14));
    const inLeft = x <= edgeWidth;
    const inRight = x >= width - edgeWidth;
    if (inLeft && inRight) {
      if (x < width / 2) return -1;
      if (x > width / 2) return 1;
      return 0;
    }
    if (inLeft) return -1;
    if (inRight) return 1;
    return 0;
  }

  function advance({ offset = 0, intent = 0, elapsedMs = 0, geometry: layout, speed = DEFAULT_SPEED } = {}) {
    const current = clampPan(offset, layout);
    const direction = intent === -1 || intent === 1 ? intent : 0;
    const elapsed = Number(elapsedMs);
    const boundedElapsed = Number.isFinite(elapsed) && elapsed > 0
      ? Math.min(MAX_ELAPSED_MS, elapsed)
      : 0;
    const rate = Number(speed);
    const safeSpeed = Number.isFinite(rate) && rate >= 0 ? rate : 0;
    return clampPan(current + direction * safeSpeed * boundedElapsed, layout);
  }

  // Exponential velocity lerp, integrated analytically so 60/120Hz have the
  // same feel. Acceleration and braking start from the current velocity.
  function stepMotion({ offset = 0, velocity = 0, intent = 0, elapsedMs = 0, geometry: layout } = {}) {
    const current = clampPan(offset, layout);
    const dt = Math.min(MAX_ELAPSED_MS, finiteNonNegative(elapsedMs));
    const v = Number.isFinite(velocity) ? Math.max(-DEFAULT_SPEED, Math.min(DEFAULT_SPEED, velocity)) : 0;
    const target = (intent === -1 || intent === 1 ? intent : 0) * DEFAULT_SPEED;
    const tau = target === 0 ? 140 : 220;
    const alpha = -Math.expm1(-dt / tau);
    let nextVelocity = v + (target - v) * alpha;
    const candidate = current + target * dt + (v - target) * tau * alpha;
    const nextOffset = clampPan(candidate, layout);
    if (candidate !== nextOffset || (target === 0 && Math.abs(nextVelocity) < .0005)) nextVelocity = 0;
    return { offset: nextOffset, velocity: nextVelocity };
  }

  return Object.freeze({ geometry, targetOffset, clampPan, edgeIntent, advance, stepMotion });
});
