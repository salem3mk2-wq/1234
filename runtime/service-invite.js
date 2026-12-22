(function attachChessServiceInvite(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessServiceInvite = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createServiceInviteModule() {
  "use strict";

  // Service invitation (owner design 2026-11-22): no menu or window. Between games she poses with
  // the part of her body the service uses; that part is the accept button. Hover shows the stake
  // and "accept"; ignoring her and placing a normal bet lapses the offer (handled by the economy).
  const ART = Object.freeze({ width: 1000, height: 832 });
  const LIFT = -1.2;
  // Each pose: a 1000x832 cut-out (src "" would keep the current portrait) and its ellipse in image pixels.
  // steam: warm mist rising off her stocking soles, points in % of the hotspot box.
  // scale: extra zoom on the layer (1 = the usual portrait fit); lift: % of the frame height to raise
  // the art so its cut edge sits on the table seam (both about the table line, 50% 80%).
  const POSES = Object.freeze({
    // Both stocking soles held up toward you.
    "scene-1": Object.freeze({ src: "content-assets/service-v1/scene-1/invite.png",
      steam: Object.freeze([[30, 38], [70, 38], [28, 72], [72, 72]]), scale: 0.86, lift: 0, hotspot: Object.freeze({ x: 500, y: 590, rx: 235, ry: 200 }) }),
    // One sole raised over the table, toes at her mask.
    "scene-2": Object.freeze({ src: "content-assets/service-v1/scene-2/invite.png",
      steam: Object.freeze([[50, 22], [44, 52], [56, 80]]), scale: 1, lift: 0, hotspot: Object.freeze({ x: 515, y: 520, rx: 130, ry: 285 }) }),
    "scene-3": Object.freeze({ src: "generated-assets/boob_taunt.png", scale: 1, lift: LIFT, hotspot: Object.freeze({ x: 505, y: 548, rx: 225, ry: 125 }) }),
    // Standing, turned away, rear pushed back toward you.
    "scene-4": Object.freeze({ src: "content-assets/service-v1/scene-4/invite.png", scale: 1, lift: LIFT, hotspot: Object.freeze({ x: 520, y: 535, rx: 200, ry: 128 }) }),
    // TRUE END strip poses (anchored to the table line like scene-3/4; chest is the accept hotspot on strip-2).
    "true-end-1": Object.freeze({ src: "content-assets/true-end-v1/strip-1.png", scale: 1, lift: LIFT, hotspot: null }),
    "true-end-2": Object.freeze({ src: "content-assets/true-end-v1/strip-2.png", scale: 1, lift: -1.6, hotspot: Object.freeze({ x: 500, y: 505, rx: 190, ry: 120 }) }),
    "true-end-3": Object.freeze({ src: "content-assets/true-end-v1/strip-3.png", scale: 1, lift: -1.6, hotspot: null }),
    "true-end-4": Object.freeze({ src: "content-assets/true-end-v1/strip-4.png", scale: 1, lift: LIFT, hotspot: null })
  });

  // Splits a computed object-position into its x and y parts (spaces inside calc() kept).
  function splitPosition(value) {
    const parts = [];
    let depth = 0, token = "";
    for (const char of String(value || "")) {
      if (char === "(") depth += 1;
      if (char === ")") depth -= 1;
      if (/\s/.test(char) && depth === 0) { if (token) parts.push(token); token = ""; }
      else token += char;
    }
    if (token) parts.push(token);
    return [parts[0] || "50%", parts[1] || "50%"];
  }

  // One object-position component (keyword, %, px or calc(% ± px)) resolved against the free space.
  function resolveOffset(component, free) {
    const text = String(component || "").trim().toLowerCase();
    const keyword = { left: 0, top: 0, center: 50, right: 100, bottom: 100 }[text];
    if (keyword !== undefined) return (free * keyword) / 100;
    let total = 0, found = false;
    for (const match of text.matchAll(/([+-]?)\s*(\d*\.?\d+)(%|px)/g)) {
      const value = Number(match[2]) * (match[1] === "-" ? -1 : 1);
      total += match[3] === "%" ? (free * value) / 100 : value;
      found = true;
    }
    return found ? total : free / 2;
  }

  // Where an image-pixel ellipse lands for an object-fit: cover image. box = the image's rendered
  // (transformed) rect, layout = its untransformed size; the result is in box coordinates.
  function hotspotRect({ box, layout, objectPosition, hotspot, art = ART }) {
    if (!box || !layout || !(layout.width > 0) || !(layout.height > 0)) return null;
    const scale = box.width / layout.width;
    const cover = Math.max(layout.width / art.width, layout.height / art.height);
    const [px, py] = splitPosition(objectPosition);
    const ox = resolveOffset(px, layout.width - art.width * cover);
    const oy = resolveOffset(py, layout.height - art.height * cover);
    return {
      left: box.left + (ox + (hotspot.x - hotspot.rx) * cover) * scale,
      top: box.top + (oy + (hotspot.y - hotspot.ry) * cover) * scale,
      width: hotspot.rx * 2 * cover * scale,
      height: hotspot.ry * 2 * cover * scale
    };
  }

  function createController(options) {
    const { document, stage, onSpeak } = options;
    const onSound = typeof options.onSound === "function" ? options.onSound : null;
    const now = options.now || (() => Date.now());
    const sound = (kind) => { try { onSound?.(kind); } catch (_error) { /* sound is cosmetic */ } };
    const view = document.defaultView || globalThis;
    const raf = options.requestFrame || ((callback) => view.requestAnimationFrame(callback));
    const caf = options.cancelFrame || ((id) => view.cancelAnimationFrame(id));
    const motion = stage.querySelector('[data-testid="hostess-character-motion"]');
    const baseImage = stage.querySelector('[data-testid="hostess-image"]');
    const image = document.createElement("img");
    image.className = "hostess-layer hostess-art service-invite-layer";
    image.dataset.testid = "service-invite-image";
    image.dataset.fit = "neutral";
    image.width = ART.width; image.height = ART.height;
    image.alt = ""; image.hidden = true; image.draggable = false;
    image.setAttribute("aria-hidden", "true");
    if (motion) motion.append(image);
    // A sibling of the portrait button (a button cannot hold another), tracked onto the art each frame.
    const hotspot = document.createElement("button");
    hotspot.type = "button";
    hotspot.className = "service-invite-hotspot";
    hotspot.dataset.testid = "service-invite-hotspot";
    hotspot.hidden = true;
    const tip = document.createElement("span");
    tip.className = "service-invite-tip";
    tip.setAttribute("aria-hidden", "true");
    const title = document.createElement("span");
    title.className = "service-invite-title";
    title.hidden = true;
    const price = document.createElement("span");
    price.className = "service-invite-price";
    const acceptLine = document.createElement("span");
    acceptLine.className = "service-invite-accept";
    const heart = document.createElement("span");
    heart.className = "service-invite-heart";
    heart.textContent = "♥";
    const acceptText = document.createElement("span");
    acceptLine.append(heart, acceptText);
    tip.append(title, price, acceptLine);
    hotspot.append(tip);
    // Warm mist off her soles (the service scenes' own steam puffs), laid over the hotspot box.
    const steam = document.createElement("div");
    steam.className = "service-spine-steam service-invite-steam";
    steam.dataset.testid = "service-invite-steam";
    steam.setAttribute("aria-hidden", "true");
    steam.hidden = true;
    stage.append(steam, hotspot);
    let steamScene = "";
    function syncSteam(sceneId, points) {
      if (steamScene === sceneId) return;
      steamScene = sceneId;
      steam.replaceChildren();
      (points || []).forEach(([sx, sy], index) => {
        for (let k = 0; k < 2; k += 1) {
          const puff = document.createElement("span");
          puff.className = "service-spine-steam-puff";
          puff.style.setProperty("--steam-x", sx + "%");
          puff.style.setProperty("--steam-y", sy + "%");
          puff.style.setProperty("--steam-delay", (-(index * 0.53 + k * 1.3)).toFixed(2) + "s");
          puff.style.setProperty("--steam-drift", (((index * 37 + k * 23) % 21) - 10) + "%");
          steam.append(puff);
        }
      });
      steam.hidden = !steam.childElementCount;
    }

    let invite = null, pose = null, spokenScene = "", frameId = null, placed = "", lastHoverSound = -Infinity, appearCue = { scene: "", at: -Infinity };
    let outgoingImage = null, crossfadeTimer = null;
    const CROSSFADE_MS = 300;
    function clearCrossfade() {
      if (crossfadeTimer !== null) { view.clearTimeout(crossfadeTimer); crossfadeTimer = null; }
      if (outgoingImage) { outgoingImage.remove(); outgoingImage = null; }
      if (image.classList && typeof image.classList.remove === "function") image.classList.remove("service-invite-incoming");
    }
    function reducedMotion() {
      return Boolean(document.body?.dataset.layoutReduced === "1"
        || document.body?.dataset.motion === "still"
        || document.documentElement?.dataset.motion === "still"
        || (typeof view.matchMedia === "function" && view.matchMedia(["(prefers-reduced", "motion: reduce)"].join("-")).matches));
    }
    hotspot.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!invite || invite.disabled) return;
      if (invite.accept() !== false) sound("cheatReward");
    });
    // Reaching for her: your heart thumps (at most once a second, so sweeping across stays calm).
    const hoverSound = () => {
      if (!invite || invite.disabled || now() - lastHoverSound < 1000) return;
      lastHoverSound = now();
      sound("heartbeat");
    };
    hotspot.addEventListener("pointerenter", hoverSound);
    hotspot.addEventListener("focus", hoverSound);

    function place() {
      frameId = null;
      if (!invite || !pose || !pose.hotspot || invite.hideHotspot) return;
      const target = pose.src ? image : baseImage;
      if (target && target.clientWidth > 0 && stage.clientWidth > 0) {
        const stageBox = stage.getBoundingClientRect();
        const box = target.getBoundingClientRect();
        const stageScale = stageBox.width / stage.clientWidth || 1;
        const rect = hotspotRect({
          box: { left: (box.left - stageBox.left) / stageScale, top: (box.top - stageBox.top) / stageScale,
            width: box.width / stageScale, height: box.height / stageScale },
          layout: { width: target.clientWidth, height: target.clientHeight },
          objectPosition: view.getComputedStyle(target).objectPosition,
          hotspot: pose.hotspot
        });
        const key = rect ? [rect.left, rect.top, rect.width, rect.height].map((value) => value.toFixed(1)).join() : "";
        if (rect && key !== placed) {
          placed = key;
          hotspot.style.left = rect.left.toFixed(1) + "px";
          hotspot.style.top = rect.top.toFixed(1) + "px";
          hotspot.style.width = rect.width.toFixed(1) + "px";
          hotspot.style.height = rect.height.toFixed(1) + "px";
          for (const property of ["left", "top", "width", "height"]) steam.style[property] = hotspot.style[property];
        }
      }
      frameId = raf(place);
    }

    function stopTracking() {
      if (frameId !== null) caf(frameId);
      frameId = null;
    }

    // invite: { sceneId, amount, title, disabled, note, english, accept, hideHotspot } from the wager presentation, or null.
    function show(next) {
      const nextPose = next && POSES[next.sceneId];
      if (!next || !nextPose) {
        clearCrossfade();
        invite = null; pose = null; spokenScene = ""; placed = "";
        stopTracking();
        image.hidden = true;
        hotspot.hidden = true;
        syncSteam("", null);
        delete stage.dataset.serviceInvite;
        delete stage.dataset.serviceInviteArt;
        return false;
      }
      const prevSceneId = invite ? invite.sceneId : "";
      const prevPose = pose;
      const shouldCrossfade = Boolean(
        motion && !reducedMotion() && !image.hidden
        && prevPose && prevPose.src && nextPose.src && prevPose.src !== nextPose.src
        && /^true-end-[1-3]$/.test(prevSceneId) && /^true-end-[2-4]$/.test(next.sceneId)
      );
      invite = next; pose = nextPose;
      if (pose.src) {
        clearCrossfade();
        if (shouldCrossfade) {
          const out = document.createElement("img");
          out.className = "hostess-layer hostess-art service-invite-layer service-invite-outgoing";
          out.dataset.testid = "service-invite-outgoing";
          out.dataset.fit = "neutral";
          out.width = ART.width; out.height = ART.height;
          out.alt = ""; out.draggable = false;
          out.setAttribute("aria-hidden", "true");
          out.src = prevPose.src;
          out.style.setProperty("--invite-scale", String(prevPose.scale || 1));
          out.style.setProperty("--invite-lift", String(-(prevPose.lift || 0)) + "%");
          motion.insertBefore(out, image);
          outgoingImage = out;
          if (image.classList && typeof image.classList.add === "function") image.classList.add("service-invite-incoming");
          crossfadeTimer = view.setTimeout(() => { clearCrossfade(); }, CROSSFADE_MS);
        }
        for (const layer of [image]) {
          if (layer.getAttribute("src") !== pose.src) layer.src = pose.src;
          layer.style.setProperty("--invite-scale", String(pose.scale || 1));
          layer.style.setProperty("--invite-lift", String(-(pose.lift || 0)) + "%");
          layer.hidden = false;
        }
        stage.dataset.serviceInviteArt = "true";
      } else {
        clearCrossfade();
        image.hidden = true;
        delete stage.dataset.serviceInviteArt;
      }
      stage.dataset.serviceInvite = next.sceneId;
      syncSteam(next.sceneId, pose.steam);
      const hasHotspot = Boolean(pose.hotspot && !next.hideHotspot);
      if (hasHotspot) {
        title.textContent = next.title ? String(next.title) : "";
        title.hidden = !title.textContent;
        price.textContent = next.amount || "";
        const actionLabel = next.disabled ? next.note : (next.english ? "Accept" : "接受");
        acceptText.textContent = actionLabel;
        heart.hidden = Boolean(next.disabled);
        hotspot.setAttribute("aria-disabled", String(Boolean(next.disabled)));
        hotspot.setAttribute("aria-label", (title.textContent ? title.textContent + " " : "") + actionLabel + " " + (next.amount || ""));
        hotspot.hidden = false;
      } else {
        placed = "";
        stopTracking();
        hotspot.hidden = true;
      }
      if (spokenScene !== next.sceneId) {
        spokenScene = next.sceneId;
        if (hasHotspot) {
          // A quick hide/show of the same offer (the wager dock re-opening) does not cue her twice.
          if (!(appearCue.scene === next.sceneId && now() - appearCue.at < 2500)) {
            appearCue = { scene: next.sceneId, at: now() };
            sound("wagerHeartbeat");
          }
        }
        try { onSpeak?.(next.sceneId); } catch (_error) { /* her line must never break the invite */ }
      }
      if (hasHotspot && frameId === null) place();
      return true;
    }

    return Object.freeze({
      show,
      snapshot: () => ({ sceneId: invite ? invite.sceneId : "", art: pose ? pose.src : "", disabled: Boolean(invite?.disabled) }),
      destroy() { show(null); image.remove(); steam.remove(); hotspot.remove(); }
    });
  }

  return Object.freeze({ ART, POSES, splitPosition, resolveOffset, hotspotRect, createController });
});
