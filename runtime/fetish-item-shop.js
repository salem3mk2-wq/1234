(function attachFetishItemShop(root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessFetishItemShop = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createFetishItemShopModule() {
  "use strict";

  const EXIT_MS = 230;
  const SWIPE_THRESHOLD = 42;
  const EFFECTS = {
    stockings: {
      zh: "棋子上的字變深，帶有流動漸層", en: "Darkens the lettering on each piece with a shifting gradient",
      icon: "content-assets/ui-icons-v1/effectStockings.png"
    },
    panties: {
      zh: "視野干擾 Lv3，隱藏目的地提示", en: "Level 3 vision interference and hidden destination hints",
      icon: "content-assets/ui-icons-v1/effectPanties.png"
    },
    bra: {
      zh: "落子時可能順著方向多滑一格（只會滑到合法、對你沒好處的空位）。",
      en: "May overshoot by one legal intersection along your move unless the slip would help you",
      icon: "content-assets/ui-icons-v1/effectBra.png"
    }
  };
  // Coordinates on each bag plane, clear of the item's defining details.
  const STICKER_PLACEMENT = {
    stockings: { x: 30, y: 12, angle: -6, skew: -2 },
    panties: { x: 30, y: 24, angle: 5, skew: 1 },
    bra: { x: 77, y: 35, angle: -4, skew: -1 }
  };
  const fullPrice = (value) => '¥' + Number(value).toLocaleString("en-US");
  const CLOSE_ICON = "content-assets/ui-icons-v1/cancel.png";
  const APPROVE_ICON = "content-assets/ui-icons-v1/confirm.png";
  const UNAVAILABLE_ICON = "content-assets/ui-icons-v1/unavailable.png";
  const COPY = {
    zh: { dialog: "道具商店", close: "關閉道具商店", pay: "確認購買", unavailable: "無法購買", failure: "現在買不了，等一下再試試。" },
    en: { dialog: "Item shop", close: "Close item shop", pay: "Confirm purchase", unavailable: "Purchase unavailable", failure: "Can't buy that right now. Try again in a moment." }
  };

  const SHIMEI_COPY = {
    zh: {
      open: ["又是你。｜……這次想被怎樣玩弄？"],
      confirm: { "scene-1": "又想被我從後面用腳弄？｜……真是個變態。", "scene-2": "又想聞我的臭襪子？｜噁心。……錢拿來。", "scene-3": "用巨乳？｜你付得起再說。", "scene-4": "又想被我坐在臉上？｜……喘不過氣的話，我可不管你的死活啊。" },
      player: { "scene-1": "「……跟上次一樣。｜用、用腳底……」", "scene-2": "「我想……再聞一次｜妳的臭襪子……」", "scene-3": "「……用胸部。｜拜託了。」", "scene-4": "「讓我……｜再被妳顏騎一次……」", cancel: "「……還是算了。」" },
      short: "錢不夠？｜……那就別浪費我的時間。", close: "不點就走吧。我的時間，可是要收錢的。"
    },
    en: {
      open: ["It's you again. | ...What do you want this time?"],
      confirm: { "scene-1": "My feet? | ...You really are hopeless.", "scene-2": "You want to smell my stockings again? | Gross. ...Pay up.", "scene-3": "With my chest? | Only if you can afford it.", "scene-4": "You want me sitting on your face? | ...Breathing is your problem." },
      player: { "scene-1": "...Same as last time. | W-with your feet...", "scene-2": "I want to... smell | your stockings again...", "scene-3": "...With your chest. | Please.", "scene-4": "Let me... | be sat on by you again...", cancel: "...Never mind." },
      short: "Not enough money. | ...Next.", close: "If you're not ordering, don't waste my time."
    }
  };

  const REQUEST_ICONS = {
    "scene-1": "content-assets/ui-icons-v1/sole.png", "scene-2": "content-assets/ui-icons-v1/heel.png", "scene-3": "content-assets/ui-icons-v1/bra.png", "scene-4": "content-assets/ui-icons-v1/panties.png"
  };

  function icon(markup) {
    return `<img class="foil-icon" src="${markup}" width="192" height="192" alt="" aria-hidden="true" draggable="false">`;
  }

  function createController({ document, mount, items, onPurchase, onClose, onSelectionChange, onShimeiSpeak, onRequestService, onHover, requestOnly = false } = {}) {
    const win = document?.defaultView;
    if (!win || !mount || items?.length !== 3 || typeof onPurchase !== "function") {
      throw new TypeError("fetish item shop requires a document, portrait mount, three items, and onPurchase");
    }

    const dialog = document.createElement("div");
    dialog.id = requestOnly ? "shimei-panel" : "fetish-item-shop";
    dialog.className = "fetish-item-shop";
    dialog.dataset.testid = dialog.id;
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.inert = true;
    dialog.hidden = true;
    mount.appendChild(dialog);

    const shelf = document.createElement("div");
    shelf.className = "fetish-shop-shelf";
    dialog.appendChild(shelf);

    function control(className, testId, art) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = className;
      button.dataset.testid = testId;
      if (art) button.innerHTML = icon(art);
      return button;
    }

    const cards = (requestOnly ? [] : items).map((item) => {
      const button = control("fetish-shop-item", `fetish-item-shop-item-${item.id}`);
      button.dataset.itemId = item.id;
      const plane = document.createElement("span");
      plane.className = "fetish-shop-pack";
      const image = document.createElement("img");
      image.alt = "";
      image.decoding = "async";
      image.draggable = false;
      image.loading = "lazy";
      image.src = item.buySrc;
      plane.appendChild(image);

      const effect = document.createElement("span");
      effect.className = "fetish-shop-effect";
      effect.setAttribute("aria-hidden", "true");
      if (EFFECTS[item.id]) effect.innerHTML = icon(EFFECTS[item.id].icon);

      const price = document.createElement("span");
      price.className = "fetish-shop-price fetish-shop-price-sticker";
      price.setAttribute("role", "img");
      for (const [key, value] of Object.entries(STICKER_PLACEMENT[item.id])) {
        price.style.setProperty('--sticker-' + key, value + (key === "x" || key === "y" ? "%" : "deg"));
      }
      plane.appendChild(price);
      button.append(plane, effect);
      shelf.appendChild(button);
      return button;
    });

    const approve = control("fetish-shop-control fetish-shop-approve", requestOnly ? "shimei-confirm" : "fetish-item-shop-confirm", APPROVE_ICON);
    const unavailable = document.createElement("span");
    unavailable.className = "fetish-shop-unavailable";
    unavailable.innerHTML = icon(UNAVAILABLE_ICON);
    approve.appendChild(unavailable);
    const exit = control("fetish-shop-control fetish-shop-close", requestOnly ? "shimei-close" : "fetish-item-shop-close", CLOSE_ICON);
    const announcement = document.createElement("span");
    announcement.className = "fetish-shop-announcement";
    announcement.id = dialog.id + "-description";
    dialog.setAttribute("aria-describedby", announcement.id);
    announcement.setAttribute("role", "status");
    dialog.append(approve, exit, announcement);

    const requests = document.createElement("div");
    requests.className = "fetish-shop-requests";
    if (requestOnly) dialog.appendChild(requests);
    const section = requestOnly ? "shimei" : "items";
    dialog.dataset.section = section;
    shelf.hidden = requestOnly;
    let selectedScene = null;
    let commitTimer = 0;
    let previewBlockedUntil = 0;
    let sceneCards = [];
    function still() { return reducedMotion.matches || document.documentElement.dataset.motion === "still" || document.body.dataset.motion === "still"; }
    function hoverScene(scene) {
      if (!openState || purchasing || Date.now() < previewBlockedUntil) return;
      onHover?.();
      onShimeiSpeak?.("preview", scene.id);
    }
    function hidePreview() {
      if (!purchasing) onShimeiSpeak?.("hide");
    }
    function say(scene) {
      if (!openState || purchasing) return;
      purchasing = true;
      selectedScene = scene;
      dialog.dataset.committing = "true";
      onShimeiSpeak?.("said", scene ? scene.id : "cancel");
      commitTimer = win.setTimeout(() => {
        if (!openState) return;
        if (!scene) {
          onShimeiSpeak?.("close");
          commitTimer = win.setTimeout(() => close("shimei-cancel"), 1200);
          return;
        }
        if (balance < scene.costYuan) { refused(); return; }
        onShimeiSpeak?.("confirm", scene.id);
        commitTimer = win.setTimeout(() => {
          if (!openState) return;
          const result = onRequestService?.(scene.id);
          if (result?.ok) close("shimei", scene.id);
          else refused(result?.error);
        }, 1200);
      }, 1200);
    }
    function refused(error = "insufficient-balance") {
      previewBlockedUntil = Date.now() + 1200;
      purchasing = false;
      selectedScene = null;
      delete dialog.dataset.committing;
      if (error === "insufficient-balance") onShimeiSpeak?.("short");
      else announcement.textContent = COPY[lang].failure;
    }
    function cycleRequest(direction) {
      if (purchasing) return;
      const buttons = [...sceneCards.map(entry => entry.card), exit];
      const index = buttons.indexOf(document.activeElement);
      buttons[(index + direction + buttons.length) % buttons.length].focus({ preventScroll: true });
    }
    function paintRequest() {
      approve.hidden = true;
    }
    exit.addEventListener("focus", hidePreview);
    exit.addEventListener("pointerenter", hidePreview);
    const wrapAnimations = new WeakMap();
    const reducedMotion = win.matchMedia("(prefers-reduced-motion: reduce)");
    let openState = false;
    let destroyed = false;
    let selected = 0;
    let lang = "zh";
    let balance = 0;
    let eligibility = null;
    let opener = null;
    let exitTimer = 0;
    let failureTimer = 0;
    let pointer = null;
    let suppressClick = false;
    let purchasing = false;

    function canBuy(index) {
      if (!eligibility) return balance >= items[index].price;
      const status = eligibility(items[index].id);
      return status === true || status?.ok === true;
    }

    function unavailableReason(index) {
      if (canBuy(index)) return "";
      const status = eligibility?.(items[index].id);
      if (!eligibility || status?.error === "insufficient-balance") return lang === "en"
        ? "Insufficient funds: keep 10 yuan available for the next wager."
        : "餘額不足：須保留 10 元供下一局下注。";
      return lang === "en" ? "Can't buy that right now. Try again in a moment." : "現在買不了，等一下再試試。";
    }
    function announceSelection() {
      const preview = onSelectionChange?.(items[selected].id) || "";
      announcement.textContent = [preview, unavailableReason(selected)].filter(Boolean).join(" ");
    }
    function itemLabel(index) {
      const item = items[index];
      const effect = EFFECTS[item.id]?.[lang];
      const amount = fullPrice(item.price);
      const name = typeof item.name === "string"
        ? (lang === "en" && item.nameEn || item.name)
        : item.name?.[lang] || item.name?.["zh-TW"] || item.name?.en;
      return [name, amount, effect, unavailableReason(index)].filter(Boolean).join(lang === "en" ? ", " : "，");
    }

    function paint() {
      if (section === "shimei") { paintRequest(); return; }
      dialog.dataset.selected = items[selected].id;
      cards.forEach((card, i) => {
        const slot = (i - selected + items.length + 1) % items.length - 1;
        card.dataset.slot = String(slot);
        card.setAttribute("aria-pressed", String(i === selected));
        card.setAttribute("aria-label", itemLabel(i));
        const sticker = card.querySelector(".fetish-shop-price-sticker");
        const amount = String(items[i].price);
        if (sticker.dataset.amount !== amount) {
          sticker.dataset.amount = amount;
          const ink = document.createElement("span");
          ink.className = "fetish-shop-price-ink";
          ink.setAttribute("aria-hidden", "true");
          // Stable per item, digit and position: repainting never jitters the writing.
          const seed = [...items[i].id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
          [...amount].forEach((digit, index) => {
            const variation = seed + Number(digit) * 7 + index * 11;
            const glyph = document.createElement("span");
            glyph.className = "fetish-shop-price-digit";
            glyph.textContent = digit;
            glyph.style.setProperty("--ink-angle", `${(index % 2 ? 1 : -1) * (4 + variation % 4)}deg`);
            glyph.style.setProperty("--ink-y", `${(variation % 2 ? 1 : -1) * (1 + variation % 3 * .5)}px`);
            glyph.style.setProperty("--ink-size", String(.94 + variation % 5 * .03));
            ink.appendChild(glyph);
          });
          sticker.replaceChildren(ink);
        }
        sticker.setAttribute("aria-label", fullPrice(items[i].price));
      });
      const allowed = canBuy(selected);
      approve.setAttribute("aria-disabled", String(!allowed));
      const separator = lang === "en" ? ": " : "，";
      approve.setAttribute("aria-label", `${allowed ? COPY[lang].pay : COPY[lang].unavailable}${separator}${itemLabel(selected)}`);
    }

    function clearFailure() {
      win.clearTimeout(failureTimer);
      approve.removeAttribute("data-failed");
      announcement.textContent = "";
    }

    function select(index, focus = false) {
      if (!openState || purchasing) return;
      if (index === selected) { clearFailure(); paint(); announceSelection(); return; }
      const direction = cards[index].dataset.slot;
      const wrapping = cards.find((card) => card.dataset.slot !== "0" && card.dataset.slot !== direction);
      wrapAnimations.get(wrapping)?.cancel();
      wrapping.classList.add("is-wrapping");
      selected = index;
      clearFailure();
      paint();
      if (!reducedMotion.matches && wrapping.animate) {
        const animation = wrapping.animate([{ opacity: 0, transform: `translateX(${direction === "1" ? 18 : -18}px)` }, { opacity: 1, transform: "none" }], {
          duration: 270, easing: "ease-out"
        });
        wrapAnimations.set(wrapping, animation);
      }
      // Let the wrapped package paint at the opposite edge before it slides again.
      win.requestAnimationFrame(() => win.requestAnimationFrame(() => wrapping.classList.remove("is-wrapping")));
      if (focus) cards[selected].focus({ preventScroll: true });
      if (openState) announceSelection();
    }

    function cycle(direction, focus = false) {
      select((selected + direction + items.length) % items.length, focus);
    }

    function resetPointer() {
      pointer = null;
      dialog.classList.remove("is-dragging");
      shelf.style.removeProperty("--shop-drag");
    }

    function open({ cash, locale, canPurchase, returnFocus, itemId, seenScenes = [] } = {}) {
      if (openState || destroyed) return false;
      win.clearTimeout(exitTimer);
      clearFailure();
      openState = true;
      opener = returnFocus || document.activeElement;
      balance = Number(cash) || 0;
      eligibility = typeof canPurchase === "function" ? canPurchase : null;
      selected = Math.max(0, items.findIndex((item) => item.id === itemId));
      lang = String(locale || document.documentElement.lang).toLowerCase().startsWith("en") ? "en" : "zh";
      dialog.setAttribute("aria-label", requestOnly ? (lang === "en" ? "Request" : "指名") : COPY[lang].dialog);
      exit.setAttribute("aria-label", requestOnly ? (lang === "en" ? "Close request" : "關閉指名") : COPY[lang].close);
      dialog.dataset.state = "open";
      if (requestOnly) document.body.dataset.shimeiMotion = still() ? "still" : "full";
      dialog.removeAttribute("aria-hidden");
      dialog.hidden = false;
      dialog.inert = false;
      suppressClick = false;
      selectedScene = null;
      requests.replaceChildren();
      sceneCards = [];
      previewBlockedUntil = 0;
      delete dialog.dataset.committing;
      (requestOnly ? seenScenes : []).forEach((scene) => {
        const card = control("fetish-shop-control shimei-icon", "shimei-" + scene.id, REQUEST_ICONS[scene.id]);
        card.dataset.sceneId = scene.id;
        const label = (lang === "en" ? { "scene-1": "Foot service", "scene-2": "Stocking scent and trampling", "scene-3": "Chest service", "scene-4": "Face sitting and foot massage" } : { "scene-1": "足交", "scene-2": "聞襪踐踏", "scene-3": "乳交", "scene-4": "坐臉足揉" })[scene.id];
        card.setAttribute("aria-label", label);
        card.title = label;
        card.addEventListener("pointerenter", () => hoverScene(scene));
        card.addEventListener("focus", () => hoverScene(scene));
        card.addEventListener("pointerleave", hidePreview);
        card.addEventListener("blur", hidePreview);
        card.addEventListener("click", () => say(scene));
        sceneCards.push({ card, scene });
        requests.append(card);
      });
      if (requestOnly) {
        requests.append(exit);
        exit.title = lang === "en" ? "Never mind" : "算了";
      }
      paint();
      if (!requestOnly) announceSelection();
      (requestOnly ? requests.querySelector("button") || exit : cards[selected]).focus({ preventScroll: true });
      if (requestOnly) onShimeiSpeak?.("open");
      return true;
    }

    function close(reason = "cancel", itemId = null) {
      if (!openState) return false;
      openState = false;

      win.clearTimeout(commitTimer);
      purchasing = false;
      resetPointer();
      clearFailure();
      dialog.dataset.state = "closing";
      dialog.dataset.exitReason = reason;
      dialog.inert = true;
      const focusTarget = opener;
      opener = null;
      dialog.setAttribute("aria-hidden", "true");
      const hide = () => { dialog.hidden = true; };
      if (reducedMotion.matches || reason === "switch") hide();
      else exitTimer = win.setTimeout(hide, requestOnly ? 510 : EXIT_MS);
      if (requestOnly) onShimeiSpeak?.("reset");
      onClose?.({ reason: reason === "cancel" && section === "shimei" ? "shimei-cancel" : reason, itemId });
      if (focusTarget?.isConnected && !focusTarget.closest("[hidden], [inert]")) focusTarget.focus({ preventScroll: true });
      return true;
    }

    function syncCash(cash) {
      balance = Number(cash) || 0;
      if (openState) paint();
    }

    function buy() {
      if (!openState || purchasing) return;
      paint();
      if (section === "shimei") return;
      if (approve.getAttribute("aria-disabled") === "true") return;
      const { id } = items[selected];
      purchasing = true;
      try {
        const result = onPurchase(id);
        if (result?.ok === true) close("purchase", id);
        else if (openState) {
          paint();
          clearFailure();
          approve.dataset.failed = "true";
          announcement.textContent = COPY[lang].failure;
          failureTimer = win.setTimeout(clearFailure, 700);
        }
      } finally {
        purchasing = false;
      }
    }

    function pointerDown(event) {
      if (section === "shimei") return;
      if (!openState || pointer || event.button !== 0 || event.isPrimary === false) return;
      suppressClick = false;
      if (event.target.closest(".fetish-shop-control")) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
    }

    function pointerMove(event) {
      if (!pointer || event.pointerId !== pointer.id) return;
      const x = event.clientX - pointer.x;
      const y = event.clientY - pointer.y;
      if (!pointer.dragging && (Math.abs(x) < 8 || Math.abs(x) <= Math.abs(y))) return;
      if (!pointer.dragging) {
        pointer.dragging = true;
        dialog.classList.add("is-dragging");
        // Touch and pen already capture on the pressed package.
        if (event.pointerType === "mouse" && event.isTrusted) dialog.setPointerCapture?.(event.pointerId);
      }
      shelf.style.setProperty("--shop-drag", `${Math.max(-68, Math.min(68, x * .55))}px`);
    }

    function pointerUp(event) {
      if (!pointer || event.pointerId !== pointer.id) return;
      const { dragging, x } = pointer;
      resetPointer();
      if (!dragging) return;
      suppressClick = true;
      const delta = event.clientX - x;
      if (Math.abs(delta) >= SWIPE_THRESHOLD) cycle(delta < 0 ? 1 : -1, dialog.contains(document.activeElement));
    }

    function pointerCancel(event) {
      if (event.pointerId === pointer?.id) resetPointer();
    }

    function keyDown(event) {
      if (!openState) return;
      if (requestOnly) event.stopImmediatePropagation();
      else event.stopPropagation();
      if (requestOnly && purchasing) { event.preventDefault(); return; }
      if (event.key === "Tab") {
        const ordered = [...dialog.querySelectorAll("button")].filter(node => !node.disabled && !node.closest("[hidden]"));
        const current = ordered.indexOf(document.activeElement);
        ordered[(current + ordered.length + (event.shiftKey ? -1 : 1)) % ordered.length].focus({ preventScroll: true });
        event.preventDefault();
        return;
      }
      if (section === "shimei") {
        if (purchasing) { event.preventDefault(); return; }
        if (event.key === "Escape") say(null);
        else if (event.key === "Enter" || event.key === " ") {
          if (event.target === exit) say(null);
          else { const entry = sceneCards.find(item => item.card === document.activeElement); if (entry) say(entry.scene); }
        }
        else if (event.key === "ArrowLeft" || event.key === "ArrowRight") cycleRequest(event.key === "ArrowLeft" ? -1 : 1);
        else return;
        event.preventDefault();
        return;
      }
      if (event.key === "Escape") close();
      else if (event.key === "ArrowLeft" || event.key === "ArrowRight") cycle(event.key === "ArrowLeft" ? -1 : 1, true);
      else if (event.key === "Home" || event.key === "End") select(event.key === "Home" ? 0 : items.length - 1, true);
      else return;
      event.preventDefault();
    }

    cards.forEach((card, i) => card.addEventListener("click", (event) => {
      if (!suppressClick || event.detail === 0) select(i);
    }));
    approve.addEventListener("click", buy);
    exit.addEventListener("click", () => requestOnly ? say(null) : close());
    if (requestOnly) dialog.addEventListener("wheel", event => {
      event.preventDefault();
      if (event.deltaY || event.deltaX) cycleRequest((event.deltaY || event.deltaX) > 0 ? 1 : -1);
    }, { passive: false });
    if (requestOnly) document.addEventListener("keydown", keyDown, true);
    else dialog.addEventListener("keydown", keyDown);
    dialog.addEventListener("pointerdown", pointerDown);
    dialog.addEventListener("lostpointercapture", pointerCancel);
    win.addEventListener("pointermove", pointerMove);
    win.addEventListener("pointerup", pointerUp);
    win.addEventListener("pointercancel", pointerCancel);
    win.addEventListener("blur", resetPointer);


    return Object.freeze({ open, close, syncCash, handleKeyDown: keyDown, isOpen: () => openState,
      destroy() {
        if (destroyed) return;
        destroyed = true;
        close("destroy");
        win.clearTimeout(exitTimer);
        clearFailure();
        win.removeEventListener("pointermove", pointerMove);
        win.removeEventListener("pointerup", pointerUp);
        win.removeEventListener("pointercancel", pointerCancel);
        win.removeEventListener("blur", resetPointer);

        if (requestOnly) document.removeEventListener("keydown", keyDown, true);
        dialog.remove();
      }
    });
  }

  return Object.freeze({ createController, SHIMEI_COPY });
});
