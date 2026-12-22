(function (root, factory) {
  "use strict";

  const { visualBanknotes } = typeof module === "object" && module.exports
    ? require("./wager-presentation.js") : root.ChessWagerPresentation;
  const api = factory(visualBanknotes);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessWagerBills = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (visualBanknotes) {
  "use strict";

  const BILL_ASSET = "content-assets/wager-bills-v1/rmb-100-plane.png";
  // The source is 1825x862, but every note is projected to a small tabletop
  // quad. Keep the CSS/compositor surface at quarter size so 40-note stakes do
  // not allocate hundreds of megapixels across their matrix3d layers.
  const BILL_TEXTURE_SIZE = Object.freeze([456.25, 215.5]);
  const DRAFT_NOTE_ANGLE_STEP = 9;
  const DRAFT_FAN_MAX_ANGLE = 60;
  // Visible paper edges at full spread, in note lengths. The texture has transparent margins.
  const DRAFT_FAN_LEFT_EDGE = -.6685;
  const DRAFT_FAN_RIGHT_EDGE = .6533;
  // Shared stake beside the board's left edge, closer to the player on
  // the table. Turn the long edge down-table so the full pile fits a left pan
  // without occupying the board or the calibrated clock on the opposite side.
  const POT_WORLD_CORNERS = Object.freeze([[-4.7, -4.8], [-4.7, -1.5], [-6.25, -1.5], [-6.25, -4.8]].map(Object.freeze));
  const POSE_ASSETS = Object.freeze({
    base: "content-assets/wager-bills-v2/opponent-base.png",
    top: "content-assets/wager-bills-v2/bill-top.png",
    underneath: "content-assets/wager-bills-v2/bill-underneath.png",
    mask: "content-assets/wager-bills-v2/bills-mask.png"
  });
  const PICKUP_INVITE_ASSET = "content-assets/wager-extra-poses-v1/inviting-wager.png";
  // Keep the authored front bill and finger mask. Underlying notes are packed
  // tightly, with stable variations about the pinch instead of a rigid block.
  const HELD_CASH_LAYOUT = Object.freeze({
    width: 1000,
    height: 832,
    x: 733,
    y: 655,
    stepX: .75,
    denseAfter: 12,
    denseStepX: .12,
    gripX: 15,
    gripY: 77,
    billWidth: 106,
    billHeight: 170
  });
  const HELD_BILL_QUAD = Object.freeze([[762, 655], [839, 774], [754, 825], [733, 709]].map(Object.freeze));
  const HELD_VARIATION_SCALE = 2;
  const MAX_VISIBLE = 40;
  const INVITE_MS = 360;
  const REACH_MS = 480;
  const GRIP_MS = 180;
  const SET_DOWN_MS = 440;
  const PAYMENT_EXIT_MS = 300;
  const REDUCED_INVITE_MS = 260;
  const REDUCED_GRIP_MS = 320;
  const ASSET_WAIT_MAX_MS = 900;
  function visibleCount(units) {
    return Math.min(MAX_VISIBLE, visualBanknotes(units));
  }
  function billNoise(index, salt) {
    let value = Math.imul(index + 1, 0x45d9f3b) ^ salt;
    value = Math.imul(value ^ value >>> 16, 0x45d9f3b);
    value = Math.imul(value ^ value >>> 16, 0x45d9f3b);
    return ((value ^ value >>> 16) >>> 0) / 0xffffffff * 2 - 1;
  }
  function heldBillPlacement(value) {
    const index = Number.isSafeInteger(value) && value > 0 ? Math.min(MAX_VISIBLE - 1, value) : 0;
    const shiftX = index ? Math.min(index, HELD_CASH_LAYOUT.denseAfter) * HELD_CASH_LAYOUT.stepX + Math.max(0, index - HELD_CASH_LAYOUT.denseAfter) * HELD_CASH_LAYOUT.denseStepX + billNoise(index, 11) * .12 * HELD_VARIATION_SCALE : 0;
    const shiftY = index ? billNoise(index, 29) * .3 * HELD_VARIATION_SCALE : 0,
      angle = index ? billNoise(index, 47) * .5 * HELD_VARIATION_SCALE : 0,
      shear = index ? billNoise(index, 71) * .006 * HELD_VARIATION_SCALE : 0,
      scaleY = index ? 1 + billNoise(index, 97) * .003 * HELD_VARIATION_SCALE : 1;
    const radians = angle * Math.PI / 180,
      c = Math.cos(radians),
      s = Math.sin(radians),
      a = c,
      b = s,
      d = s * shear + c * scaleY,
      skew = c * shear - s * scaleY;
    // Rotating and slightly shearing around the grip lets the free paper edges
    // vary while keeping the top note and the hand's mask exactly registered.
    const tx = HELD_CASH_LAYOUT.x + shiftX + HELD_CASH_LAYOUT.gripX - a * HELD_CASH_LAYOUT.gripX - skew * HELD_CASH_LAYOUT.gripY,
      ty = HELD_CASH_LAYOUT.y + shiftY + HELD_CASH_LAYOUT.gripY - b * HELD_CASH_LAYOUT.gripX - d * HELD_CASH_LAYOUT.gripY;
    return {
      matrix: [a, b, skew, d, tx, ty],
      shiftX,
      shiftY,
      angle,
      shear
    };
  }
  function heldBillQuad(index) {
    const [a, b, c, d, tx, ty] = heldBillPlacement(index).matrix;
    return HELD_BILL_QUAD.map(([x, y]) => {
      const u = x - HELD_CASH_LAYOUT.x,
        v = y - HELD_CASH_LAYOUT.y;
      return [a * u + c * v + tx, b * u + d * v + ty];
    });
  }
  function fanLayout(count, index, noteLength = 220) {
    const gaps = Math.max(1, count - 1);
    const angle = (index - (count - 1) / 2) * Math.min(DRAFT_NOTE_ANGLE_STEP, DRAFT_FAN_MAX_ANGLE / gaps);
    const radians = angle * Math.PI / 180;
    const radius = noteLength / 2;
    // Offset each center along the arc around a shared grip below the crop.
    return {
      x: radius * Math.sin(radians),
      y: radius * (1 - Math.cos(radians)),
      angle
    };
  }
  function createHeldCashRenderer({
    document: doc
  }) {
    const canvas = doc.createElement('canvas'),
      cash = doc.createElement('canvas');
    canvas.width = cash.width = HELD_CASH_LAYOUT.width;
    canvas.height = cash.height = HELD_CASH_LAYOUT.height;
    const ctx = canvas.getContext('2d'),
      cashCtx = cash.getContext('2d'),
      images = {},
      loaded = new Set(),
      errors = [];
    if (!ctx || !cashCtx) return null;
    let units = 0,
      renderedCount = -1,
      destroyed = false;
    function ready() {
      return !destroyed && loaded.size === Object.keys(POSE_ASSETS).length;
    }
    function render(amount) {
      if (destroyed) return;
      units = Number.isSafeInteger(amount) && amount > 0 ? amount : 0;
      const count = visibleCount(units);
      if (!ready() || renderedCount === count) return;
      renderedCount = count;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(images.base, 0, 0);
      cashCtx.clearRect(0, 0, cash.width, cash.height);
      for (let index = count - 1; index >= 0; index--) {
        cashCtx.save();
        cashCtx.transform(...heldBillPlacement(index).matrix);
        cashCtx.drawImage(index === 0 ? images.top : images.underneath, 0, 0);
        cashCtx.restore();
      }
      cashCtx.globalCompositeOperation = 'destination-in';
      cashCtx.drawImage(images.mask, 0, 0);
      cashCtx.globalCompositeOperation = 'source-over';
      ctx.drawImage(cash, 0, 0);
      canvas.dataset.billCount = String(count);
    }
    for (const [name, source] of Object.entries(POSE_ASSETS)) {
      const image = doc.createElement('img');
      images[name] = image;
      image.onload = () => {
        if (!destroyed) {
          loaded.add(name);
          render(units);
        }
      };
      image.onerror = () => {
        if (!destroyed) errors.push(name);
      };
      image.src = source;
    }
    return Object.freeze({
      canvas,
      render,
      snapshot: () => ({
        ready: ready(),
        units,
        count: visibleCount(units),
        compressed: visualBanknotes(units) > MAX_VISIBLE,
        stepX: HELD_CASH_LAYOUT.stepX,
        spreadX: visibleCount(units) ? heldBillPlacement(visibleCount(units) - 1).shiftX : 0,
        errors: [...errors]
      }),
      destroy() {
        if (destroyed) return;
        destroyed = true;
        units = 0;
        for (const image of Object.values(images)) image.onload = image.onerror = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        cashCtx.clearRect(0, 0, cash.width, cash.height);
      }
    });
  }
  function createController({
    document: doc,
    nodes,
    onSound
  }) {
    const win = doc.defaultView,
      projection = win.ChessPortraitBoard,
      model = win.ChessPortraitBoard3D;
    if (!projection || !model || !win.requestAnimationFrame) return null;
    const camera = model.createCamera(projection.SCENE_LAYOUT.normalBoardCorners),
      reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
    const potPoints = ['player', 'opponent'].flatMap(owner => [0, MAX_VISIBLE - 1].flatMap(index => destination(index, owner))),
      potOrigin = [Math.min(...potPoints.map(p => p[0])), Math.min(...potPoints.map(p => p[1]))],
      potWidth = Math.max(...potPoints.map(p => p[0])) - potOrigin[0],
      potHeight = Math.max(...potPoints.map(p => p[1])) - potOrigin[1];
    nodes.activePot.style.setProperty('--wager-pot-x', String((potOrigin[0] - 500) / 1000));
    nodes.activePot.style.setProperty('--wager-pot-y', String((potOrigin[1] - 832 * .4) / 1000));
    nodes.activePot.style.setProperty('--wager-pot-width', String(potWidth / 1000));
    nodes.activePot.style.setProperty('--wager-pot-height', String(potHeight / 1000));
    // The stake label uses the exact same projected footprint as the live pot.
    if (nodes.portraitControls) {
      nodes.portraitControls.style.setProperty('--wager-controls-x', String((potOrigin[0] + potWidth / 2 - 500) / 1000));
      nodes.portraitControls.style.setProperty('--wager-controls-y', String((potOrigin[1] + potHeight / 2 - 832 * .4) / 1000));
    }
    const make = (tag, cls, parent) => {
      const e = doc.createElement(tag);
      e.className = cls;
      e.setAttribute('aria-hidden', 'true');
      parent.appendChild(e);
      return e;
    };
    const overlay = make('div', 'wager-bill-flight', nodes.scene),
      table = make('div', 'wager-bill-piles', nodes.activePot.firstElementChild),
      heldCash = createHeldCashRenderer({ document: doc });
    overlay.dataset.testid = 'wager-bill-flight';
    table.dataset.testid = 'wager-bill-piles';
    const pose = heldCash?.canvas;
    if (pose) {
      pose.className = 'wager-place-pose';
      pose.dataset.testid = 'wager-held-cash';
      pose.setAttribute('aria-hidden', 'true');
      pose.hidden = true;
      nodes.scene.appendChild(pose);
    }
    const invite = doc.createElement('img'),
      inviteAsset = { ready: false, failed: false };
    invite.className = 'wager-place-pose wager-pickup-invite';
    invite.dataset.testid = 'wager-pickup-invite';
    invite.alt = '';
    invite.draggable = false;
    invite.hidden = true;
    invite.setAttribute('aria-hidden', 'true');
    nodes.scene.appendChild(invite);
    invite.onload = () => {
      if (dead) return;
      inviteAsset.ready = true;
      inviteAsset.failed = false;
      schedule();
    };
    invite.onerror = () => {
      if (dead) return;
      inviteAsset.ready = false;
      inviteAsset.failed = true;
      schedule();
    };
    invite.src = PICKUP_INVITE_ASSET;
    let draft = [],
      ghosts = [],
      player = [],
      opponent = [],
      release = [],
      raf = null,
      dead = false,
      bankruptcy = null,
      pickup = null,
      stage = 'empty',
      draftUnits = 0,
      draftValid = false,
      drawnUnits = -1,
      activeId = '',
      lastDraftKey = '',
      layoutMetrics = null;
    const lastSound = new Map();
    function sound(kind) {
      const now = win.performance.now();
      if (dead || doc.visibilityState === 'hidden' || now - (lastSound.has(kind) ? lastSound.get(kind) : -Infinity) < 70) return;
      lastSound.set(kind, now);
      try {
        if (typeof onSound === 'function') onSound(kind);
      } catch (_error) {/* Presentation cannot affect a committed wager. */}
    }
    function paper(parent, owner) {
      const e = make('img', 'wager-paper', parent);
      // Keep the native-size surface out of view until its projection exists.
      e.style.visibility = 'hidden';
      e.src = BILL_ASSET;
      e.alt = '';
      e.draggable = false;
      e.dataset.owner = owner;
      return e;
    }
    function remove(list) {
      for (const item of list) (item.el || item).remove();
      list.length = 0;
    }
    function quadAt(x, y, w, h, angle = 0, tilt = 0) {
      const a = angle * Math.PI / 180,
        c = Math.cos(a),
        s = Math.sin(a);
      return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([u, v]) => {
        const depth = 1 + v / h * tilt;
        return [x + (u * c - v * s) / depth, y + (u * s + v * c) / depth];
      });
    }
    function blend(a, b, t, lift = 0) {
      return a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t - lift]);
    }
    function paint(el, quad, opacity = 1) {
      el.style.transform = projection.matrix3d(projection.homography([[0, 0], [BILL_TEXTURE_SIZE[0], 0], [...BILL_TEXTURE_SIZE], [0, BILL_TEXTURE_SIZE[1]]], quad));
      el.style.opacity = String(opacity);
      el.style.visibility = '';
    }
    function measureMetrics() {
      const panel = (win.ChessLayout ? win.ChessLayout.rect(nodes.scene) : nodes.scene.getBoundingClientRect()),
        scene = (win.ChessLayout ? win.ChessLayout.rect(nodes.scene) : nodes.scene.getBoundingClientRect()),
        stageBox = (win.ChessLayout ? win.ChessLayout.rect(nodes.stage) : nodes.stage.getBoundingClientRect());
      const scale = Math.max(scene.width / 1000, scene.height / 832);
      // Cash now shares the scene origin, below the native camera-world controls.
      // Crop its lower half at the scene edge.
      const heldLength = Math.max(190, Math.min(260, stageBox.width * .64)),
        fullFanLength = stageBox.width / (DRAFT_FAN_RIGHT_EDGE - DRAFT_FAN_LEFT_EDGE),
        cropBottom = stageBox.bottom - panel.top,
        cropHeight = `${Math.max(0, cropBottom)}px`;
      if (overlay.style.height !== cropHeight) overlay.style.height = cropHeight;
      layoutMetrics = {
        scale,
        centeredX: (scene.width - scale * 1000) / 2,
        baseY: scene.top - panel.top + (scene.height - scale * 832) * .4,
        // Draft placement must not feed back from the controls that follow its image.
        cx: stageBox.left + stageBox.width * .25 - panel.left,
        fullFanCenter: stageBox.left - panel.left - DRAFT_FAN_LEFT_EDGE * fullFanLength,
        fullFanLength,
        cropBottom,
        w: heldLength
      };
      return layoutMetrics;
    }
    function metrics() {
      const measured = layoutMetrics || measureMetrics(),
        verticalOffset = parseFloat(nodes.stage.style.getPropertyValue('--portrait-camera-vertical-offset')) || 0;
      return { ...measured, x: measured.centeredX, y: measured.baseY - verticalOffset };
    }
    function destination(index, owner) {
      const j = Math.min(index, 39),
        offset = owner === 'opponent' ? .1 : 0;
      return POT_WORLD_CORNERS.map(([x, z]) => model.project3D(camera, [x + offset, -.24 + j * .012 + (owner === 'opponent' ? .07 : 0), z + offset]).slice(0, 2));
    }
    function screenQuad(quad, m) {
      return quad.map(p => [m.x + p[0] * m.scale, m.y + p[1] * m.scale]);
    }
    function draftQuad(index, count, m, time = 0) {
      const opening = Math.min(1, (count - 1) * DRAFT_NOTE_ANGLE_STEP / DRAFT_FAN_MAX_ANGLE),
        fill = opening ** 2,
        length = m.w + (m.fullFanLength - m.w) * fill,
        cx = m.cx + (m.fullFanCenter - m.cx) * fill,
        cy = m.cropBottom - length * .08,
        f = fanLayout(count, index, length),
        bob = reduced.matches ? 0 : Math.sin(time / 720) * 1.7;
      return quadAt(cx + f.x, cy + f.y + bob, length, length / 2.12, f.angle - 88, .12);
    }
    function drawTable(units) {
      if (drawnUnits === units) return;
      remove(player);
      remove(opponent);
      drawnUnits = units;
      for (const owner of ['player', 'opponent']) for (let i = 0; i < visibleCount(units); i++) {
        const el = paper(table, owner),
          quad = destination(i, owner);
        paint(el, quad.map(p => [p[0] - potOrigin[0], p[1] - potOrigin[1]]));
        (owner === 'player' ? player : opponent).push(el);
      }
      table.dataset.units = String(units);
      table.dataset.compressed = String(visualBanknotes(units) > MAX_VISIBLE);
    }
    function schedule() {
      if (raf === null && !dead && doc.visibilityState !== 'hidden' && (bankruptcy || pickup || draft.length || ghosts.length)) raf = win.requestAnimationFrame(tick);
    }
    function draftSync(units, valid) {
      draftUnits = units;
      draftValid = valid;
      overlay.dataset.units = String(valid ? units : 0);
      overlay.dataset.compressed = String(visualBanknotes(units) > MAX_VISIBLE);
      const count = valid ? visibleCount(units) : 0,
        key = count + ':' + valid;
      if (key === lastDraftKey) return;
      const previousCount = draft.length;
      lastDraftKey = key;
      if (count === 0) {
        // An unselected amount has an empty hand immediately, including any
        // sheets still leaving from a rapid amount change.
        remove(draft);
        remove(ghosts);
        if (raf !== null) win.cancelAnimationFrame(raf);
        raf = null;
        stage = 'empty';
        overlay.dataset.phase = stage;
        if (previousCount > 0) sound('paperMove');
        return;
      }
      const now = win.performance.now(),
        m = metrics();
      // Retarget from the sampled current frame, including rapid +/- changes.
      for (const item of draft) {
        item.from = item.current;
        item.start = now;
      }
      while (draft.length > count) {
        const item = draft.pop();
        ghosts.push({
          ...item,
          from: item.current,
          start: now
        });
      }
      while (draft.length < count) {
        const el = paper(overlay, 'draft'),
          index = draft.length;
        const q = draftQuad(index, count, m, now).map(p => [p[0] + 14, p[1] + 120]);
        draft.push({
          el,
          from: q,
          current: q,
          start: now
        });
      }
      stage = count ? 'draft' : 'empty';
      if (count > previousCount) sound('paperSpawn');else if (count < previousCount) sound('paperMove');
      overlay.dataset.phase = stage;
      overlay.dataset.units = String(valid ? units : 0);
      overlay.dataset.compressed = String(visualBanknotes(units) > MAX_VISIBLE);
      schedule();
    }
    function restore() {
      nodes.potNotes.style.visibility = '';
      table.hidden = true;
    }
    function showPickupPose(opacity, units = 0, inviteOpacity = 0) {
      if (pose) {
        heldCash.render(units);
        pose.hidden = opacity <= 0;
        pose.style.opacity = String(opacity);
      }
      invite.hidden = inviteOpacity <= 0;
      invite.style.opacity = String(inviteOpacity);
      const visible = Math.max(opacity, inviteOpacity);
      nodes.scene.classList.toggle('wager-placing', visible > 0);
      nodes.scene.style.setProperty('--wager-pose-opacity', String(1 - visible));
    }
    function cancel() {
      bankruptcy = null;
      pickup = null;
      showPickupPose(0);
      remove(draft);
      remove(ghosts);
      remove(release);
      stage = 'empty';
      remove(player);
      remove(opponent);
      activeId = '';
      draftUnits = 0;
      draftValid = false;
      lastDraftKey = '';
      drawnUnits = -1;
      overlay.dataset.phase = stage;
      restore();
      if (raf !== null) win.cancelAnimationFrame(raf);
      raf = null;
    }

    function beginCollection({ id, units, mode }, onFinish) {
      if (dead || pickup || doc.visibilityState === 'hidden') return false;
      const count = visibleCount(units), now = win.performance.now(), m = metrics();
      if (!count) return false;
      if (mode === 'payment') {
        remove(player);
        remove(opponent);
        drawnUnits = 0;
        activeId = '';
        restore();
      }
      remove(ghosts);
      while (draft.length > count) draft.pop().el.remove();
      while (draft.length < count) draft.push({ el: paper(overlay, 'draft') });
      for (let i = 0; i < count; i++) {
        const item = draft[i];
        item.from = item.el.style.visibility === 'hidden' ? draftQuad(i, count, m, now) : item.current;
        item.el.dataset.owner = 'pickup';
        paint(item.el, item.from);
      }
      pickup = {
        id: String(id), units, mode, requestedAt: now, start: null,
        onFinish, gripped: false, reduced: reduced.matches
      };
      stage = 'loading';
      overlay.dataset.phase = stage;
      table.hidden = true;
      schedule();
      return true;
    }

    function beginPickup(match, onFinish) {
      return beginCollection({ id: match.id, units: match.wager, mode: 'wager' }, onFinish);
    }

    function beginPayment(units, onFinish) {
      if (!Number.isSafeInteger(units) || units <= 0 || typeof onFinish !== 'function') return false;
      return beginCollection({ id: `fetish-item-payment:${win.performance.now()}`, units, mode: 'payment' }, onFinish);
    }

    function finishPickup() {
      const finished = pickup;
      pickup = null;
      remove(draft);
      showPickupPose(0);
      draftUnits = 0;
      draftValid = false;
      lastDraftKey = '';
      stage = finished.mode === 'payment' ? 'paid' : 'matched';
      overlay.dataset.phase = stage;
      overlay.dataset.units = '0';
      overlay.dataset.compressed = 'false';
      if (finished.mode === 'payment') {
        restore();
        sound('paperMove');
      } else {
        table.hidden = false;
        sound('paperPlace');
      }
      finished.onFinish(finished.id);
    }

    function paintPickup(time, m) {
      const cashState = heldCash?.snapshot(),
        cashReady = Boolean(cashState?.ready),
        cashFailed = Boolean(cashState?.errors?.length),
        assetsReady = inviteAsset.ready && cashReady,
        assetsFailed = inviteAsset.failed || cashFailed,
        waited = Math.max(0, time - pickup.requestedAt);
      if (pickup.start === null) {
        if (!assetsReady && !assetsFailed && waited < ASSET_WAIT_MAX_MS) {
          stage = 'loading';
          overlay.dataset.phase = stage;
          schedule();
          return;
        }
        pickup.start = time;
      }
      const elapsed = Math.max(0, time - pickup.start);
      if (pickup.reduced) {
        if (elapsed < REDUCED_INVITE_MS && inviteAsset.ready) {
          stage = 'inviting';
          overlay.dataset.phase = stage;
          showPickupPose(0, 0, 1);
          schedule();
          return;
        }
        if (elapsed < REDUCED_INVITE_MS + REDUCED_GRIP_MS && cashReady) {
          stage = 'gripped';
          overlay.dataset.phase = stage;
          showPickupPose(1, pickup.units, 0);
          for (const item of draft) item.el.style.visibility = 'hidden';
          schedule();
          return;
        }
        finishPickup();
        return;
      }
      const inviteTime = inviteAsset.ready ? INVITE_MS : 0;
      if (elapsed < inviteTime) {
        stage = 'inviting';
        overlay.dataset.phase = stage;
        showPickupPose(0, 0, 1);
        schedule();
        return;
      }
      const collectElapsed = elapsed - inviteTime;
      const reach = Math.min(1, collectElapsed / REACH_MS);
      const place = Math.max(0, (collectElapsed - REACH_MS - GRIP_MS)
        / (pickup.mode === 'payment' ? PAYMENT_EXIT_MS : SET_DOWN_MS));
      if (place >= 1) { finishPickup(); return; }
      const holding = reach === 1 && place === 0;
      stage = holding ? 'gripped' : place > 0 ? 'setting-down' : 'receiving';
      overlay.dataset.phase = stage;
      if (reach === 1 && !pickup.gripped) { pickup.gripped = true; sound('paperMove'); }
      showPickupPose(cashReady ? Math.min(1, collectElapsed / 160) * (1 - place) : 0, holding ? pickup.units : 0, 0);
      const slide = reach * reach * (3 - 2 * reach), drop = place * place * (3 - 2 * place);
      for (let i = 0; i < draft.length; i++) {
        const item = draft[i], grip = screenQuad(heldBillQuad(i), m);
        if (holding) item.el.style.visibility = 'hidden';
        else if (place === 0) paint(item.el, blend(item.from, grip, slide));
        else if (pickup.mode === 'payment') item.el.style.visibility = 'hidden';
        else paint(item.el, blend(grip, screenQuad(destination(i, 'player'), m), drop, Math.sin(place * Math.PI) * 14));
      }
      schedule();
    }
    function finishBankruptcy() {
      if (!bankruptcy) return false;
      bankruptcy = null;
      remove(release);
      stage = 'bankrupted';
      overlay.dataset.phase = stage;
      sound('paperPlace');
      return true;
    }
    function beginBankruptcy(units) {
      if (dead || !Number.isSafeInteger(units) || units <= 0) return false;
      remove(release);
      const m = metrics(), now = win.performance.now(), count = visibleCount(units);
      for (const owner of ['player', 'opponent']) for (let index = 0; index < count; index++) {
        release.push({
          el: paper(overlay, 'bankruptcy-' + owner),
          from: screenQuad(destination(index, owner), m),
          target: screenQuad(heldBillQuad(index), m),
          start: now + (index % 8) * 10
        });
      }
      bankruptcy = { start: now, units };
      stage = 'bankruptcy';
      overlay.dataset.phase = stage;
      sound('paperMove');
      schedule();
      return true;
    }
    function sync({
      units,
      id,
      selecting,
      draft: amount,
      valid,
      settlement = false,
      reserving = false
    }) {
      if (dead) return;
      // Item purchases are a presentation-only collection. Ordinary money
      // refreshes must not cancel it or materialize a matched pot.
      if (pickup?.mode === 'payment') return;
      if (pickup && (String(id) !== pickup.id || units !== pickup.units)) cancel();
      if (units > 0) {
        activeId = String(id || '');
        drawTable(units);
        table.hidden = Boolean(pickup);
        nodes.potNotes.style.visibility = 'hidden';
      } else {
        drawTable(0);
        restore();
        activeId = '';
      }
      if (selecting) draftSync(amount, valid);
      else if (!bankruptcy && !pickup && !reserving) {
        remove(draft);
        remove(ghosts);
        draftUnits = 0;
        draftValid = false;
        lastDraftKey = '';
        stage = units > 0 ? 'matched' : 'empty';
        overlay.dataset.phase = stage;
        overlay.dataset.units = '0';
        overlay.dataset.compressed = 'false';
        if (raf !== null) win.cancelAnimationFrame(raf);
        raf = null;
      }
      table.dataset.settlement = String(settlement);
    }
    function tick(time) {
      raf = null;
      if (dead) return;
      const m = metrics();
      if (pickup) {
        try { paintPickup(time, m); }
        catch (error) {
          if (!pickup) throw error;
          finishPickup();
        }
        return;
      }
      if (bankruptcy) {
        let complete = true;
        for (const item of release) {
          const t = Math.min(1, Math.max(0, (time - item.start) / 680));
          const eased = 1 - Math.pow(1 - t, 3);
          paint(item.el, blend(item.from, item.target, eased, Math.sin(t * Math.PI) * 18), 1 - Math.max(0, (t - .82) / .18));
          if (t < 1) complete = false;
        }
        if (complete || time - bankruptcy.start >= 780) finishBankruptcy();
        else schedule();
        return;
      }
      for (let i = 0; i < draft.length; i++) {
        const item = draft[i],
          target = draftQuad(i, draft.length, m, time),
          t = reduced.matches ? 1 : Math.min(1, (time - item.start) / 320);
        item.current = blend(item.from, target, 1 - Math.pow(1 - t, 3));
        paint(item.el, item.current);
      }
      ghosts = ghosts.filter(item => {
        const t = reduced.matches ? 1 : Math.min(1, (time - item.start) / 240);
        paint(item.el, item.from.map(p => [p[0] + t * 12, p[1] + t * 105]), 1 - t);
        if (t === 1) {
          item.el.remove();
          return false;
        }
        return true;
      });
      if (ghosts.length || draft.some(item => time - item.start < 320) || draft.length && !reduced.matches) schedule();
    }
    function visibility() {
      if (doc.visibilityState === 'hidden') {
        if (raf !== null) win.cancelAnimationFrame(raf);
        raf = null;
        if (pickup) finishPickup();
        if (bankruptcy) finishBankruptcy();
      } else schedule();
    }
    function motionChanged() {
      if (reduced.matches && pickup) {
        if (raf !== null) win.cancelAnimationFrame(raf);
        raf = null;
        pickup.reduced = true;
        pickup.start = win.performance.now();
        showPickupPose(0);
        schedule();
      } else schedule();
    }
    const resize = new win.ResizeObserver(() => {
      if (!dead) {
        layoutMetrics = null;
        if (!pickup) {
          const now = win.performance.now();
          for (const item of draft) {
            item.from = item.current;
            item.start = now;
          }
        }
        schedule();
      }
    });
    resize.observe(nodes.stage);
    resize.observe(nodes.inputRow);
    doc.addEventListener('visibilitychange', visibility);
    reduced.addEventListener?.('change', motionChanged);
    return Object.freeze({
      beginBankruptcy,
      beginPayment,
      beginPickup,
      pickupFocus() {
        return pickup ? {
          id: `wager-pickup:${pickup.id}`,
          x: HELD_CASH_LAYOUT.x + HELD_CASH_LAYOUT.billWidth + 24,
          y: HELD_CASH_LAYOUT.y + HELD_CASH_LAYOUT.billHeight,
          rightInset: 14,
          durationMs: REACH_MS - 100,
          returnMs: 300
        } : null;
      },
      sync,
      cancel,
      snapshot: () => ({
        phase: stage,
        activeId,
        bankruptcyAnimating: !!bankruptcy,
        paymentAnimating: pickup?.mode === 'payment',
        units: pickup?.units || (drawnUnits > 0 ? drawnUnits : draftUnits),
        valid: draftValid,
        pickupReady: Boolean(heldCash?.snapshot().ready),
        pickupInviteReady: inviteAsset.ready,
        visibleDraft: draft.length,
        visiblePerSide: player.length,
        compressed: visualBanknotes(Math.max(pickup?.units || 0, draftUnits, drawnUnits)) > MAX_VISIBLE,
        framePending: raf !== null,
        landingQuad: destination(0, 'player')
      }),
      destroy() {
        if (dead) return;
        cancel();
        dead = true;
        resize.disconnect();
        doc.removeEventListener('visibilitychange', visibility);
        reduced.removeEventListener?.('change', motionChanged);
        heldCash?.destroy();
        pose?.remove();
        invite.onload = invite.onerror = null;
        invite.remove();
        nodes.scene.style.removeProperty('--wager-pose-opacity');
        overlay.remove();
        table.remove();
      }
    });
  }
  return Object.freeze({
    BILL_ASSET,
    BILL_TEXTURE_SIZE,
    POT_WORLD_CORNERS,
    POSE_ASSETS,
    PICKUP_INVITE_ASSET,
    HELD_CASH_LAYOUT,
    HELD_BILL_QUAD,
    heldBillPlacement,
    heldBillQuad,
    MAX_VISIBLE,
    visibleCount,
    fanLayout,
    createHeldCashRenderer,
    createController
  });
});
