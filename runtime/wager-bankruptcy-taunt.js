(function (root, factory) {
  "use strict";
  const content = typeof module === "object" && module.exports
    ? require("../content/defeat-declaration.v1") : root.ChessDefeatDeclarationContent;
  const api = factory(content);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessWagerBankruptcyTaunt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (declarationContent) {
  "use strict";
  const STANDING_ART = "content-assets/wager-bankruptcy-v1/standing.webp";
  const GRIP_ART = "content-assets/wager-bankruptcy-v1/grip.webp";
  const NOTE_ART = "content-assets/wager-bills-v1/rmb-100-plane.png";
  const LEGS_ART = "content-assets/declare-v1/stand.png";
  const STEP_ON_ART = "content-assets/wager-bankruptcy-v1/step-on.webp";
  const STEP_ON_WIDTH = 1152;
  const STEP_ON_HEIGHT = 1712;
  // Only the free upper half of each baked-in note is lifted. Keeping the
  // pivot below these polygons preserves the fingers that cross the money.
  const STEP_ON_BILL_TIPS = [
    { points: [[114, 430], [207, 401], [254, 508], [165, 535]], pivot: [210, 522], sway: -.42 },
    { points: [[181, 390], [285, 369], [320, 492], [219, 516]], pivot: [270, 504], sway: .34 },
    { points: [[258, 351], [366, 365], [365, 493], [270, 485]], pivot: [318, 489], sway: -.28 }
  ];
  const SHOE_HOLD_MS = 1500;
  const STOMP_WINDUP_MS = 120;
  const MIST_ART = "generated-assets/steam.png";
  const LINE_STORAGE_KEY = "chess.wager.bankruptcyLine.v1";
  const MAX_LINE_LENGTH = 80;
  const DEFAULT_LINES = {
    "zh-TW": "身無分文了呢。你現在只是個毫無價值的Ｍ男。",
    en: "Not a cent left. You're just a worthless masochist now."
  };
  const SOURCE_WIDTH = 1000;
  const SOURCE_HEIGHT = 832;
  const NOTE_HEIGHT = 88.62;
  const GRIP = { x: 502, y: 225 };
  // Left and right ends of each placeholder's top edge, back to front in the PSD.
  const PLACEMENTS = [
    [436.17, 252.83, 548.43, 102.56],
    [447.69, 259.00, 526.93, 88.98],
    [456.00, 270.75, 497.26, 87.76]
  ];

  function createController({
    document: doc, stage, onStomp = () => {}, onKneel = () => {}, splitDialogue = (text) => ({ left: text, right: "" })
  }) {
    const view = doc.defaultView;
    function make(tag, className, parent) {
      const node = doc.createElement(tag);
      node.className = className;
      parent.appendChild(node);
      return node;
    }
    const layer = make("div", "wager-bankruptcy-taunt", stage);
    layer.dataset.testid = "wager-bankruptcy-taunt";
    layer.hidden = true;
    layer.style.setProperty("--stomp-windup", `${STOMP_WINDUP_MS}ms`);
    const portrait = stage.querySelector('[data-testid="hostess"]');
    const wall = make("div", "losing-pressure-board-wall wager-bankruptcy-wall", layer);
    wall.dataset.testid = "wager-bankruptcy-wall";
    wall.setAttribute("aria-hidden", "true");
    // Rows sit one glyph-height apart so the wall reads as a dense field, drifting slowly.
    for (let index = 0; index < 24; index += 1) {
      const row = make("div", "losing-pressure-board-row", wall);
      row.style.setProperty("--row-y", `${index * 4.85 - 5}%`);
      row.style.setProperty("--row-speed", `${21500 + index % 4 * 1300}ms`);
      row.style.setProperty("--row-delay", `${-index * 1100}ms`);
    }
    const plane = make("div", "wager-bankruptcy-plane", layer);
    plane.setAttribute("aria-hidden", "true");
    const body = make("img", "wager-bankruptcy-art", plane);
    const backFingers = make("img", "wager-bankruptcy-art", plane);
    backFingers.hidden = true;
    const fan = make("div", "wager-bankruptcy-fan", plane);
    const hand = make("img", "wager-bankruptcy-art", plane);
    const shoe = make("img", "wager-bankruptcy-shoe", layer);
    shoe.dataset.testid = "wager-bankruptcy-shoe";
    shoe.draggable = false;
    shoe.src = LEGS_ART;
    const standingBoy = make("img", "wager-bankruptcy-standing-boy", layer);
    standingBoy.dataset.testid = "wager-bankruptcy-standing-boy";
    standingBoy.dataset.cgSrc = "content-assets/declare-v1/boy.png";
    standingBoy.src = standingBoy.dataset.cgSrc; standingBoy.alt = ""; standingBoy.draggable = false;
    const boy = make("img", "wager-bankruptcy-kneeling-boy", layer);
    boy.dataset.testid = "wager-bankruptcy-kneeling-boy";
    boy.dataset.cgSrc = "generated-assets/declare/boy_kneel.png";
    boy.src = boy.dataset.cgSrc;
    boy.alt = "";
    boy.draggable = false;
    const flare = make("div", "defeat-kneel-flare", layer);
    flare.setAttribute("aria-hidden", "true");
    const stepOnFrame = make("div", "wager-bankruptcy-step-on-frame", layer);
    const stepOn = make("img", "wager-bankruptcy-step-on", stepOnFrame);
    stepOn.dataset.testid = "wager-bankruptcy-step-on";
    stepOn.draggable = false;
    stepOn.onload = revealStepOn;
    stepOn.src = STEP_ON_ART;
    // Shared registration inherits every camera/impact transform from the final CG.
    const backLayer = make("div", "wager-bankruptcy-boy-back-layer", stepOnFrame);
    backLayer.dataset.testid = "wager-bankruptcy-boy-back-layer";
    backLayer.setAttribute("aria-hidden", "true");
    const backBoy = make("img", "wager-bankruptcy-boy-back", backLayer);
    backBoy.dataset.testid = "wager-bankruptcy-boy-back";
    backBoy.src = "generated-assets/declare/boy_back.png";
    backBoy.alt = "";
    backBoy.draggable = false;
    // Slow rising sparks and hearts over the final step-on pose (CSS-driven, deterministic layout).
    const sparks = make("div", "wager-bankruptcy-sparks", layer);
    sparks.setAttribute("aria-hidden", "true");
    for (let index = 0; index < 22; index += 1) {
      const spark = make("span", index % 4 === 0 ? "wager-bankruptcy-spark is-heart" : "wager-bankruptcy-spark", sparks);
      if (index % 4 === 0) spark.textContent = "\u2665";
      spark.style.setProperty("--spark-x", `${index % 2 ? 96 : 4}%`);
      spark.style.setProperty("--spark-size", `${5 + (index * 7) % 7}px`);
      spark.style.setProperty("--spark-duration", `${6200 + (index * 913) % 4200}ms`);
      spark.style.setProperty("--spark-delay", `${-((index * 1709) % 9000)}ms`);
      spark.style.setProperty("--spark-drift", `${(index % 2 ? 1 : -1) * (10 + (index * 13) % 22)}px`);
    }
    const puff = make("div", "defeat-knee-puff", layer);
    puff.setAttribute("aria-hidden", "true");
    const impact = make("div", "wager-bankruptcy-impact", layer);
    impact.setAttribute("aria-hidden", "true");
    const mist = make("span", "under-table-steam-particles wager-bankruptcy-mist", layer);
    mist.setAttribute("aria-hidden", "true");
    for (let index = 0; index < 3; index += 1) {
      const particle = doc.createElement("img");
      particle.src = MIST_ART;
      particle.alt = "";
      mist.appendChild(particle);
    }
    const dialogue = make("div", "wager-bankruptcy-dialogue", layer);
    dialogue.dataset.testid = "wager-bankruptcy-line";
    dialogue.setAttribute("role", "status");
    const leftCallout = make("div", "portrait-callout left", dialogue);
    const rightCallout = make("div", "portrait-callout right", dialogue);
    const action = make("span", "wager-visually-hidden", layer);
    action.id = "wager-bankruptcy-portrait-action";
    const noteProbe = doc.createElement("img");
    function buildFan(outfit, count) {
      fan.replaceChildren();
      const lingerie = outfit === "lingerie";
      const grip = lingerie ? { x: 365, y: 365 } : GRIP;
      // PlLd transforms from the owner's PSD: TL, TR, BR, BL, back to front.
      // Full source-image corners include the banknote texture's transparent margins.
      const quads = [
        [214.0030266072937, 263.91166533192575, 400, 325, 371.1462222006138, 412.85172113123997, 185.14924880790744, 351.7633864631657],
        [198.2643579581117, 293.57090837938574, 392.0726781747012, 321.2294289217009, 379.00876326649546, 412.77067386783796, 185.20044304990597, 385.11215332552285],
        [187.16195847299502, 333.1039188587217, 382.4262005274113, 319.0136910862519, 389.08142043966836, 411.24260979907757, 193.81717838525208, 425.33283757154743]
      ];
      const placements = lingerie ? quads.map(q => q.slice(0, 4)) : PLACEMENTS;
      const total = lingerie ? Math.max(1, Math.min(40, count || 3)) : 3;
      for (let index = 0; index < total; index += 1) {
        const [x, y, rightX, rightY] = placements[index % 3];
        const noteHeight = lingerie ? Math.hypot(quads[index % 3][6] - x, quads[index % 3][7] - y) : NOTE_HEIGHT;
        const width = Math.hypot(rightX - x, rightY - y);
        const angle = Math.atan2(rightY - y, rightX - x) + (index >= 3 ? Math.sin(index * 2.4) * .018 : 0);
        const dx = grip.x - x, dy = grip.y - y;
        const gripX = dx * Math.cos(angle) + dy * Math.sin(angle);
        const gripY = -dx * Math.sin(angle) + dy * Math.cos(angle);
        const note = make("div", "wager-bankruptcy-note", fan);
        Object.assign(note.style, {
          left: `${100 * (grip.x - gripX) / SOURCE_WIDTH}%`, top: `${100 * (grip.y - gripY) / SOURCE_HEIGHT}%`,
          width: `${100 * width / SOURCE_WIDTH}%`, height: `${100 * noteHeight / SOURCE_HEIGHT}%`,
          transformOrigin: `${100 * gripX / width}% ${100 * gripY / noteHeight}%`
        });
        note.style.setProperty("--note-angle", `${angle * 180 / Math.PI}deg`);
        note.style.setProperty("--note-closed-offset", `${(index % 3 - 2) * 12}deg`);
        note.style.setProperty("--note-open-delay", `${(lingerie ? Math.floor(index / 3) * 3 + 2 - index % 3 : 2 - index) * 45}ms`);
        note.style.setProperty("--note-flex-delay", `${index * -390}ms`);
        make("span", "wager-bankruptcy-paper-base", note);
        make("span", "wager-bankruptcy-paper-tip", note);
      }
    }
    buildFan("uniform", 3);

    const loaded = new Set();
    let requested = false;
    let destroyed = false;
    let stepOnTimer = null;
    let impactTimer = null;
    let shoeHoldComplete = false;
    let locale = "";
    let override = "";
    try {
      const saved = doc.defaultView.localStorage.getItem(LINE_STORAGE_KEY)?.trim();
      if (saved && saved.length <= MAX_LINE_LENGTH) override = saved;
    } catch (_error) { /* The default line also works without storage. */ }
    const assets = [[standingBoy, "content-assets/declare-v1/boy.png"], [boy, "generated-assets/declare/boy_kneel.png"], [body, STANDING_ART], [hand, GRIP_ART], [noteProbe, NOTE_ART], [shoe, LEGS_ART]];

    let outfit = "uniform";
    function setOutfit(next, count) {
      next = next === "lingerie" ? "lingerie" : "uniform";
      buildFan(next, count);
      layer.dataset.outfit = next;
      if (next === outfit) return;
      outfit = next;
      layer.hidden = true;
      const lingerie = next === "lingerie";
      const prefix = "content-assets/wager-bankruptcy-lingerie-v1/";
      for (const canvas of stepOnFrame.querySelectorAll("canvas")) canvas.remove();
      delete stepOnFrame.dataset.billLayers;
      backFingers.hidden = !lingerie;
      const changes = [[body, lingerie ? prefix + "standing.webp" : STANDING_ART],
        [hand, lingerie ? prefix + "grip.webp" : GRIP_ART],
        [shoe, lingerie ? prefix + "stand.png" : LEGS_ART],
        [stepOn, lingerie ? prefix + "step-on.webp" : STEP_ON_ART]];
      if (lingerie) changes.push([backFingers, prefix + "back-fingers.webp"]);
      else loaded.delete(backFingers);
      for (const [image, source] of changes) {
        loaded.delete(image);
        image.onload = () => {
          loaded.add(image);
          if (image === stepOn && layer.dataset.scene === "step-on") {
            try { buildStepOnBillLayers(); } catch (_error) { /* Intact CG fallback. */ }
          }
          present();
          if (image === stepOn) revealStepOn();
        };
        image.onerror = () => { loaded.delete(image); present(); };
        image.dataset.cgSrc = source;
        image.src = source;
      }
    }

    function refreshLine() {
      const { left, right } = splitDialogue(override || DEFAULT_LINES[locale]);
      leftCallout.textContent = left;
      rightCallout.textContent = right;
      dialogue.classList.toggle("has-left-callout", Boolean(left));
      dialogue.classList.toggle("has-right-callout", Boolean(right));
    }

    function setLocale(next) {
      const normalized = String(next).toLowerCase().startsWith("en") ? "en" : "zh-TW";
      if (normalized === locale) return;
      locale = normalized;
      refreshLine();
      const rowText = locale === "en"
        ? (declarationContent.forLocale(locale).wallText.join("\u2009") + "\u2009").repeat(12)
        : ("完全敗北\u2009").repeat(24);
      for (const row of wall.children) row.textContent = rowText;
      action.textContent = locale === "en" ? "Kneel and concede" : "向紫瑄土下座認輸";
      shoe.alt = locale === "en" ? "Zixuan's purple shoes from a kneeling viewpoint" : "跪在紫瑄面前，看見她的紫色鞋子";
      stepOn.alt = locale === "en" ? "Zixuan's shoe coming down toward the viewpoint" : "紫瑄的鞋底朝視角踩下";
    }

    function present() {
      const visible = !destroyed && requested && assets.every(([image]) => loaded.has(image))
        && (outfit !== "lingerie" || loaded.has(backFingers) && loaded.has(stepOn));
      layer.hidden = !visible;
      stage.classList.toggle("wager-bankruptcy-taunting", visible);
      if (visible && ["taunt", "dogeza"].includes(layer.dataset.scene)) portrait?.setAttribute("aria-describedby", action.id);
      else if (portrait?.getAttribute("aria-describedby") === action.id) portrait.removeAttribute("aria-describedby");
    }

    assets.forEach(([image, source]) => {
      image.alt = "";
      image.draggable = false;
      image.onload = () => { loaded.add(image); present(); };
      image.onerror = () => { loaded.delete(image); present(); };
      image.dataset.cgSrc = source;
      image.src = source;
    });
    fan.style.setProperty("--bankruptcy-bill-image", `url("${noteProbe.src}")`);
    setLocale("zh-TW");

    function buildStepOnBillLayers() {
      if (stepOnFrame.dataset.billLayers === "ready") return true;
      const base = doc.createElement("canvas");
      base.width = STEP_ON_WIDTH;
      base.height = STEP_ON_HEIGHT;
      base.className = "wager-bankruptcy-step-on-base";
      const context = base.getContext("2d");
      if (!context) return false;
      context.drawImage(stepOn, 0, 0, STEP_ON_WIDTH, STEP_ON_HEIGHT);
      context.globalCompositeOperation = "destination-out";
      STEP_ON_BILL_TIPS.forEach(({ points }) => {
        context.beginPath();
        points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
        context.closePath();
        context.fill();
      });
      context.globalCompositeOperation = "source-over";
      const layers = [base];

      for (const [index, { points, pivot, sway }] of STEP_ON_BILL_TIPS.entries()) {
        const padding = 4;
        const minX = Math.floor(Math.min(...points.map(([x]) => x)) - padding);
        const minY = Math.floor(Math.min(...points.map(([, y]) => y)) - padding);
        const maxX = Math.ceil(Math.max(...points.map(([x]) => x)) + padding);
        const maxY = Math.ceil(Math.max(...points.map(([, y]) => y)) + padding);
        const tip = doc.createElement("canvas");
        tip.width = maxX - minX;
        tip.height = maxY - minY;
        tip.className = "wager-bankruptcy-step-on-bill-tip";
        tip.dataset.billIndex = String(index);
        const tipContext = tip.getContext("2d");
        if (!tipContext) return false;
        tipContext.beginPath();
        points.forEach(([x, y], pointIndex) => pointIndex
          ? tipContext.lineTo(x - minX, y - minY)
          : tipContext.moveTo(x - minX, y - minY));
        tipContext.closePath();
        tipContext.clip();
        tipContext.drawImage(stepOn, -minX, -minY, STEP_ON_WIDTH, STEP_ON_HEIGHT);
        Object.assign(tip.style, {
          left: `${100 * minX / STEP_ON_WIDTH}%`,
          top: `${100 * minY / STEP_ON_HEIGHT}%`,
          width: `${100 * tip.width / STEP_ON_WIDTH}%`,
          height: `${100 * tip.height / STEP_ON_HEIGHT}%`,
          transformOrigin: `${100 * (pivot[0] - minX) / tip.width}% ${100 * (pivot[1] - minY) / tip.height}%`
        });
        tip.style.setProperty("--step-on-bill-delay", `${index * -410}ms`);
        tip.style.setProperty("--step-on-bill-sway", `${sway}deg`);
        layers.push(tip);
      }
      stepOnFrame.append(...layers);
      stepOnFrame.dataset.billLayers = "ready";
      return true;
    }

    function revealStepOn() {
      if (!shoeHoldComplete || layer.dataset.scene !== "kneeling" || !stepOn.naturalWidth) return;
      try {
        buildStepOnBillLayers();
      } catch (_error) {
        // Leave the intact source CG visible if a canvas cannot be drawn.
      }
      layer.dataset.scene = "step-on";
      impactTimer = view.setTimeout(() => {
        impactTimer = null;
        if (layer.dataset.scene !== "step-on") return;
        layer.dataset.impact = "contact";
        onStomp();
      }, STOMP_WINDUP_MS);
    }

    function clearDogeza() {
      if (stepOnTimer !== null) view.clearTimeout(stepOnTimer);
      if (impactTimer !== null) view.clearTimeout(impactTimer);
      stepOnTimer = null;
      impactTimer = null;
      delete layer.dataset.impact; delete layer.dataset.resumed;
      shoeHoldComplete = false;
      if (["dogeza", "kneeling", "step-on"].includes(layer.dataset.scene)) portrait?.removeAttribute("aria-disabled");
    }

    function cancel() {
      requested = false;
      clearDogeza();
      delete layer.dataset.scene;
      present();
    }

    return Object.freeze({
      show({ animate = false, outfit: nextOutfit = "uniform", noteCount = 3 } = {}) {
        if (destroyed) return;
        setOutfit(nextOutfit, noteCount);
        clearDogeza();
        requested = true;
        layer.dataset.motion = animate ? "full" : "still";
        layer.dataset.scene = "taunt";
        present();
      },
      showLegs() {
        if (destroyed || !requested || layer.dataset.scene !== "taunt") return false;
        layer.dataset.scene = "dogeza";
        present();
        return true;
      },
      restoreFinal() {
        clearDogeza();
        try { if (stepOn.naturalWidth) buildStepOnBillLayers(); } catch (_error) { /* Intact CG fallback. */ }
        layer.dataset.scene = "step-on";
        layer.dataset.impact = "contact";
        present();
      },
      restoreKneel() {
        clearDogeza(); layer.dataset.scene = "kneeling"; layer.dataset.resumed = "true"; present();
        portrait?.setAttribute("aria-disabled", "true");
      },
      kneel({ wait = false } = {}) {
        if (layer.hidden || layer.dataset.scene !== "dogeza" || !boy.naturalWidth || !shoe.naturalWidth) return false;
        delete layer.dataset.resumed;
        layer.dataset.scene = "kneeling";
        portrait?.setAttribute("aria-disabled", "true");
        present();
        onKneel();
        if (wait) return true;
        const handle = view.setTimeout(() => {
          if (stepOnTimer !== handle) return;
          stepOnTimer = null;
          shoeHoldComplete = true;
          revealStepOn();
        }, SHOE_HOLD_MS);
        stepOnTimer = handle;
        return true;
      },
      advance() {
        if (layer.dataset.scene === "dogeza") return this.kneel();
        if (layer.dataset.scene !== "kneeling") return false;
        if (stepOnTimer !== null) view.clearTimeout(stepOnTimer);
        stepOnTimer = null; shoeHoldComplete = true; revealStepOn(); return true;
      },
      setLocale,
/* release:debug-copy-editor-0 */      cancel,
      destroy() {
        if (destroyed) return;
        cancel();
        destroyed = true;
        for (const [image] of assets) image.onload = image.onerror = null;
        backFingers.onload = backFingers.onerror = null;
        stepOn.onload = null;
        layer.remove();
      }
    });
  }
  return Object.freeze({ createController });
});
