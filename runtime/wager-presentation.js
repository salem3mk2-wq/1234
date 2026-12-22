(function attachWagerPresentation(root, factory) {
  "use strict";

  const progression = typeof module === "object" && module.exports
    ? require("./wager-progression.js") : root.ChessWagerProgression;
  const api = factory(progression);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessWagerPresentation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createWagerPresentationModule(progression) {
  "use strict";

  const SETTLEMENT_PHASES = Object.freeze(["take", "count", "show", "stack"]);
  const PHASE_DURATIONS_MS = Object.freeze({ take: 1500, count: 3000, show: 2000, stack: 1500 });
  const SETTLEMENT_COPY_EVENTS = Object.freeze({
    take: "settleTake", show: "settleShow"
  });
  const WAGER_COPY_DELAY_MS = 400;
  const SEDUCTION_FIRST_ADD_MS = 1000;
  const SEDUCTION_REPEAT_ADD_MS = 1250;
  // Pressing minus only holds her off for a moment; then she starts raising again (owner 2026-11-19).
  const SEDUCTION_COUNTER_PAUSE_MS = 2600;
  const WIN_HANDOFF_DURATIONS_MS = Object.freeze({ take: 500, count: 600, show: 1600, stack: 600 });
  const PHASE_DURATION_MS = 1500;
  const BANKRUPTCY_DIM_AT_MS = 650;
  const BANKRUPTCY_TAUNT_AT_MS = 800;
  const BANKRUPTCY_BUTTON_AT_MS = 1700;
  const BANKRUPTCY_READY_AT_MS = 2200;
  const CURRENCY_UNIT = progression.YUAN_PER_UNIT;
  const MIN_STAKE = progression.MIN_STAKE;
  const BANKNOTE_YUAN = 100;
  const WAGER_LARGE_STEP_YUAN = 1000;
  const WAGER_ADJUSTMENT_UNITS = BANKNOTE_YUAN / CURRENCY_UNIT;
  const STORAGE_FAILURE_PATTERN = /(?:error|fail|unavailable|corrupt|future|unsupported|denied|blocked|locked|conflict|overflow)/i;
  const COPY = Object.freeze({
    zh: Object.freeze({
      nextWager: "下一局下注", wagerAmount: "下注金額", rule: "離開或重新開局視為棄局", submit: "接受彩局", allIn: "梭哈",
      seductionRaise: "紫瑄 +{raise} · {amount}（按 − 減注）",
      recoveryCopy: "本輪資金已歸零。開始新一輪會重設資金與本輪紀錄。", recover: "開始新一輪",
      runOver: "Game Over・本輪結束", take: "收取本局賭金", count: "清點款項", show: "本局結算", stack: "收起款項",
      available: "可用 {amount}", historyCaption: "累積收款", bankrupt: "資金歸零", settlement: "本局結算",
      locked: "棋局已在另一個分頁開啟。關閉後重新載入。", unavailable: "無法使用瀏覽器儲存空間。",
      corrupt: "儲存資料損毀，無法開始棋局。", unsupported: "儲存版本較新，請更新遊戲後再試。", save: "無法儲存進度。",
      integer: "請輸入整數金額。", minimum: "最低下注額為 {amount}。餘額低於此金額時可全押。", step: "下注須為 {amount} 的整數倍。", maximum: "下注金額超過系統上限。",
      balanceLimit: "下注金額不能超過目前資金。", progressionMissing: "還在讀取進度，稍等一下。", tierMissing: "下注狀態讀不到，請重新整理。",
      wagerPending: "下注尚未完成，請再試一次。", gamePending: "棋局尚未準備完成，請再試一次。",
      wagerChanged: "下注狀態已變更，請重新確認。", wagerFailed: "下注失敗。", recoverPending: "重新籌資尚未完成，請再試一次。",
      serviceOpen: "她有話想對你說", serviceCancel: "下次吧", serviceMinimum: "此服務對局需要更高的下注額。",
      serviceSpeaker: "紫瑄", serviceAccept: "接受並開局", serviceAccepted: "說好了 · 下局押 {amount} 以上",
      serviceShort: "錢不夠（要 {amount}）", serviceRetract: "我反悔了", serviceItemPending: "已買了道具，這局先用掉",
      startupRefunded: "棋局啟動失敗，下注已退回。請再試一次。", startupUnsafe: "棋局啟動失敗，下注狀態無法安全回復。請重新載入。",
      refundFailed: "下注退款失敗，請重新載入。", recoverFailed: "重新籌資失敗。",
      won: "本局勝利，獲得 {amount}。", draw: "本局和局，退回 {amount}。", lost: "本局結算，支付 {amount}。"
    }),
    en: Object.freeze({
      nextWager: "Place the next wager", wagerAmount: "Wager", rule: "Leaving or restarting counts as a forfeit", submit: "Start match", allIn: "All in",
      seductionRaise: "Zixuan +{raise} · {amount} (press − to lower)",
      recoveryCopy: "This run is over. A new run resets your bankroll and run records.", recover: "Start a new run",
      runOver: "Game Over", take: "Collecting the stake", count: "Counting the money", show: "Match settlement", stack: "Putting the money away",
      available: "Available {amount}", historyCaption: "Cumulative winnings", bankrupt: "Bankroll empty", settlement: "Match settlement",
      locked: "This game is open in another tab. Close it, then reload.", unavailable: "Browser storage is unavailable.",
      corrupt: "The saved data is corrupt, so the match cannot start.", unsupported: "This save is from a newer version. Update the game and try again.", save: "Progress could not be saved.",
      integer: "Enter a whole-yuan amount.", minimum: "The minimum wager is {amount}. You can go all in with a smaller balance.", step: "Wager in multiples of {amount}.", maximum: "The wager exceeds the system limit.",
      balanceLimit: "The wager cannot exceed your bankroll.", progressionMissing: "Progression settings are not loaded.", tierMissing: "The wager tier could not be resolved.",
      wagerPending: "The wager was not completed. Try again.", gamePending: "The match is not ready. Try again.",
      wagerChanged: "The wager changed. Review it and try again.", wagerFailed: "The wager failed.", recoverPending: "Funding was not completed. Try again.",
      serviceOpen: "She wants a word with you", serviceCancel: "Not this time", serviceMinimum: "This service match requires a higher wager.",
      serviceSpeaker: "Zixuan", serviceAccept: "Accept and play", serviceAccepted: "Deal · bet at least {amount} next",
      serviceShort: "Not enough money ({amount})", serviceRetract: "I take it back", serviceItemPending: "Use your item first",
      startupRefunded: "The match failed to start. Your wager was refunded. Try again.", startupUnsafe: "The match failed to start and the wager state could not be restored safely. Reload the game.",
      refundFailed: "The wager refund failed. Reload the game.", recoverFailed: "Funding failed.",
      won: "Match won. Received {amount}.", draw: "Draw. Returned {amount}.", lost: "Match settled. Paid {amount}."
    })
  });

  // Her taunts while she leans in and the draft creeps up by itself (owner request 2026-11-19).
  const SEDUCTION_TAUNTS = Object.freeze({
    zh: Object.freeze({
      raise: Object.freeze(["手在抖嗎？"]),
      cap: Object.freeze(["全部都押上了？……乖，｜男人就該這樣。"]),
      counter: Object.freeze(["嘖，膽小鬼。"])
    }),
    en: Object.freeze({
      raise: Object.freeze(["Hands shaking?"]),
      cap: Object.freeze(["All of it? ...Good boy. That's right."]),
      counter: Object.freeze(["Tch, coward."])
    })
  });
  const SEDUCTION_TAUNT_EVERY = 3;

  function copy(locale, key, variables = {}) {
    const dictionary = String(locale || "").toLowerCase().startsWith("en") ? COPY.en : COPY.zh;
    return String(dictionary[key] || COPY.zh[key] || key).replace(/\{(\w+)\}/g, (_match, name) => String(variables[name] === undefined || variables[name] === null ? "" : variables[name]));
  }

  function requiredFunction(owner, name, group) {
    const value = owner && owner[name];
    if (typeof value !== "function") throw new TypeError(`wager presentation requires ${group}.${name}()`);
    return value;
  }

  function money(value) {
    const amount = Number.isFinite(Number(value)) ? Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(Number(value)))) : 0;
    return "¥" + String(BigInt(amount) * BigInt(CURRENCY_UNIT));
  }

  function visualBanknotes(units) {
    if (!Number.isSafeInteger(units) || units <= 0) return 0;
    return Math.ceil(units / (BANKNOTE_YUAN / CURRENCY_UNIT));
  }

  function banknoteCount(value) {
    const amount = Math.max(0, Math.floor(Number(value) || 0));
    return amount > 0 ? Math.min(12, Math.max(1, Math.ceil(Math.sqrt(amount)))) : 0;
  }

  // Illustrative stack height, scaled to the new single-match stakes.
  const LOSS_STACK_THRESHOLDS = Object.freeze([1, ...progression.tiers.map((tier) => tier.minWager), 1000]);
  const LOSS_STACK_ASSET = "content-assets/wager-money-v2/rmb-stack-used.webp";

  function lossStackLayout(value) {
    const number = Number(value);
    const amount = Number.isFinite(number) && number > 0
      ? Math.min(Number.MAX_SAFE_INTEGER, Math.floor(number)) : 0;
    const layers = LOSS_STACK_THRESHOLDS.filter((threshold) => amount >= threshold).length;
    return Object.freeze({ amount, layers, capped: amount >= LOSS_STACK_THRESHOLDS.at(-1) });
  }

  function normalizeWinner(value) {
    const winner = String(value || "").toLowerCase();
    if (winner === "red") return "player";
    if (winner === "black" || winner === "forfeit") return "opponent";
    if (winner === "draw") return "draw";
    return "";
  }

  function resultIdentity(result) {
    return String(result && (result.matchId || result.id) || "");
  }

  function settlementCopyEvent(result) {
    const outcome = normalizeWinner(result && result.winner);
    if (outcome === "opponent") return String(result && result.winner) === "forfeit" ? "forfeit" : "win";
    return outcome === "player" ? "loss" : "";
  }

  function settlementCopyKey(result, event) {
    return `${resultIdentity(result)}:${event}`;
  }

  function bankruptcyCopyKey(result, snapshot) {
    return `${resultIdentity(result)}:bankruptcy:${Number(snapshot && snapshot.bailouts) || 0}`;
  }

  function saveFailure(snapshot, locale) {
    const status = snapshot && snapshot.saveStatus;
    if (status && typeof status === "object" && status.ok === false) {
      return saveFailure({ saveStatus: status.error || status.reason }, locale) || copy(locale, "save");
    }
    const label = typeof status === "string" ? status : "";
    if (/(?:locked|conflict|stale-revision)/i.test(label)) return copy(locale, "locked");
    if (/corrupt/i.test(label)) return copy(locale, "corrupt");
    if (/(?:unsupported|future)/i.test(label)) return copy(locale, "unsupported");
    if (/unavailable/i.test(label)) return copy(locale, "unavailable");
    return STORAGE_FAILURE_PATTERN.test(label) ? copy(locale, "save") : "";
  }

  function validateWager(value, balance, maxStake = progression.MAX_STAKE, locale) {
    const wager = Number(value);
    const available = Math.max(0, Math.floor(Number(balance) || 0));
    const ceiling = Number.isSafeInteger(maxStake) && maxStake > 0 ? maxStake : progression.MAX_STAKE;
    if (!Number.isSafeInteger(wager)) return { ok: false, error: copy(locale, "integer") };
    if (wager < CURRENCY_UNIT) return { ok: false, error: copy(locale, "minimum", { amount: money(MIN_STAKE) }) };
    if (wager % CURRENCY_UNIT !== 0) return { ok: false, error: copy(locale, "step", { amount: money(1) }) };
    const units = wager / CURRENCY_UNIT;
    if (units > ceiling) return { ok: false, error: copy(locale, "maximum") };
    if (units > available) return { ok: false, error: copy(locale, "balanceLimit") };
    if (units < MIN_STAKE && units !== available) {
      return { ok: false, error: copy(locale, "minimum", { amount: money(MIN_STAKE) }) };
    }
    return { ok: true, wager: units };
  }

  function resultText(result, locale) {
    const outcome = normalizeWinner(result && result.winner);
    const wager = Math.max(0, Math.floor(Number(result && result.wager) || 0));
    const payout = Math.max(0, Math.floor(Number(result && result.payout) || 0));
    if (outcome === "player") return copy(locale, "won", { amount: money(payout) });
    if (outcome === "draw") return copy(locale, "draw", { amount: money(payout || wager) });
    return copy(locale, "lost", { amount: money(wager) });
  }

  function createController(options = {}) {
    const documentLike = options.document;
    if (!documentLike || typeof documentLike.createElement !== "function") {
      throw new TypeError("wager presentation requires document");
    }
    const economy = options.economy || {};
    const snapshotEconomy = requiredFunction(economy, "snapshot", "economy");
    const beginWager = requiredFunction(economy, "begin", "economy");
    const settleWager = requiredFunction(economy, "settle", "economy");
    const abortWagerStart = typeof economy.abortStart === "function"
      ? economy.abortStart.bind(economy) : (matchId) => settleWager("draw", matchId);
    const startNewRun = typeof economy.startNewRun === "function"
      ? economy.startNewRun.bind(economy) : requiredFunction(economy, "recover", "economy");
    const beginDeclaration = typeof economy.beginDeclaration === "function" ? economy.beginDeclaration.bind(economy) : null;
    const updateDeclaration = typeof economy.updateDeclaration === "function" ? economy.updateDeclaration.bind(economy) : null;
    const getState = requiredFunction(options, "getState", "options");
    const isCampaign = requiredFunction(options, "isCampaign", "options");
    const onStart = requiredFunction(options, "onStart", "options");
    const onPause = requiredFunction(options, "onPause", "options");
    const onResume = requiredFunction(options, "onResume", "options");
    const onForfeit = requiredFunction(options, "onForfeit", "options");
    const onAbort = options.onAbort === undefined ? function noopAbort() {} : requiredFunction(options, "onAbort", "options");
    const onCopyEvent = options.onCopyEvent === undefined
      ? function noopCopyEvent() { return { played: false }; }
      : requiredFunction(options, "onCopyEvent", "options");
    const hasSettlementCopy = typeof options.hasSettlementCopy === "function" ? options.hasSettlementCopy : () => false;
    const onClearCopy = typeof options.onClearCopy === "function" ? options.onClearCopy : () => {};
    const onCameraView = options.onCameraView === undefined
      ? function noopCameraView() {}
      : requiredFunction(options, "onCameraView", "options");
    const onNewRun = typeof options.onNewRun === "function" ? options.onNewRun : function noopNewRun() {};
    const canFinishSettlement = typeof options.canFinishSettlement === "function" ? options.canFinishSettlement : () => true;
    const shouldResumeSettlement = typeof options.shouldResumeSettlement === "function" ? options.shouldResumeSettlement : () => false;
    const canStartSettlement = typeof options.canStartSettlement === "function" ? options.canStartSettlement : () => true;
    const onOpenFetishItemShop = typeof options.onOpenFetishItemShop === "function" ? options.onOpenFetishItemShop : null;
    const canOpenFetishItemShop = typeof options.canOpenFetishItemShop === "function" ? options.canOpenFetishItemShop : () => true;
    const isFetishItemShopOpen = typeof options.isFetishItemShopOpen === "function" ? options.isFetishItemShopOpen : () => false;
    const selectService = typeof economy.selectService === "function" ? economy.selectService.bind(economy)
      : typeof economy.setPendingService === "function" ? economy.setPendingService.bind(economy) : null;
    const cancelService = typeof economy.cancelPendingService === "function" ? economy.cancelPendingService.bind(economy)
      : typeof economy.cancelService === "function" ? economy.cancelService.bind(economy)
      : typeof economy.clearPendingService === "function" ? economy.clearPendingService.bind(economy) : null;
    const emitSound = typeof options.onSound === "function" ? options.onSound : function noopSound() {};
    const onSeductionTaunt = typeof options.onSeductionTaunt === "function" ? options.onSeductionTaunt : null;
    // Her service invitation is shown on the portrait (the body part is the accept button), never as a menu.
    const onServiceInvite = typeof options.onServiceInvite === "function" ? options.onServiceInvite : null;
    const onTrueEndLine = typeof options.onTrueEndLine === "function" ? options.onTrueEndLine : null;
    const onTrueEndRiding = typeof options.onTrueEndRiding === "function" ? options.onTrueEndRiding : null;
    const canSkipTrueEndClimax = typeof options.canSkipTrueEndClimax === "function" ? options.canSkipTrueEndClimax : () => true;
    const onTrueEndDecline = typeof options.onTrueEndDecline === "function" ? options.onTrueEndDecline : null;
    let seductionTauntCount = 0;
    const view = documentLike.defaultView || (typeof globalThis !== "undefined" ? globalThis : null);
    const setTimer = view && typeof view.setTimeout === "function" ? view.setTimeout.bind(view) : setTimeout;
    const clearTimer = view && typeof view.clearTimeout === "function" ? view.clearTimeout.bind(view) : clearTimeout;

    const holdNow = () => view && view.performance ? view.performance.now() : Date.now();
    let wagerHold = null;
    let holdTimer = null;
    let holdDisabledObserver = null;
    let lastHoldSound = -Infinity;
    function holdBillSound(kind) {
      if (wagerHold) {
        const now = holdNow();
        if (now - lastHoldSound < 100) return;
        lastHoldSound = now;
      }
      emitSound(kind);
    }

    let controlsGeometryFrame = null;
    let nodes = null;
    let bills = null;
    let handoff = null;
    let opponentWinPose = null;
    let bankruptcyTaunt = null;
    let defeatDeclaration = null;
    let endingView = null;
    let anticipation = null;
    let tableMoneyProjection = null;
    let mindPressure = null;
    let wagerStep = 0;
    let submitting = false;
    let editingAmount = false;
    let draftVisible = false;
    let draftAmount = "0";
    let inputSession = 0;
    let previewTier = 0;
    let previewTimer = null;
    let seductionTimer = null;
    let seductionAdds = 0;
    let seductionCountered = false;
    let seductionResumeTimer = null;
    const previewedTiers = new Set();
    let initialized = false;
    let destroyed = false;
    let paused = false;
    let entryOpen = false;
    let phase = "idle";
    let generation = 0;
    let timer = null;
    let bankruptcyTimers = [];
    let newRunTransition = null;
    let phaseIndex = -1;
    let seenResultId = "";
    let activeResult = null;
    let settlementCopyLocale = "";
    let forfeitedActiveId = "";
    let abortBlockedMatchId = "";
    let abortBlockedMessage = "";
    let cameraView = "";
    let fetishItemPayment = null;
    let fetishItemPaymentSequence = 0;
    let serviceInviteKey = "";
    let trueEndInviteBeat = null;
    let trueEndBeatTimer = null;
    let trueEndAcceptMatchId = "";
    let trueEndClimaxTimer = null;
    let trueEndExitTimer = null;
    let trueEndExiting = false;
    let trueEndDocClickHandler = null;
    const dispatchedCopyKeys = new Set();
    let characterCopyState = {
      played: false,
      id: "",
      event: "",
      text: "",
      key: "",
      matchId: "",
      tierId: "",
      locale: ""
    };

    function locale() {
      let state;
      try {
        state = getState();
      } catch (_error) {
        state = null;
      }
      return state && state.locale || documentLike.documentElement && documentLike.documentElement.lang || "zh-Hant";
    }

    function progressionModule() {
      return view && view.ChessWagerProgression
        || (typeof globalThis !== "undefined" && globalThis.ChessWagerProgression);
    }

    function wagerCeiling() {
      const value = Number(progressionModule()?.MAX_STAKE);
      return Number.isSafeInteger(value) && value > 0 ? value : progression.MAX_STAKE;
    }

    function readSnapshot() {
      const value = snapshotEconomy();
      return value && typeof value === "object" ? value : {};
    }

    function setText(node, value) {
      if (node) node.textContent = String(value);
    }

    function setHidden(node, hidden) {
      if (node) node.hidden = Boolean(hidden);
    }

    function make(tag, className, attrs = {}) {
      const node = documentLike.createElement(tag);
      if (className) node.className = className;
      Object.keys(attrs).forEach((name) => {
        const value = attrs[name];
        if (name === "text") node.textContent = String(value);
        else if (name in node && typeof value !== "object") node[name] = value;
        else node.setAttribute(name, String(value));
      });
      return node;
    }

    function createStack(className, label) {
      const stack = make("div", className, { "aria-hidden": "true" });
      stack.dataset.stackLabel = label;
      return stack;
    }

    function setWagerMode(active) {
      if (!documentLike.body || !documentLike.body.dataset) return;
      if (active) documentLike.body.dataset.wagerMode = "1";
      else { delete documentLike.body.dataset.wagerMode; delete documentLike.body.dataset.wagerBoardLocked; }
    }

    function ensureDOM() {
      if (nodes || destroyed) return nodes;
      const scene = documentLike.querySelector('[data-testid="hostess-scene"]');
      if (!scene) throw new Error("wager presentation requires the hostess scene");
      const stage = documentLike.querySelector('[data-testid="hostess-stage"]') || scene.parentElement;
      if (!stage) throw new Error("wager presentation requires the hostess stage");
      const cameraWorld = documentLike.querySelector('[data-testid="portrait-camera-world"]') || stage;
      const cameraEnabled = cameraWorld !== stage;
      const hostPanel = cameraEnabled ? stage.parentElement : stage;
      if (!hostPanel) throw new Error("wager presentation requires the host panel");
      if (cameraEnabled && hostPanel.classList && !hostPanel.classList.contains("host-panel")) {
        throw new Error("wager presentation requires the camera stage to be a direct host-panel child");
      }

      const tableMoney = make("div", "wager-table-money", {
        "aria-hidden": "true", "data-testid": "wager-table-money"
      });
      const activePot = make("div", "wager-active-pot", { "data-testid": "wager-active-pot" });
      const potPlane = make("div", "wager-active-pot-plane");
      const potNotes = createStack("wager-active-pot-notes", "pot");
      potPlane.appendChild(potNotes);
      activePot.appendChild(potPlane);
      const opponentStack = createStack("wager-banknote-stack wager-banknote-stack-opponent", "history");
      const historyCaption = make("span", "wager-stack-caption wager-visually-hidden", { text: copy(locale(), "historyCaption") });
      tableMoney.appendChild(activePot);
      // Table props share the scene's camera transform and sit behind the
      // character slot, so a larger stack can never paint over her arms.
      const tableHistory = make("div", "wager-table-history", { "aria-hidden": "true" });
      tableHistory.append(opponentStack, historyCaption);
      scene.appendChild(tableHistory);
      scene.appendChild(tableMoney);

      const winningsHover = make("div", "wager-winnings-hover", { hidden: true, "data-testid": "wager-winnings-hover" });
      const winningsAmount = make("output", "wager-winnings-amount", { "data-testid": "wager-winnings-amount" });
      winningsHover.appendChild(winningsAmount);
      cameraWorld.appendChild(winningsHover);
      const dock = make("section", "wager-dock", {
        hidden: true, role: "region", "aria-label": copy(locale(), "nextWager"), "data-testid": "wager-entry"
      });
      const result = make("p", "wager-result wager-visually-hidden", { role: "status", hidden: true, "data-testid": "wager-last-result" });
      const portraitControls = make("div", "wager-portrait-controls", { hidden: true, "data-testid": "wager-portrait-controls" });
      const activeStake = make("output", "wager-active-stake", { hidden: true, "data-testid": "wager-active-stake" });
      const dockBalance = make("output", "wager-dock-balance", { "data-testid": "wager-dock-balance" });
      const balanceCurrency = make("span", "wager-balance-currency", { text: "¥", "aria-hidden": "true" });
      const balanceNumber = make("span", "wager-balance-number");
      const balanceValue = make("span", "wager-balance-value");
      balanceValue.append(balanceCurrency, balanceNumber);
      dockBalance.append(balanceValue);
      const surrender = make("button", "wager-surrender", { type: "button", hidden: true, "data-testid": "wager-surrender" });
      surrender.innerHTML = '<img class="foil-icon" src="content-assets/ui-icons-v1/flag.png" width="192" height="192" alt="" aria-hidden="true" draggable="false">';
      const form = make("form", "wager-form");
      form.noValidate = true;
      const meta = make("div", "wager-meta wager-visually-hidden", { id: "wager-meta" });
      const balanceLabel = make("span", "wager-balance", { "data-testid": "wager-balance" });
      const rule = make("span", "wager-rule", { text: "離開或重新開局視為棄局" });
      meta.append(balanceLabel, rule);
      const label = make("label", "wager-input-label wager-visually-hidden", { for: "wager-amount", text: "下注金額" });
      const inputRow = make("div", "wager-input-row");
      const currency = make("span", "wager-currency", { text: "¥", "aria-hidden": "true" });
      const input = make("input", "wager-input", {
        id: "wager-amount", name: "wager", type: "number", inputMode: "numeric",
        min: "0", step: String(CURRENCY_UNIT), required: true, autocomplete: "off", spellcheck: false,
        "aria-describedby": "wager-meta wager-error", "aria-invalid": "false", "data-testid": "wager-input"
      });
      input.setAttribute("autocorrect", "off");
      input.setAttribute("autocapitalize", "off");
      const submit = make("button", "wager-submit", {
        type: "submit", "aria-label": copy(locale(), "submit"), title: copy(locale(), "submit"),
        "data-testid": "wager-submit"
      });
      const shopTrigger = make("button", "wager-shop-trigger", {
        type: "button", hidden: true, "aria-haspopup": "dialog", "aria-controls": "fetish-item-shop",
        "data-testid": "fetish-item-shop-trigger"
      });
      shopTrigger.innerHTML = '<img class="foil-icon" src="content-assets/ui-icons-v1/bra.png" width="192" height="192" alt="" aria-hidden="true" draggable="false">';
      const shimeiTrigger = make("button", "wager-shop-trigger wager-shimei-trigger", {
        type: "button", hidden: true, "aria-haspopup": "dialog", "aria-controls": "shimei-panel",
        "data-testid": "shimei-trigger"
      });
      shimeiTrigger.innerHTML = '<img class="foil-icon" src="content-assets/ui-icons-v1/badge.png" width="192" height="192" alt="" aria-hidden="true" draggable="false">';
      const decrease = make("button", "wager-adjust wager-decrease", { type: "button", text: "−", "data-testid": "wager-decrease" });
      decrease.textContent = "";
      decrease.innerHTML = '<img class="foil-icon" src="content-assets/ui-icons-v1/minus.png" width="192" height="192" alt="" aria-hidden="true" draggable="false">';
      const increase = make("button", "wager-adjust wager-increase", { type: "button", text: "+", "data-testid": "wager-increase" });
      increase.textContent = "";
      increase.innerHTML = '<img class="foil-icon" src="content-assets/ui-icons-v1/plus.png" width="192" height="192" alt="" aria-hidden="true" draggable="false">';
      const seductionAnnouncement = make("span", "wager-raise-notice", {
        role: "status", "aria-live": "polite", "data-testid": "wager-raise-notice"
      });
      const amountCell = make("span", "wager-amount-cell");
      const amountDisplay = make("span", "wager-amount-display", { "aria-hidden": "true" });
      amountCell.append(currency, input, amountDisplay);
      inputRow.append(decrease, amountCell, increase, seductionAnnouncement);
      const error = make("p", "wager-error", {
        id: "wager-error", role: "status", "aria-live": "polite", "data-testid": "wager-error"
      });
      const allIn = make("button", "wager-submit wager-all-in", { type: "button", "data-testid": "wager-all-in" });
      allIn.innerHTML = '<svg class="wager-all-in-icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m19 8 4-4 4 4m-8 4 4-4 4 4" fill="none"/><path d="m5 19-2 5 19 5 3-6M5 16l-2 5 19 5 3-6" fill="#9e7b43"/><path d="m6 12 20 5-3 7-20-5Z" fill="#d8ad73"/><path d="m8 15 14 3-1 3-14-3Z" fill="#553440"/><path d="m14 16-1 3" fill="none"/></g></svg>';
      form.append(meta, label, inputRow, allIn, submit);
      portraitControls.appendChild(form);
      // The label inherits every table/pot hide, camera transform and settlement fade.
      activePot.appendChild(activeStake);
      // Render the empty pile independently of the submit icon and control width.
      const emptyPile = make("img", "wager-empty-pile", { src: "content-assets/ui-icons-v1/banknotes.png", alt: "", "aria-hidden": "true" });
      stage.appendChild(emptyPile);
      hostPanel.appendChild(portraitControls);

      const recovery = make("div", "wager-recovery", { hidden: true });
      const recoveryText = make("p", "wager-recovery-copy wager-visually-hidden");
      const recover = make("button", "wager-recover", { type: "button", "data-testid": "wager-new-run" });
      const recoverLabel = make("span", "wager-visually-hidden");
      recover.append(make("img", "wager-action-icon", {
        src: "content-assets/ui-icons-v1/restart.png", alt: "", width: 24, height: 24, draggable: false
      }), recoverLabel);
      recovery.append(recoveryText, recover);
      dock.append(dockBalance, surrender, shopTrigger, shimeiTrigger, result, recovery, error);
      const settlementScene = make("section", "wager-settlement-scene", {
        hidden: true, role: "status", "aria-live": "polite", "data-testid": "wager-settlement-scene"
      });
      const settlementTitle = make("h2", "wager-settlement-title");
      const settlementNotes = make("div", "wager-settlement-notes", { "aria-hidden": "true" });
      for (let index = 0; index < 5; index += 1) {
        const note = make("span", "wager-placeholder-note", { text: "¥" });
        note.style.setProperty("--note-index", String(index));
        settlementNotes.appendChild(note);
      }
      const settlementAmount = make("strong", "wager-settlement-amount");
      settlementScene.append(settlementTitle, settlementNotes, settlementAmount);
      hostPanel.appendChild(settlementScene);
      hostPanel.appendChild(dock);
      nodes = {
        scene, stage, hostPanel, emptyPile, cameraWorld, cameraEnabled, winningsHover, winningsAmount, tableMoney, tableHistory, activePot, potNotes, opponentStack, historyCaption, portraitControls, activeStake, dockBalance, balanceNumber, balanceValue, surrender,
        dock, balanceLabel, result, form, meta, label, input, inputRow, amountDisplay, allIn,
        rule, error, submit, shopTrigger, shimeiTrigger,
        decrease, increase, recovery, recoveryText, recover, recoverLabel, seductionAnnouncement,
        settlementScene, settlementTitle, settlementAmount
      };
      bills = view?.ChessWagerBills?.createController({ document: documentLike, nodes, onSound: holdBillSound }) || null;
      handoff = view?.ChessWagerHandoff?.createController({ document: documentLike, nodes, onSound: options.onSound }) || null;
      opponentWinPose = view?.ChessWagerOpponentWin?.createController({ document: documentLike, nodes, onSound: options.onSound, onReady: renderSettlementScene }) || null;
      bankruptcyTaunt = view?.ChessWagerBankruptcyTaunt?.createController({
        document: documentLike, stage, onKneel: () => emitSound("bankruptcyKneel"), onStomp: () => {
          emitSound("bankruptcyStomp");
          defeatDeclaration?.handleStomp({ reducedMotion: prefersReducedMotion() });
        },
        splitDialogue: options.splitPortraitDialogue
      }) || null;
      endingView = view?.ChessPacingEndings?.createView({
        document: documentLike, stage, getLocale: locale, onSound: emitSound,
        onAdvance: skip => {
          const saved = economy.advanceEnding(skip);
          if (!saved.ok) {
            endingView.error(isEnglishLocale() ? "Progress could not be saved. Reload and try again." : "無法儲存進度，請重新載入後再試。");
            return;
          }
          endingView.error("");
          refreshEnding();
        },
        onContinue: continueEnding
      }) || null;
      defeatDeclaration = beginDeclaration && updateDeclaration && view?.ChessDefeatDeclaration?.createController({
        document: documentLike, stage, getLocale: locale, splitDialogue: options.splitPortraitDialogue, onSound: emitSound,
        onProgress: progress => updateDeclaration(progress),
        onAdvanceBeat: beat => beat === "kneel" ? bankruptcyTaunt?.kneel({ wait: true }) : bankruptcyTaunt?.advance(),
        onSequenceComplete: (phase) => {
          if (phase === "knelt") bankruptcyTaunt?.restoreKneel();
          else if (phase === "finale") bankruptcyTaunt?.restoreFinal();
          else bankruptcyTaunt?.showLegs();
        },
        onComplete: () => {
          const current = readSnapshot();
          const failure = saveFailure(current, locale());
          startEnding("bad");
          setHidden(nodes.recovery, true);
          nodes.recover.disabled = Boolean(failure);
          nodes.dock.dataset.bankruptcyBeat = "ready";
          if (documentLike.body?.dataset) documentLike.body.dataset.bankruptcyBeat = "ready";
          setText(nodes.error, failure);
        }
      }) || null;
      anticipation = view?.ChessWagerAnticipation?.createController({
        document: documentLike, nodes, onSeduceStateChange: () => syncBills()
      }) || null;
      tableMoneyProjection = view?.ChessWagerTableMoney?.createController({ document: documentLike, nodes }) || null;
      mindPressure = view?.ChessWagerPressure?.createController({ document: documentLike, nodes, onSound: options.onSound }) || null;

      function trackControlGeometry() {
        if (destroyed) return;
        syncControlGeometry();
        controlsGeometryFrame = view?.requestAnimationFrame?.(trackControlGeometry);
      }
      trackControlGeometry();
      form.addEventListener("submit", handleSubmit);
      allIn.addEventListener("click", () => {
        const snapshot = readSnapshot();
        renderAmountMode(snapshot);
        if (allIn.disabled || nodes.portraitControls.hidden) return;
        stopWagerHold();
        stopSeductionTimer();
        editingAmount = false;
        draftVisible = true;
        draftAmount = String(Math.min(wagerCeiling(), Math.max(0, Math.floor(Number(snapshot.balance) || 0))) * CURRENCY_UNIT);
        input.value = draftAmount;
        clearInputError();
        queueWagerPreview();
        renderAmountMode(snapshot);
      });
      input.addEventListener("focus", enterAmountEditing);
      input.addEventListener("input", () => {
        if (isFetishItemShopOpen()) return;
        if (phase === "wagering") {
          stopSeductionTimer();
          setText(seductionAnnouncement, "");
          editingAmount = true;
          draftVisible = true;
          draftAmount = String(input.value);
          renderAmountMode(readSnapshot());
          queueWagerPreview();
        }
        clearInputError();
        renderAmountMode(readSnapshot());
      });
      input.addEventListener("keydown", event => {
        if (isFetishItemShopOpen()) return;
        if (event.key === "ArrowUp" || event.key === "ArrowDown") {
          event.preventDefault();
          adjustWager(event.key === "ArrowUp" ? 1 : -1, { largeStep: event.ctrlKey });
        } else if (event.key === "Escape") {
          event.preventDefault();
          resetWagerSeduction();
          cancelWagerPreview(true);
          draftVisible = false;
          input.value = "0";
          draftAmount = "0";
          input.setAttribute("aria-invalid", "false");
          setText(nodes.error, "");
          leaveAmountEditing();
          input.blur?.();
        }
      });
      documentLike.addEventListener?.("visibilitychange", syncSeductionVisibility);
      form.addEventListener("focusout", event => { let target = event.relatedTarget; while (target) { if (target === form) return; target = target.parentElement; } if (nodes.input.getAttribute("aria-invalid") !== "true") leaveAmountEditing(); });
      bindWagerHold(decrease, -1);
      bindWagerHold(increase, 1);
      view?.addEventListener?.("blur", stopWagerHold);
      documentLike.addEventListener?.("visibilitychange", stopHiddenWagerHold);
      if (view?.MutationObserver) {
        holdDisabledObserver = new view.MutationObserver(() => {
          if (wagerHold && !canHoldWager(wagerHold.button)) stopWagerHold();
        });
        for (const control of [decrease, increase, input]) {
          holdDisabledObserver.observe(control, { attributes: true, attributeFilter: ["disabled"] });
        }
      }
      surrender.addEventListener("click", () => { if (!surrender.hidden && !surrender.disabled) options.onSurrender?.(); });
      shopTrigger.addEventListener("click", () => openFetishItemShop());
      shimeiTrigger.addEventListener("click", () => {
        refreshFetishItemShopTrigger();
        if (!shimeiTrigger.hidden && !shimeiTrigger.disabled) options.onOpenShimei?.(shimeiTrigger);
      });
      recover.addEventListener("click", handleRecover);
      stage.addEventListener("click", (event) => {
        if (handleTrueEndPortraitClick(event)) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      }, true);
      trueEndDocClickHandler = (event) => {
        if (destroyed || phase !== "true-end-climax") return;
        const target = event && event.target;
        if (target && target.closest && target.closest(".qa-panel, .qa-toggle")) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        advanceTrueEndClimax(false);
      };
      documentLike.addEventListener?.("click", trueEndDocClickHandler, true);
      setWagerMode(true);
      applyLocale();
      return nodes;
    }

    function requestCameraView(nextView, force = false) {
      const viewName = ["left", "center", "right"].includes(nextView) ? nextView : "center";
      if (cameraView === viewName && !force) return false;
      cameraView = viewName;
      if (nodes) nodes.dock.dataset.cameraView = viewName;
      try {
        onCameraView(viewName, { durationMs: 550, easeOut: true });
      } catch (_error) {
        // Optional camera presentation must never affect wager state.
      }
      return true;
    }

    function isEnglishLocale() {
      return String(locale() || "").toLowerCase().startsWith("en");
    }

    function copyLanguage() {
      return isEnglishLocale() ? "en" : "zh-TW";
    }

    function clearCharacterCopy() {
      characterCopyState = {
        played: false,
        id: "",
        event: "",
        text: "",
        key: "",
        matchId: "",
        tierId: "",
        locale: ""
      };
    }

    function dispatchCharacterCopy(event, context) {
      const key = String(context && context.key || `${event}:${context && context.matchId || "unknown"}`);
      if (event !== "betThreshold") {
        if (dispatchedCopyKeys.has(key)) return { played: false, reason: "duplicate" };
        dispatchedCopyKeys.add(key);
      }
      const payload = Object.freeze({ ...(context || {}), key });
      let selected;
      try {
        selected = onCopyEvent(event, payload);
      } catch (_error) {
        return { played: false, reason: "callback-error" };
      }
      if (!selected || selected.played !== true || typeof selected.id !== "string" || !selected.id
        || typeof selected.text !== "string" || !selected.text) {
        return selected && typeof selected === "object" ? selected : { played: false, reason: "not-played" };
      }
      characterCopyState = {
        played: true,
        id: selected.id,
        event,
        text: selected.text,
        key,
        matchId: String(payload.matchId || ""),
        tierId: String(payload.tierId || ""),
        locale: selected.locale === "en" ? "en" : "zh-TW"
      };
      return selected;
    }

    function releaseCharacterCopy(event) {
      if (characterCopyState.event !== event) return;
      onClearCopy(characterCopyState.text);
      clearCharacterCopy();
    }

    function copyContext(source, snapshot, key, extra = {}) {
      return {
        matchId: String(source && (source.matchId || source.id) || ""),
        tierId: String(source && source.tierId || ""),
        wager: Math.max(0, Math.floor(Number(source && source.wager) || 0)),
        balance: Math.max(0, Math.floor(Number(snapshot && snapshot.balance) || 0)),
        opponentWinnings: Math.max(0, Math.floor(Number(snapshot && snapshot.opponentWinnings) || 0)),
        ...extra,
        key
      };
    }

    function applyLocale() {
      if (!nodes) return;
      const current = locale();
      bankruptcyTaunt?.setLocale(current);
      nodes.dock.setAttribute("aria-label", phase === "bankrupt"
        ? copy(current, "bankrupt")
        : SETTLEMENT_PHASES.includes(phase) ? copy(current, "settlement") : copy(current, "nextWager"));
      setText(nodes.label, copy(current, "wagerAmount"));
      setText(nodes.rule, copy(current, "rule"));
      setText(nodes.historyCaption, copy(current, "historyCaption"));
      const betLabel = isEnglishLocale() ? "Bet" : "押注";
      nodes.submit.innerHTML = '<img class="foil-icon" src="content-assets/ui-icons-v1/banknotes.png" width="192" height="192" alt="" aria-hidden="true" draggable="false">';
      nodes.submit.setAttribute("aria-label", betLabel);
      nodes.submit.setAttribute("title", betLabel);
      const surrenderLabel = options.translate?.("button.surrender") || (isEnglishLocale() ? "Surrender" : "投降");
      nodes.surrender.setAttribute("aria-label", surrenderLabel);
      nodes.surrender.setAttribute("title", surrenderLabel);
      const english = String(current).toLowerCase().startsWith("en");
      for (const [node, text] of [
        [nodes.decrease, english ? `Decrease wager by ¥${BANKNOTE_YUAN} (hold Ctrl for ¥${WAGER_LARGE_STEP_YUAN})`
          : `下注減少 ${BANKNOTE_YUAN} 元（按住 Ctrl 減少 ${WAGER_LARGE_STEP_YUAN} 元）`],
        [nodes.increase, english ? `Increase wager by ¥${BANKNOTE_YUAN} (hold Ctrl for ¥${WAGER_LARGE_STEP_YUAN})`
          : `下注增加 ${BANKNOTE_YUAN} 元（按住 Ctrl 增加 ${WAGER_LARGE_STEP_YUAN} 元）`]
      ]) {
        node.setAttribute("aria-label", text); node.setAttribute("title", text);
      }
      setText(nodes.recoveryText, copy(current, "recoveryCopy"));
      setText(nodes.recoverLabel, copy(current, "recover"));
      nodes.recover.setAttribute("aria-label", copy(current, "recover"));
      nodes.recover.setAttribute("title", copy(current, "recover"));
      refreshServiceInvite();
      if (phase === "bankrupt") setText(nodes.result, "");
      else if (activeResult && !nodes.result.hidden) setText(nodes.result, resultText(activeResult, current));
      renderSettlementScene();
    }

    function renderSettlementScene() {
      if (!nodes) return;
      const loss = activeResult && normalizeWinner(activeResult.winner) === "opponent";
      const visible = Boolean(loss && SETTLEMENT_PHASES.includes(phase) && !opponentWinPose?.snapshot().ready);
      nodes.settlementScene.hidden = !visible;
      if (!visible) return;
      nodes.settlementScene.dataset.phase = phase;
      setText(nodes.settlementTitle, copy(locale(), phase));
      setText(nodes.settlementAmount, money(activeResult.wager));
    }

    function renderLossStack(stack, amount) {
      const layout = lossStackLayout(amount);
      // Retain existing images when height is unchanged: ordinary game renders
      // must neither reload the sprite nor replay the settlement animation.
      if (Number(stack.dataset.billCount || -1) !== layout.layers) {
        stack.replaceChildren();
        for (let index = 0; index < layout.layers; index += 1) {
          const bill = make("img", "wager-loss-bundle", {
            src: LOSS_STACK_ASSET, alt: "", draggable: false, width: 382, height: 410
          });
          bill.style.setProperty("--bundle-index", String(index));
          bill.style.setProperty("--bundle-jitter", String([0, 0.35, -0.25, 0.15][index % 4]));
          stack.appendChild(bill);
        }
        stack.dataset.billCount = String(layout.layers);
      }
      stack.dataset.amount = String(layout.amount);
      stack.dataset.capped = String(layout.capped);
      stack.hidden = layout.layers === 0;
    }

    function updateMoney(snapshot) {
      if (!nodes) return;
      const activeWager = activeResult && SETTLEMENT_PHASES.includes(phase)
        ? activeResult.wager
        : snapshot.active ? snapshot.active.wager : 0;
      const settledForOpponent = activeResult && normalizeWinner(activeResult.winner) === "opponent";
      const recordedOpponentWinnings = Math.max(0, Math.floor(Number(snapshot.opponentWinnings) || 0));
      const displayedOpponentWinnings = settledForOpponent && ["take", "count", "show"].includes(phase)
        ? Math.max(0, recordedOpponentWinnings - Math.max(0, Math.floor(Number(activeResult.wager) || 0)))
        : recordedOpponentWinnings;
      renderLossStack(nodes.potNotes, activeWager * 2);
      nodes.activePot.dataset.amount = String(activeWager);
      nodes.activePot.dataset.potAmount = String(activeWager * 2);
      nodes.activePot.hidden = !(activeWager > 0);
      nodes.activeStake.hidden = nodes.activePot.hidden;
      setText(nodes.activeStake, money(activeWager));
      renderLossStack(nodes.opponentStack, displayedOpponentWinnings);
      tableMoneyProjection?.sync();
      nodes.winningsHover.hidden = isCampaign() || phase !== "idle" || !snapshot.active || displayedOpponentWinnings === 0
        || isFetishItemShopOpen() || Boolean(options.introActive?.());
      if (nodes.opponentStack.style.getPropertyValue) for (const key of ["x", "y", "width", "height"]) nodes.winningsHover.style.setProperty("--wager-history-" + key,
        nodes.opponentStack.style.getPropertyValue("--wager-history-" + key));
      setText(nodes.winningsAmount, money(displayedOpponentWinnings));
      // Historical winnings remain in the ledger, but an unopened wager must
      // not look like money has already been put down for the next match.
      nodes.tableHistory.hidden = phase === "wagering" || displayedOpponentWinnings === 0;
      const current = locale();
      setText(nodes.balanceLabel, copy(current, "available", { amount: money(snapshot.balance) }));
      nodes.input.max = String(Math.min(wagerCeiling(), Math.max(0, Math.floor(Number(snapshot.balance) || 0))) * CURRENCY_UNIT);
      syncBoardLock();
      sizeAmountField();
      nodes.tableMoney.dataset.phase = phase;
      nodes.tableMoney.style.setProperty("--settlement-phase-ms", `${settlementDuration()}ms`);
      nodes.tableMoney.dataset.outcome = normalizeWinner(activeResult && activeResult.winner);
      nodes.tableHistory.dataset.phase = phase;
      nodes.tableHistory.dataset.outcome = nodes.tableMoney.dataset.outcome;
      nodes.historyCaption.hidden = banknoteCount(displayedOpponentWinnings) === 0;
      renderAmountMode(snapshot);
      syncBills(snapshot);
      handoff?.sync({ phase, id: resultIdentity(activeResult), units: Number(activeResult && activeResult.payout) || 0,
        playerWin: Boolean(activeResult && normalizeWinner(activeResult.winner) === "player" && SETTLEMENT_PHASES.includes(phase)) });
      opponentWinPose?.sync({ phase, id: resultIdentity(activeResult), wager: Number(activeResult && activeResult.wager) || 0,
        opponentWin: Boolean(activeResult && normalizeWinner(activeResult.winner) === "opponent" && SETTLEMENT_PHASES.includes(phase)) });
    }

    function settlementDuration() {
      const outcome = normalizeWinner(activeResult && activeResult.winner);
      if (outcome === "opponent") return PHASE_DURATIONS_MS[phase] || 400;
      if (outcome === "player" && handoff) return WIN_HANDOFF_DURATIONS_MS[phase] || 400;
      return 400;
    }

    function syncBills(snapshot = readSnapshot()) {
      if (!nodes) return;
      const value = editingAmount ? nodes.input.value : draftAmount;
      const validation = validateWager(value, snapshot.balance, wagerCeiling(), locale());
      const selecting = phase === "wagering" && draftVisible && !isFetishItemShopOpen()
        && !submitting && !abortBlockedMatchId && !saveFailure(snapshot, locale());
      bills?.sync({ units: activeResult && SETTLEMENT_PHASES.includes(phase) ? activeResult.wager : snapshot.active?.wager || 0,
        id: snapshot.active?.id || "", selecting,
        draft: validation.ok ? validation.wager : 0, valid: validation.ok,
        settlement: SETTLEMENT_PHASES.includes(phase), reserving: submitting && phase === "wagering" });
      const progression = progressionModule(), tiers = progression?.tiers || [],
        chosenUnits = phase === "wagering" ? selecting && validation.ok ? validation.wager : 0
          : snapshot.active?.wager || (activeResult && SETTLEMENT_PHASES.includes(phase) ? activeResult.wager : 0),
        tier = chosenUnits > 0 ? progression?.tierForWager(chosenUnits) : null;
      wagerStep = tier ? tiers.findIndex(item => item.id === tier.id) + 1 : 0;
      // While she invites you to a service, your pulse races like at the top of the bet ladder.
      const inviteUnits = serviceInviteKey && !(selecting && validation.ok)
        ? Math.min(Math.floor(Number(snapshot.balance)), tiers.at(-1)?.minWager || 500) : 0;
      mindPressure?.sync(inviteUnits > 0
        ? { active: true, units: inviteUnits, balance: inviteUnits, step: 10, peakUnits: tiers.at(-1)?.minWager }
        : { active: Boolean(selecting && validation.ok), units: validation.ok ? validation.wager : 0,
          balance: Number(snapshot.balance), step: wagerStep, peakUnits: tiers.at(-1)?.minWager });
      anticipation?.sync({
        phase: submitting || abortBlockedMatchId || isFetishItemShopOpen() || saveFailure(snapshot, locale()) ? "idle" : phase,
        selecting: selecting && !serviceInviteKey, valid: validation.ok, step: wagerStep,
        opponentWon: Boolean(!snapshot.active && Number(snapshot.balance) > 0
          && normalizeWinner(snapshot.lastResult?.winner) === "opponent")
      });
      syncWagerSeduction(snapshot);
    }

    function stopSeductionTimer() {
      if (seductionTimer !== null) clearTimer(seductionTimer);
      seductionTimer = null;
    }

    function stopSeductionResume() {
      if (seductionResumeTimer !== null) clearTimer(seductionResumeTimer);
      seductionResumeTimer = null;
    }

    // The player's minus pauses her; every further minus press extends the pause.
    function pauseSeduction() {
      stopSeductionResume();
      const handle = setTimer(() => {
        if (seductionResumeTimer !== handle) return;
        seductionResumeTimer = null;
        seductionCountered = false;
        if (!destroyed && nodes) syncWagerSeduction(readSnapshot());
      }, SEDUCTION_COUNTER_PAUSE_MS);
      seductionResumeTimer = handle;
    }

    function resetWagerSeduction() {
      stopSeductionTimer();
      stopSeductionResume();
      seductionAdds = 0;
      seductionCountered = false;
      setText(nodes?.seductionAnnouncement, "");
    }

    function canSeductionAdd(snapshot) {
      if (destroyed || phase !== "wagering" || !entryOpen || !draftVisible || submitting
        || snapshot.active || abortBlockedMatchId || saveFailure(snapshot, locale())
        || documentLike.visibilityState === "hidden" || nodes.submit.disabled || isFetishItemShopOpen()
        || !anticipation?.isSeducing() || seductionCountered) return false;
      const limit = Math.min(wagerCeiling(), snapshot.balance);
      const draft = validateWager(nodes.input.value, snapshot.balance, wagerCeiling(), locale());
      return draft.ok && draft.wager < limit;
    }

    // She talks while she raises: the first raise, every few raises, when the bankroll runs out
    // and when the player pushes back. The shaky bills and her unfocused pose are CSS (.wager-seducing).
    function seductionTaunt(kind) {
      if (!onSeductionTaunt) return;
      const pool = (String(locale()).toLowerCase().startsWith("en") ? SEDUCTION_TAUNTS.en : SEDUCTION_TAUNTS.zh)[kind];
      if (!pool || !pool.length) return;
      const line = pool[seductionTauntCount % pool.length];
      seductionTauntCount += 1;
      try { onSeductionTaunt(line, kind); } catch (_error) { /* dialogue must never break the wager */ }
    }

    function syncWagerSeduction(snapshot) {
      if (!canSeductionAdd(snapshot)) {
        stopSeductionTimer();
        return;
      }
      if (seductionTimer !== null) return;
      const handle = setTimer(() => {
        if (seductionTimer !== handle) return;
        seductionTimer = null;
        if (!canSeductionAdd(readSnapshot())) return;
        const before = Number(nodes.input.value);
        seductionAdds += 1;
        if (!adjustWager(1, { automatic: true })) return;
        const after = Number(nodes.input.value);
        if (after <= before) return;
        if (!prefersReducedMotion()) nodes.inputRow.animate?.(
          [{ boxShadow: "0 0 0 2px #ee76b3, 0 0 16px #d6508c88" }, { boxShadow: "0 0 0 0 #ee76b300, 0 0 0 #d6508c00" }],
          { duration: 420, easing: "ease-out" }
        );
        setText(nodes.seductionAnnouncement, copy(locale(), "seductionRaise", {
          raise: money((after - before) / CURRENCY_UNIT), amount: money(after / CURRENCY_UNIT)
        }));
        const latest = readSnapshot();
        const reached = validateWager(nodes.input.value, latest.balance, wagerCeiling(), locale());
        if (reached.ok && reached.wager >= Math.min(wagerCeiling(), latest.balance)) seductionTaunt("cap");
        else if (seductionAdds === 1 || seductionAdds % SEDUCTION_TAUNT_EVERY === 0) seductionTaunt("raise");
      }, seductionAdds ? SEDUCTION_REPEAT_ADD_MS : SEDUCTION_FIRST_ADD_MS);
      seductionTimer = handle;
    }

    function syncSeductionVisibility() {
      if (documentLike.visibilityState === "hidden") stopSeductionTimer();
      else if (nodes) syncBills();
    }

    function showEntry() {
      ensureDOM();
      entryOpen = true;
      nodes.dock.hidden = false;
      if (!paused) {
        onPause();
        paused = true;
      }
    }

    function amountMode() {
      return phase === "wagering" && (editingAmount || draftVisible) ? "wager" : "balance";
    }

    function refreshFetishItemShopTrigger(snapshot) {
      if (!nodes) return false;
      const current = snapshot || readSnapshot();
      const trigger = nodes.shopTrigger;
      const visible = Boolean(current.fetishShopUnlocked && onOpenFetishItemShop && entryOpen && phase === "wagering" && !nodes.dock.hidden
        && !nodes.form.hidden && !isCampaign() && !current.active && Number(current.balance) > 0
        && !abortBlockedMatchId && !saveFailure(current, locale()) && canOpenFetishItemShop());
      const requestVisible = Boolean(current.serviceProgress?.seenSceneIds?.length && options.onOpenShimei
        && entryOpen && phase === "wagering" && !nodes.dock.hidden && !nodes.form.hidden && !isCampaign()
        && !current.active && !abortBlockedMatchId && !saveFailure(current, locale()) && canOpenFetishItemShop()
        && !isFetishItemShopOpen());
      nodes.shimeiTrigger.hidden = !requestVisible;
      nodes.shimeiTrigger.disabled = !requestVisible || submitting;
      const requestLabel = isEnglishLocale() ? "Request" : "指名";
      nodes.shimeiTrigger.setAttribute("aria-label", requestLabel);
      nodes.shimeiTrigger.setAttribute("title", requestLabel);
      const pending = Boolean(current.pendingFetishItemId);
      const open = isFetishItemShopOpen();
      const english = isEnglishLocale();
      trigger.hidden = !visible;
      trigger.disabled = !visible || pending || open || submitting;
      trigger.setAttribute("aria-expanded", String(open));
      trigger.setAttribute("aria-label", pending
        ? (english ? "Item purchased for the next match" : "道具已購買，下局自動裝備")
        : (english ? "Open item shop" : "開啟道具商店"));
      return !trigger.disabled;
    }

    function serviceScenes() {
      const source = options.serviceScenes || view?.ChessServiceScenes || [];
      return Array.isArray(source) ? source.map(scene => scene.forLocale ? scene.forLocale(locale()) : scene) : [];
    }

    function pendingServiceId(snapshot) {
      return String(snapshot?.pendingServiceId || snapshot?.serviceProgress?.pendingServiceId || "");
    }

    // The single one-time offer on the table (or the one already accepted), never a menu.
    function offeredServiceScene(snapshot = readSnapshot()) {
      const id = pendingServiceId(snapshot) || String(snapshot?.serviceProgress?.offerId || "");
      return id ? serviceScenes().find(scene => scene && String(scene.id) === id) || null : null;
    }

    function trueEndScriptData() {
      return view?.ChessPacingEndings?.trueEndScript || null;
    }

    function clearTrueEndBeatTimer() {
      if (trueEndBeatTimer !== null) clearTimer(trueEndBeatTimer);
      trueEndBeatTimer = null;
    }

    function clearTrueEndClimaxTimers() {
      if (trueEndClimaxTimer !== null) clearTimer(trueEndClimaxTimer);
      trueEndClimaxTimer = null;
      if (trueEndExitTimer !== null) clearTimer(trueEndExitTimer);
      trueEndExitTimer = null;
      trueEndExiting = false;
    }

    function clearTrueEndInviteState() {
      clearTrueEndBeatTimer();
      clearTrueEndClimaxTimers();
      trueEndInviteBeat = null;
      trueEndAcceptMatchId = "";
    }

    function speakTrueEndBeat(beat) {
      if (!beat || !onTrueEndLine) return;
      const script = trueEndScriptData();
      const list = script && script[beat.stage];
      const entry = list && list[beat.index];
      if (!entry) return;
      const lang = copyLanguage();
      const text = entry[lang] || entry["zh-TW"] || "";
      if (text) {
        try { onTrueEndLine(text, { stage: beat.stage, index: beat.index, id: entry.id }); }
        catch (_error) { /* dialogue must never break the invitation */ }
      }
    }

    function scheduleTrueEndBeatAuto() {
      clearTrueEndBeatTimer();
      if (destroyed || !trueEndInviteBeat) return;
      const { stage, index } = trueEndInviteBeat;
      // Hold strip-2 on B-3 until the player accepts or places a normal bet.
      if (stage === "eventB" && index >= 2) return;
      const delay = prefersReducedMotion() ? 1800 : 2200;
      const handle = setTimer(() => {
        if (trueEndBeatTimer !== handle) return;
        trueEndBeatTimer = null;
        if (destroyed || documentLike.visibilityState === "hidden") return;
        advanceTrueEndBeat();
      }, delay);
      trueEndBeatTimer = handle;
    }

    function advanceTrueEndBeat() {
      if (destroyed || !trueEndInviteBeat) return false;
      clearTrueEndBeatTimer();
      const { stage, index } = trueEndInviteBeat;
      if (stage === "eventA") {
        if (index < 2) trueEndInviteBeat = { stage: "eventA", index: index + 1 };
        else trueEndInviteBeat = { stage: "eventB", index: 0 };
        refreshServiceInvite(readSnapshot());
        speakTrueEndBeat(trueEndInviteBeat);
        scheduleTrueEndBeatAuto();
        return true;
      }
      if (stage === "eventB") {
        if (index < 2) {
          trueEndInviteBeat = { stage: "eventB", index: index + 1 };
          refreshServiceInvite(readSnapshot());
          speakTrueEndBeat(trueEndInviteBeat);
          scheduleTrueEndBeatAuto();
          return true;
        }
        return false;
      }
      if (stage === "eventC") {
        if (index < 1) trueEndInviteBeat = { stage: "eventC", index: index + 1 };
        else trueEndInviteBeat = { stage: "eventD", index: 0 };
        refreshServiceInvite(readSnapshot());
        speakTrueEndBeat(trueEndInviteBeat);
        scheduleTrueEndBeatAuto();
        return true;
      }
      if (stage === "eventD") {
        if (index < 1) {
          trueEndInviteBeat = { stage: "eventD", index: index + 1 };
          refreshServiceInvite(readSnapshot());
          speakTrueEndBeat(trueEndInviteBeat);
          scheduleTrueEndBeatAuto();
          return true;
        }
        finishTrueEndAccept(trueEndAcceptMatchId);
        return true;
      }
      return false;
    }

    // While the one-time offer is open between games, she poses with the body part she offers;
    // touching it accepts at the minimum stake. Starting any other match lapses (= refuses) it.
    // After a Tier 8+ win, the TRUE END invitation takes priority over any service invite.
    function refreshServiceInvite(snapshot) {
      if (!nodes || !onServiceInvite || submitting) return false;
      const current = snapshot || readSnapshot();
      const lang = locale();
      const english = isEnglishLocale();

      // Post-accept TRUE END strip-3 / strip-4 beats before the riding match begins.
      if (phase === "true-end-accept" && trueEndInviteBeat && ["eventC", "eventD"].includes(trueEndInviteBeat.stage) && !destroyed) {
        const poseId = trueEndInviteBeat.stage === "eventC" ? "true-end-3" : "true-end-4";
        const invite = {
          sceneId: poseId, label: "", amount: "", title: "", hideHotspot: true,
          disabled: true, english, note: ""
        };
        const key = JSON.stringify(invite);
        if (key !== serviceInviteKey) {
          serviceInviteKey = key;
          try { onServiceInvite(Object.freeze(invite)); } catch (_error) { /* cosmetic */ }
        }
        return true;
      }

      const trueEndVisible = Boolean(current.trueEndOffer && entryOpen
        && phase === "wagering" && !nodes.dock.hidden && !nodes.form.hidden && !isCampaign() && !current.active
        && Number(current.balance) > 0 && !current.pendingFetishItemId && !abortBlockedMatchId && !saveFailure(current, lang)
        && canOpenFetishItemShop() && !isFetishItemShopOpen() && !destroyed);

      if (trueEndVisible) {
        let justStarted = false;
        if (!trueEndInviteBeat || !["eventA", "eventB"].includes(trueEndInviteBeat.stage)) {
          trueEndInviteBeat = { stage: "eventA", index: 0 };
          justStarted = true;
        }
        const isEventB = trueEndInviteBeat.stage === "eventB";
        const script = trueEndScriptData();
        const titleText = script?.inviteTitle?.[copyLanguage()] || (english ? "One last game" : "最後一局");
        const invite = {
          sceneId: isEventB ? "true-end-2" : "true-end-1",
          label: titleText,
          title: isEventB ? titleText : "",
          amount: money(current.balance),
          hideHotspot: !isEventB,
          disabled: submitting,
          english,
          note: copy(lang, "serviceAccept")
        };
        const key = JSON.stringify(invite);
        const changed = key !== serviceInviteKey;
        if (changed) {
          serviceInviteKey = key;
          try { onServiceInvite(Object.freeze({ ...invite, accept: () => acceptTrueEndInvite() })); }
          catch (_error) { /* the portrait must never break the wager */ }
          if (!destroyed) syncBills(current);
        }
        if (justStarted) {
          speakTrueEndBeat(trueEndInviteBeat);
          scheduleTrueEndBeatAuto();
        }
        return true;
      }

      if (trueEndInviteBeat && ["eventA", "eventB"].includes(trueEndInviteBeat.stage)) {
        clearTrueEndInviteState();
      }

      const scene = offeredServiceScene(current);
      const visible = Boolean(selectService && scene && entryOpen
        && phase === "wagering" && !nodes.dock.hidden && !nodes.form.hidden && !isCampaign() && !current.active
        && Number(current.balance) > 0 && !current.pendingFetishItemId && !abortBlockedMatchId && !saveFailure(current, lang)
        && canOpenFetishItemShop() && !isFetishItemShopOpen() && !destroyed);
      const amount = scene ? Math.max(MIN_STAKE * CURRENCY_UNIT, scene.costYuan) : 0;
      const short = visible && Number(current.balance) * CURRENCY_UNIT < amount;
      const invite = visible ? {
        sceneId: String(scene.id), label: String(scene.label || ""),
        amount: money(amount / CURRENCY_UNIT),
        disabled: short || submitting, english,
        note: short ? copy(lang, "serviceShort", { amount: money(amount / CURRENCY_UNIT) }) : copy(lang, "serviceAccept")
      } : null;
      const key = invite ? JSON.stringify(invite) : "";
      if (key === serviceInviteKey) return Boolean(invite);
      serviceInviteKey = key;
      if (invite && economy.markServiceOffered) {
        const saved = economy.markServiceOffered(invite.sceneId);
        if (!saved.ok) { serviceInviteKey = ""; onServiceInvite(null); return false; }
      }
      try { onServiceInvite(invite ? Object.freeze({ ...invite, accept: () => acceptServiceInvite(invite.sceneId) }) : null); }
      catch (_error) { /* the portrait must never break the wager */ }
      // Her invitation drives the pulse; leaving it while still betting restores the wager's own pulse.
      // (Other phases set the pulse themselves; a full bill sync here would also move the camera.)
      if (!destroyed && (invite || phase === "wagering")) syncBills(current);
      else if (!destroyed) mindPressure?.sync({ active: false });
      return Boolean(invite);
    }

    function acceptTrueEndInvite({ skipBeats = false } = {}) {
      if (!nodes || destroyed || submitting || (phase !== "wagering" && !skipBeats)) return false;
      const snapshot = readSnapshot();
      if (snapshot.active || Number(snapshot.balance) <= 0 || saveFailure(snapshot, locale())) return false;
      if (!skipBeats && !snapshot.trueEndOffer) return false;
      cancelWagerPreview(true);
      stopSeductionTimer();
      clearTrueEndInviteState();
      setText(nodes.error, "");
      let startedMatch = null;
      submitting = true;
      try {
        const result = beginWager(snapshot.balance, { trueEndMatch: true });
        if (result && result.ok === false) {
          throw new Error(saveFailure({ saveStatus: result.error }, locale()) || copy(locale(), "wagerPending"));
        }
        startedMatch = activeFromBegin(result, {});
        const afterSnap = readSnapshot();
        const match = startedMatch || activeFromBegin(result, afterSnap);
        if (!match || !match.id) throw new Error(copy(locale(), "wagerPending"));
        startedMatch = match;
        const tiers = progressionModule()?.tiers || [];
        const tier = tiers[9] || tiers[tiers.length - 1];
        if (!tier || onStart(match, tier) !== true) throw new Error(copy(locale(), "gamePending"));
        if (skipBeats) {
          finishTrueEndAccept(match.id, { skipEntrance: true });
          return true;
        }
        trueEndAcceptMatchId = match.id;
        trueEndInviteBeat = { stage: "eventC", index: 0 };
        phase = "true-end-accept";
        nodes.dock.dataset.phase = phase;
        nodes.dock.hidden = true;
        nodes.portraitControls.hidden = true;
        updateMoney(readSnapshot());
        requestCameraView("center", true);
        refreshServiceInvite(readSnapshot());
        speakTrueEndBeat(trueEndInviteBeat);
        scheduleTrueEndBeatAuto();
        syncBoardLock();
        return true;
      } catch (error) {
        clearTrueEndInviteState();
        if (startedMatch) return refundFailedStart(startedMatch);
        setText(nodes.error, String(error && error.message || error || copy(locale(), "wagerFailed")));
        return false;
      } finally {
        submitting = false;
        refreshFetishItemShopTrigger();
        refreshServiceInvite();
      }
    }

    function finishTrueEndAccept(matchId, { skipEntrance = false } = {}) {
      const snapshot = readSnapshot();
      clearTrueEndInviteState();
      const clearInvite = () => {
        serviceInviteKey = "";
        try { onServiceInvite?.(null); } catch (_error) { /* cosmetic */ }
      };
      if (destroyed || !snapshot.active || (matchId && String(snapshot.active.id) !== String(matchId))) {
        clearInvite();
        return;
      }
      phase = "idle";
      nodes.dock.dataset.phase = phase;
      updateMoney(snapshot);
      hideEntry();
      requestCameraView("center", true);
      if (skipEntrance || prefersReducedMotion()) {
        clearInvite();
        try { onTrueEndRiding?.("start", { match: snapshot.active, entrance: false }); } catch (_error) { /* cosmetic */ }
      } else {
        try { onTrueEndRiding?.("start", { match: snapshot.active, entrance: true, onEntranceSettled: clearInvite }); } catch (_error) { clearInvite(); }
      }
      syncBoardLock();
      if (paused) { onResume(); paused = false; }
      else onResume();
    }

    function scheduleTrueEndAfterAuto(climax) {
      if (trueEndClimaxTimer !== null) { clearTimer(trueEndClimaxTimer); trueEndClimaxTimer = null; }
      if (destroyed || phase !== "true-end-climax" || !climax) return;
      if (climax.phase === "climax") {
        if (!prefersReducedMotion()) return;
        const handle = setTimer(() => {
          if (trueEndClimaxTimer !== handle) return;
          trueEndClimaxTimer = null;
          advanceTrueEndClimax(false, { auto: true });
        }, 1200);
        trueEndClimaxTimer = handle;
        return;
      }
      if (climax.phase === "after") {
        const liftDelay = climax.index === 0 && !prefersReducedMotion() ? 1500 : 0;
        const delay = liftDelay + 4000;
        const handle = setTimer(() => {
          if (trueEndClimaxTimer !== handle) return;
          trueEndClimaxTimer = null;
          advanceTrueEndClimax(false, { auto: true });
        }, delay);
        trueEndClimaxTimer = handle;
      }
    }

    function enterTrueEndClimax(snapshot) {
      const current = snapshot || readSnapshot();
      const climax = current.trueEndClimax;
      if (!climax) return false;
      ensureDOM();
      clearSettlementTimer();
      clearTrueEndInviteState();
      serviceInviteKey = "";
      try { onServiceInvite?.(null); } catch (_error) { /* cosmetic */ }
      bills?.cancel();
      showEntry();
      phase = "true-end-climax";
      nodes.dock.dataset.phase = phase;
      nodes.dock.hidden = true;
      nodes.portraitControls.hidden = true;
      updateMoney(current);
      requestCameraView("center", true);
      syncBoardLock();
      try { onTrueEndRiding?.(climax.phase, { climax }); } catch (_error) { /* cosmetic */ }
      scheduleTrueEndAfterAuto(climax);
      return true;
    }

    function notifyTrueEndClimaxDone() {
      if (destroyed || phase !== "true-end-climax" || trueEndExiting) return false;
      const current = readSnapshot();
      if (!current.trueEndClimax || current.trueEndClimax.phase !== "climax") return false;
      return advanceTrueEndClimax(false, { auto: true });
    }

    function advanceTrueEndClimax(isEscape = false, { auto = false } = {}) {
      if (destroyed || phase !== "true-end-climax" || trueEndExiting) return false;
      const current = readSnapshot();
      const climax = current.trueEndClimax;
      if (!climax) return false;
      if (climax.phase === "climax" && !auto && !canSkipTrueEndClimax()) return false;
      if (trueEndClimaxTimer !== null) { clearTimer(trueEndClimaxTimer); trueEndClimaxTimer = null; }
      const saved = economy.advanceTrueEndClimax ? economy.advanceTrueEndClimax() : { ok: false };
      if (!saved.ok) return false;
      const next = readSnapshot();
      if (saved.finished) {
        const finishIntoBankruptcy = () => {
          trueEndExitTimer = null;
          trueEndExiting = false;
          if (destroyed) return;
          try { onTrueEndRiding?.("hide", {}); } catch (_error) { /* cosmetic */ }
          activeResult = next.lastResult;
          seenResultId = resultIdentity(next.lastResult);
          renderBankruptcy(next);
        };
        if (prefersReducedMotion()) {
          finishIntoBankruptcy();
        } else {
          trueEndExiting = true;
          try { onTrueEndRiding?.("fade-out", {}); } catch (_error) { /* cosmetic */ }
          trueEndExitTimer = setTimer(finishIntoBankruptcy, 600);
        }
        return true;
      }
      try { onTrueEndRiding?.(next.trueEndClimax.phase, { climax: next.trueEndClimax }); } catch (_error) { /* cosmetic */ }
      scheduleTrueEndAfterAuto(next.trueEndClimax);
      return true;
    }

    function handleTrueEndKeyDown(event) {
      if (destroyed || event.repeat) return false;
      if (phase === "true-end-climax") {
        if (![" ", "Enter", "Escape"].includes(event.key)) return false;
        event.preventDefault();
        event.stopImmediatePropagation();
        advanceTrueEndClimax(event.key === "Escape");
        return true;
      }
      if (phase === "true-end-accept" || (phase === "wagering" && trueEndInviteBeat)) {
        if (![" ", "Enter"].includes(event.key)) return false;
        const target = event.target;
        if (target && target.closest && target.closest("input,textarea,select,button,[contenteditable=true]")) return false;
        if (phase === "wagering" && trueEndInviteBeat.stage === "eventB" && trueEndInviteBeat.index >= 2) return false;
        event.preventDefault();
        event.stopImmediatePropagation();
        return advanceTrueEndBeat();
      }
      return false;
    }

    function handleTrueEndPortraitClick(event) {
      if (destroyed) return false;
      const target = event && event.target;
      if (target && target.closest && target.closest("button:not(.hostess-portrait),input,select,textarea")) return false;
      if (phase === "true-end-climax") return advanceTrueEndClimax(false);
      if (phase === "true-end-accept") return advanceTrueEndBeat();
      if (phase === "wagering" && trueEndInviteBeat) {
        if (trueEndInviteBeat.stage === "eventB" && trueEndInviteBeat.index >= 2) return false;
        return advanceTrueEndBeat();
      }
      return false;
    }

    // Economy error codes from the offer dialogue, as player-facing copy.
    function serviceErrorText(error) {
      const current = locale();
      if (error === "item-already-pending") return copy(current, "serviceItemPending");
      if (error === "service-minimum-wager") return copy(current, "serviceMinimum");
      return error === "match-active" ? copy(current, "wagerChanged") : String(error || copy(current, "wagerFailed"));
    }

    function acceptServiceInvite(sceneId) {
      if (!nodes || destroyed || submitting || phase !== "wagering") return false;
      const snapshot = readSnapshot();
      const scene = offeredServiceScene(snapshot);
      if (!scene || String(scene.id) !== String(sceneId)) return false;
      const amount = Math.max(MIN_STAKE * CURRENCY_UNIT, scene.costYuan);
      if (snapshot.active || snapshot.pendingFetishItemId || Number(snapshot.balance) * CURRENCY_UNIT < amount) {
        refreshServiceInvite(snapshot);
        return false;
      }
      const result = selectService?.(scene.id);
      if (result && result.ok === false) {
        setText(nodes.error, serviceErrorText(result.error));
        return false;
      }
      setText(nodes.error, "");
      stopSeductionTimer();
      cancelWagerPreview();
      enterAmountEditing();
      nodes.input.value = String(amount);
      draftAmount = String(amount);
      return handleSubmit(undefined, { animatePickup: false });
    }

    function focusFetishItemShopTrigger() {
      if (!nodes || !entryOpen || phase !== "wagering" || nodes.dock.hidden || nodes.form.hidden || isFetishItemShopOpen()) return false;
      const action = refreshFetishItemShopTrigger() ? nodes.shopTrigger : nodes.submit;
      if (action.disabled) return false;
      action.focus({ preventScroll: true });
      return documentLike.activeElement === action;
    }

    function openFetishItemShop(itemId) {
      if (!refreshFetishItemShopTrigger()) return false;
      onOpenFetishItemShop(nodes.shopTrigger, itemId);
      const opened = isFetishItemShopOpen();
      if (opened) {
        stopSeductionTimer();
        cancelWagerPreview();
        syncBills();
      }
      renderAmountMode(readSnapshot());
      return opened;
    }

    function notifyFetishItemPayment(payment) {
      if (!payment || payment.notified) return;
      payment.notified = true;
      try { payment.onComplete(); }
      catch (_error) {/* Purchase presentation completion cannot break the wager UI. */}
    }

    function finishFetishItemPayment(payment, { restore = true } = {}) {
      if (!payment || fetishItemPayment !== payment) return false;
      fetishItemPayment = null;
      if (restore && !destroyed && !isCampaign()) {
        const current = readSnapshot();
        if (Number(current.balance) <= 0) renderBankruptcy(current);
        else {
          renderWagerForm(current);
          draftAmount = payment.draftAmount;
        }
        requestCameraView("center", true);
      }
      notifyFetishItemPayment(payment);
      return true;
    }

    function playFetishItemPayment(priceInUnits, onComplete) {
      if (destroyed || fetishItemPayment || submitting || phase !== "wagering" || !entryOpen
        || isCampaign() || readSnapshot().active
        || !Number.isSafeInteger(priceInUnits) || priceInUnits <= 0 || typeof onComplete !== "function") return false;
      ensureDOM();
      resetWagerSeduction();
      cancelWagerPreview(true);
      const payment = {
        id: `fetish-item-payment:${++fetishItemPaymentSequence}`,
        units: priceInUnits,
        draftAmount: editingAmount ? String(nodes.input.value) : draftAmount,
        onComplete,
        notified: false
      };
      fetishItemPayment = payment;
      phase = "item-payment"; refreshServiceInvite();
      nodes.dock.dataset.phase = phase;
      hideEntry();
      updateMoney(readSnapshot());
      let started = false;
      try { started = bills?.beginPayment?.(priceInUnits, () => finishFetishItemPayment(payment)) === true; }
      catch (_error) { bills?.cancel(); }
      if (started) {
        requestCameraView("right", true);
        return true;
      }
      // Unsupported rendering, a hidden document, or failed construction must
      // never strand the purchased item in a busy state.
      finishFetishItemPayment(payment);
      return true;
    }

    function syncControlGeometry() {
      if (!nodes || typeof nodes.stage.getBoundingClientRect !== "function") return;
      if (nodes.portraitControls.hidden) { nodes.emptyPile.hidden = true; return; }
      const stageRect = nodes.stage.getBoundingClientRect();
      const hostRect = nodes.hostPanel.getBoundingClientRect();
      const scale = view?.ChessLayout?.scale || 1;
      const style = nodes.portraitControls.style;
      const setGeometry = (name, value) => { if (style.getPropertyValue(name) !== value) style.setProperty(name, value); };
      if (!nodes.portraitControls.hidden && typeof nodes.stage.querySelectorAll === "function") {
        const graphics = [...nodes.scene.querySelectorAll('.wager-bill-flight .wager-paper')].filter(n => n.getBoundingClientRect().width > 0 && view.getComputedStyle(n).visibility !== "hidden" && Number(view.getComputedStyle(n).opacity) > 0);
        if (nodes.emptyPile.hidden !== (graphics.length > 0)) nodes.emptyPile.hidden = graphics.length > 0;
        const controlsRect = nodes.portraitControls.getBoundingClientRect();
        const emptyTop = ((controlsRect.top + controlsRect.height / 2 - stageRect.top) / scale) + "px";
        if (nodes.emptyPile.style.top !== emptyTop) nodes.emptyPile.style.top = emptyTop;
        const rects = (graphics.length ? graphics : [nodes.emptyPile]).map(n => n.getBoundingClientRect())
          .map(r => ({ left: Math.max(r.left, stageRect.left), right: Math.min(r.right, stageRect.right) })).filter(r => r.right > r.left);
        const formRect = nodes.form.getBoundingClientRect();
        if (rects.length && formRect.width > 0) {
          const centre = (Math.min(...rects.map(r => r.left)) + Math.max(...rects.map(r => r.right))) / 2;
          const constrained = Math.max(stageRect.left + 8 * scale + formRect.width / 2,
            Math.min(stageRect.right - 8 * scale - formRect.width / 2, centre));
          const position = ((constrained - hostRect.left) / scale) + "px";
          if (style.getPropertyValue("--wager-visible-pile-centre") !== position) style.setProperty("--wager-visible-pile-centre", position);
        }
      }
      setGeometry("--wager-stage-top", ((stageRect.top - hostRect.top) / scale) + "px");
      for (const name of ["--portrait-art-width", "--portrait-viewport-height", "--portrait-camera-offset", "--portrait-camera-vertical-offset"]) {
        const value = nodes.stage.style.getPropertyValue(name);
        if (value) setGeometry(name, value);
        else if (style.getPropertyValue(name)) style.removeProperty(name);
      }
    }

    function renderAmountMode(snapshot) {
      if (!nodes) return;
      const english = isEnglishLocale(), editable = phase === "wagering";
      nodes.dock.dataset.amountMode = "balance";
      nodes.dock.setAttribute("aria-label", english ? "Current balance" : "目前資金");
      const draft = editable && draftVisible && !snapshot.active
        ? validateWager(editingAmount ? nodes.input.value : draftAmount, snapshot.balance, wagerCeiling(), locale()) : null;
      const available = Math.max(0, snapshot.balance - (draft && draft.ok ? draft.wager : 0));
      const balanceText = money(available).slice(1).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      setText(nodes.balanceNumber, balanceText);
      // No practical balance cap: reserve 9,999,999 plus one digit of headroom.
      // Extra digits shrink inside the same ledger cell, anchored at the ones digit.
      nodes.balanceValue.style.setProperty("--balance-scale", String(Math.min(1, 10 / balanceText.length)));
      nodes.dockBalance.setAttribute("aria-label", (english ? "Current balance " : "目前資金 ") + "¥" + balanceText);
      // The shop stays busy through wrapping and payment, even while the phase
      // still says wagering. Match the native controls to the input guards.
      const busy = isFetishItemShopOpen();
      nodes.input.disabled = !editable || busy;
      nodes.decrease.disabled = !editable || busy;
      nodes.increase.disabled = !editable || busy;
      if (wagerHold && !canHoldWager(wagerHold.button)) stopWagerHold();
      nodes.input.setAttribute("aria-label", english ? "Wager in yuan" : "下注金額（人民幣）");
      if (!editingAmount) nodes.input.value = editable ? draftAmount : String((snapshot.active?.wager || 0) * CURRENCY_UNIT);
      nodes.submit.disabled = !editable || busy || submitting || Boolean(abortBlockedMatchId || saveFailure(snapshot, locale()))
        || !validateWager(nodes.input.value, snapshot.balance, wagerCeiling(), locale()).ok;
      const maximumAmount = Math.min(wagerCeiling(), Math.max(0, Math.floor(Number(snapshot.balance) || 0))) * CURRENCY_UNIT;
      nodes.allIn.disabled = !editable || busy || submitting || Boolean(snapshot.active || abortBlockedMatchId || saveFailure(snapshot, locale()))
        || !validateWager(String(maximumAmount), snapshot.balance, wagerCeiling(), locale()).ok;
      const allInLabel = copy(locale(), "allIn");
      nodes.allIn.setAttribute("aria-label", allInLabel);
      nodes.allIn.title = allInLabel;
      const armed = !nodes.allIn.disabled && draftVisible && Number(nodes.input.value) === maximumAmount;
      nodes.allIn.dataset.state = armed ? "armed" : "normal";
      nodes.allIn.setAttribute("aria-pressed", String(armed));
      const state = getState() || {};
      const playing = phase === "idle" && Boolean(snapshot.active) && !state.gameOver && !options.introActive?.();
      nodes.surrender.hidden = !playing;
      nodes.surrender.disabled = !playing;
      nodes.form.hidden = !editable;
      nodes.portraitControls.hidden = !editable || isCampaign() || busy || Boolean(options.introActive?.());
      sizeAmountField();
      refreshFetishItemShopTrigger(snapshot);
      refreshServiceInvite(snapshot);
      syncBills(snapshot);
    }
    function enterAmountEditing() {
      if (!nodes || phase !== "wagering" || isFetishItemShopOpen() || abortBlockedMatchId || saveFailure(readSnapshot(), locale())) return false;
      if (!editingAmount) { editingAmount = true; nodes.input.value = draftAmount; }
      draftVisible = true;
      renderAmountMode(readSnapshot());
      return true;
    }
    function leaveAmountEditing() {
      if (!nodes) return;
      if (editingAmount && phase === "wagering") draftAmount = String(nodes.input.value);
      cancelWagerPreview();
      releaseCharacterCopy("betThreshold");
      editingAmount = false;
      renderAmountMode(readSnapshot());
    }

    function cancelWagerPreview(reset = false) {
      if (previewTimer !== null) clearTimer(previewTimer);
      previewTimer = null;
      if (reset) {
        inputSession += 1;
        previewTier = 0;
        previewedTiers.clear();
        releaseCharacterCopy("betThreshold");
      }
    }

    function queueWagerPreview() {
      const snapshot = readSnapshot();
      const validation = validateWager(draftAmount, snapshot.balance, wagerCeiling(), locale());
      const tierId = validation.ok ? progressionModule()?.tierForWager(validation.wager)?.id : null;
      const tier = Number(tierId?.slice(5)) || 0;
      const previous = previewTier;
      previewTier = tier;
      if (tier === previous && previewTimer === null) return;
      cancelWagerPreview();
      if (tier !== previous) releaseCharacterCopy("betThreshold");
      if (tier < previous || !tierId || previewedTiers.has(tier) || saveFailure(snapshot, locale()) || isFetishItemShopOpen()
        || abortBlockedMatchId || snapshot.active) return;
      const language = locale();
      const session = inputSession;
      const handle = setTimer(() => {
        if (previewTimer !== handle) return;
        previewTimer = null;
        if (phase !== "wagering" || inputSession !== session || previewTier !== tier || !editingAmount || isFetishItemShopOpen()
          || documentLike.visibilityState === "hidden" || locale() !== language) return;
        const current = readSnapshot();
        const stake = validateWager(draftAmount, current.balance, wagerCeiling(), language);
        if (!stake.ok || current.active || saveFailure(current, language)) return;
        previewedTiers.add(tier);
        const key = ["preview", session, tier].join(":");
        dispatchCharacterCopy("betThreshold", copyContext({ tierId, wager: stake.wager }, current, key));
      }, WAGER_COPY_DELAY_MS);
      previewTimer = handle;
    }

    function hideEntry() {
      stopWagerHold();
      if (!nodes) return;
      entryOpen = false;
      nodes.dock.hidden = isCampaign();
      setText(nodes.seductionAnnouncement, "");
      setHidden(nodes.form, false);
      setHidden(nodes.recovery, true);
      leaveAmountEditing();
      syncBoardLock();
    }

    function syncBoardLock() {
      if (!documentLike.body || !documentLike.body.dataset) return;
      if (blocked()) documentLike.body.dataset.wagerBoardLocked = "1";
      else delete documentLike.body.dataset.wagerBoardLocked;
    }

    function stopWagerHold() {
      const previous = wagerHold;
      wagerHold = null;
      if (holdTimer !== null) clearTimer(holdTimer);
      holdTimer = null;
      if (previous && previous.pointerId !== undefined
        && previous.button.hasPointerCapture?.(previous.pointerId)) {
        previous.button.releasePointerCapture(previous.pointerId);
      }
    }

    function stopHiddenWagerHold() {
      if (documentLike.visibilityState === "hidden") stopWagerHold();
    }

    function canHoldWager(button) {
      return Boolean(nodes && !destroyed && entryOpen && phase === "wagering" && !submitting
        && !button.disabled && !nodes.input.disabled && !abortBlockedMatchId
        && !saveFailure(readSnapshot(), locale()) && !isCampaign() && !isFetishItemShopOpen()
        && !options.introActive?.() && documentLike.visibilityState !== "hidden");
    }

    function bindWagerHold(button, direction) {
      let suppressPointerClick = false;
      function tick() {
        holdTimer = null;
        const hold = wagerHold;
        if (!hold || hold.button !== button || !canHoldWager(button)) { stopWagerHold(); return; }
        const tickStarted = holdNow();
        const elapsed = tickStarted - hold.started;
        if (!adjustWager(direction, { largeStep: hold.largeStep || elapsed >= 3000 })) {
          stopWagerHold(); return;
        }
        if (wagerHold !== hold) return;
        // 8 steps/s after 350 ms, smoothly reaching 20 steps/s at 1.5 s.
        const rate = 8 + 12 * Math.min(1, Math.max(0, (elapsed - 350) / 1150));
        // Rendering and geometry work belongs inside this interval.
        holdTimer = setTimer(tick, Math.max(0, 1000 / rate - (holdNow() - tickStarted)));
      }
      function start(event, key) {
        if (!canHoldWager(button) || wagerHold) return;
        const hold = { button, key, pointerId: key ? undefined : event.pointerId,
          largeStep: Boolean(event.ctrlKey), started: holdNow() };
        wagerHold = hold;
        lastHoldSound = -Infinity;
        if (!key) button.setPointerCapture?.(event.pointerId);
        if (!adjustWager(direction, { largeStep: hold.largeStep })) { stopWagerHold(); return; }
        if (wagerHold === hold) holdTimer = setTimer(tick, 350);
      }
      button.addEventListener("pointerdown", event => {
        if (event.button !== 0 || event.isPrimary === false) return;
        suppressPointerClick = true;
        // Native focus stays intact; capture keeps a content-sized button held as it slides.
        start(event);
      });
      for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
        button.addEventListener(type, event => {
          if (wagerHold?.button === button && wagerHold.pointerId === event.pointerId) stopWagerHold();
        });
      }
      button.addEventListener("click", event => {
        if (suppressPointerClick && event.detail !== 0) { suppressPointerClick = false; return; }
        if (canHoldWager(button)) adjustWager(direction, { largeStep: event.ctrlKey });
      });
      button.addEventListener("keydown", event => {
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        if (!event.repeat) start(event, event.key);
      });
      button.addEventListener("keyup", event => {
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        if (wagerHold?.button === button && wagerHold.key === event.key) stopWagerHold();
      });
      button.addEventListener("blur", stopWagerHold);
      button.addEventListener("dragstart", event => event.preventDefault());
    }

    function adjustWager(direction, { automatic = false, largeStep = false } = {}) {
      if (!nodes || destroyed || phase !== "wagering" || submitting || abortBlockedMatchId || saveFailure(readSnapshot(), locale()) || isFetishItemShopOpen()) return false;
      const maximum = Math.min(wagerCeiling(), Math.max(0, Math.floor(Number(readSnapshot().balance) || 0)));
      if (maximum < 1) return false;
      if (!automatic) {
        stopSeductionTimer();
        setText(nodes.seductionAnnouncement, "");
        if (direction < 0 && anticipation?.isSeducing()) {
          if (!seductionCountered && seductionAdds > 0) seductionTaunt("counter");
          seductionCountered = true;
          pauseSeduction();
        }
      }
      enterAmountEditing();
      const current = Number(nodes.input.value) / CURRENCY_UNIT;
      const minimum = Math.min(MIN_STAKE, maximum);
      const rounded = direction > 0 ? Math.floor(current) : Math.ceil(current);
      const step = largeStep ? WAGER_LARGE_STEP_YUAN / CURRENCY_UNIT : WAGER_ADJUSTMENT_UNITS;
      const adjusted = (Number.isFinite(rounded) ? rounded : 0) + direction * step;
      // A large step down stops at the minimum stake first; the next press clears the draft.
      const floor = largeStep && current > minimum ? minimum : 0;
      const candidate = direction > 0 ? Math.max(minimum, adjusted) : adjusted < minimum ? floor : adjusted;
      const nextValue = String(Math.max(0, Math.min(maximum, candidate)) * CURRENCY_UNIT);
      if (Number(nextValue) === Number(nodes.input.value)) return false;
      nodes.input.value = nextValue;
      draftAmount = String(nodes.input.value);
      clearInputError();
      queueWagerPreview();
      renderAmountMode(readSnapshot());
      return true;
    }

    function sizeAmountField() {
      if (!nodes) return;
      const raw = String(nodes.input.value || "");
      const formatted = raw.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      setText(nodes.amountDisplay, formatted);
      // Times New Roman lining digits are .5em; its comma is .25em.
      // Preserve native number entry and validation; format the resting display.
      const commas = (formatted.match(/,/g) || []).length;
      const width = Math.max(1, raw.length) * .5 + commas * .25;
      nodes.portraitControls.style.setProperty("--wager-number-width", width + "em");
      nodes.portraitControls.style.setProperty("--wager-amount-font-size", raw.length > 9 ? "12px" : "14px");
    }

    function clearInputError() {
      if (!nodes) return;
      sizeAmountField();
      if (abortBlockedMatchId) {
        setText(nodes.error, abortBlockedMessage || copy(locale(), "refundFailed"));
        nodes.submit.disabled = true;
        return;
      }
      const snapshot = readSnapshot();
      syncBills(snapshot);
      nodes.input.setAttribute("aria-invalid", "false");
      if (!saveFailure(snapshot, locale())) setText(nodes.error, "");
    }

    function renderWagerForm(snapshot) {
      resetWagerSeduction();
      cancelWagerPreview(true);
      clearBankruptcyPresentation();
      bills?.cancel();
      draftVisible = false;
      showEntry();
      requestCameraView("left", phase !== "wagering");
      phase = "wagering";
      activeResult = null;
      nodes.result.classList.add("wager-visually-hidden");
      nodes.dock.dataset.phase = phase;
      applyLocale();
      setHidden(nodes.form, false);
      setHidden(nodes.recovery, true);
      setHidden(nodes.result, true);
      const balance = Math.max(0, Math.floor(Number(snapshot.balance) || 0));
      draftAmount = "0";
      editingAmount = false;
      nodes.input.value = draftAmount;
      nodes.input.max = String(Math.min(balance, wagerCeiling()) * CURRENCY_UNIT);
      nodes.input.setAttribute("aria-invalid", "false");
      clearInputError();
      const failure = saveFailure(snapshot, locale());
      nodes.submit.disabled = Boolean(failure);
      setText(nodes.error, failure);
      updateMoney(snapshot);
    }

    function refreshEnding() {
      bankruptcyTaunt?.setLocale(locale());
      endingView?.render(readSnapshot().ending, readSnapshot());
    }
    function startEnding(kind) {
      if (!endingView || !economy.beginEnding || kind !== "bad") return false;
      if (!economy.beginEnding(kind).ok) return false;
      const progress = readSnapshot().ending;
      if (!progress) return false;
      showEntry();
      nodes.dock.dataset.phase = phase;
      nodes.dock.hidden = true;
      defeatDeclaration?.hide();
      clearCharacterCopy();
      requestCameraView("center", true);
      documentLike.body.dataset.endingScene = kind;
      refreshEnding(); syncBoardLock();
      return true;
    }
    function continueEnding() {
      const before = readSnapshot();
      if (!before.ending?.card) return false;
      if (before.ending.kind === "bad") {
        if (!beginNewRun({ animate: true })) {
          endingView.error(isEnglishLocale() ? "Progress could not be saved. Reload and try again." : "無法儲存進度，請重新載入後再試。");
          return false;
        }
      } else {
        if (!economy.finishEnding().ok) {
          endingView.error(isEnglishLocale() ? "Progress could not be saved. Reload and try again." : "無法儲存進度，請重新載入後再試。");
          return false;
        }
        renderWagerForm(readSnapshot());
      }
      endingView?.render(null); delete documentLike.body.dataset.endingScene;
      return true;
    }

    function renderBankruptcy(snapshot) {
      if (snapshot && snapshot.trueEndClimax) return enterTrueEndClimax(snapshot);
      defeatDeclaration?.setOutfit(snapshot.bankruptcyOutfit);
      cancelWagerPreview(true);
      clearBankruptcyPresentation();
      if (defeatDeclaration && !snapshot.declaration) {
        const started = beginDeclaration();
        if (started && started.ok === false) {
          setText(nodes?.error, String(started.error || copy(locale(), "save")));
        }
        snapshot = readSnapshot();
      }
      draftVisible = false;
      showEntry();
      requestCameraView("center");
      phase = "bankrupt"; refreshServiceInvite();
      editingAmount = false;
      nodes.dock.dataset.phase = phase;
      applyLocale();
      setHidden(nodes.form, true);
      const declarationComplete = !defeatDeclaration || (snapshot.declaration?.status === "completed"
        && snapshot.declaration?.phase === "complete");
      setHidden(nodes.recovery, !declarationComplete);
      setHidden(nodes.result, true);
      nodes.result.classList.add("wager-visually-hidden");
      setText(nodes.result, "");
      const failure = saveFailure(snapshot, locale());
      const origin = snapshot.lastResult;
      const animateBeats = Boolean(activeResult && origin && resultIdentity(activeResult) === resultIdentity(origin) && !prefersReducedMotion());
      nodes.dock.dataset.bankruptcyBeat = animateBeats ? "bills" : "ready";
      if (documentLike.body && documentLike.body.dataset) documentLike.body.dataset.bankruptcyBeat = animateBeats ? "bills" : "ready";
      // Keep the recovery action keyboard-focusable while its visual reveal is
      // pending. CSS still withholds pointer interaction until the button beat.
      nodes.recover.disabled = Boolean(failure) || !declarationComplete;
      setText(nodes.error, failure);
      updateMoney(snapshot);
      if (animateBeats) bills?.beginBankruptcy(Math.max(1, Math.floor(Number(origin.wager) || 1)));
      if (bankruptcyTaunt) {
        const showTaunt = () => {
          bankruptcyTaunt.show({ animate: !prefersReducedMotion(), outfit: snapshot.bankruptcyOutfit });
          if (declarationComplete) bankruptcyTaunt.restoreFinal();
        };
        if (animateBeats) scheduleBankruptcyBeat(showTaunt, BANKRUPTCY_TAUNT_AT_MS);
        else showTaunt();
      }
      const showDeclaration = () => {
        if (!defeatDeclaration || declarationComplete) return;
        nodes.dock.dataset.bankruptcyBeat = "declaration";
        if (documentLike.body?.dataset) documentLike.body.dataset.bankruptcyBeat = "declaration";
        defeatDeclaration.resume(snapshot.declaration, { reducedMotion: prefersReducedMotion(), focus: true, outfit: snapshot.bankruptcyOutfit });
      };
      if (!animateBeats) showDeclaration();
      if (declarationComplete && endingView) startEnding("bad");
      const dispatchCopy = () => {
        if (!origin || !resultIdentity(origin) || !origin.tierId) return;
        const key = bankruptcyCopyKey(origin, snapshot);
        dispatchCharacterCopy("bankruptcy", copyContext(origin, snapshot, key, { winner: origin.winner }));
      };
      if (!animateBeats) dispatchCopy();
      else {
        scheduleBankruptcyBeat(() => {
          nodes.dock.dataset.bankruptcyBeat = "dim";
          if (documentLike.body && documentLike.body.dataset) documentLike.body.dataset.bankruptcyBeat = "dim";
          dispatchCopy();
        }, BANKRUPTCY_DIM_AT_MS);
        scheduleBankruptcyBeat(() => {
          if (declarationComplete) {
            nodes.dock.dataset.bankruptcyBeat = "button";
            if (documentLike.body && documentLike.body.dataset) documentLike.body.dataset.bankruptcyBeat = "button";
            nodes.recover.disabled = Boolean(saveFailure(readSnapshot(), locale()));
          } else showDeclaration();
        }, BANKRUPTCY_BUTTON_AT_MS);
        scheduleBankruptcyBeat(() => {
          if (declarationComplete) {
            nodes.dock.dataset.bankruptcyBeat = "ready";
            if (documentLike.body && documentLike.body.dataset) documentLike.body.dataset.bankruptcyBeat = "ready";
          }
        }, BANKRUPTCY_READY_AT_MS);
      }
    }

    function progressionFor(match) {
      const progression = progressionModule();
      if (!progression || typeof progression.tierForWager !== "function") {
        throw new Error(copy(locale(), "progressionMissing"));
      }
      const tier = progression.tierForWager(match.wager);
      if (!tier) throw new Error(copy(locale(), "tierMissing"));
      return tier;
    }

    function activeFromBegin(result, snapshot) {
      if (result && result.active) return result.active;
      if (result && result.match) return result.match;
      if (result && result.id && result.wager) return result;
      return snapshot.active || null;
    }

    function blockAfterAbort(match, message) {
      clearSettlementTimer();
      abortBlockedMatchId = String(match && match.id || "unknown");
      abortBlockedMessage = message || copy(locale(), "refundFailed");
      phase = "wagering";
      activeResult = null;
      phaseIndex = -1;
      nodes.dock.dataset.phase = phase;
      setHidden(nodes.form, false);
      setHidden(nodes.recovery, true);
      setHidden(nodes.result, true);
      nodes.submit.disabled = true;
      updateMoney(readSnapshot());
      setText(nodes.error, abortBlockedMessage);
      return false;
    }

    function refundFailedStart(match) {
      const current = readSnapshot().active;
      if (!current || String(current.id) !== String(match.id)) {
        return blockAfterAbort(match, copy(locale(), "startupUnsafe"));
      }
      const refunded = abortWagerStart(match.id);
      if (!refunded || refunded.ok !== true) {
        const persistenceFailure = saveFailure({ saveStatus: refunded && refunded.error }, locale());
        return blockAfterAbort(match, persistenceFailure || copy(locale(), "refundFailed"));
      }
      const snapshot = readSnapshot();
      if (snapshot.active && String(snapshot.active.id) === String(match.id)) {
        return blockAfterAbort(match, copy(locale(), "refundFailed"));
      }
      clearSettlementTimer();
      seenResultId = resultIdentity(refunded.result) || resultIdentity(snapshot.lastResult) || seenResultId;
      abortBlockedMatchId = "";
      abortBlockedMessage = "";
      clearCharacterCopy();
      try {
        onAbort(match);
      } catch (_error) {
        // The economy refund is already committed; presentation recovery must continue.
      }
      renderWagerForm(snapshot);
      setHidden(nodes.result, true);
      setText(nodes.error, copy(locale(), "startupRefunded"));
      return false;
    }

    function finishWagerStart(matchId) {
      const snapshot = readSnapshot();
      if (destroyed || phase !== "placing" || String(snapshot.active?.id || "") !== String(matchId)) return;
      phase = "idle"; refreshServiceInvite();
      nodes.dock.dataset.phase = phase;
      updateMoney(snapshot);
      hideEntry();
      requestCameraView("center", true);
      if (paused) { onResume(); paused = false; }
    }

    function handleSubmit(event, { animatePickup = true } = {}) {
      if (event && typeof event.preventDefault === "function") event.preventDefault();
      if (destroyed || options.introActive?.() || submitting || phase !== "wagering" || isFetishItemShopOpen()) return false;
      if (!editingAmount && !draftVisible) enterAmountEditing();
      if (abortBlockedMatchId) {
        setText(nodes.error, abortBlockedMessage || copy(locale(), "refundFailed"));
        nodes.submit.disabled = true;
        return false;
      }
      let snapshot = readSnapshot();
      const persistenceError = saveFailure(snapshot, locale());
      if (persistenceError) {
        setText(nodes.error, persistenceError);
        nodes.submit.disabled = true;
        return false;
      }
      const validation = validateWager(nodes.input.value, snapshot.balance, wagerCeiling(), locale());
      if (!validation.ok) {
        setText(nodes.error, validation.error);
        nodes.input.setAttribute("aria-invalid", "true");
        nodes.input.focus();
        return false;
      }
      const selectedService = serviceScenes().find(scene => String(scene.id) === pendingServiceId(snapshot));
      if (selectedService && validation.wager < selectedService.costYuan / CURRENCY_UNIT) {
        setText(nodes.error, selectedService.offerLine || copy(locale(), "serviceMinimum"));
        nodes.input.setAttribute("aria-invalid", "true");
        nodes.input.focus();
        return false;
      }
      cancelWagerPreview(true);
      stopSeductionTimer();
      const declinedTrueEnd = Boolean(snapshot.trueEndOffer);
      if (declinedTrueEnd) clearTrueEndInviteState();
      nodes.submit.disabled = true;
      nodes.input.setAttribute("aria-invalid", "false");
      setText(nodes.error, "");
      let startedMatch = null;
      let submitBlocked = false;
      submitting = true;
      try {
        const result = beginWager(validation.wager);
        if (result && result.ok === false) {
          const persistenceFailure = saveFailure({ saveStatus: result.error }, locale());
          submitBlocked = Boolean(persistenceFailure);
          throw new Error(persistenceFailure || copy(locale(), "wagerPending"));
        }
        startedMatch = activeFromBegin(result, {});
        snapshot = readSnapshot();
        const match = startedMatch || activeFromBegin(result, snapshot);
        if (!match || !match.id) throw new Error(copy(locale(), "wagerPending"));
        startedMatch = match;
        const tier = progressionFor(match);
        if (onStart(match, tier) !== true) throw new Error(copy(locale(), "gamePending"));
        const confirmed = readSnapshot().active;
        if (!confirmed || String(confirmed.id) !== String(match.id) || confirmed.wager !== validation.wager) {
          throw new Error(copy(locale(), "wagerChanged"));
        }
        const confirmedSnapshot = readSnapshot();
        if (declinedTrueEnd) {
          const script = trueEndScriptData();
          const line = script?.decline?.[copyLanguage()] || script?.decline?.["zh-TW"] || "";
          if (line && onTrueEndLine) {
            try { onTrueEndLine(line, { stage: "decline", id: "D-1" }); } catch (_error) { /* cosmetic */ }
          }
          if (onTrueEndDecline) {
            try { onTrueEndDecline(); } catch (_error) { /* cosmetic */ }
          }
        }
        phase = "placing"; refreshServiceInvite();
        nodes.dock.dataset.phase = phase;
        let animating = false;
        try { animating = animatePickup && bills?.beginPickup?.(confirmed, finishWagerStart) === true; }
        catch (_error) { bills?.cancel(); }
        if (animating) {
          updateMoney(confirmedSnapshot);
          hideEntry();
          requestCameraView("right", true);
        } else {
          finishWagerStart(confirmed.id);
        }
        return true;
      } catch (error) {
        bills?.cancel();
        if (startedMatch) return refundFailedStart(startedMatch);
        setText(nodes.error, String(error && error.message || error || copy(locale(), "wagerFailed")));
        nodes.submit.disabled = submitBlocked || Boolean(saveFailure(readSnapshot(), locale()));
        syncBills();
        return false;
      } finally {
        submitting = false;
        refreshFetishItemShopTrigger();
        refreshServiceInvite();
        if (phase === "wagering") syncBills();
      }
    }

    function handleRecover() {
      if (destroyed || phase !== "bankrupt") return false;
      return beginNewRun({ animate: true });
    }

    function handleBankruptcyPortraitClick() {
      if (destroyed || phase !== "bankrupt") return false;
      // Consume ended-run portrait clicks before the generic restart path can replay bankruptcy bills.
      if (defeatDeclaration) return true;
      bankruptcyTaunt?.advance();
      return true;
    }

    function beginNewRun(transitionOptions = {}) {
      nodes.recover.disabled = true;
      const boardModule = view && view.ChessBoardView;
      const beforeLayout = transitionOptions.animate && boardModule?.captureNewRunPieceLayout
        ? boardModule.captureNewRunPieceLayout(documentLike) : [];
      const originSnapshot = readSnapshot();
      let recoverBlocked = false;
      try {
        const result = startNewRun();
        if (result && result.ok === false) {
          const persistenceFailure = saveFailure({ saveStatus: result.error }, locale());
          recoverBlocked = Boolean(persistenceFailure);
          throw new Error(persistenceFailure || copy(locale(), "recoverPending"));
        }
        const snapshot = readSnapshot();
        const failure = saveFailure(snapshot, locale());
        if (failure) throw new Error(failure);
        if (Number(snapshot.balance) <= 0) throw new Error(copy(locale(), "recoverPending"));
        // A new run is not a bailout or a continuation of the defeated match.
        clearCharacterCopy();
        seenResultId = resultIdentity(snapshot.lastResult);
        activeResult = null;
        try { onNewRun(snapshot, originSnapshot); } catch (_error) { /* Ledger already committed. */ }
        renderWagerForm(snapshot);
        newRunTransition?.cancel?.();
        newRunTransition = transitionOptions.animate && boardModule?.playNewRunTransition
          ? boardModule.playNewRunTransition(documentLike, beforeLayout, { onSound: emitSound }) : null;
        // The recovery press has completed. Reveal the new amount field even
        // when the player manually stopped at a partial view of the same table.
        requestCameraView("left", true);
        optionsIntroStart();
        return true;
      } catch (error) {
        if (phase !== "bankrupt") renderBankruptcy(readSnapshot());
        setText(nodes.error, String(error && error.message || error || copy(locale(), "recoverFailed")));
        nodes.recover.disabled = recoverBlocked || Boolean(saveFailure(readSnapshot(), locale()));
        return false;
      }
    }

    function clearSettlementTimer() {
      if (timer !== null) clearTimer(timer);
      timer = null;
      generation += 1;
    }

    function scheduleBankruptcyBeat(callback, delay) {
      const expectedGeneration = generation;
      const handle = setTimer(() => {
        bankruptcyTimers = bankruptcyTimers.filter((item) => item !== handle);
        if (destroyed || expectedGeneration !== generation || phase !== "bankrupt") return;
        callback();
      }, delay);
      bankruptcyTimers.push(handle);
      return handle;
    }

    function clearBankruptcyPresentation() {
      endingView?.render(null); if (documentLike.body?.dataset) delete documentLike.body.dataset.endingScene;
      bankruptcyTimers.splice(0).forEach(clearTimer);
      bankruptcyTaunt?.cancel();
      defeatDeclaration?.hide();
      if (nodes) delete nodes.dock.dataset.bankruptcyBeat;
      if (documentLike.body && documentLike.body.dataset) delete documentLike.body.dataset.bankruptcyBeat;
    }

    function finishSettlement(expectedGeneration) {
      if (destroyed || expectedGeneration !== generation) return false;
      if (!canFinishSettlement()) {
        if (timer === null) {
          const handle = setTimer(() => {
            if (timer !== handle) return;
            timer = null;
            finishSettlement(expectedGeneration);
          }, 100);
          timer = handle;
        }
        return false;
      }
      clearSettlementTimer();
      const snapshot = readSnapshot();
      const result = activeResult;
      settlementCopyLocale = "";
      updateMoney(snapshot);
      for (const event of Object.values(SETTLEMENT_COPY_EVENTS)) releaseCharacterCopy(event);
      if (snapshot.trueEndClimax) {
        enterTrueEndClimax(snapshot);
      } else if (Number(snapshot.balance) <= 0) renderBankruptcy(snapshot);
      else {
        renderWagerForm(snapshot);
      }
      return true;
    }

    function advanceSettlement(expectedGeneration) {
      if (destroyed || expectedGeneration !== generation) return false;
      phaseIndex += 1;
      if (phaseIndex >= SETTLEMENT_PHASES.length) return finishSettlement(expectedGeneration);
      phase = SETTLEMENT_PHASES[phaseIndex]; refreshServiceInvite();
      nodes.dock.dataset.phase = phase;
      nodes.tableMoney.dataset.phase = phase;
      const snapshot = readSnapshot();
      updateMoney(snapshot);
      renderSettlementScene();
      // Retry once the authored money pose is displayed, without restarting
      // an already accepted camera tween.
      if (["count", "show"].includes(phase) && ((handoff && normalizeWinner(activeResult?.winner) === "player")
        || (opponentWinPose && normalizeWinner(activeResult?.winner) === "opponent"))) requestCameraView("right", true);
      if (settlementCopyLocale && locale() === settlementCopyLocale && documentLike.visibilityState !== "hidden") {
        const event = SETTLEMENT_COPY_EVENTS[phase];
        const pose = opponentWinPose.snapshot();
        const artworkReady = phase === "count" ? pose.ready && !pose.usingFallback
          : phase !== "show" || pose.ready;
        if (event && artworkReady) {
          dispatchCharacterCopy(event, copyContext(activeResult, snapshot, settlementCopyKey(activeResult, event), {
            winner: activeResult.winner
          }));
        }
      }
      const handle = setTimer(() => {
        if (timer !== handle) return;
        timer = null;
        advanceSettlement(expectedGeneration);
      }, settlementDuration());
      timer = handle;
      return true;
    }

    function prefersReducedMotion() {
      return Boolean(view && typeof view.matchMedia === "function"
        && view.matchMedia(["(prefers-reduced", "motion: reduce)"].join("-")).matches);
    }

    // Presentation only: the economy has already settled; the storyboard waits for a service ending.
    function playSettlementWhenAllowed(result) {
      if (canStartSettlement(result)) return playSettlement(result);
      clearSettlementTimer();
      ensureDOM();
      phase = "service-ending"; refreshServiceInvite();
      nodes.dock.dataset.phase = phase;
      const expectedGeneration = generation;
      const handle = setTimer(() => {
        if (timer !== handle) return;
        timer = null;
        if (destroyed || expectedGeneration !== generation) return;
        playSettlementWhenAllowed(result);
      }, 100);
      timer = handle;
      return true;
    }

    function playSettlement(result) {
      const latest = readSnapshot();
      if (latest.trueEndClimax || (result && result.trueEndMatch)) {
        return enterTrueEndClimax(latest);
      }
      bills?.cancel();
      ensureDOM();
      clearSettlementTimer();
      activeResult = result;
      phaseIndex = -1;
      phase = SETTLEMENT_PHASES[0]; refreshServiceInvite();
      nodes.result.classList.add("wager-visually-hidden");
      editingAmount = false;
      const expectedGeneration = generation;
      showEntry();
      const winner = normalizeWinner(result.winner);
      requestCameraView((handoff && winner === "player") || (opponentWinPose && winner === "opponent") ? "right" : "left");
      nodes.dock.dataset.phase = phase;
      setHidden(nodes.form, true);
      setHidden(nodes.recovery, true);
      applyLocale();
      nodes.dock.setAttribute("aria-label", copy(locale(), "settlement"));
      setText(nodes.result, resultText(result, locale()));
      setHidden(nodes.result, false);
      const economySnapshot = readSnapshot();
      updateMoney(economySnapshot);
      const event = settlementCopyEvent(result);
      const reducedMotion = prefersReducedMotion();
      settlementCopyLocale = "";
      releaseCharacterCopy("betThreshold");
      releaseCharacterCopy("askNextBet");
      if (event && resultIdentity(result) && result.tierId && documentLike.visibilityState !== "hidden") {
        const context = copyContext(result, economySnapshot, settlementCopyKey(result, event), { winner: result.winner });
        if (winner === "opponent" && !reducedMotion && opponentWinPose?.canPresentStoryboard?.() && hasSettlementCopy(context)) {
          settlementCopyLocale = locale();
        } else {
          dispatchCharacterCopy(event, context);
        }
      }
      if (reducedMotion) return finishSettlement(expectedGeneration);
      return advanceSettlement(expectedGeneration);
    }

    function initializeSeenResult(snapshot) {
      if (initialized) return;
      initialized = true;
      const result = snapshot.lastResult;
      if (result && shouldResumeSettlement(result, snapshot)) {
        seenResultId = "";
        return;
      }
      seenResultId = resultIdentity(result);
      if (!seenResultId) return;
      const event = settlementCopyEvent(result);
      if (event) dispatchedCopyKeys.add(settlementCopyKey(result, event));
      dispatchedCopyKeys.add(bankruptcyCopyKey(result, snapshot));
    }

    function sync() {
      if (destroyed || options.introActive?.()) return snapshot();
      if (readSnapshot().ending && documentLike.body?.dataset.endingScene) { refreshEnding(); return snapshot(); }
      if (isCampaign()) {
        if (nodes) suspend();
        else clearCharacterCopy();
        return snapshot();
      }
      ensureDOM();
      setWagerMode(true);
      nodes.tableMoney.hidden = false;
      nodes.tableHistory.hidden = false;
      const economySnapshot = readSnapshot();
      applyLocale();
      if (settlementCopyLocale && locale() !== settlementCopyLocale) settlementCopyLocale = "";
      initializeSeenResult(economySnapshot);
      updateMoney(economySnapshot);
      const persistenceFailure = saveFailure(economySnapshot, locale());
      if (persistenceFailure) {
        showEntry();
        nodes.submit.disabled = true;
        nodes.recover.disabled = true;
        setText(nodes.error, persistenceFailure);
        syncBoardLock();
        return snapshot();
      }
      const resultId = resultIdentity(economySnapshot.lastResult);
      if (resultId && resultId !== seenResultId) {
        seenResultId = resultId;
        playSettlementWhenAllowed(economySnapshot.lastResult);
      }
      return snapshot();
    }

    function optionsIntroStart() {
      const alreadyActive = Boolean(options.introActive?.());
      if (!options.startIntro || !options.startIntro()) return false;
      if (!alreadyActive) onPause();
      nodes.dock.hidden = true;
      // Intro temporarily owns the camera; invalidate the cached wager view so
      // its completion restores the full betting frame even in the same phase.
      requestCameraView("center", true);
      syncBoardLock();
      return true;
    }

    function requestWager(options = {}) {
      if (destroyed) return false;
      if (submitting || isFetishItemShopOpen()) return true;
      if (phase === "ending" || phase === "true-end-accept" || phase === "true-end-climax") return true;
      if (phase === "placing" || phase === "item-payment" || phase === "service-ending" || SETTLEMENT_PHASES.includes(phase)) return true;
      if (isCampaign()) {
        if (nodes) suspend();
        else clearCharacterCopy();
        return false;
      }
      ensureDOM();
      setWagerMode(true);
      if (optionsIntroStart()) return true;
      nodes.tableMoney.hidden = false;
      nodes.tableHistory.hidden = false;
      let economySnapshot = readSnapshot();
      applyLocale();
      initializeSeenResult(economySnapshot);
      if (!endingView && options.startup === true && !economySnapshot.active && Number(economySnapshot.balance) === 0
        && !shouldResumeSettlement(economySnapshot.lastResult, economySnapshot)
        && (!defeatDeclaration || economySnapshot.declaration?.status === "completed") && !saveFailure(economySnapshot, locale())) {
        // Opening the game starts the next run; an in-session defeat still waits for the icon.
        return beginNewRun({ animate: false });
      }
      showEntry();
      if (abortBlockedMatchId) {
        nodes.submit.disabled = true;
        setText(nodes.error, abortBlockedMessage || copy(locale(), "refundFailed"));
        return true;
      }
      if (economySnapshot.active) {
        const activeId = String(economySnapshot.active.id || "");
        if (activeId && forfeitedActiveId !== activeId) {
          forfeitedActiveId = activeId;
          onForfeit();
          economySnapshot = readSnapshot();
          const resultId = resultIdentity(economySnapshot.lastResult);
          if (resultId && resultId !== seenResultId) {
            seenResultId = resultId;
            return playSettlementWhenAllowed(economySnapshot.lastResult);
          }
        }
      }
      if (economySnapshot.trueEndClimax) {
        enterTrueEndClimax(economySnapshot);
      } else if (Number(economySnapshot.balance) <= 0) renderBankruptcy(economySnapshot);
      else {
        renderWagerForm(economySnapshot);
      }
      return true;
    }

    function blocked() {
      return !isCampaign() && Boolean(options.introActive?.() || entryOpen || phase !== "idle");
    }

    function suspend() {
      stopWagerHold();
      if (destroyed) return false;
      const interruptedPayment = fetishItemPayment;
      fetishItemPayment = null;
      resetWagerSeduction();
      cancelWagerPreview(true);
      clearTrueEndInviteState();
      settlementCopyLocale = "";
      clearSettlementTimer();
      clearBankruptcyPresentation();
      newRunTransition?.cancel?.();
      newRunTransition = null;
      bills?.cancel();
      handoff?.cancel();
      opponentWinPose?.cancel();
      anticipation?.cancel();
      mindPressure?.sync({ active: false });
      wagerStep = 0;
      draftVisible = false;
      clearCharacterCopy();
      activeResult = null;
      phaseIndex = -1;
      phase = "idle"; refreshServiceInvite();
      if (nodes) {
        nodes.dock.dataset.phase = phase;
        nodes.tableMoney.dataset.phase = phase;
        nodes.tableMoney.dataset.outcome = "";
        nodes.tableMoney.hidden = true;
        nodes.winningsHover.hidden = true;
        nodes.tableHistory.hidden = true;
        nodes.settlementScene.hidden = true;
        hideEntry();
        nodes.dock.hidden = true;
        nodes.portraitControls.hidden = true;
        nodes.surrender.hidden = true;
      }
      setWagerMode(false);
      paused = false;
      requestCameraView("center");
      notifyFetishItemPayment(interruptedPayment);
      return true;
    }

    function destroy() {
      stopWagerHold();
      if (controlsGeometryFrame != null) view?.cancelAnimationFrame?.(controlsGeometryFrame);
      view?.removeEventListener?.("blur", stopWagerHold);
      documentLike.removeEventListener?.("visibilitychange", stopHiddenWagerHold);
      if (trueEndDocClickHandler) {
        documentLike.removeEventListener?.("click", trueEndDocClickHandler, true);
        trueEndDocClickHandler = null;
      }
      clearTrueEndInviteState();
      holdDisabledObserver?.disconnect();
      if (destroyed) return false;
      const interruptedPayment = fetishItemPayment;
      fetishItemPayment = null;
      resetWagerSeduction();
      documentLike.removeEventListener?.("visibilitychange", syncSeductionVisibility);
      cancelWagerPreview(true);
      settlementCopyLocale = "";
      clearSettlementTimer();
      clearBankruptcyPresentation();
      newRunTransition?.cancel?.();
      newRunTransition = null;
      bills?.destroy();
      handoff?.destroy();
      opponentWinPose?.destroy();
      bankruptcyTaunt?.destroy();
      defeatDeclaration?.destroy();
      endingView?.destroy();
      anticipation?.destroy();
      tableMoneyProjection?.destroy();
      mindPressure?.destroy();
      clearCharacterCopy();
      destroyed = true;
      entryOpen = false;
      phase = "idle"; refreshServiceInvite();
      if (nodes) {
        nodes.emptyPile.remove();
        nodes.portraitControls.remove();
        nodes.dock.remove();
        nodes.winningsHover.remove();
        nodes.tableMoney.remove();
        nodes.tableHistory.remove();
        nodes.settlementScene.remove();
      }
      setWagerMode(false);
      nodes = null;
      notifyFetishItemPayment(interruptedPayment);
      return true;
    }

    function snapshot() {
      const economySnapshot = destroyed ? {} : readSnapshot();
      const characterCopy = Object.freeze({
        played: characterCopyState.played,
        id: characterCopyState.id,
        event: characterCopyState.event,
        text: copyLanguage() === characterCopyState.locale ? characterCopyState.text : "",
        key: characterCopyState.key,
        matchId: characterCopyState.matchId,
        tierId: characterCopyState.tierId,
        visible: false
      });
      return Object.freeze({
        initialized,
        destroyed,
        blocked: blocked(),
        modalOpen: Boolean(isFetishItemShopOpen()),
        serviceInvite: serviceInviteKey ? JSON.parse(serviceInviteKey).sceneId : "",
        trueEndBeat: trueEndInviteBeat ? { ...trueEndInviteBeat } : null,
        pendingServiceId: pendingServiceId(economySnapshot),
        fetishItemPayment: fetishItemPayment ? { active: true, units: fetishItemPayment.units } : { active: false, units: 0 },
        entryOpen,
        amountMode: amountMode(),
        draftAmount,
        draftVisible,
        bills: bills?.snapshot() || null,
        handoff: handoff?.snapshot() || null,
        opponentWinPose: opponentWinPose?.snapshot() || null,
        anticipation: anticipation?.snapshot() || null,
        seduction: { adds: seductionAdds, countered: seductionCountered, pending: seductionTimer !== null, resumes: seductionResumeTimer !== null },
        historyProjection: tableMoneyProjection?.snapshot() || null,
        wagerPressure: mindPressure?.snapshot() || null,
        step: wagerStep,
        phase,
        bankruptcyBeat: nodes && nodes.dock.dataset.bankruptcyBeat || "",
        declaration: defeatDeclaration?.snapshot() || null,
        newRunTransition: newRunTransition ? { active: newRunTransition.active, durationMs: newRunTransition.durationMs, pieceCount: newRunTransition.pieceCount } : null,
        phaseIndex,
        seenResultId,
        abortBlocked: Boolean(abortBlockedMatchId),
        activeResultId: resultIdentity(activeResult),
        cameraView,
        characterCopy,
        balance: Math.max(0, Math.floor(Number(economySnapshot.balance) || 0)),
        opponentWinnings: Math.max(0, Math.floor(Number(economySnapshot.opponentWinnings) || 0)),
        runOver: Number(economySnapshot.balance) === 0 && !economySnapshot.active,
        runNumber: Number(economySnapshot.runNumber) || 1
      });
    }

/* release:test-mutators-0 */
/* release:test-mutators-1 */
/* release:test-mutators-2 */
    return Object.freeze({
      blocked, destroy, requestWager, snapshot, suspend, sync, /* release:test-exports-0 *//* release:test-exports-1 *//* release:test-exports-2 */
      pickupFocus: () => bills?.pickupFocus() || null,
      acceptServiceInvite: () => {
        if (!serviceInviteKey) return false;
        const id = JSON.parse(serviceInviteKey).sceneId;
        return id === "true-end-2" ? acceptTrueEndInvite() : acceptServiceInvite(id);
      },
      advanceTrueEndBeat,
      refreshFetishItemShopTrigger, focusFetishItemShopTrigger, openFetishItemShop, playFetishItemPayment,
      handleBankruptcyPortraitClick,
      handleBankruptcyKeyDown: (event) => phase === "bankrupt" && defeatDeclaration?.handleKey(event),
      handleTrueEndKeyDown,
      handleTrueEndPortraitClick,
      notifyTrueEndClimaxDone,
/* release:test-properties-0 *//* release:test-properties-1 */    });
  }

  return Object.freeze({
    CURRENCY_UNIT,
    money,
    visualBanknotes,
    PHASE_DURATION_MS,
    PHASE_DURATIONS_MS,
    SETTLEMENT_PHASES,
    banknoteCount,
    SEDUCTION_TAUNTS,
    LOSS_STACK_THRESHOLDS,
    lossStackLayout,
    createController,
    normalizeWinner,
    resultIdentity,
    resultText,
    saveFailure,
    validateWager
  });
});
