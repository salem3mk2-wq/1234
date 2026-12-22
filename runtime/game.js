    (() => {
      "use strict";

      const COLS = 9;
      const ROWS = 10;
      const RED = "red";
      const BLACK = "black";
      document.documentElement.style.setProperty("--board-wood", `url("${new URL("content-assets/physical-chess-v1/walnut.webp", document.baseURI).href}")`);
      const RELEASE_BUILD_ID = document.querySelector('meta[name="chess-build"]')?.content || "development";
      const FETISH_ITEM_ART = {
        stockings: {
          name: { "zh-TW": "短絲襪", en: "Stocking socks" },
          buySrc: "generated-assets/fetish-item/stockings_buy.png",
          maskSrc: "generated-assets/fetish-item/stockings_mask.png"
        },
        panties: {
          name: { "zh-TW": "內褲", en: "Panties" },
          buySrc: "generated-assets/fetish-item/panties_buy.png",
          maskSrc: "generated-assets/fetish-item/panties_mask.png"
        },
        bra: {
          name: { "zh-TW": "胸罩", en: "Bra" },
          buySrc: "generated-assets/fetish-item/bra_buy.png",
          maskSrc: "generated-assets/fetish-item/bra_mask.png"
        }
      };
      const FETISH_ITEM_CATALOG = window.ChessFetishItem.catalog.map(({ id, priceYuan }) => ({
        id, price: priceYuan, ...FETISH_ITEM_ART[id]
      }));
      const CG_ASSET_MANIFEST = Object.freeze([
        "content-assets/title-v1/grid.png",
        "content-assets/title-v1/col-zixuan.png",
        "content-assets/title-v1/de.png",
        "content-assets/title-v1/col-baibei.png",
        "content-assets/title-v1/col-xiangqi.png",
        "content-assets/title-v1/piece.png",
        "content-assets/title-v1/subtitle.png",

        "content-assets/ending-v1/hand-note-zh.png",
        "content-assets/ending-v1/hand-signature-zh.png",
        "content-assets/ending-v1/hand-tomorrow-zh.png",
        "content-assets/ending-v1/hand-note-en.png",
        "content-assets/ending-v1/hand-signature-en.png",
        "content-assets/ending-v1/hand-tomorrow-en.png",
        "content-assets/ending-v1/hand-underline.png",
        "content-assets/ending-v1/receipt-tear-top.png",
        "content-assets/ending-v1/receipt-tear-bottom.png",
        "content-assets/ending-v1/receipt-logo.png",
        "content-assets/true-end-v1/strip-1.png",
        "content-assets/true-end-v1/strip-2.png",
        "content-assets/true-end-v1/strip-3.png",
        "content-assets/true-end-v1/strip-4.png",
        "content-assets/true-end-v1/ride-cum-after.png",
        "content-assets/true-end-v1/ride-cum-climax-her.png",
        "content-assets/true-end-v1/ride-cum-climax-body.png",
        "content-assets/true-end-v1/ride-background.png",

        "generated-assets/intro/establish_door.png",
        "generated-assets/intro/establish_inside.png",
        "generated-assets/intro/tease_1.png",
        "generated-assets/intro/tease_2.png",
        "generated-assets/intro/tease_3.png",
        "generated-assets/intro/tease_4.png",
        "generated-assets/intro/knee_shoe.png",
        "generated-assets/intro/knee_shin.png",
        "generated-assets/intro/knee_lap.png",
        "generated-assets/intro/knee_legs.png",

        "content-assets/portrait-timer-v2/table-clean.webp",
        "content-assets/portrait-timer-v6/timer-user.webp",
        "content-assets/portrait-timer-v3/background-central.webp",
        "content-assets/portrait-timer-v3/background-panorama.webp",
        "content-assets/portrait-timer-v3/table-panorama.webp",
        "content-assets/ui-icons-v1/badge.png",
        "content-assets/ui-icons-v1/banknotes.png",
        "content-assets/ui-icons-v1/bra.png",
        "content-assets/ui-icons-v1/cancel.png",
        "content-assets/ui-icons-v1/confirm.png",
        "content-assets/ui-icons-v1/effectBra.png",
        "content-assets/ui-icons-v1/effectPanties.png",
        "content-assets/ui-icons-v1/effectStockings.png",
        "content-assets/ui-icons-v1/flag.png",
        "content-assets/ui-icons-v1/hint-bulb.png",
        "content-assets/ui-icons-v1/hint-bulb-off.png",
        "content-assets/ui-icons-v1/heel.png",
        "content-assets/ui-icons-v1/watch.png",
        "content-assets/stroke-mode-v1/under/residue_clean.png",
        "content-assets/ui-icons-v1/minus.png",
        "content-assets/ui-icons-v1/panties.png",
        "content-assets/ui-icons-v1/plus.png",
        "content-assets/ui-icons-v1/restart.png",
        "content-assets/ui-icons-v1/sole.png",
        "content-assets/ui-icons-v1/unavailable.png",
        "content-assets/ui-icons-v1/xiangqi.png",
        "content-assets/wager-money-v2/rmb-stack-used.webp",
        "content-assets/wager-bills-v1/rmb-100-plane.png",
        "content-assets/wager-bills-v2/bill-top.png",
        "content-assets/wager-bills-v2/bill-underneath.png",
        "content-assets/wager-bills-v2/bills-mask.png",
        "content-assets/wager-bills-v2/opponent-base.png",
        "content-assets/wager-handoff-v1/base.png",
        "content-assets/wager-handoff-v1/money.png",
        "content-assets/wager-handoff-v1/finger.png",
        "content-assets/wager-opponent-win-v1/pose.png",
        "content-assets/wager-bankruptcy-lingerie-v1/standing.webp",
        "content-assets/wager-bankruptcy-lingerie-v1/back-fingers.webp",
        "content-assets/wager-bankruptcy-lingerie-v1/grip.webp",
        "content-assets/wager-bankruptcy-lingerie-v1/stand.png",
        "content-assets/wager-bankruptcy-lingerie-v1/step-on.webp",
        "content-assets/wager-bankruptcy-v1/standing.webp",
        "content-assets/wager-bankruptcy-v1/grip.webp",
        "content-assets/wager-bankruptcy-v1/step-on.webp",
        "content-assets/declare-v1/boy.png",
        "generated-assets/declare/boy_kneel.png",
        "generated-assets/declare/boy_back.png",
        "content-assets/declare-v1/stand.png",
        "content-assets/wager-extra-poses-v1/counting-money.png",
        "content-assets/wager-extra-poses-v1/showing-money.png",
        "content-assets/wager-extra-poses-v1/inviting-wager.png",
        "content-assets/wager-extra-poses-v1/intrigue.png",
        "content-assets/wager-extra-poses-v1/shocked.png",
        "content-assets/wager-extra-poses-v1/sad.png",
        "content-assets/wager-extra-poses-v1/disappointed.png",
        "content-assets/physical-chess-v1/counter-ebony.webp",
        "content-assets/physical-chess-v1/walnut.webp",
        "content-assets/rule-cards-v4/01-horse-move.png",
        "content-assets/rule-cards-v4/02-horse-leg.png",
        "content-assets/rule-cards-v4/03-rook-path.png",
        "content-assets/rule-cards-v4/04-cannon-move.png",
        "content-assets/rule-cards-v4/05-cannon-screen.png",
        "content-assets/rule-cards-v4/06-elephant-move.png",
        "content-assets/rule-cards-v4/07-elephant-eye.png",
        "content-assets/rule-cards-v4/08-elephant-river.png",
        "content-assets/rule-cards-v4/09-advisor-palace.png",
        "content-assets/rule-cards-v4/10-general-palace.png",
        "content-assets/rule-cards-v4/11-soldier-before.png",
        "content-assets/rule-cards-v4/12-soldier-after.png",
        "content-assets/rule-cards-v4/13-facing-generals.png",
        "content-assets/rule-cards-v4/14-answer-check.png",
        "content-assets/rule-cards-v4/board-surface.png",
        "generated-assets/back.png",
        "generated-assets/back_reach.png",
        "generated-assets/back_shoe.png",
        "generated-assets/background.png",
        "generated-assets/boob/background.png",
        "generated-assets/boob/character.png",
        "generated-assets/boob/chessboard.png",
        "generated-assets/boob_lend.png",
        "generated-assets/boob_taunt.png",
        "generated-assets/chessboard.png",
        "generated-assets/cross.png",
        "generated-assets/fetish-item/stockings_buy.png",
        "generated-assets/fetish-item/stockings_mask.png",
        "generated-assets/fetish-item/panties_buy.png",
        "generated-assets/fetish-item/panties_mask.png",
        "generated-assets/fetish-item/panties_full.png",
        "content-assets/service-v1/scene-1/invite.png",
        "content-assets/service-v1/scene-2/invite.png",
        "content-assets/service-v1/scene-4/invite.png",
        "generated-assets/fetish-item/bra_buy.png",
        "generated-assets/fetish-item/bra_mask.png",
        "generated-assets/finger.png",
        "generated-assets/hostess-clean-text-hidden.dark-wood.png",
        "generated-assets/idle.png",
        "generated-assets/lend.png",
        "generated-assets/mind.png",
        "generated-assets/move_body.png",
        "generated-assets/move_hand.png",
        "generated-assets/point.png",
        "generated-assets/point_finger.png",
        "generated-assets/press.png",
        "generated-assets/seduce.png",
        "generated-assets/seduce_chair_back.png",
        "content-assets/stroke-v1/stroke.webp",
        "content-assets/stroke-v1/stroke-still.webp",
        "generated-assets/steam.png",
        "generated-assets/stuck.png",
        "generated-assets/stunned.png",
        "generated-assets/table.png",
        "generated-assets/taunt.png",
        "generated-assets/under_table/background.png",
        "generated-assets/under_table/chess_big.png",
        "generated-assets/under_table/chess_floor.png",
        "generated-assets/under_table/feet_close.png",
        "generated-assets/under_table/footjob_cum.webp",
        "generated-assets/under_table/board_cum_stain.png",
        "generated-assets/under_table/board_cum_stain_shot.webp",
        "generated-assets/under_table/board_cum_stain_shot_service.webp",
        "generated-assets/under_table/feet_off.png",
        "generated-assets/under_table/feet_up.png",
        "generated-assets/under_table/footjob_body.png",
        "generated-assets/under_table/footjob_leg_left.png",
        "generated-assets/under_table/footjob_leg_left_front.png",
        "generated-assets/under_table/footjob_leg_left_right.png",
        "generated-assets/under_table/footjob_leg_right.png",
        "generated-assets/under_table/penis.png",
        "generated-assets/under_table/penis_front.png",
        "generated-assets/under_table/rub.png",
        "generated-assets/under_table/rub_feet.png",
        "generated-assets/under_table/shoe.png",
        "generated-assets/under_table/shoe_off.png",
        "generated-assets/under_table/sniff_boy.png",
        "generated-assets/under_table/sniff_feet.png",
        "generated-assets/under_table/sniff_side/clouds_a.png",
        "generated-assets/under_table/sniff_side/clouds_b.png",
        "generated-assets/under_table/sniff_side/feet_closeup.png",
        "generated-assets/under_table/sniff_side/clock.png",
        "generated-assets/under_table/sniff_side/table_pieces.png",
        "generated-assets/under_table/sniff_side/leg_a.png",
        "generated-assets/under_table/sniff_side/boy.png",
        "generated-assets/under_table/sniff_side/her.png",
        "generated-assets/under_table/sniff_side/leg_b.png",
        "generated-assets/under_table/sniff_side/piece.png"
      ]);
      const CG_PRELOAD_TIMEOUT_MS = 30000;
      const CG_HYDRATE_TIMEOUT_MS = 3000;
      const BOARD_GRID_LINES_HTML = `
          <svg class="board-grid-lines" data-testid="board-grid-lines" viewBox="0 0 ${COLS} ${ROWS}" preserveAspectRatio="none" aria-hidden="true">
            ${Array.from({ length: ROWS }, (_, y) => `<line x1="0.5" y1="${y + 0.5}" x2="8.5" y2="${y + 0.5}"></line>`).join("")}
            <line x1="0.5" y1="0.5" x2="0.5" y2="9.5"></line>
            <line x1="8.5" y1="0.5" x2="8.5" y2="9.5"></line>
            ${Array.from({ length: COLS - 2 }, (_, index) => {
              const x = index + 1.5;
              return `<line x1="${x}" y1="0.5" x2="${x}" y2="4.5"></line><line x1="${x}" y1="5.5" x2="${x}" y2="9.5"></line>`;
            }).join("")}
            ${window.ChessRuleCards.startingMarks(n => n + 0.5, n => n + 0.5, 1)}
          </svg>`;
      const BOARD_PALACE_LINES_HTML = `
          <svg class="board-palace-lines" data-testid="board-palace-lines" viewBox="0 0 ${COLS} ${ROWS}" preserveAspectRatio="none" aria-hidden="true">
            <line x1="3.5" y1="0.5" x2="5.5" y2="2.5"></line>
            <line x1="5.5" y1="0.5" x2="3.5" y2="2.5"></line>
            <line x1="3.5" y1="7.5" x2="5.5" y2="9.5"></line>
            <line x1="5.5" y1="7.5" x2="3.5" y2="9.5"></line>
          </svg>`;

      const PIECE_LABELS = {
        red: {
          general: "帥",
          advisor: "仕",
          elephant: "相",
          horse: "傌",
          chariot: "俥",
          cannon: "炮",
          soldier: "兵"
        },
        black: {
          general: "將",
          advisor: "士",
          elephant: "象",
          horse: "馬",
          chariot: "車",
          cannon: "砲",
          soldier: "卒"
        }
      };

      const PIECE_NAMES_EN = Object.freeze({
        red: Object.freeze({ general: "General", advisor: "Advisor", elephant: "Elephant", horse: "Horse", chariot: "Chariot", cannon: "Cannon", soldier: "Soldier" }),
        black: Object.freeze({ general: "General", advisor: "Advisor", elephant: "Elephant", horse: "Horse", chariot: "Chariot", cannon: "Cannon", soldier: "Soldier" })
      });
      const LOCALE_STORAGE_KEY = "xiangqi-locale-v2";
      const DEFAULT_LOCALE = "zh-TW";
      const SUPPORTED_LOCALES = Object.freeze(["zh-TW", "en"]);
      const I18N_CATALOGS = Object.freeze({
        "zh-TW": Object.freeze({
          "app.title": "紫瑄的敗北象棋～黑絲美腳作弊的彩棋陪下員～",
          "panel.hostess": "女棋手面板",
          "panel.board": "象棋棋盤",
          "portrait.button": "點擊紫瑄",
          "portrait.image.alt": "紫髮成年女棋手",
          "advantageReversal.placing": "紫瑄正把棋子推向桌邊",
          "advantageReversal.waiting": "點一下視窗底部，看看掉下去的棋子",
          "advantageReversal.floor": "點一下地板上的棋子把它撿起來",
          "advantageReversal.approach": "陷阱已經合上",
          "advantageReversal.sniff": "點一下視窗底部返回棋局",
          "advantageReversal.reveal": "紫瑄拿走了 {removed} 顆紅棋，並讓 {recalled} 顆黑棋回到棋盤上。",
          "advantageReversal.aria": "優勢逆轉事件",
          "underTable.peek": "查看桌下",
          "underTable.alert": "桌下有動靜 · 點一下這裡查看",
          "underTable.return": "點一下這裡返回桌上",
          "underTable.shoePeek.aria": "偷看紫瑄的鞋子；點一下底部可返回桌上",
          "underTable.shoePeek.applied": "盯著我的鞋就喘成這樣？你的心跳，連桌下都聽得見喔，變態。",
          "underTable.shoePeek.cooldown": "這回合偷看夠了。先把口水擦乾，回去看棋盤。",
          "underTable.shoePeek.waitTurn": "還沒輪到你，就急著往桌下鑽？給我等著。",
          "underTable.shoePeek.unavailable": "現在看不到我的鞋喔。先看看桌下在發生什麼吧，色狗。",
          "underTable.shoePeek.max": "你已經色到沒辦法更分心了，還要繼續盯著嗎？",
          "underTable.stockingFeet.aria": "偷看紫瑄脫鞋後的絲襪腳；點一下底部可返回桌上",
          "underTable.stockingFeet.applied": "鞋一脫，你的眼睛就黏死在我的絲襪腳上了。隔著那層薄紗，也聞得到吧？",
          "underTable.feetUp.aria": "偷看紫瑄朝你靠近的絲襪腳掌；點一下底部可返回桌上",
          "underTable.feetUp.applied": "靠近點，都伸到你鼻尖前了。還要裝作是在找棋嗎？",
          "underTable.mechanic.none": "現在沒空隙動手腳……算你走運，眼睛先回棋盤吧。",
          "underTable.mechanic.switchChess": "只顧著看我腳下？那我就趁機把你的棋子換個位置囉。",
          "underTable.mechanic.reviveCheat": "你看腳看到發呆的那一瞬間，死掉的棋子又爬回來聽我的話了。",
          "underTable.mechanic.aiTimeCheat": "盯到口水都快流下來了，連我偷偷拿回時間都沒發現呢。",
          "board.label": "棋盤",
          "board.cell": "棋位 {x} {y}",
          "board.cell.selected": "已選取",
          "board.cell.legal": "合法落點",
          "board.cell.capture": "可吃子",
          "sound.control": "音效控制",
          "sound.toggle": "音效",
          "sound.bgm": "背景音樂",
          "sound.volume": "音量",
          "sound.effectsState": "音效：{state}",
          "sound.bgmState": "背景音樂：{state}",
          "sound.state.on": "開啟",
          "sound.state.off": "關閉",
          "clock.group": "棋鐘",
          "clock.player": "你",
          "clock.ai": "她",
          "clock.surrenderHold": "長按你的時間條投降",
          "portrait.restart": "點一下人物重新開局",
          "timeCheat.ready": "時間作弊待命",
          "timeCheat.active": "她改寫時間 +{seconds}s",
          "button.debug": "除錯",
          "button.surrender": "投降",
          "button.restart": "重新開局",
          "ai.control": "AI 棋力",
          "captured.red.aria": "紅方陣亡棋",
          "captured.black.aria": "黑方陣亡棋",
          "event.continue": "繼續",
          "event.skip": "略過事件",
          "event.speaker": "紫瑄",
          "event.progress": "{current} / {total}",
          "choice.dialog": "她的選擇",
          "cheat.switch.label": "棋位改寫",
          "cheat.switch.detail": "偷換棋",
          "cheat.revive.label": "陣亡召回",
          "cheat.revive.detail": "陣亡棋回場",
          "cheat.time.label": "時間歸我",
          "cheat.time.detail": "她收回流逝的時間",
          "cheat.director.label": "規則接管",
          "cheat.director.detail": "規則被她接管",
          "cheat.switch.line": "看仔細了，變態。分不清棋子的話，你只會輸得更難看。",
          "cheat.revive.line": "我才是這裡的主人。棋子和你，都得跪著聽我的命令。",
          "cheat.time.line": "連時間都得聽我的。要支配你這種男人，更是舉手之勞。",
          "cheat.director.line": "我就是這盤棋的規則。你再怎麼哀嚎抗議，也只會讓我更興奮。",
          "cheat.aria": "作弊宣告：{label}，{detail}",
          "effect.vision.label": "視野干擾 Lv.{level}",
          "effect.vision.aria": "視野干擾等級 {level}，剩餘 {turns} 回合",
          "effect.vision.aria.one": "視野干擾等級 {level}，剩餘 1 回合",
          "effect.pieceName.label": "棋名污染 {turns}",
          "effect.pieceName.service.label": "棋名污染",
          "effect.pieceName.service.aria": "棋名污染，服務對局期間持續生效",
          "effect.vision.service.aria": "視野干擾等級 {level}，服務對局期間持續生效",
          "effect.pieceName.aria": "棋名污染，剩餘 {turns} 回合",
          "effect.pieceName.aria.one": "棋名污染，剩餘 1 回合",
          "effect.temptation.label": "誘惑目標 {turns}",
          "effect.temptation.aria": "誘惑目標格，剩餘 {turns} 回合",
          "effect.temptation.aria.one": "誘惑目標格，剩餘 1 回合",
          "effect.falseOpening.label": "假破綻",
          "effect.falseOpening.aria": "假破綻誘惑格存在",
          "effect.losingPressure.label": "敗勢壓迫 {level}",
          "effect.losingPressure.aria": "敗勢壓迫等級 {level}",
          "contract.accept.label": "交換成立",
          "contract.accept.applied": "她收走更大的代價",
          "contract.accept.deferred": "她把壓迫留到下一手",
          "contract.refuse.label": "拒絕記錄",
          "contract.refuse.detail": "她把代價延後收取",
          "contract.hesitate.label": "默許成立",
          "contract.hesitate.detail": "棋名被她短暫改寫",
          "advantage.title": "優勢逆轉",
          "advantage.detail": "棋盤被改寫，黑方評分 {swing}",
          "record.lossStreak": "連敗",
          "replay.reason.timeout": "時間歸零",
          "replay.reason.surrender": "主動投降",
          "replay.reason.checkmate": "將死",
          "replay.event.switch": "偷換棋 {count} 次：棋子放哪裡，都是她說了算。",
          "replay.event.revive": "陣亡召回 {count} 次：死棋也被她命令回場。",
          "replay.event.time": "時間改寫 {count} 次：她替自己收回 {seconds} 秒。",
          "replay.event.perception": "感知干擾 {count} 次：棋名與視野被她弄髒。",
          "replay.event.unfair": "不公平交換 {count} 次：你接受了她的價格。",
          "replay.event.temptation": "誘惑目標 {count} 次：她把想要的格子標給你看。",
          "replay.event.board": "棋盤轉換 {count} 次：連戰場都照她的意思變形。",
          "replay.event.none": "沒有多餘手段。她只靠棋局本身把你壓倒。",
          "replay.closing.timeout": "不是時間不夠，是被她一點一點拖光的。",
          "replay.closing.surrender": "你親手按下投降，她只是收下你的服從。",
          "replay.closing.checkmate": "看清楚。這就是你被將死的路線。",
          "replay.aria": "支配記錄",
          "replay.title": "支配記錄",
          "replay.meta": "{reason} / 連敗 {streak} / {count} 次改寫",
          "replay.meta.one": "{reason} / 連敗 {streak} / 1 次改寫",
          "result.loss.timeout": "時間耗盡",
          "result.loss.surrender": "投降",
          "result.loss.checkmate": "將死",
          "result.loss.finalDefeat": "完全敗北",
          "result.loss.aria": "{title}，你已敗給她",
          "result.win.title": "勝利",
          "result.win.timeoutDetail": "她的時間歸零",
          "result.win.generalDetail": "黑將倒下",
          "result.win.aria": "勝利，你擊敗了她",
          "ai.level.1": "入門",
          "ai.level.2": "休閒",
          "ai.level.3": "熟練",
          "ai.level.4": "專家",
          "ai.level.5": "大師",
          "turn.initial": "紅方先手",
          "turn.over": "對局結束",
          "turn.red": "紅方行棋",
          "turn.black": "黑方思考",
          "status.material": "紅 {red} / 黑 {black}",
          "status.playing": "對局中",
          "status.redWin": "紅方勝",
          "status.blackWin": "黑方勝",
          "hint.playerTimeout": "時間耗盡。",
          "hint.playerSurrender": "你向她投降。",
          "hint.aiTimeout": "她超時，紅方勝。",
          "hint.playerWin": "你吃下黑將，贏得這局。",
          "hint.playerLose": "紅帥失守，黑方獲勝。",
          "hint.aiThinking": "紫瑄正在回應你的棋步。",
          "hint.target": "亮起的位置都是可走目標。",
          "hint.select": "選擇紅棋開始。",
          "side.red": "紅方",
          "side.black": "黑方",
          "captured": "陣亡{side}{piece}",
          "moveLog.empty": "尚未落子。",
          "moveLog.actor.player": "你",
          "moveLog.actor.ai": "紫瑄",
          "moveLog.capture": "，吃 {piece}",
          "moveLog.entry": "{actor}: {piece} {from} → {to}{capture}",
          "phase.dominant_taunt": "自信挑釁",
          "phase.amused": "玩味觀察",
          "phase.interested": "開始感興趣",
          "phase.surprised": "驚訝",
          "phase.nervous": "緊張",
          "phase.shy_impressed": "害羞佩服",
          "phase.flustered_defeated": "臉紅認輸",
          "phase.amused_control": "掌控節奏",
          "phase.smug_pressure": "強勢壓迫",
          "phase.dominant_check": "將軍壓制",
          "phase.smug_victory": "得意勝利"
        }),
        en: Object.freeze({
          "app.title": "Zixuan's Defeat Chess ~The Cheating Black-Stocking Gambling-Chess Hostess~",
          "panel.hostess": "Opponent panel",
          "panel.board": "Chinese chess board",
          "portrait.button": "Activate Zixuan's portrait",
          "portrait.image.alt": "Adult purple-haired chess opponent",
          "advantageReversal.placing": "Zixuan is pushing a piece toward the edge",
          "advantageReversal.waiting": "Click the bottom of the portrait to look for the fallen piece",
          "advantageReversal.floor": "Click the chess piece on the floor to pick it up",
          "advantageReversal.approach": "The trap has closed",
          "advantageReversal.sniff": "Click the bottom of the portrait to return to the game",
          "advantageReversal.reveal": "Zixuan removed {removed} red pieces and brought back {recalled} black piece.",
          "advantageReversal.aria": "Advantage reversal event",
          "underTable.peek": "Look under the table",
          "underTable.alert": "Something is moving below · click here to look",
          "underTable.return": "Click here to return to the table",
          "underTable.shoePeek.aria": "Peek at Zixuan's shoes; click the bottom edge to return to the table",
          "underTable.shoePeek.applied": "Still staring at my shoes? I can hear your heartbeat even from under the table.",
          "underTable.shoePeek.cooldown": "You've stared long enough this turn. Put your eyes back on the board.",
          "underTable.shoePeek.waitTurn": "Wait until your turn before getting distracted.",
          "underTable.shoePeek.unavailable": "You cannot make out the shoes right now; watch what is happening below instead.",
          "underTable.shoePeek.max": "You cannot get any more distracted, yet you're still staring?",
          "underTable.stockingFeet.aria": "Peek at Zixuan's stockinged feet after she removes her shoes; click the bottom edge to return",
          "underTable.stockingFeet.applied": "Now that the shoes are off, you cannot look away. Even through the stockings, you're this fascinated?",
          "underTable.feetUp.aria": "Peek at Zixuan's stockinged soles moving toward you; click the bottom edge to return",
          "underTable.feetUp.applied": "Look closer... I've brought them right to you, and you're still pretending to search for a chess piece?",
          "underTable.mechanic.none": "There is no opening to bend the rules right now. Put your eyes back on the board.",
          "underTable.mechanic.switchChess": "Busy looking down here? Then I will swap the pieces while you are distracted.",
          "underTable.mechanic.reviveCheat": "In the instant you looked away, a fallen piece returned to obey me.",
          "underTable.mechanic.aiTimeCheat": "You were staring so intently that you missed me taking back my time.",
          "board.label": "Chinese chess board",
          "board.cell": "Board square {x} {y}",
          "board.cell.selected": "selected",
          "board.cell.legal": "legal destination",
          "board.cell.capture": "capture available",
          "sound.control": "Sound controls",
          "sound.toggle": "Sound effects",
          "sound.bgm": "Background music",
          "sound.volume": "Volume",
          "sound.effectsState": "Sound effects: {state}",
          "sound.bgmState": "Background music: {state}",
          "sound.state.on": "on",
          "sound.state.off": "off",
          "clock.group": "Chess clocks",
          "clock.player": "You",
          "clock.ai": "Her",
          "clock.surrenderHold": "Hold your clock to surrender",
          "portrait.restart": "Click the portrait to start a new game",
          "timeCheat.ready": "Time cheat ready",
          "timeCheat.active": "She rewrote time +{seconds}s",
          "button.debug": "Debug",
          "button.surrender": "Surrender",
          "button.restart": "New Game",
          "ai.control": "AI strength",
          "captured.red.aria": "Captured Red pieces",
          "captured.black.aria": "Captured Black pieces",
          "event.continue": "Continue",
          "event.skip": "Skip event",
          "event.speaker": "Zixuan",
          "event.progress": "{current} / {total}",
          "choice.dialog": "Her choice",
          "cheat.switch.label": "Position Rewrite",
          "cheat.switch.detail": "Pieces exchanged",
          "cheat.revive.label": "Fallen Recall",
          "cheat.revive.detail": "A captured piece returns",
          "cheat.time.label": "Time Is Mine",
          "cheat.time.detail": "She takes back lost time",
          "cheat.director.label": "Rule Takeover",
          "cheat.director.detail": "She takes control of the rules",
          "cheat.switch.line": "Watch closely. Losing track of the pieces will only make your defeat uglier.",
          "cheat.revive.line": "I own this board. The pieces—and you—move when I command it.",
          "cheat.time.line": "Even time answers to me. Controlling you is effortless.",
          "cheat.director.line": "I am the rule of this match. Your protests change nothing.",
          "cheat.aria": "Cheat declared: {label}. {detail}",
          "effect.vision.label": "Vision Jam Lv.{level}",
          "effect.vision.aria": "Vision interference level {level}, {turns} turns remaining",
          "effect.vision.aria.one": "Vision interference level {level}, 1 turn remaining",
          "effect.pieceName.label": "Name Corruption {turns}",
          "effect.pieceName.service.label": "Name Corruption",
          "effect.pieceName.service.aria": "Name corruption remains active during this service match",
          "effect.vision.service.aria": "Vision interference level {level} remains active during this service match",
          "effect.pieceName.aria": "Piece-name corruption, {turns} turns remaining",
          "effect.pieceName.aria.one": "Piece-name corruption, 1 turn remaining",
          "effect.temptation.label": "Temptation {turns}",
          "effect.temptation.aria": "Temptation target, {turns} turns remaining",
          "effect.temptation.aria.one": "Temptation target, 1 turn remaining",
          "effect.falseOpening.label": "False Opening",
          "effect.falseOpening.aria": "A tempting false opening is active",
          "effect.losingPressure.label": "Defeat Pressure {level}",
          "effect.losingPressure.aria": "Defeat pressure level {level}",
          "contract.accept.label": "Exchange Sealed",
          "contract.accept.applied": "She takes the greater price",
          "contract.accept.deferred": "She saves the pressure for her next move",
          "contract.refuse.label": "Refusal Recorded",
          "contract.refuse.detail": "She postpones the price",
          "contract.hesitate.label": "Silence Accepted",
          "contract.hesitate.detail": "She briefly rewrites the piece names",
          "advantage.title": "Advantage Reversed",
          "advantage.detail": "The board was rewritten. Black evaluation {swing}",
          "record.lossStreak": "Loss streak",
          "replay.reason.timeout": "Time expired",
          "replay.reason.surrender": "Surrendered",
          "replay.reason.checkmate": "Checkmate",
          "replay.event.switch": "Position rewrite ×{count}: she reassigned the pieces.",
          "replay.event.revive": "Fallen recall ×{count}: she ordered captured pieces back.",
          "replay.event.time": "Time rewrite ×{count}: she reclaimed {seconds} seconds.",
          "replay.event.perception": "Perception jam ×{count}: she corrupted names and vision.",
          "replay.event.unfair": "Unfair exchange ×{count}: you accepted her price.",
          "replay.event.temptation": "Temptation target ×{count}: she marked the square she wanted.",
          "replay.event.board": "Board shift ×{count}: even the battlefield obeyed her.",
          "replay.event.none": "No extra tricks. She defeated you with the board alone.",
          "replay.closing.timeout": "She did not rush you. She let you run dry.",
          "replay.closing.surrender": "You pressed surrender; she merely accepted your submission.",
          "replay.closing.checkmate": "Look carefully. This is the route that led to checkmate.",
          "replay.aria": "Domination record",
          "replay.title": "Domination Record",
          "replay.meta": "{reason} / loss streak {streak} / {count} rewrites",
          "replay.meta.one": "{reason} / loss streak {streak} / 1 rewrite",
          "result.loss.timeout": "Time Out",
          "result.loss.surrender": "Surrendered",
          "result.loss.checkmate": "Checkmate",
          "result.loss.finalDefeat": "Total defeat",
          "result.loss.aria": "{title}. She defeated you.",
          "result.win.title": "Victory",
          "result.win.timeoutDetail": "Her clock ran out",
          "result.win.generalDetail": "The Black General fell",
          "result.win.aria": "Victory. You defeated her.",
          "ai.level.1": "Beginner",
          "ai.level.2": "Casual",
          "ai.level.3": "Skilled",
          "ai.level.4": "Expert",
          "ai.level.5": "Master",
          "turn.initial": "Red moves first",
          "turn.over": "Match over",
          "turn.red": "Red to move",
          "turn.black": "Black is thinking",
          "status.material": "Red {red} / Black {black}",
          "status.playing": "In play",
          "status.redWin": "Red wins",
          "status.blackWin": "Black wins",
          "hint.playerTimeout": "You ran out of time.",
          "hint.playerSurrender": "You surrendered to her.",
          "hint.aiTimeout": "She ran out of time. Red wins.",
          "hint.playerWin": "You captured the black general and won.",
          "hint.playerLose": "The red general fell. Black wins.",
          "hint.aiThinking": "Zixuan is answering your move.",
          "hint.target": "Highlighted squares are legal targets.",
          "hint.select": "Select a red piece to begin.",
          "side.red": "Red",
          "side.black": "Black",
          "captured": "Captured {side} {piece}",
          "moveLog.empty": "No moves yet.",
          "moveLog.actor.player": "You",
          "moveLog.actor.ai": "Zixuan",
          "moveLog.capture": ", captures {piece}",
          "moveLog.entry": "{actor}: {piece} {from} → {to}{capture}",
          "phase.dominant_taunt": "Confident taunt",
          "phase.amused": "Amused",
          "phase.interested": "Interested",
          "phase.surprised": "Surprised",
          "phase.nervous": "Nervous",
          "phase.shy_impressed": "Shyly impressed",
          "phase.flustered_defeated": "Flustered defeat",
          "phase.amused_control": "In control",
          "phase.smug_pressure": "Smug pressure",
          "phase.dominant_check": "Dominant check",
          "phase.smug_victory": "Smug victory"
        })
      });

      function normalizeLocale(locale) {
        return window.ChessGameStorage.normalizeLocale(locale, SUPPORTED_LOCALES, DEFAULT_LOCALE);
      }

      const PIECE_VALUES = {
        general: 1000,
        chariot: 90,
        cannon: 45,
        horse: 40,
        elephant: 22,
        advisor: 22,
        soldier: 12
      };
      const AI_ENGINE_DEFAULTS = window.ChessAIEngine.DEFAULT_CONFIG;
      const AI_WIN_SCORE = AI_ENGINE_DEFAULTS.winScore;
      const AI_LEVEL_CONFIG = AI_ENGINE_DEFAULTS.levels;
      const BOARD_SKINS = ["classic", "queen", "judgment"];
      const DEFEAT_RECORD_STORAGE_KEY = "xiangqi-femdom-defeat-record-v1";
      const DEFEAT_RECORD_EVENT_PREFIX = `${DEFEAT_RECORD_STORAGE_KEY}:event:`;
      // Recent per-match journal entries remain the recovery source for stale
      // cross-tab aggregate writes. Keep the ID window and journal retention
      // aligned so retained events can never be counted twice after ID expiry.
      const DEFEAT_RECORD_EVENT_LIMIT = 512;
      const RECENT_DEFEAT_MATCHES = 4;
      const DEFEAT_HISTORY_LIMIT = 24;
      const DEFEAT_RECORD_PERSIST_IDLE_TIMEOUT_MS = 1200;
      const DEFEAT_RECORD_RETRY_BASE_MS = 500;
      const DEFEAT_RECORD_RETRY_LIMIT = 5;
      const DEFEAT_RECORD_RETRY_PROBE_MS = 60000;

      const GAME_STORAGE_CONFIG = Object.freeze({
        localeKey: LOCALE_STORAGE_KEY,
        recordKey: DEFEAT_RECORD_STORAGE_KEY,
        eventPrefix: DEFEAT_RECORD_EVENT_PREFIX,
        defaultLocale: DEFAULT_LOCALE,
        supportedLocales: SUPPORTED_LOCALES,
        historyLimit: DEFEAT_HISTORY_LIMIT,
        eventLimit: DEFEAT_RECORD_EVENT_LIMIT,
        idleTimeoutMs: DEFEAT_RECORD_PERSIST_IDLE_TIMEOUT_MS,
        retryBaseMs: DEFEAT_RECORD_RETRY_BASE_MS,
        retryLimit: DEFEAT_RECORD_RETRY_LIMIT,
        retryProbeMs: DEFEAT_RECORD_RETRY_PROBE_MS
      });

      const gameStorage = window.ChessGameStorage.createStorageController({
        getStorage: () => window.localStorage,
        state: { getState: () => state },
        locale: { apply: (locale, options) => setLocale(locale, options) },
        record: { render: () => render() },
        timers: {
          setTimeout: (callback, delayMs) => window.setTimeout(callback, delayMs),
          clearTimeout: (handle) => window.clearTimeout(handle),
          requestIdleCallback: typeof window.requestIdleCallback === "function"
            ? (callback, options) => window.requestIdleCallback(callback, options)
            : null,
          cancelIdleCallback: typeof window.cancelIdleCallback === "function"
            ? (handle) => window.cancelIdleCallback(handle)
            : null
        },
        environment: {
          getVisibilityState: () => document.visibilityState,
          now: () => Date.now()
        },
        random: {
          randomUUID: () => window.crypto && typeof window.crypto.randomUUID === "function"
            ? window.crypto.randomUUID()
            : "",
          value: () => Math.random()
        },
        config: GAME_STORAGE_CONFIG
      });

      function loadLocalePreference() {
        return gameStorage.loadLocalePreference(document.documentElement.lang);
      }

      const initialLocale = loadLocalePreference();

      const CHEAT_LOG_LIMIT = 80;
      const CHOICE_HISTORY_LIMIT = 80;
      const TIME_CHEAT_LOG_LIMIT = 24;
      const CHEAT_DIRECTOR_HISTORY_LIMIT = 20;
      const PORTRAIT_CALLOUT_MANUAL_SPLIT = "｜";
      const PORTRAIT_CALLOUT_ALT_SPLIT = "|";
      const PORTRAIT_CALLOUT_AUTO_MIN_LENGTH = 18;
      const PORTRAIT_CALLOUT_LEFT_MAX = 10;
      const PORTRAIT_CALLOUT_LIFETIME_MS = 3800;
      const PORTRAIT_POPUP_FADE_OUT_MS = 900;
      const PORTRAIT_REACTION_EVENT_ID = "slice2.portrait-taunt";
      const PORTRAIT_INTERACTION_ONCE_KEY = "portrait-interaction";
      const DISTRACTING_PEEK_AROUSAL_GAIN = 5;
      const PORTRAIT_REACTION_DURATION_MS = 3200;
      const PORTRAIT_CHEST_REACTION_DURATION_MS = 12000;
      const PORTRAIT_CHEST_TAUNT_DURATION_MS = 4800;
      const PORTRAIT_REACTION_FADE_MS = 260;
      const PORTRAIT_CHEST_FLARE_MS = 920;
      const PORTRAIT_REACTION_VARIANTS = Object.freeze([
        Object.freeze({ id: "lend", src: "generated-assets/lend.png", focalPoint: "50% 45%" })
      ]);
      const PORTRAIT_CHEST_TAUNT_DIALOGUE = Object.freeze({
  "zh-TW": "眼睛又黏在我的巨乳上了？色狗，想看就拿棋來換。",
  "en": "Distracted? Your eyes keep wandering."
});
      const PORTRAIT_CHEST_TAUNT_VARIANTS = Object.freeze([
{
  "id": "boob-lend",
  "level": 1,
  "threshold": 3,
  "src": "generated-assets/boob_lend.png",
  "focalPoint": "50% 45%",
  "dialogue": PORTRAIT_CHEST_TAUNT_DIALOGUE
},
{
  "id": "boob-taunt",
  "level": 2,
  "threshold": 5,
  "src": "generated-assets/boob_taunt.png",
  "focalPoint": "50% 45%",
  "dialogue": PORTRAIT_CHEST_TAUNT_DIALOGUE
}
]);
      const PORTRAIT_CHEST_LAYER_SOURCES = Object.freeze({
        background: "generated-assets/boob/background.png",
        character: "generated-assets/boob/character.png",
        foreground: "generated-assets/boob/chessboard.png"
      });
      const AI_MOVE_CG_BODY_HOLD_MS = 1000;
      const AI_MOVE_CG_PRESS_HOLD_MS = 620;
      const AI_THINKING_MIN_MS = 1000;
      const AI_THINKING_MAX_MS = 3000;
      const AI_THINKING_VISUALS = Object.freeze([
        Object.freeze({ id: "stuck", src: "generated-assets/stuck.png" }),
        Object.freeze({ id: "mind", src: "generated-assets/mind.png" })
      ]);
      const AI_PRESSURE_MIN = 1;
      const AI_PRESSURE_MAX = 5;
      const DYNAMIC_AI_OPENING_LEVEL = 2;
      const DYNAMIC_AI_MIDGAME_LEVEL = 3;
      const DYNAMIC_AI_ENDGAME_LEVEL = 4;
      const DYNAMIC_AI_OPENING_MOVE_LIMIT = 4;
      const DYNAMIC_AI_MIDGAME_MOVE_LIMIT = 10;
      const DYNAMIC_AI_MAJOR_MATERIAL_GAP = 90;
      const DYNAMIC_AI_MAJOR_SCORE_GAP = 900;
      const DYNAMIC_AI_DOWNGRADE_INTERVAL = 2;
      const DYNAMIC_AI_HISTORY_LIMIT = 24;
      const FRONTLINE_PRESSURE_MAJOR_TYPES = ["chariot", "horse", "cannon"];
      const FRONTLINE_PRESSURE_ADVANCED_Y = 5;
      const FRONTLINE_PRESSURE_DEEP_Y = 4;
      const FRONTLINE_PRESSURE_MIN_MAJOR_COUNT = 2;
      const FRONTLINE_PRESSURE_BASELINE_TURN = 6;
      const FRONTLINE_PRESSURE_ADVANCED_AI_LEVEL = 2;
      const FRONTLINE_PRESSURE_DEEP_AI_LEVEL = 3;
      const FALSE_HOPE_TAKEOVER_STAGE = 5;
      const FORCE_VISION_DEBUFF_FOR_TESTING = false;
      const ACTIVE_VISION_DEBUFF_LEVEL = 1;
      const MAX_VISION_DEBUFF_LEVEL = 3;
      const FORCED_VISION_DEBUFF_LEVEL = ACTIVE_VISION_DEBUFF_LEVEL;
      const BGM_VOLUME_RATIO = window.ChessAudio.DEFAULTS.bgmVolumeRatio;
      const SE_VOLUME_MULTIPLIER = window.ChessAudio.DEFAULTS.soundVolumeMultiplier;
      const BGM_TRACKS = window.ChessAudio.DEFAULTS.bgmTracks;
      const AI_WARMUP_IDLE_TIMEOUT_MS = 1200;
      const HOSTESS_PULSE_MS = 460;
      const SURRENDER_HOLD_MS = 1400;
      const BOARD_MOVE_ANIMATION_MS = 460;
      const BOARD_CAPTURE_ANIMATION_MS = 520;
      const BOARD_MOVE_ANIMATION_CLEAR_BUFFER_MS = 40;
      const SWITCH_CHESS_PREFERRED_DISTANCE = 3;
      const SWITCH_CHESS_MAX_DISTANCE = 4;
      const SWITCH_CHESS_MIN_BENEFIT = 1;
      const SWITCH_CHESS_ANIMATION_MS = 1850;
      const REVIVE_CHEAT_ANIMATION_MS = 1900;
      const ADVANTAGE_REVERSAL_ANIMATION_MS = 2800;
      const ADVANTAGE_REVERSAL_REVEAL_HOLD_MS = 3000;
      const ADVANTAGE_REVERSAL_TARGET_BLACK_SCORE = 1200;
      const ADVANTAGE_REVERSAL_MIN_REVIVES = 2;
      const ADVANTAGE_REVERSAL_PLACE_MS = 1000;
      const ADVANTAGE_REVERSAL_DROP_MS = 1050;
      const ADVANTAGE_REVERSAL_APPROACH_MS = 860;
      const ADVANTAGE_REVERSAL_SNIFF_SOUND_MS = 1380;
      const FATAL_BLUNDER_POINT_HOLD_MS = 2000;
      const FATAL_BLUNDER_KILLER_PREVIEW_HOLD_MS = 2500;
      const FOOTJOB_MOTION_PATTERN_INTERVAL_MS = 2400;
      const CHEAT_DECLARATION_MS = 1700;
      const AI_TIME_CHEAT_RESTORE_MS = 12000;
      const UNFAIR_EXCHANGE_MIN_PRESSURE = 5;
      const UNFAIR_EXCHANGE_MIN_BENEFIT = 20;
      const UNFAIR_EXCHANGE_COOLDOWN_TURNS = 5;
      const UNFAIR_EXCHANGE_COMPENSATION_MS = 2000;
      const CONTRACT_RESULT_MS = 1500;
      const CORRUPTABLE_TYPES = ["chariot", "horse", "cannon", "general"];
      const CORRUPTION_FAKE_LABEL_POOL = ["足", "臭", "奴", "隸", "豚", "弱"];
      const TEMPTATION_WHISPER_POOL = ["這格喔♡"];
      const CONTENT_EVENT_DEFAULTS = window.ChessContentEvents.DEFAULTS;
      const CONTENT_EVENT_MAX_BEATS = CONTENT_EVENT_DEFAULTS.maxBeats;
      const CONTENT_EVENT_ID_PATTERN = CONTENT_EVENT_DEFAULTS.idPattern;
      const CONTENT_EVENT_FX_PRESETS = new Set(CONTENT_EVENT_DEFAULTS.fxPresets);
      const CONTENT_EVENT_PACK_KEYS = new Set(CONTENT_EVENT_DEFAULTS.packKeys);
      const AROUSAL_MAX = 100;
      const AROUSAL_HISTORY_LIMIT = 40;
      const UNDER_TABLE_PEEK_ONCE_KEY = "under-table-peek";
      const UNDER_TABLE_PEEK_PULSE_MS = 920;
      const UNDER_TABLE_PEEK_HISTORY_LIMIT = 24;
      const UNDER_TABLE_PEEK_SCENE_IDS = Object.freeze(["shoe", "stockingFeet", "feetUp"]);
      const UNDER_TABLE_PEEK_SCENES = Object.freeze({
        shoe: Object.freeze({
          id: "shoe",
          source: "slice6.shoe-peek",
          arousalGain: DISTRACTING_PEEK_AROUSAL_GAIN,
          minArousal: 0,
          ariaKey: "underTable.shoePeek.aria",
          dialogueKey: "underTable.shoePeek.applied"
        }),
        stockingFeet: Object.freeze({
          id: "stockingFeet",
          source: "slice6.stocking-feet",
          arousalGain: 8,
          minArousal: 35,
          ariaKey: "underTable.stockingFeet.aria",
          dialogueKey: "underTable.stockingFeet.applied"
        }),
        feetUp: Object.freeze({
          id: "feetUp",
          source: "slice6.feet-up",
          arousalGain: 10,
          minArousal: 60,
          ariaKey: "underTable.feetUp.aria",
          dialogueKey: "underTable.feetUp.applied"
        })
      });
      const EVENT_DIRECTOR_MECHANICS = window.ChessEventDirector.DEFAULT_MECHANICS;
      const EVENT_DIRECTOR_PASSIVE_AROUSAL_PER_AI_TURN = window.ChessEventDirector.DEFAULT_CONFIG.passiveArousalPerTurn;
      const EVENT_DIRECTOR_SCENE_RULES = window.ChessEventDirector.DEFAULT_SCENE_RULES;
      const WAGER_SEDUCTION_EFFECTS = new Set(["visionDebuff", "pieceNameCorruption"]);
      const STROKE_EVENT_ID = "seduction.stroke-corruption";
      const GAMEPLAY_FEATURE_DEFAULTS = Object.freeze({
        adaptivePressure: true,
        losingPressure: true,
        visionDebuff: true,
        accusationBlur: true,
        falseHopeTakeover: false,
        falseOpening: false,
        temptationTarget: false,
        pieceNameCorruption: true,
        switchChess: true,
        reviveCheat: true,
        unfairExchange: false,
        aiTimeCheat: true,
        advantageReversal: true,
        cheatDirector: false,
        eventDirector: true,
        contentEvents: true,
        seductiveSurrender: false,
        portraitInteraction: true,
        underTablePeek: true
      });
      const GAMEPLAY_BASELINE_SAFE_FEATURES = new Set(["adaptivePressure", "contentEvents", "losingPressure", "portraitInteraction", "underTablePeek"]);
      const CHOICE_EVENT_FEATURES = Object.freeze({
        pressure_vision_1: "visionDebuff",
        temptation_target_offer: "temptationTarget",
        unfair_exchange_contract: "unfairExchange",
        surrender_offer: "seductiveSurrender"
      });
      const CHOICE_EVENT_PRODUCTION_DISABLED = new Set(["pressure_vision_1"]);
      const CHEAT_DIRECTOR_RULE_FEATURES = Object.freeze({
        unfair_exchange_contract: "unfairExchange",
        switch_chess: "switchChess",
        piece_name_corruption: "pieceNameCorruption",
        vision_debuff: "visionDebuff",
        pressure_raise: "adaptivePressure"
      });
      const SCREEN_FEEDBACK_CUES = new Set(["capture", "impact", "check", "win", "lose", "peek"]);
      const SCREEN_FEEDBACK_MS = 760;
      const LOSING_PRESSURE_SCORE_LEVEL_1 = 360;
      const LOSING_PRESSURE_SCORE_LEVEL_2 = 760;
      const LOSING_PRESSURE_SCORE_LEVEL_3 = 1200;
      const LOSING_PRESSURE_MATERIAL_LEVEL_1 = 45;
      const LOSING_PRESSURE_COMBINED_MATERIAL_LEVEL_1 = 70;
      const LOSING_PRESSURE_MATERIAL_LEVEL_2 = 90;
      const LOSING_PRESSURE_MATERIAL_LEVEL_3 = 135;
      const LOSING_PRESSURE_RELEASE_SCORE_LEVEL_1 = 260;
      const LOSING_PRESSURE_RELEASE_SCORE_LEVEL_2 = 620;
      const LOSING_PRESSURE_RELEASE_SCORE_LEVEL_3 = 1000;
      const LOSING_PRESSURE_RELEASE_MATERIAL_LEVEL_1 = 35;
      const LOSING_PRESSURE_RELEASE_COMBINED_MATERIAL_LEVEL_1 = 55;
      const LOSING_PRESSURE_RELEASE_MATERIAL_LEVEL_2 = 75;
      const LOSING_PRESSURE_RELEASE_MATERIAL_LEVEL_3 = 115;
      const LOSING_PRESSURE_CG_ASSET = "generated-assets/finger.png";
      const LOSING_PRESSURE_CG_ENTRY_MS = 760;
      const LOSING_PRESSURE_CG_FADE_MS = 340;
      const LOSING_PRESSURE_REENTRY_COOLDOWN_TURNS = 4;
      const LOSING_PRESSURE_COPY = {
        1: {
          title: "心跳全亂了",
          detail: "紫瑄的棋勢正壓過來。"
        },
        2: {
          title: "真的要輸給女人了？",
          detail: "手心發熱，棋盤像在逼你向女人低頭。"
        },
        3: {
          title: "輸給女人，太難看了。",
          detail: "每走一步，都像在跪著向她認輸。"
        }
      };
      const LOSING_PRESSURE_PROMPTS = ["要被女人榨乾了……"];
      const LOSING_PRESSURE_ANCHOR_PROMPTS = ["紫瑄大人……我錯了……"];
      const INNER_VOICE_PLACEMENTS = [
        { left: "46%", top: "13%", tilt: "-5deg" },
        { left: "56%", top: "18%", tilt: "4deg" },
        { left: "41%", top: "30%", tilt: "3deg" },
        { left: "61%", top: "35%", tilt: "-4deg" },
        { left: "47%", top: "48%", tilt: "5deg" },
        { left: "58%", top: "55%", tilt: "-3deg" },
        { left: "43%", top: "67%", tilt: "-2deg" },
        { left: "62%", top: "72%", tilt: "4deg" }
      ];
      const LOSING_PRESSURE_INNER_VOICE_LIMIT = 2;
      const LOSING_PRESSURE_BOARD_WORDS = [
        "敗北",
        "降服",
        "輸掉",
        "廢物",
        "垃圾",
        "渣滓",
        "認輸",
        "女勝",
        "男虐",
        "M男",
        "投降",
        "女尊男卑",
        "敗家犬",
        "完全敗北",
        "完敗",
        "敗北癖",
        "女性大人"
      ];
      const LOSING_PRESSURE_WALL_ROWS = 16;
      const LOSING_PRESSURE_WALL_ROW_STEP = 7.1;
      const EMOTIONS = [
        "neutral",
        "confident",
        "smile",
        "tease",
        "blush",
        "surprised",
        "annoyed",
        "worried",
        "proud",
        "nervous",
        "shy_impressed",
        "intense",
        "smug_victory",
        "flustered_defeated"
      ];

      const PHASE_EMOTION = {
        dominant_taunt: "confident",
        amused: "smile",
        interested: "tease",
        surprised: "surprised",
        nervous: "nervous",
        shy_impressed: "shy_impressed",
        flustered_defeated: "flustered_defeated",
        amused_control: "proud",
        smug_pressure: "intense",
        dominant_check: "intense",
        smug_victory: "smug_victory"
      };

      const PHASE_LABELS = {
        dominant_taunt: "自信挑釁",
        amused: "玩味觀察",
        interested: "開始感興趣",
        surprised: "驚訝",
        nervous: "緊張",
        shy_impressed: "害羞佩服",
        flustered_defeated: "臉紅認輸",
        amused_control: "掌控節奏",
        smug_pressure: "強勢壓迫",
        dominant_check: "將軍壓制",
        smug_victory: "得意勝利"
      };

      const REVERSAL_DIALOGUE = {
  "vision1": "看不清了吧？用你那被慾望泡爛的腦子猜猜看，說不定會蒙對呢。",
  "vision2": "看不清了？……那就別看棋，看我。反正你一直都在看。",
  "vision3": "落子吧。反正怎麼下，你都會乖乖輸給我。"
};

      const ORIGINAL_VISUAL = Object.freeze({
        src: "generated-assets/idle.png",
        fit: "neutral",
        objectPosition: "50% 40%"
      });
      const PLAYER_IDLE_VISUAL = Object.freeze({ ...ORIGINAL_VISUAL, src: "generated-assets/cross.png" });
      const playerIdleBeat = { key: "", active: false, fired: false };
      const WINNING_VISUALS = Object.freeze([
        Object.freeze({ id: "taunt", src: "generated-assets/taunt.png", fit: "neutral", objectPosition: "50% 40%" })
      ]);
      const DEFEATED_VISUAL = Object.freeze({
        src: "content-assets/wager-extra-poses-v1/sad.png",
        fit: "neutral",
        objectPosition: "50% 40%"
      });
      const CAPTURE_REACTION_VISUALS = Object.freeze({
        stunned: Object.freeze({ src: "content-assets/wager-extra-poses-v1/disappointed.png" }),
        shocked: Object.freeze({ src: "content-assets/wager-extra-poses-v1/shocked.png" })
      });
      const SHOCKED_CAPTURE_TYPES = new Set(["chariot", "cannon", "horse"]);

      const EMOTION_VISUALS = EMOTIONS.reduce((visuals, emotion) => {
        visuals[emotion] = ORIGINAL_VISUAL;
        return visuals;
      }, {});
      EMOTION_VISUALS.smug_victory = WINNING_VISUALS[0];
      EMOTION_VISUALS.flustered_defeated = DEFEATED_VISUAL;

      const DIALOGUE = {
  "onGameStart": [
    "才剛開局，你的視線就從棋盤滑到我的黑絲腿上了。……這局，我會慢慢玩你。"
  ],
  "onSelectPiece": [
    "選這顆？好啊。……我會記得先從它吃起。"
  ],
  "onMovePiece": [
    "很普通的一步。至少還像在下棋，而不是在偷看我。"
  ],
  "onCaptureEnemy": [
    "賞你的。吃一顆子就爽成這樣，要是讓你舔我的腳，不就直接射了？",
    "嗯，還算不賴。……乖，賞你繼續下。"
  ],
  "onPlayerPieceCaptured": [
    "這顆我收下了。你送子的手勢，跟掏錢給女人一樣熟練呢。"
  ],
  "onBadMove": [
    "臭棋。慌成這樣……是腦袋的血全跑到下面去了吧？"
  ],
  "onMustResolveCheck": [
    "將軍。拚命掙扎吧，Ｍ男。你越慌，我越想用腳踩著你看。"
  ],
  "onCheckEnemyGeneral": [
    "敢將我？膽子大起來了嘛。等一下被我踩回去的時候，可別哭喔。"
  ],
  "onPlayerInDanger": [
    "將軍～別手忙腳亂的。慌張救不了你的棋子，只會讓你徹底變成敗犬。"
  ],
  "onPlayerWin": [
    "這局算你走運。……贏了還一直盯著我的腿，你到底是來贏棋，還是來看腿的？",
    "很不錯。我記住你了，Ｍ男——下一局，我會好好「照顧」你。"
  ],
  "onPlayerLose": [
    "結束了～敗犬就該老老實實，承認自己是敗犬。"
  ],
  "onPlayerLowTime": [
    "時間快沒了。手抖成這樣……是怕輸，還是怕被我看見你硬了？"
  ],
  "onAILowTime": [
    "一直盯著我的時鐘看？不如想想你自己的退路吧。"
  ],
  "onPlayerTimeout": [
    "時間到了～連落子都不會，倒很符合你敗犬的身分。"
  ],
  "onAITimeCheat": [
    "規矩？那是拿來綁住你這種沒用男人的。"
  ],
  "onAITimeout": [
    "……超時了？都是你一直喘，害我分心的。這局就當賞你。"
  ],
  "onPieceNameCorruption": [
    "棋名看不懂了？……你的腦袋，早就被我的腿塞滿了吧。"
  ],
  "onPieceNameCorruptionStrong": [
    "看不清棋名？那就用鼻子聞吧——那不是你最擅長的嗎？"
  ],
  "onPieceNameCorruptionCleared": [
    "恢復了。不過以你的水準，認不認得出棋子都一樣要跪。"
  ]
};

      const CHOICE_EVENTS = [
        {
          id: "pressure_vision_1",
          source: "pressure",
          priority: 20,
          cooldownTurns: 4,
          once: true,
                    choices: [
            {
              id: "resist",
                                          results: [
                { type: "visionDebuff", level: ACTIVE_VISION_DEBUFF_LEVEL, turns: 3 },
                { type: "cheatPressure", amount: 2, reason: "resisted-vision" },
                { type: "soundCue", kind: "vision" }
              ]
            },
            {
              id: "accuse",
                                          results: [
                { type: "pressureShift", level: 3 },
                { type: "cheatPressure", amount: 3, reason: "called-cheat" },
                { type: "dialogueFlag", flag: "called_cheat" }
              ]
            },
            {
              id: "silent",
                                          results: [
                { type: "cheatPressure", amount: -1, reason: "submitted-silence" },
                { type: "cheatCooldown", rule: "vision_debuff", turns: 2 },
                { type: "dialogueFlag", flag: "submitted_silence" }
              ]
            }
          ]
        },
        {
          id: "temptation_target_offer",
          source: "temptation",
          priority: 70,
          cooldownTurns: 3,
          once: false,
                    choices: [
            {
              id: "resist",
                                          results: [
                { type: "clearTemptationTarget" },
                { type: "cheatPressure", amount: 1, reason: "resisted-temptation" },
                { type: "dialogueFlag", flag: "temptation_resisted" }
              ]
            },
            {
              id: "obey",
                                          results: [
                { type: "acceptTemptationTarget", turns: 2 },
                { type: "cheatPressure", amount: 1, reason: "temptationAccepted" },
                { type: "dialogueFlag", flag: "temptationAccepted" }
              ]
            },
            {
              id: "defy",
                            responseLine: "想反抗我？好啊……我最喜歡把嘴硬的男人，慢慢踩到求饒。",
              results: [
                { type: "clearTemptationTarget" },
                { type: "cheatPressure", amount: 3, reason: "defied-temptation" },
                { type: "soundCue", kind: "cheat" }
              ]
            }
          ]
        },
        {
          id: "unfair_exchange_contract",
          source: "contract",
          priority: 88,
          cooldownTurns: UNFAIR_EXCHANGE_COOLDOWN_TURNS,
          once: false,
          choices: [
            {
              id: "accept",
                                          results: [
                { type: "unfairExchange", choice: "accept" },
                { type: "soundCue", kind: "contract" }
              ]
            },
            {
              id: "refuse",
                                          results: [
                { type: "unfairExchange", choice: "refuse" },
                { type: "soundCue", kind: "ui" }
              ]
            },
            {
              id: "hesitate",
                                          results: [
                { type: "unfairExchange", choice: "hesitate" },
                { type: "soundCue", kind: "vision" }
              ]
            }
          ]
        },
        {
          id: "baseline_surrender_confirm",
          source: "surrender",
          priority: 95,
          cooldownTurns: 0,
          once: false,
          line: Object.freeze({
            "zh-TW": "確定要投降並結束本局嗎？",
            en: "Surrender and end this game?"
          }),
          choices: [
            {
              id: "confirm",
              text: Object.freeze({ "zh-TW": "我認輸……", en: "I give up..." }),
              responseLine: Object.freeze({
                "zh-TW": "你已投降，本局由黑方獲勝。",
                en: "You surrendered. Black wins this game."
              }),
              results: [
                { type: "playerSurrender" },
                { type: "soundCue", kind: "lose" }
              ]
            },
            {
              id: "cancel",
              text: Object.freeze({ "zh-TW": "還能下", en: "I can still play" }),
              responseLine: Object.freeze({
                "zh-TW": "棋局繼續。",
                en: "The game continues."
              }),
              results: [
                { type: "soundCue", kind: "ui" }
              ]
            }
          ]
        },
        {
          id: "surrender_offer",
          source: "surrender",
          priority: 95,
          cooldownTurns: 0,
          once: false,
          choices: [
            {
              id: "submit",
                                          results: [
                { type: "playerSurrender" },
                { type: "dialogueFlag", flag: "player_surrendered" },
                { type: "soundCue", kind: "lose" }
              ]
            },
            {
              id: "refuse",
                                          results: [
                { type: "cheatPressure", amount: 1, reason: "surrender-refused" },
                { type: "dialogueFlag", flag: "surrender_refused" }
              ]
            },
            {
              id: "hesitate",
                                          results: [
                { type: "cheatPressure", amount: 2, reason: "surrender-hesitation" },
                { type: "dialogueFlag", flag: "surrender_hesitated" },
                { type: "soundCue", kind: "ui" }
              ]
            }
          ]
        }
      ];

      const CHOICE_CONSEQUENCE_TYPES = [
        { type: "cheatPressure" },
        { type: "cheatCooldown" }
      ];

      const CHEAT_DIRECTOR_RULES = [
        {
          id: "unfair_exchange_contract",
          action: "choiceEvent",
          eventId: "unfair_exchange_contract",
          minStage: 2,
          minPressure: UNFAIR_EXCHANGE_MIN_PRESSURE,
          priority: 60,
          cooldownTurns: UNFAIR_EXCHANGE_COOLDOWN_TURNS,
          once: false,
        },
        {
          id: "switch_chess",
          action: "switchChess",
          minStage: 3,
          minPressure: 7,
          priority: 70,
          cooldownTurns: 5,
          once: false
        },
        {
          id: "piece_name_corruption",
          action: "pieceNameCorruption",
          minStage: 2,
          minPressure: 4,
          priority: 40,
          cooldownTurns: 4,
          level: 2,
        },
        {
          id: "vision_debuff",
          action: "visionDebuff",
          minStage: 2,
          minPressure: 5,
          priority: 50,
          cooldownTurns: 5,
          turns: 3,
        },
        {
          id: "pressure_raise",
          action: "pressureShift",
          minStage: 1,
          minPressure: 3,
          priority: 30,
          cooldownTurns: 3,
          level: 4,
        }
      ];

      let bridgePrototype = null;
      let strokeMode = null;
      let unlockIntro = null;
/* release:stroke-flag-0 */      let introScene = null;
      function introActive() { return Boolean(introScene?.snapshot().active); }
      let titleActive = false;
      let titleStarted = false;
      let titleEntranceEnd = 0;
      let titleExitTimer = null;
      let titleRevealObserver = null;
      let titleSoundFrame = null;
      function queueTitleLogoSound(title) {
        window.cancelAnimationFrame(titleSoundFrame);
        titleSoundFrame = window.requestAnimationFrame(() => {
          titleSoundFrame = null;
          if (!titleActive || !title.isConnected || title.classList.contains("title-complete")
            || introMotion.matches || document.body.classList.contains("cg-preloading")) return;
          // Anchor to the visible frame after the Debug panel finishes its layout work.
          audioController.startTitleLogoSound();
        });
      }
      // Player reset lives outside the release-only Debug removal boundary.
      const TITLE_PROGRESS_KEYS = Object.freeze([
        "xiangqi-femdom-defeat-record-v1", "chess.zixuan.wager.v1",
        "chess.zixuan.campaign.v1", "chess.wager.bankruptcyLine.v1"
      ]);
      const TITLE_PROGRESS_PREFIX = "xiangqi-femdom-defeat-record-v1:event:";
      let titleProgressResetting = false;
      let titleResetArm = null;
      let titleResetTimer = null;
      let titleResetStatus = "idle";
      function syncTitleReset(locale = state.locale) {
        const button = document.querySelector("[data-title-reset]");
        if (!button) return;
        const labels = locale === "en"
          ? { idle: "Reset progress", confirm: "Click again to confirm", done: "Progress reset", error: "Reset failed. Try again" }
          : { idle: "重置進度", confirm: "再按一次確認", done: "已重置", error: "重置失敗，請重試" };
        button.textContent = labels[titleResetStatus];
        button.dataset.resetStatus = titleResetStatus;
      }
      function clearTitleResetArm() {
        window.clearTimeout(titleResetTimer);
        titleResetArm = null;
        titleResetStatus = "idle";
        syncTitleReset();
      }
      function wipeTitleProgress(storage) {
        // Keep only the tutorial preference from the campaign envelope.
        let hintsEnabled = true;
        try { hintsEnabled = JSON.parse(storage.getItem("chess.zixuan.campaign.v1"))?.onboarding?.enabled !== false; } catch {}
        const keys = [];
        for (let index = 0; index < storage.length; index += 1) {
          const key = storage.key(index);
          if (TITLE_PROGRESS_KEYS.includes(key) || key && key.startsWith(TITLE_PROGRESS_PREFIX)) keys.push(key);
        }
        keys.forEach(key => storage.removeItem(key));
        if (!hintsEnabled) storage.setItem("chess.zixuan.campaign.v1", JSON.stringify({
          version: 1, completed: [], records: [], current: 0, active: false, final: false,
          onboarding: window.ChessOnboarding.normalize({ enabled: false })
        }));
      }
      function resetTitleProgress(button) {
        if (!titleActive || titleExitTimer !== null || titleProgressResetting || !button.isConnected) return false;
        if (!titleResetArm || titleResetArm.button !== button || Date.now() >= titleResetArm.expires) {
          clearTitleResetArm();
          titleResetArm = { button, expires: Date.now() + 3000 };
          titleResetStatus = "confirm";
          syncTitleReset();
          titleResetTimer = window.setTimeout(clearTitleResetArm, 3000);
          return true;
        }
        clearTitleResetArm();
        const previousHistory = window.history.state;
        try {
          if (wagerEconomy?.snapshot().saveStatus === "locked") throw new Error("Another game window owns this save");
          // A one-reload handoff keeps the existing in-memory audio preferences.
          window.history.replaceState({ ...previousHistory, chessResetAudio: {
            soundEnabled: state.soundEffect.enabled, bgmEnabled: state.bgm.enabled, volume: state.soundEffect.volume
          } }, "");
          wipeTitleProgress(window.localStorage);
        } catch (error) {
          try { window.history.replaceState(previousHistory, ""); } catch {}
          titleResetStatus = "error";
          syncTitleReset();
          titleResetTimer = window.setTimeout(clearTitleResetArm, 3000);
          return false;
        }
        titleProgressResetting = true;
        gameStorage.dispose();
        titleResetStatus = "done";
        syncTitleReset();
        titleResetTimer = window.setTimeout(() => window.location.reload(), 1500);
        return true;
      }
      const languageButtonAnimations = new WeakMap();
      let languagePointerOrigin = null;
      function showTitle() {
        clearTitleResetArm();
        // Title owns the stage: cancel restored scenes and their pending beats.
        wagerPresentation?.suspend();
        titleRevealObserver?.disconnect();
        audioController.stopTitleLogoSound();
        document.querySelector(".intro-title")?.remove();
        titleActive = true;
        document.body.dataset.titleScreen = "1";
        renderIntroVisual(0, true);
        portraitCamera?.sync();
        const title = document.createElement("div");
        title.className = "intro-title";
        const layers = ['grid', 'ring', 'col-zixuan', 'de', 'col-baibei', 'col-xiangqi', 'piece', 'subtitle'];
        title.innerHTML = '<div class="title-logo" role="img" aria-label="紫瑄的敗北象棋～黑絲美腳作弊的彩棋陪下員～">' + layers.map(name => name === 'ring'
          ? '<svg class="title-layer title-ring" viewBox="0 0 720 680" aria-hidden="true"><circle cx="360" cy="305" r="248" pathLength="1"/><circle cx="360" cy="305" r="236" pathLength="1"/></svg>'
          : '<img class="title-layer title-' + name + '" alt="" src="content-assets/title-v1/' + name + '.png">').join('') + '<span class="title-sheen" aria-hidden="true"></span></div><div class="intro-title-language" aria-label="Language"><button type="button" data-title-locale="zh-TW">中</button>・<button type="button" data-title-locale="en">EN</button><button type="button" data-title-reset aria-live="polite" aria-atomic="true"></button></div>';
        /* release:public-version-0 */document.querySelector(".hostess-stage").append(title);
        const publicLabel = document.createElement("span"); publicLabel.className = "public-version"; publicLabel.textContent = "v0.9 Playtest"; title.append(publicLabel);
        syncLanguageButtons();
        title.querySelectorAll("[data-title-locale]").forEach((button) => {
          const release = () => button.classList.remove("is-pressed");
          button.addEventListener("pointerdown", (event) => {
            if (event.button === 0) button.classList.add("is-pressed");
          });
          ["pointerup", "pointercancel", "pointerleave", "blur"].forEach((type) => button.addEventListener(type, release));
          button.addEventListener("keydown", (event) => {
            if ([" ", "Enter"].includes(event.key)) button.classList.add("is-pressed");
          });
          button.addEventListener("keyup", release);
        });
        titleEntranceEnd = performance.now() + 2600;
        if (!introMotion.matches && !document.body.classList.contains("cg-preloading")) queueTitleLogoSound(title);
        if (document.body.classList.contains('cg-preloading') && !introMotion.matches) {
          titleEntranceEnd = Infinity;
          const revealObserver = new MutationObserver(() => {
            if (document.body.classList.contains('cg-preloading')) return;
            if (titleEntranceEnd !== 0) titleEntranceEnd = performance.now() + 2600;
            if (titleActive && titleEntranceEnd !== 0 && !introMotion.matches) queueTitleLogoSound(title);
            revealObserver.disconnect();
            titleRevealObserver = null;
          });
          titleRevealObserver = revealObserver;
          revealObserver.observe(document.body, { attributes:true, attributeFilter:['class'] });
        }
        if (introMotion.matches) finishTitleEntrance();
      }
      function finishTitleEntrance() {
        window.cancelAnimationFrame(titleSoundFrame);
        titleSoundFrame = null;
        audioController.stopTitleLogoSound();
        titleRevealObserver?.disconnect();
        titleRevealObserver = null;
        titleEntranceEnd = 0;
        document.querySelector('.intro-title')?.classList.add('title-complete');
      }

      function startFromTitle(force = false) {
        if (!titleActive || titleProgressResetting) return false;
        clearTitleResetArm();
        if (!force && !introMotion.matches && performance.now() < titleEntranceEnd) {
          finishTitleEntrance();
          return true;
        }
        finishTitleEntrance();
        if (force || titleExitTimer !== null) {
          unlockSoundContext();
          finishTitleExit();
          return true;
        }
        const title = document.querySelector(".intro-title");
        title?.classList.toggle("exit-reduced", introMotion.matches);
        title?.classList.add("leaving");
        // Invoke the existing HTMLAudio SFX path inside this input's activation.
        unlockSoundContext();
        playChessSound("woodMoveA");
        titleExitTimer = window.setTimeout(finishTitleExit, introMotion.matches ? 250 : 900);
        return true;
      }
      function finishTitleExit() {
        if (!titleActive) return;
        window.clearTimeout(titleExitTimer);
        titleExitTimer = null;
        clearTitleResetArm();
        titleActive = false;
        titleStarted = true;
        document.querySelector(".intro-title")?.remove();
        delete document.body.dataset.titleScreen;
        portraitCamera?.sync();
        if (introActive() && wagerEconomy.snapshot().returnVisitBeat == null) {
          const image = document.querySelector('[data-intro-cg="establish_door"]');
          if (!introMotion.matches) animateIntroLayer(image, [
            { transform: "scale(1) translateY(0)" },
            { transform: "scale(1.08) translateY(-.7%)" }
          ], { duration: 8000, easing: "ease-out" });
        } else {
          clearIntroVisuals();
          wagerPresentation.requestWager({ startup: true });
        }
        return true;
      }
      // Intro visuals own only their layers; locale refresh never restarts a beat.
      let introVisualIndex = -1;
      let introVisualCue = "";
      let introVisualAnimations = [];
      let introEstablishPush = null;
      const introMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      function cancelIntroAnimations() {
        introVisualAnimations.forEach(animation => animation.cancel());
        introVisualAnimations = [];
      }
      function animateIntroLayer(layer, frames, options) {
        const animation = layer.animate(frames, { fill: "both", ...options });
        introVisualAnimations.push(animation);
        return animation;
      }
      function clearIntroVisuals() {
        cancelIntroAnimations();
        introEstablishPush = null;
        const kneeScene = document.querySelector(".intro-knee-scene");
        kneeScene.style.removeProperty("display");
        kneeScene.style.removeProperty("opacity");
        introVisualIndex = -1;
        introVisualCue = "";
        delete document.body.dataset.introVisual;
        document.querySelectorAll("[data-intro-cg]").forEach(layer => {
          layer.hidden = true;
          layer.style.removeProperty("opacity");
          layer.style.removeProperty("transform");
        });
      }
      function renderIntroVisual(index, immediate = false) {
        if (introVisualIndex === index && !immediate) return;
        const cue = window.ChessIntroScene.slice(0, index + 1).reduce((value, line) => line.visual || value, "");
        // Advancing within a held beat must not cancel or restart its fade/breathing.
        if (cue === introVisualCue && !immediate) {
          introVisualIndex = index;
          // Finish the remaining approach smoothly on the last narration, even after rapid advance.
          if (index === 6 && introEstablishPush) {
            introEstablishPush.updatePlaybackRate(Math.max(1, (30000 - introEstablishPush.currentTime) / 1400));
          }
          return;
        }
        // Both knee lines share one shot and one uninterrupted boy-only tremble.
        if (cue === "knee-out" && introVisualCue === "knee-in" && !immediate) {
          introVisualIndex = index;
          introVisualCue = cue;
          return;
        }
        const previousCue = introVisualCue;
        const establishing = /^establish_/.test(previousCue)
          ? document.querySelector('[data-intro-cg="' + previousCue + '"]') : null;
        const previousTransform = establishing ? getComputedStyle(establishing).transform : "";
        clearIntroVisuals();
        introVisualIndex = index;
        introVisualCue = cue;
        if (!cue) return;
        const reduced = immediate || introMotion.matches;
        const layer = name => document.querySelector('[data-intro-cg="' + name + '"]');
        if (/^establish_/.test(cue)) {
          document.body.dataset.introVisual = "establish";
          const image = layer(cue);
          const door = cue === "establish_door";
          image.hidden = false;
          image.style.opacity = "1";
          if (!reduced) {
            if (door) animateIntroLayer(image, [
              { transform: "scale(1) translateY(0)" },
              { transform: "scale(1.08) translateY(-.7%)" }
            ], { duration: 8000, easing: "ease-out" });
            else introEstablishPush = animateIntroLayer(image, [
              { transform: "scale(1) translateX(0)" },
              { transform: "scale(1.04) translateX(.6%)" },
              { transform: "scale(1.08) translateX(-.6%)" },
              { transform: "scale(1.12) translateX(.4%)" },
              { transform: "scale(1.15) translateX(0)" }
            ], { duration: 30000, easing: "linear" });
            if (establishing && establishing !== image) {
              establishing.hidden = false;
              establishing.style.transform = previousTransform;
              animateIntroLayer(establishing, [{ opacity: 1 }, { opacity: 0 }], { duration: 800, easing: "ease-in-out" });
              animateIntroLayer(image, [{ opacity: 0 }, { opacity: 1 }], { duration: 800, easing: "ease-in-out" });
            }
          }
          return;
        }
        if (/^tease_[1-4]$/.test(cue) || cue === "tease-hold") {
          document.body.dataset.introVisual = "tease";
          const target = cue === "tease-hold" ? "tease_4" : cue;
          const previous = /^tease_[1-4]$/.test(previousCue) ? previousCue : "";
          const crossfade = !reduced && cue !== "tease-hold" && previous !== target;
          const image = layer(target);
          image.hidden = false;
          image.style.opacity = "1";
          if (!reduced && cue === "tease-hold" && /^knee-/.test(previousCue)) {
            const shot = document.querySelector(".intro-knee-scene");
            shot.style.display = "block";
            ["knee_shoe", "knee_shin", "knee_lap", "knee_legs"].forEach(name => { layer(name).hidden = false; });
            animateIntroLayer(shot, [{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: "ease-in-out" });
            animateIntroLayer(image, [{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: "ease-in-out" });
          }
          if (crossfade) {
            // Resolve an interrupted fade to its previous target; never replay intermediate poses.
            const outgoing = previous ? layer(previous) : establishing || document.querySelector(".hostess-character-layer");
            if (establishing) outgoing.style.transform = previousTransform;
            outgoing.hidden = false;
            animateIntroLayer(outgoing, [{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: "ease-in-out" });
            animateIntroLayer(image, [{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: "ease-in-out" });
          }
          return;
        }
        document.body.dataset.introVisual = "knee";
        const lap = layer("knee_lap");
        lap.hidden = false;
        ["knee_shoe", "knee_shin", "knee_legs"].forEach(name => {
          layer(name).hidden = false;
        });
        // Keep the preceding pose underneath the whole-shot fade, including its background.
        layer("tease_4").hidden = false;
        layer("tease_4").style.opacity = "1";
        if (!reduced) {
          animateIntroLayer(document.querySelector(".intro-knee-scene"), [
            { opacity: 0 }, { opacity: 1 }
          ], { duration: 500, easing: "ease-in-out" });
          animateIntroLayer(lap, [
            { transform: "translate(0,0)", offset: 0 },
            { transform: "translate(2px,-1px)", offset: .14 },
            { transform: "translate(-2px,1px)", offset: .39 },
            { transform: "translate(1px,-1px)", offset: .58 },
            { transform: "translate(-2px,.5px)", offset: .83 },
            { transform: "translate(0,0)", offset: 1 }
          ].map(frame => ({ ...frame, easing: "steps(1,end)" })), { duration: 300 });
          // Uneven sample times and steps keep this nervous, rather than a sway.
          animateIntroLayer(lap, [
            { transform: "translate(0,0)", offset: 0 },
            { transform: "translate(1px,-1px)", offset: .11 },
            { transform: "translate(-1.5px,.5px)", offset: .23 },
            { transform: "translate(.5px,1px)", offset: .31 },
            { transform: "translate(-1px,-.5px)", offset: .52 },
            { transform: "translate(1.5px,.5px)", offset: .64 },
            { transform: "translate(-.5px,1px)", offset: .79 },
            { transform: "translate(1px,-.5px)", offset: .93 },
            { transform: "translate(0,0)", offset: 1 }
          ].map(frame => ({ ...frame, easing: "steps(1,end)" })), { duration: 370, delay: 300, iterations: Infinity, fill: "none" });
        }
        if (cue === "knee-in" && !immediate) playChessSound("ui");
      }
      introMotion.addEventListener("change", () => {
        syncLanguageButtons();
        if (introActive() && wagerEconomy.snapshot().returnVisitBeat == null) renderIntroVisual(introVisualIndex, true);
      });
      function renderIntroLine(line, index) {
        if (wagerEconomy.snapshot().returnVisitBeat == null) renderIntroVisual(index);
        const locale = state.locale === "en" ? "en" : "zh-TW";
        document.body.dataset.introScene = line.kind;
        // Intro owns the full portrait, including return visits after a new run.
        // Cancel any wager camera tween before presenting its first line.
        portraitCamera?.sync();
        setEmotion("neutral");
        setDialogueLine(line[locale], "introScene", { index, locale });
        clearDialogueTimer(); clearDialogueExpiryTimer(); clearDialogueFadeTimer();
        Object.assign(state.dialogueAnimation, { fullText: state.dialogue, visibleText: state.dialogue,
          calloutSplit: splitPortraitCalloutText(state.dialogue), index: state.dialogue.length,
          fadingText: "", isAnimating: false, isFadingOut: false });
        els.dialogue.classList.remove("dialogue-enter", "dialogue-typing");
        renderDialogueFrame();
      }
      window.addEventListener("keydown", (event) => {
        if (titleProgressResetting && titleActive && [" ", "Enter", "Escape"].includes(event.key)) {
          event.preventDefault(); event.stopImmediatePropagation(); return;
        }
        /* release:title-exit-input-0 */if (titleActive && titleExitTimer !== null && [" ", "Enter", "Escape"].includes(event.key)) {
          event.preventDefault(); event.stopImmediatePropagation();
          if (!event.repeat) finishTitleExit();
          return;
        }
        if (titleActive && event.target.closest?.("[data-title-locale], [data-title-reset]") && [" ", "Enter"].includes(event.key)) return;
        if (titleActive && /* release:title-shortcut-0 */[" ", "Enter", "Escape"].includes(event.key)) {
/* release:title-debug-0 */          event.preventDefault(); event.stopImmediatePropagation();
          if (!event.repeat && event.key !== "Escape") startFromTitle();
          return;
        }
        if (!introActive() || ![" ", "Enter", "Escape"].includes(event.key)) return;
        event.preventDefault(); event.stopImmediatePropagation();
        if (event.repeat) return;
        if (event.key === "Escape") introScene.skip(); else introScene.advance();
      }, true);
      document.addEventListener("pointerdown", (event) => {
        languagePointerOrigin = titleActive ? event.target.closest?.("[data-title-locale], [data-title-reset]") : null;
      }, true);
      window.addEventListener("blur", () => {
        document.querySelectorAll(".intro-title-language .is-pressed").forEach((button) => button.classList.remove("is-pressed"));
        languagePointerOrigin = null;
      });
      document.addEventListener("click", (event) => {
        if (titleActive) {
          event.preventDefault(); event.stopImmediatePropagation();
          if (titleProgressResetting) return;
          const reset = event.target.closest("[data-title-reset]");
          if (reset) { languagePointerOrigin = null; resetTitleProgress(reset); return; }
          const language = event.target.closest("[data-title-locale]");
          const cancelledLanguagePress = languagePointerOrigin && !language;
          languagePointerOrigin = null;
          if (cancelledLanguagePress) return;
          if (titleExitTimer !== null) finishTitleExit();
          else if (language) {
            language.classList.remove("is-pressed");
            // Update selection before locale rendering and persistence.
            syncLanguageButtons(language.dataset.titleLocale);
            languageButtonAnimations.get(language)?.cancel();
            if (!introMotion.matches && document.body.dataset.layoutDesktop === "1") languageButtonAnimations.set(language, language.animate([
              { boxShadow: "0 0 0 0 #ecd4a500" },
              { boxShadow: "0 0 9px 2px #ecd4a580", offset: .35 },
              { boxShadow: "0 0 0 0 #ecd4a500" }
            ], { duration: 250, easing: "ease-out" }));
            setLocale(language.dataset.titleLocale);
          } else startFromTitle();
          return;
        }
        if (!introActive() || !event.target.closest('[data-testid="hostess"], [data-testid="dialogue"], .portrait-callout')) return;
        event.preventDefault(); event.stopImmediatePropagation(); introScene.advance();
      }, true);
      let wagerEconomy = null;
      let wagerPresentation = null;
      let portraitCamera = null;
      let portraitBoard = null;
      let portraitClock = null;
      let fetishItemShop = null;
      let shimeiPanel = null;
      let fetishItemFX = null;
      let serviceInvite = null;
      let serviceInvitationActive = false;
      let fetishItemScene = null;
      let pendingFetishMaskId = null;
      let fetishItemSale = null;
      let braSlipCue = null;
      let dialogueBeforeItemShop = "";
      let wagerCopyController = null;
      let wagerContext = null;
      let serviceMatchController = null;
      let trueEndRidingPlayer = null;
      let trueEndRidingFlash = null;
      let wagerLeaseRelease = null;
      let aiReplyPortraitTransition = false;
      const wagerEnabled = !window.__QA_ISOLATED_FRAME__ && !window.__CHESS_LEGACY_QA__;
      let debugDualPreview = false;
      let accusationAudio = null;
      let accusationPressure = null;
      function gameStateConfig(overrides = {}) {
        return {
          redSide: RED,
          initialAIProfile: { level: AI_PRESSURE_MIN, ...AI_LEVEL_CONFIG[AI_PRESSURE_MIN] },
          createAIMetrics: window.ChessAIEngine.createMetrics,
          dynamicAI: {
            openingLevel: DYNAMIC_AI_OPENING_LEVEL,
            downgradeInterval: DYNAMIC_AI_DOWNGRADE_INTERVAL
          },
          audioAvailable: Boolean(window.AudioContext || window.webkitAudioContext),
          soundVolumeMultiplier: SE_VOLUME_MULTIPLIER,
          mainBgmSrc: BGM_TRACKS.main,
          bgmVolumeRatio: BGM_VOLUME_RATIO,
          hostessPulseMs: HOSTESS_PULSE_MS,
          forcedVisionDebuffLevel: FORCE_VISION_DEBUFF_FOR_TESTING ? FORCED_VISION_DEBUFF_LEVEL : 0,
          forcedVisionDebuffTurns: 999,
          ...overrides
        };
      }

      const state = window.ChessGameState.createGameState({
        initialPreferences: {
          locale: initialLocale,
          gameplayFeatures: GAMEPLAY_FEATURE_DEFAULTS,
          boardSkin: "queen",
          audio: {
            soundEnabled: true,
            bgmEnabled: true,
            volume: 0.65
          },
          clock: {
            enabled: true,
            baseSeconds: 180,
            incrementSeconds: 2
          },
          ai: {
            baseLevel: 1,
            adaptivePressure: GAMEPLAY_FEATURE_DEFAULTS.adaptivePressure
          }
        },
        defeatRecord: loadDefeatRecord(),
        config: gameStateConfig()
      });

      const resetAudio = window.history.state?.chessResetAudio;
      if (resetAudio) {
        state.soundEffect.enabled = resetAudio.soundEnabled !== false;
        state.bgm.enabled = resetAudio.bgmEnabled !== false;
        if (Number.isFinite(resetAudio.volume)) state.soundEffect.volume = Math.max(0, Math.min(1, resetAudio.volume));
        const remainingHistory = { ...window.history.state };
        delete remainingHistory.chessResetAudio;
        window.history.replaceState(remainingHistory, "");
      }

      function activeFetishItemId() {
        return !state.gameOver && wagerContext?.fetishItemEquipped ? wagerContext.match.fetishItemId : null;
      }

      function getBraShiftedMove(piece, move, board = state.pieces) {
        if (activeFetishItemId() !== "bra") return null;
        return window.ChessFetishItem.selectShiftedMove(piece, move, board, chessRules, evaluateBoardForBlack);
      }

      function syncVisionDebuffDataset(level = state.visionDebuffLevel) {
        document.body.dataset.visionDebuff = String(activeFetishItemId() === "panties" ? MAX_VISION_DEBUFF_LEVEL : level);
      }

      function syncFetishItemPresentation(visible = Boolean(fetishItemScene?.canShow()), animate = true) {
        if (!fetishItemFX) return;
        const activeId = activeFetishItemId();
        const itemId = activeId || pendingFetishMaskId;
        const item = FETISH_ITEM_CATALOG.find(({ id }) => id === itemId) || null;
        const thoughts = window.ChessFetishItemDialogue?.[itemId]?.thoughts;
        fetishItemFX.sync(item, {
          visible: visible && !(pendingFetishMaskId && bridgePrototype?.snapshot().active),
          animate, boardEffectActive: Boolean(activeId), finishRemoval: !item && document.visibilityState !== "hidden",
          thoughts: thoughts?.[state.locale], completedRounds: activeId ? state.aiMovesCompleted : 0
        });
      }

      function isFetishItemShopBusy() {
        return Boolean((fetishItemShop?.isOpen() || shimeiPanel?.isOpen()) || fetishItemSale);
      }

      function canOpenFetishItemShop() {
        return Boolean(fetishItemShop && !fetishItemSale && !bridgePrototype?.snapshot().active && !bridgePrototype?.blocked()
          && !state.choice.open && !state.contentEvents.active);
      }

      function showFetishItemDialogue(itemId, kind) {
        const line = localizedContentText(window.ChessFetishItemDialogue?.[itemId]?.[kind]);
        if (serviceEndingHoldsDialogue() || serviceIntroHoldsDialogue("fetishItem")) return;
        setDialogueLine(line, "fetishItem", { itemId, kind });
        if (kind === "preview") startDialogueAnimation(line);
        else renderDialogue();
      }

      function syncBraSlipFeedback() {
        const motion = state.boardMoveFX.animation;
        const cue = activeFetishItemId() === "bra" && motion?.moveShift ? motion : null;
        if (cue === braSlipCue) return;
        braSlipCue = cue;
        setEmotion(state.emotion);
        fetishItemFX?.setBraSlip(cue?.durationMs);
        if (!cue) return;
        showFetishItemDialogue("bra", "slip");
        finishDialogueAnimation();
        playChessSound("heartbeat");
      }

      let lastShimeiOpening = -1;
      function showShimeiDialogue(kind, sceneId) {
        const copy = window.ChessFetishItemShop.SHIMEI_COPY[state.locale === "en" ? "en" : "zh"];
        if (kind === "reset") { delete document.body.dataset.shimeiVoice; return; }
        if (kind === "hide") {
          if (document.body.dataset.shimeiVoice !== "preview") return;
          delete document.body.dataset.shimeiVoice;
          setDialogueLine("", "shimei"); renderDialogue(); finishDialogueAnimation(); return;
        }
        document.body.dataset.shimeiVoice = kind === "preview" || kind === "said" ? kind : "";
        let line = kind === "preview" || kind === "said" ? copy.player[sceneId] : copy[kind];
        if (kind === "open") {
          const choices = copy.open.map((_, index) => index).filter(index => copy.open.length === 1 || index !== lastShimeiOpening);
          lastShimeiOpening = choices[Math.floor(Math.random() * choices.length)];
          line = copy.open[lastShimeiOpening];
        } else if (kind === "confirm") line = copy[kind][sceneId];
        setDialogueLine(line, "shimei", { kind, sceneId });
        renderDialogue();
        finishDialogueAnimation();
        clearDialogueExpiryTimer();
      }

      function openFetishItemShop(trigger, itemId) {
        const saved = wagerEconomy.snapshot();
        if (!saved.fetishShopUnlocked
          || saved.active || wagerPresentation.snapshot().phase !== "wagering" || !canOpenFetishItemShop()) return false;
        shimeiPanel?.close("switch");
        dialogueBeforeItemShop = state.dialogue;
        const economy = wagerEconomy.snapshot();
        const opened = fetishItemShop.open({
          cash: economy.balance * window.ChessWagerPresentation.CURRENCY_UNIT,
          locale: state.locale,
          canPurchase: (id) => window.ChessWagerProgression.fetishItemPurchaseStatus(wagerEconomy.snapshot(), id),
          returnFocus: trigger,
          itemId
        });
        if (opened) {
          portraitCamera?.requestView("center", { immediate: true });
          syncAppInert();
          portraitCamera?.sync();
          wagerPresentation.refreshFetishItemShopTrigger();
          syncFetishItemPresentation();
        }
        return opened;
      }

      function openShimeiPanel(trigger) {
        const saved = wagerEconomy.snapshot();
        if (!saved.serviceProgress.seenSceneIds.length || saved.active
          || wagerPresentation.snapshot().phase !== "wagering" || !canOpenFetishItemShop()) return false;
        fetishItemShop.close("switch");
        dialogueBeforeItemShop = state.dialogue;
        const opened = shimeiPanel.open({
          cash: saved.balance * window.ChessWagerPresentation.CURRENCY_UNIT,
          locale: state.locale, returnFocus: trigger,
          seenScenes: window.ChessServiceScenes.filter(scene => saved.serviceProgress.seenSceneIds.includes(scene.id)).map(scene => scene.forLocale ? scene.forLocale(state.locale) : scene)
        });
        if (opened) {
          portraitCamera?.requestView("center", { immediate: true });
          syncAppInert();
          portraitCamera?.sync();
          wagerPresentation.refreshFetishItemShopTrigger();
          syncFetishItemPresentation();
        }
        return opened;
      }

      function syncClosedFetishItemShopView() {
        syncAppInert();
        portraitCamera?.sync();
        wagerPresentation?.sync();
        wagerPresentation?.focusFetishItemShopTrigger();
        syncFetishItemPresentation();
      }

      function finishFetishItemSale(sale) {
        if (fetishItemSale !== sale) return;
        window.clearTimeout(sale.timer);
        fetishItemSale = null;
        setEmotion("neutral");
        setDialogueLine("", "fetishItem");
        renderDialogue();
        syncClosedFetishItemShopView();
      }

      function playFetishItemPayment(sale) {
        if (fetishItemSale !== sale || sale.paying) return;
        window.clearTimeout(sale.timer);
        sale.paying = true;
        const price = sale.item.price / window.ChessWagerPresentation.CURRENCY_UNIT;
        if (!wagerPresentation.playFetishItemPayment?.(price, () => finishFetishItemSale(sale))) {
          finishFetishItemSale(sale);
        }
      }

      function onFetishMaskCovered(itemId) {
        const sale = fetishItemSale;
        if (!sale || sale.item.id !== itemId || sale.paying) return;
        window.clearTimeout(sale.timer);
        sale.timer = window.setTimeout(() => playFetishItemPayment(sale), 260);
      }

      function closeFetishItemShopView({ reason, itemId }) {
        if (reason === "switch") { syncClosedFetishItemShopView(); return; }
        if (reason === "purchase" && wagerEconomy.snapshot().pendingFetishItemId === itemId) {
          const item = FETISH_ITEM_CATALOG.find(({ id }) => id === itemId);
          const sale = { item, paying: false, timer: null };
          fetishItemSale = sale;
          pendingFetishMaskId = itemId;
          showFetishItemDialogue(itemId, "purchase");
          // Allow payment to proceed if the mask image fails to render.
          sale.timer = window.setTimeout(() => playFetishItemPayment(sale), 1750);
        } else if (reason === "shimei") {
          syncClosedFetishItemShopView();
          const scene = window.ChessServiceScenes.find(entry => entry.id === itemId);
          const start = () => { syncClosedFetishItemShopView(); wagerPresentation.acceptServiceInvite(); };
          if (!scene || !wagerPresentation.playFetishItemPayment(scene.costYuan / window.ChessWagerPresentation.CURRENCY_UNIT, start)) start();
          else showShimeiDialogue("confirm", itemId);
        } else if (reason === "shimei-cancel") {
          showShimeiDialogue("close");
        } else {
          setEmotion(state.emotion);
          state.dialogue = dialogueBeforeItemShop;
          renderDialogue();
        }
        dialogueBeforeItemShop = "";
        scheduleDialogueCalloutExpiry();
        syncClosedFetishItemShopView();
      }

      function gameplayFeatureEnabled(featureId) {
        if ((state.serviceMatch?.active || isTrueEndDialogueLocked()) && ["eventDirector", "losingPressure", "portraitInteraction", "underTablePeek",
          "switchChess", "reviveCheat", "advantageReversal", "accusationBlur", "colorblind"].includes(featureId)) return false;
        if (wagerDialoguePolicyActive() && ["losingPressure", "portraitInteraction", "underTablePeek"].includes(featureId)
          && Number(activeWagerTierId().slice(5)) <= 4) return false;
        if (wagerEnabled && wagerContext) {
          if ((wagerContext.finalPending || wagerContext.endgame)
            && ["eventDirector", "switchChess", "reviveCheat", "advantageReversal", "accusationBlur"].includes(featureId)) return false;
          if (["adaptivePressure", "cheatDirector", "falseHopeTakeover", "falseOpening", "temptationTarget", "unfairExchange", "seductiveSurrender"].includes(featureId)) return false;
          if (["losingPressure", "portraitInteraction", "underTablePeek"].includes(featureId) && !wagerContext.tier.features.includes("eventDirector")) return false;
          if (["eventDirector", "visionDebuff", "pieceNameCorruption", "switchChess", "reviveCheat", "aiTimeCheat", "advantageReversal", "accusationBlur"].includes(featureId)
            && !wagerContext.tier.features.includes(featureId)) return false;
        }
        return Boolean(featureId && state.gameplayFeatures[featureId]);
      }

      // Wager rules own a single chance roll and effect slot for each AI reply.
      // Failed eligibility checks never spend the slot or reroll the chance.
      function wagerSeductionCanJoinRound(turn) {
        const finaleTurn = wagerContext.tier.finalDefeatAfterAI;
        if ((finaleTurn && turn >= finaleTurn) || state.footrubParallel.active
          || !gameplayFeatureEnabled("eventDirector") || !gameplayFeatureEnabled("contentEvents")) return false;
        // The wager round is normally drawn before Black moves.
        const afterReply = state.turn === BLACK;
        const moveIndex = currentTurnIndex() + Number(afterReply);
        const arousal = state.arousal.value + (afterReply ? EVENT_DIRECTOR_PASSIVE_AROUSAL_PER_AI_TURN : 0);
        const director = state.eventDirector;
        return EVENT_DIRECTOR_SCENE_RULES.some((rule) => {
          if (!WAGER_SEDUCTION_EFFECTS.has(rule.mechanic) || !gameplayFeatureEnabled(rule.feature)
            || (wagerContext.uses[rule.mechanic] || 0) >= 3 || arousal < rule.minArousal
            || moveIndex < (director.familyCooldowns[rule.family] || 0)
            || moveIndex < (director.cooldowns[rule.id] || 0)) return false;
          const event = contentEventById(rule.id);
          return wagerContentAllowed(event) && hasRequiredContentArt(event) && Boolean(state.contentEvents.packs[event.packId]?.enabled)
            && (rule.mechanic !== "pieceNameCorruption" || state.pieces.some(isCorruptablePiece));
        });
      }

      function wagerRound() {
        if (!wagerContext) return null;
        const turn = state.aiMovesCompleted + (state.turn === BLACK ? 1 : 0);
        if (state.serviceMatch?.active || state.trueEndMatch?.active) {
          if (!wagerContext.rounds[turn]) {
            wagerContext.rounds[turn] = window.ChessWagerDirector.createRound({ turn, chance: 0, candidates: [] });
          }
          return wagerContext.rounds[turn];
        }
        if (!wagerContext.rounds[turn]) {
          const candidates = wagerContext.tier.cheatRules.length && bridgePrototype?.opponentCheatAvailable(turn) ? ["rule"] : [];
          if (!isGeneralThreatened(RED) && !isGeneralThreatened(BLACK) && !wagerReadabilityActive()) {
            for (const id of wagerContext.tier.features) {
              if (id === "eventDirector" || WAGER_SEDUCTION_EFFECTS.has(id)) continue;
              // Reserve the existing reversal and time save for the final
              // board ending; neither can be randomly spent a second time.
              if (wagerContext.tier.finalDefeatAfterAI && ["advantageReversal", "aiTimeCheat"].includes(id)) continue;
              const limit = ["switchChess", "reviveCheat", "aiTimeCheat", "advantageReversal", "colorblind"].includes(id) ? 1 : 3;
              if ((wagerContext.uses[id] || 0) >= limit) continue;
              if (id === "colorblind" && turn < 6) continue;
              if (id === "advantageReversal" && state.arousal.value < 75) continue;
              if (["switchChess", "reviveCheat"].includes(id) && !state.underTableView.open) continue;
              if (id === "aiTimeCheat" && state.clock.blackMs > 2000) continue;
              if (id === "accusationBlur" && turn < 3) continue;
              candidates.push(id);
            }
            if (wagerSeductionCanJoinRound(turn)) candidates.push("seduction");
          }
          const firstSeduction = !wagerContext.uses.visionDebuff && !wagerContext.uses.pieceNameCorruption;
          wagerContext.rounds[turn] = window.ChessWagerDirector.createRound({
            turn, chance: turn > 0 ? wagerContext.tier.cheatChance : 0, candidates,
            preferred: firstSeduction ? "seduction" : null
          });
        }
        return wagerContext.rounds[turn];
      }

      function wagerReadabilityActive() {
        return state.visionDebuffTurns > 0 || state.pieceNameCorruption.remainingTurns > 0
          || wagerContext?.colorblindRemaining > 0
          || (accusationPressure?.snapshot().pollution.remainingTurns || 0) > 0;
      }

      function wagerMechanicEligible(id) {
        if (cheatForcingMechanics()) return true; /* cheat: triggered effect bypasses the wager budget */
        if (!wagerEnabled || !wagerContext) return true;
        if (debugDualPreview && WAGER_SEDUCTION_EFFECTS.has(id)) return wagerContext.tier.features.includes(id);
        if (state.gameOver || wagerContext.finalPending || wagerContext.endgame) return false;
        if (!wagerContext.tier.features.includes(id)) return false;
        const round = wagerRound();
        if (!round || !round.permitted || round.spent) return false;
        if (round.selected !== id && !(round.selected === "seduction" && WAGER_SEDUCTION_EFFECTS.has(id))) return false;
        const limit = ["switchChess", "reviveCheat", "aiTimeCheat", "advantageReversal", "colorblind"].includes(id) ? 1 : 3;
        if ((wagerContext.uses[id] || 0) >= limit) return false;
        if (isGeneralThreatened(RED) || isGeneralThreatened(BLACK)) return false;
        if (wagerReadabilityActive()) return false;
        return true;
      }

      function wagerSpendMechanic(id) {
        if (cheatForcingMechanics()) return true; /* cheat: triggered effect bypasses the wager budget */
        if (!wagerEnabled || !wagerContext) return true;
        if (debugDualPreview && WAGER_SEDUCTION_EFFECTS.has(id)) {
          wagerContext.uses[id] = (wagerContext.uses[id] || 0) + 1;
          return true;
        }
        if (!wagerMechanicEligible(id)) return false;
        const round = wagerRound();
        if (!window.ChessWagerDirector.spend(round, round.selected)) return false;
        wagerContext.uses[id] = (wagerContext.uses[id] || 0) + 1;
        return true;
      }

      let openingView = null;
      let openingMoment = null;
      let openingTimer = null;
      let boardPointerHeld = false;
      document.addEventListener("pointerdown", event => { if (event.target.closest('[data-testid="board"]')) boardPointerHeld = true; }, true);
      document.addEventListener("pointerup", () => { boardPointerHeld = false; }, true);
      document.addEventListener("pointercancel", () => { boardPointerHeld = false; }, true);
      function clearOpeningMoment() {
        window.clearTimeout(openingTimer); openingTimer = null;
        if (!openingMoment) return;
        const old = openingMoment; openingMoment = null;
        underTableSoundController?.stopUnderTableSound();
        openingView?.render(null);
        if (!old.wasOpen && state.underTableView.toggleCount === old.toggleCount) setUnderTableView(false, { force: true, reason: "opening-glimpse-end" });
      }
      function renderOpeningMoment() {
        if (!openingMoment) return;
        openingView.render({ kind: "foot", moment: openingMoment.moment, index: openingMoment.index, card: false });
      }
      function maybeOpeningMoment() {
        if (serviceInvitationActive || openingMoment || !wagerContext || state.gameOver || state.turn !== RED || state.serviceMatch?.active
          || isTrueEndDialogueLocked()
          || state.aiMovesCompleted < 3 || state.aiMovesCompleted > 5 || boardPointerHeld || state.selectedId
          || interactionBlocked() || state.choice.open || isGeneralThreatened(RED) || isGeneralThreatened(BLACK)) return false;
        const save = wagerEconomy.snapshot(), match = save.active;
        if (!match?.openingGame || save.pacing.played.includes(match.openingGame)) return false;
        if (!state.underTableView.shoeAvailable || !wagerEconomy.markOpeningMoment(match.id).ok) return false;
        if (!openingView) openingView = window.ChessPacingEndings.createView({
          document, stage: els.hostess.closest('.hostess-stage'), getLocale: () => state.locale,
          footOnly: true,
          onAdvance: () => {}, onContinue: () => {}
        });
        const wasOpen = state.underTableView.open;
        setUnderTablePeekScene("shoe", { force: true, render: false });
        setUnderTableView(true, { force: true, preserveScene: true, reason: "opening-glimpse" });
        openingMoment = { moment: match.openingGame, index: 0, wasOpen, toggleCount: state.underTableView.toggleCount };
        underTableSoundController?.syncUnderTableSound({ key: "opening:" + match.openingGame, kind: "cloth" });
        const icon = document.querySelector('[data-testid="under-table-peek-hint"]');
        if (icon && !introMotion.matches) icon.animate([{ opacity: 1, scale: "1" }, { opacity: .5, scale: "1.3" }, { opacity: 1, scale: "1" }], { duration: 920 });
        function next() {
          if (!openingMoment) return;
          renderOpeningMoment();
          openingTimer = window.setTimeout(() => {
            if (!openingMoment) return;
            openingMoment.index += 1;
            if (openingMoment.index === window.ChessPacingEndings.moments[openingMoment.moment - 1].length) clearOpeningMoment();
            else next();
          }, 2600);
        }
        next(); return true;
      }

      const trueEndRuntime = {
        lastBubbleAt: 0,
        bubbleVisible: false,
        bubbleClearTimer: null,
        ambientTimer: null,
        thinkLongTimer: null,
        thinkLongFiredTurn: -1,
        breathTimer: null,
        climaxFloaterTimers: [],
        breathFloaterTimers: [],
        breathSideToggle: 0,
        bags: {},
        lastBagId: {},
        ruleCheatThisMove: false,
        wasRedInCheckBeforeMove: false,
        pendingEntranceClear: null,
        entrancePending: false,
        stats: { ambientCount: 0, eventCounts: {}, breathCount: 0, climaxFloaterCount: 0 }
      };

      function clearTrueEndMatchTimers() {
        if (trueEndRuntime.bubbleClearTimer !== null) { window.clearTimeout(trueEndRuntime.bubbleClearTimer); trueEndRuntime.bubbleClearTimer = null; }
        if (trueEndRuntime.ambientTimer !== null) { window.clearTimeout(trueEndRuntime.ambientTimer); trueEndRuntime.ambientTimer = null; }
        if (trueEndRuntime.thinkLongTimer !== null) { window.clearTimeout(trueEndRuntime.thinkLongTimer); trueEndRuntime.thinkLongTimer = null; }
        if (trueEndRuntime.breathTimer !== null) { window.clearTimeout(trueEndRuntime.breathTimer); trueEndRuntime.breathTimer = null; }
        trueEndRuntime.climaxFloaterTimers.splice(0).forEach((h) => window.clearTimeout(h));
        trueEndRuntime.breathFloaterTimers.splice(0).forEach((h) => window.clearTimeout(h));
      }

      function clearTrueEndBreathFloaters() {
        trueEndRuntime.breathFloaterTimers.splice(0).forEach((h) => window.clearTimeout(h));
        if (els.portraitLosingPressureBubbles && els.portraitLosingPressureBubbles.classList.contains("is-true-end-breath")) {
          els.portraitLosingPressureBubbles.classList.remove("is-true-end-breath", "is-active", "is-fading");
          setHTMLIfChanged(els.portraitLosingPressureBubbles, "", "losingPressureBubblesHTML");
        }
      }

      function resetTrueEndRuntime() {
        clearTrueEndMatchTimers();
        clearTrueEndBreathFloaters();
        trueEndRuntime.lastBubbleAt = 0;
        trueEndRuntime.bubbleVisible = false;
        trueEndRuntime.thinkLongFiredTurn = -1;
        trueEndRuntime.bags = {};
        trueEndRuntime.lastBagId = {};
        trueEndRuntime.ruleCheatThisMove = false;
        trueEndRuntime.wasRedInCheckBeforeMove = false;
        trueEndRuntime.pendingEntranceClear = null;
        trueEndRuntime.entrancePending = false;
        trueEndRuntime.stats = { ambientCount: 0, eventCounts: {}, breathCount: 0, climaxFloaterCount: 0 };
      }

      function drawFromTrueEndBag(key, items) {
        if (!Array.isArray(items) || !items.length) return null;
        let bag = trueEndRuntime.bags[key];
        if (!Array.isArray(bag) || !bag.length) {
          bag = items.slice();
          for (let i = bag.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = bag[i];
            bag[i] = bag[j];
            bag[j] = tmp;
          }
          if (bag.length > 1 && bag[bag.length - 1] && (bag[bag.length - 1].id || bag[bag.length - 1]) === trueEndRuntime.lastBagId[key]) {
            const swap = bag[0];
            bag[0] = bag[bag.length - 1];
            bag[bag.length - 1] = swap;
          }
          trueEndRuntime.bags[key] = bag;
        }
        const picked = bag.pop();
        trueEndRuntime.lastBagId[key] = picked && (picked.id || picked);
        return picked;
      }

      function isTrueEndSpeechBubbleVisible() {
        if (!trueEndRuntime.bubbleVisible) return false;
        return Boolean(state.dialogue && String(state.dialogue).trim());
      }

      function scheduleTrueEndAmbient(initial = false) {
        if (trueEndRuntime.ambientTimer !== null) { window.clearTimeout(trueEndRuntime.ambientTimer); trueEndRuntime.ambientTimer = null; }
        if (!state.trueEndMatch?.active || state.gameOver) return;
        const gapMs = initial ? 12000 : (12000 + Math.floor(Math.random() * 6001));
        trueEndRuntime.ambientTimer = window.setTimeout(() => {
          trueEndRuntime.ambientTimer = null;
          fireTrueEndAmbient();
        }, gapMs);
      }

      function fireTrueEndAmbient() {
        if (!state.trueEndMatch?.active || state.gameOver) return false;
        if (document.visibilityState === "hidden") { scheduleTrueEndAmbient(false); return false; }
        const tm = wagerContext?.trueEndMatchState;
        if (state.selectedId || trueEndRuntime.entrancePending || tm?.pendingFastLine) {
          scheduleTrueEndAmbient(false);
          return false;
        }
        const pool = window.ChessPacingEndings?.trueEndScript?.ambient;
        const entry = drawFromTrueEndBag("ambient", pool);
        if (!entry) return false;
        const localeKey = state.locale === "en" ? "en" : "zh-TW";
        const line = entry[localeKey] || entry["zh-TW"] || "";
        if (!line) return false;
        trueEndRuntime.stats.ambientCount += 1;
        return speakTrueEndRawLine(line, { matchBubble: true });
      }

      function scheduleTrueEndThinkLong() {
        if (trueEndRuntime.thinkLongTimer !== null) { window.clearTimeout(trueEndRuntime.thinkLongTimer); trueEndRuntime.thinkLongTimer = null; }
        if (!state.trueEndMatch?.active || state.gameOver || state.turn !== RED) return;
        const turnKey = currentTurnIndex();
        if (trueEndRuntime.thinkLongFiredTurn === turnKey) return;
        trueEndRuntime.thinkLongTimer = window.setTimeout(() => {
          trueEndRuntime.thinkLongTimer = null;
          if (!state.trueEndMatch?.active || state.gameOver || state.turn !== RED) return;
          if (currentTurnIndex() !== turnKey || trueEndRuntime.thinkLongFiredTurn === turnKey) return;
          if (state.selectedId) return;
          trueEndRuntime.thinkLongFiredTurn = turnKey;
          speakTrueEndEvent("thinkLong");
        }, 15000);
      }

      function spawnTrueEndBreathFloater(text, { isClimax = false } = {}) {
        if (!text || !els.portraitLosingPressureBubbles) return false;
        if (!isClimax && isTrueEndSpeechBubbleVisible()) return false;
        if (document.body.dataset.trueEndRide !== "1") return false;
        const layer = els.portraitLosingPressureBubbles;
        clearInnerVoiceFadeTimer();
        layer.classList.remove("is-fading");
        layer.classList.add("is-true-end-breath", "is-active");
        const side = (trueEndRuntime.breathSideToggle++) % 2 === 0 ? "left" : "right";
        const span = document.createElement("span");
        span.className = "losing-pressure-sigil true-end-breath-floater";
        span.dataset.testid = "true-end-breath-floater";
        span.dataset.side = side;
        span.style.setProperty("--voice-left", side === "left" ? "16%" : "84%");
        span.style.setProperty("--voice-top", (52 + (trueEndRuntime.breathSideToggle % 3) * 6) + "%");
        span.style.setProperty("--voice-tilt", side === "left" ? "-4deg" : "4deg");
        span.textContent = text;
        layer.appendChild(span);
        state.renderCache.losingPressureBubblesHTML = layer.innerHTML;
        layoutInnerVoiceFloaters();
        requestAnimationFrame(layoutInnerVoiceFloaters);
        if (isClimax) trueEndRuntime.stats.climaxFloaterCount += 1;
        else trueEndRuntime.stats.breathCount += 1;
        const lifeMs = isClimax ? 2400 : 2100;
        const handle = window.setTimeout(() => {
          trueEndRuntime.breathFloaterTimers = trueEndRuntime.breathFloaterTimers.filter((h) => h !== handle);
          span.remove();
          state.renderCache.losingPressureBubblesHTML = layer.innerHTML;
          if (!layer.childElementCount && layer.classList.contains("is-true-end-breath")) {
            layer.classList.remove("is-true-end-breath", "is-active");
          }
        }, lifeMs);
        trueEndRuntime.breathFloaterTimers.push(handle);
        return true;
      }

      function scheduleTrueEndBreathFloaters() {
        if (trueEndRuntime.breathTimer !== null) { window.clearTimeout(trueEndRuntime.breathTimer); trueEndRuntime.breathTimer = null; }
        if (!state.trueEndMatch?.active || state.gameOver) return;
        const speed = wagerContext?.trueEndMatchState?.speed || "slow";
        if (speed === "slow") return;
        const delayMs = speed === "fast"
          ? (3000 + Math.floor(Math.random() * 2001))
          : (6000 + Math.floor(Math.random() * 3001));
        trueEndRuntime.breathTimer = window.setTimeout(() => {
          trueEndRuntime.breathTimer = null;
          if (!state.trueEndMatch?.active || state.gameOver) return;
          const curSpeed = wagerContext?.trueEndMatchState?.speed || "slow";
          if (curSpeed === "slow") return;
          if (!isTrueEndSpeechBubbleVisible() && document.visibilityState !== "hidden") {
            const localeKey = state.locale === "en" ? "en" : "zh-TW";
            const pool = window.ChessPacingEndings?.trueEndScript?.breathFloaters?.[localeKey] || [];
            const text = drawFromTrueEndBag("breath:" + localeKey, pool);
            if (text) spawnTrueEndBreathFloater(text);
          }
          scheduleTrueEndBreathFloaters();
        }, delayMs);
      }

      function triggerTrueEndClimaxFloaters() {
        trueEndRuntime.climaxFloaterTimers.splice(0).forEach((h) => window.clearTimeout(h));
        const localeKey = state.locale === "en" ? "en" : "zh-TW";
        const list = window.ChessPacingEndings?.trueEndScript?.climaxFloaters?.[localeKey] || [];
        list.forEach((text, index) => {
          const handle = window.setTimeout(() => {
            trueEndRuntime.climaxFloaterTimers = trueEndRuntime.climaxFloaterTimers.filter((h) => h !== handle);
            spawnTrueEndBreathFloater(text, { isClimax: true });
          }, index * 400);
          trueEndRuntime.climaxFloaterTimers.push(handle);
        });
      }

      function speakTrueEndRawLine(line, opts = {}) {
        if (!line) return false;
        if (trueEndRuntime.bubbleClearTimer !== null) { window.clearTimeout(trueEndRuntime.bubbleClearTimer); trueEndRuntime.bubbleClearTimer = null; }
        if (state.dialogue === line) startDialogueAnimation("");
        setDialogueLine(line, "trueEnd");
        renderDialogue();
        finishDialogueAnimation();
        trueEndRuntime.lastBubbleAt = Date.now();
        trueEndRuntime.bubbleVisible = true;
        if (opts.matchBubble && state.trueEndMatch?.active) {
          clearTrueEndBreathFloaters();
          scheduleTrueEndAmbient(true);
          trueEndRuntime.bubbleClearTimer = window.setTimeout(() => {
            trueEndRuntime.bubbleClearTimer = null;
            if (!state.trueEndMatch?.active || state.gameOver) return;
            trueEndRuntime.bubbleVisible = false;
            setDialogueLine("", "trueEnd");
            renderDialogue();
          }, 4500);
        }
        return true;
      }

      function speakTrueEndEvent(poolKey, { force = false } = {}) {
        if (!state.trueEndMatch?.active || state.gameOver) return false;
        if (!force && trueEndRuntime.ruleCheatThisMove) return false;
        const nowTs = Date.now();
        if (!force && nowTs - trueEndRuntime.lastBubbleAt < 5000) return false;
        const pool = window.ChessPacingEndings?.trueEndScript?.events?.[poolKey];
        const entry = drawFromTrueEndBag("event:" + poolKey, pool);
        if (!entry) return false;
        const localeKey = state.locale === "en" ? "en" : "zh-TW";
        const line = entry[localeKey] || entry["zh-TW"] || "";
        if (!line) return false;
        trueEndRuntime.stats.eventCounts[poolKey] = (trueEndRuntime.stats.eventCounts[poolKey] || 0) + 1;
        return speakTrueEndRawLine(line, { matchBubble: true });
      }

      function isTrueEndDialogueLocked() {
        if (state.trueEndMatch?.active || wagerContext?.match?.trueEndMatch || document.body.dataset.trueEndRide === "1") return true;
        const snap = wagerEconomy?.snapshot?.();
        return Boolean(snap && (snap.trueEndClimax || snap.active?.trueEndMatch));
      }

      function allTrueEndScriptLines() {
        const s = window.ChessPacingEndings?.trueEndScript;
        if (!s) return [];
        const eventEntries = Object.values(s.events || {}).flat();
        const entries = [
          ...(s.eventA || []),
          ...(s.eventB || []),
          ...(s.decline ? [s.decline] : []),
          ...(s.eventC || []),
          ...(s.eventD || []),
          ...Object.values(s.match || {}),
          ...(s.ambient || []),
          ...eventEntries,
          ...(s.climax ? [s.climax] : []),
          ...(s.after || [])
        ];
        const lines = [];
        for (const e of entries) {
          if (e && e["zh-TW"]) lines.push(e["zh-TW"]);
          if (e && e.en) lines.push(e.en);
        }
        return lines;
      }

      function speakTrueEndMatchLine(key) {
        if (!wagerContext || !wagerContext.match?.trueEndMatch || !wagerContext.trueEndMatchState) return false;
        if (wagerContext.trueEndMatchState.spoken[key]) return false;
        const entry = window.ChessPacingEndings?.trueEndScript?.match?.[key];
        if (!entry) return false;
        const localeKey = state.locale === "en" ? "en" : "zh-TW";
        const line = entry[localeKey] || entry["zh-TW"];
        if (!line) return false;
        wagerContext.trueEndMatchState.spoken[key] = true;
        return speakTrueEndRawLine(line, { matchBubble: true });
      }

      function updateTrueEndMatchSpeedAndLines({ herCheck = false } = {}) {
        if (!wagerContext || !wagerContext.match?.trueEndMatch || !wagerContext.trueEndMatchState) return false;
        const tm = wagerContext.trueEndMatchState;
        const speeds = window.ChessPacingEndings?.trueEndScript?.speeds || { slow: 0.8, medium: 1.0, fast: 1.5 };
        let spoke = false;
        const prevSpeed = tm.speed;
        if (herCheck && !tm.spoken.herCheck) {
          spoke = speakTrueEndMatchLine("herCheck");
        }
        if ((herCheck || state.aiMovesCompleted >= 16) && tm.speed !== "fast") {
          tm.speed = "fast";
          trueEndRidingPlayer?.show("fast", speeds.fast);
          if (spoke) tm.pendingFastLine = true;
          else spoke = speakTrueEndMatchLine("speedFast");
        } else if (state.aiMovesCompleted >= 8 && tm.speed === "slow") {
          tm.speed = "medium";
          trueEndRidingPlayer?.show("medium", speeds.medium);
          if (!spoke) spoke = speakTrueEndMatchLine("speedMedium");
        }
        if (tm.speed !== prevSpeed) scheduleTrueEndBreathFloaters();
        if (!spoke && tm.pendingFastLine && !herCheck && !tm.spoken.speedFast) {
          tm.pendingFastLine = false;
          spoke = speakTrueEndMatchLine("speedFast");
        }
        if (!spoke && state.aiMovesCompleted >= 10 && !tm.spoken.aiMove10) {
          spoke = speakTrueEndMatchLine("aiMove10");
        }
        if (!spoke && state.aiMovesCompleted >= 3 && !tm.spoken.aiMove3) {
          spoke = speakTrueEndMatchLine("aiMove3");
        }
        return spoke;
      }

      function setTrueEndRiding(mode, payload = {}) {
        const script = window.ChessPacingEndings?.trueEndScript;
        const speeds = script?.speeds || { slow: 0.8, medium: 1.0, fast: 1.5, climax: 2.0, after: 0 };
        const localeKey = state.locale === "en" ? "en" : "zh-TW";
        if (mode === "fade-out") {
          clearTrueEndMatchTimers();
          clearTrueEndBreathFloaters();
          document.body.dataset.trueEndRideExiting = "1";
          return true;
        }
        if (mode === "hide") {
          resetTrueEndRuntime();
          trueEndRidingPlayer?.hide();
          delete document.body.dataset.trueEndRide;
          delete document.body.dataset.trueEndRideSettled;
          delete document.body.dataset.trueEndRideExiting;
          if (state.trueEndMatch) state.trueEndMatch.active = false;
          return true;
        }
        delete document.body.dataset.trueEndRideExiting;
        endPlayerIdleBeat();
        clearAIThinkingPresentation("trueEnd");
        clearAIMoveCGSequence("trueEnd");
        clearPortraitInteractionReaction("trueEnd", { immediate: true });
        resetLosingPressurePresentation();
        clearOpeningMoment();
        accusationPressure?.clearPose();
        strokeMode?.turnOff(true);
        if (state.contentEvents.active) disposeContentEvent("trueEnd");
        document.body.dataset.trueEndRide = "1";
        if (mode === "start") {
          resetTrueEndRuntime();
          state.trueEndMatch = { active: true, matchId: payload?.match?.id || wagerContext?.match?.id || null };
          if (wagerContext?.trueEndMatchState) wagerContext.trueEndMatchState.speed = "slow";
          const useEntrance = Boolean(payload?.entrance);
          if (useEntrance) {
            delete document.body.dataset.trueEndRideSettled;
            trueEndRuntime.entrancePending = true;
            trueEndRuntime.pendingEntranceClear = typeof payload?.onEntranceSettled === "function" ? payload.onEntranceSettled : null;
            trueEndRidingPlayer?.show("slow", speeds.slow, { rampFromZero: true, entrance: true });
          } else {
            document.body.dataset.trueEndRideSettled = "1";
            trueEndRuntime.entrancePending = false;
            trueEndRidingPlayer?.show("slow", speeds.slow, { rampFromZero: true, entrance: false });
            speakTrueEndMatchLine("matchStart");
            scheduleTrueEndAmbient(true);
            scheduleTrueEndThinkLong();
          }
          return true;
        }
        if (mode === "climax") {
          clearTrueEndMatchTimers();
          clearTrueEndBreathFloaters();
          document.body.dataset.trueEndRideSettled = "1";
          state.trueEndMatch = { active: false, matchId: payload?.climax?.matchId || null };
          trueEndRidingPlayer?.show("climax", speeds.climax);
          const line = script?.climax?.[localeKey] || script?.climax?.["zh-TW"] || "";
          speakTrueEndRawLine(line);
          return true;
        }
        if (mode === "after") {
          clearTrueEndMatchTimers();
          clearTrueEndBreathFloaters();
          document.body.dataset.trueEndRideSettled = "1";
          state.trueEndMatch = { active: false, matchId: payload?.climax?.matchId || null };
          trueEndRidingPlayer?.show("after", 0);
          const idx = Number(payload?.climax?.index) || 0;
          const entry = script?.after?.[idx];
          const line = entry?.[localeKey] || entry?.["zh-TW"] || "";
          speakTrueEndRawLine(line);
          return true;
        }
        return false;
      }

      function syncWagerOutcome() {
        if (!wagerEnabled || !wagerEconomy) return;
        if (wagerContext?.match?.trueEndMatch && !state.gameOver && state.clock.enabled && state.clock.blackMs < 15000) {
          state.clock.blackMs = 60000;
        }
        if (wagerContext?.tier.finalDefeatAfterAI && !wagerContext.match?.trueEndMatch && !wagerContext.finalPending && !wagerContext.endgame && !state.gameOver && !state.clock.pausedReason
          && state.turn === RED && state.aiMovesCompleted >= wagerContext.tier.finalDefeatAfterAI
          && !interactionBlocked()) startWagerEndgame("final-round");
        if (openingMoment && (state.gameOver || state.turn !== RED || state.choice.open || isGeneralThreatened(RED) || isGeneralThreatened(BLACK))) clearOpeningMoment();
        else if (openingMoment) renderOpeningMoment();
        else maybeOpeningMoment();
        const active = wagerEconomy.snapshot().active;
        if (state.gameOver && active && wagerContext?.match.id === active.id) {
          const settledWinner = active.trueEndMatch ? BLACK : (state.winner === RED ? RED : state.winner === BLACK ? BLACK : "draw");
          const settled = wagerEconomy.settle(settledWinner, active.id);
          if (settled.ok) {
            if (active.serviceId) serviceMatchController?.finish(state.winner === RED ? RED : BLACK);
            clearWagerContext();
          }
        }
        if (wagerContext && !state.gameOver && state.turn === RED && state.aiMovesCompleted > wagerContext.lastAI) {
          wagerContext.lastAI = state.aiMovesCompleted;
          if (wagerContext.match?.trueEndMatch) {
            if (!trueEndRuntime.ruleCheatThisMove) updateTrueEndMatchSpeedAndLines();
            trueEndRuntime.ruleCheatThisMove = false;
            scheduleTrueEndThinkLong();
          }
          if (wagerContext.colorblindRemaining > 0) wagerContext.colorblindRemaining -= 1;
          else if (!state.contentEvents.active && !state.footrubParallel.active && state.aiMovesCompleted >= 6 && wagerContext.tier.colorblindTurns && wagerSpendMechanic("colorblind")) {
            wagerContext.colorblindRemaining = wagerContext.tier.colorblindTurns;
          }
        }
        const colorblindActive = Boolean(wagerContext?.colorblindRemaining > 0 && !state.gameOver);
        const colorblindWasActive = document.body.dataset.wagerColorblind === "1";
        document.body.dataset.wagerColorblind = colorblindActive ? "1" : "0";
        if (colorblindActive && !colorblindWasActive) {
          document.body.dataset.wagerColorblindOnset = "1";
          playChessSound("colorblindOnset");
          window.setTimeout(() => { delete document.body.dataset.wagerColorblindOnset; }, 420);
        } else if (!colorblindActive) {
          delete document.body.dataset.wagerColorblindOnset;
        }
      }

      function clearWagerContext() {
        clearOpeningMoment();
        wagerContext = null;
        if (state.trueEndMatch) state.trueEndMatch.active = false;
        syncBraSlipFeedback();
        accusationPressure?.reset();
        delete document.body.dataset.wagerTier;
        document.body.dataset.wagerColorblind = "0";
      }

      function startWagerEndgame(reason = "final-round") {
        const context = wagerContext;
        if (state.serviceMatch?.active || state.trueEndMatch?.active || context?.match?.trueEndMatch) return false;
        if (!wagerEnabled || !context?.tier.finalDefeatAfterAI || wagerEconomy?.snapshot().active?.id !== context.match.id) return false;
        if (context.finalPending) return true;
        if (context.endgame || state.gameOver || (context.uses.advantageReversal || 0) > 0
          || state.advantageReversalScene.active || state.footrubParallel.active || document.visibilityState === "hidden"
          || !advantagePresentation.requiredAssetsAvailable()) return false;
        const event = contentEventById("slice8.advantage-reversal");
        if (!event) return false;
        const attemptKey = window.ChessWagerEndgame.boardKey(state.pieces);
        if (context.failedEndgameKey === attemptKey) return false;
        const raw = wagerEndgamePlanner.prepare(state.pieces, {
          createReserve: index => createAdvantageReversalReservePiece(index * 4)
        });
        if (!raw) { context.failedEndgameKey = attemptKey; return false; }
        const plan = Object.freeze({ ...raw, generation: state.gameGeneration, preparedTurn: currentTurnIndex(),
          planId: `wager-endgame:${state.gameGeneration}:${currentTurnIndex()}`,
          before: analyzeAdvantageReversal(), after: analyzeAdvantageReversal(raw.boardAfter),
          boardBefore: advantageReversalBoardPreview(), boardAfter: advantageReversalBoardPreview(raw.boardAfter) });
        context.finalPending = true;
        context.finalPlan = plan;
        const started = startAdvantageReversalContentEvent(event, {
          force: true, preparedPlan: plan, source: `wager-endgame:${reason}`, trigger: "wagerEndgame"
        });
        if (!started) {
          finishWagerEndgame(plan, "start-failed", false);
          return state.gameOver;
        }
        els.hostess.focus();
        return true;
      }

      function finishWagerEndgame(plan, reason, committed) {
        if (!plan?.finalEndgame || wagerContext?.finalPlan !== plan) return;
        wagerContext.finalPending = false;
        delete wagerContext.finalPlan;
        if (committed && !state.gameOver) state.lastEvent = "wagerEndgameReady";
        else if (reason !== "visibility") wagerContext.failedEndgameKey = plan.boardKey;
      }

      function interceptFinalPlayerMove(piece, move) {
        if (state.serviceMatch?.active || state.trueEndMatch?.active || wagerContext?.match?.trueEndMatch) return false;
        if (!wagerContext?.tier.finalDefeatAfterAI || wagerContext.endgame) return false;
        // Resolve the finale before a winning move changes the live board.
        const next = cloneBoard();
        const result = applyMoveToBoard(next, piece.id, move);
        if (result.captured?.type === "general" || !hasLegalMoveForSide(BLACK, next)) {
          return startWagerEndgame("winning-attempt");
        }
        return false;
      }

      function wagerDialoguePolicyActive() {
        return wagerEnabled && !bridgePrototype?.snapshot().active;
      }

      function portraitCameraBlockReasons() {
        return Object.entries({ title: titleActive, intro: introActive(), choice: state.choice.open, content: state.contentEvents.active, shop: (fetishItemShop?.isOpen() || shimeiPanel?.isOpen()),
          itemWrap: fetishItemSale && !fetishItemSale.paying,
          fatal: state.fatalBlunder.active, underTable: state.underTableView.open,
          reversal: state.advantageReversalScene.active, parallel: state.footrubParallel.active,
          portrait: state.portraitReaction.active, portraitFade: state.portraitReaction.cleanupTimer,
          aiThinking: state.aiThinkingCG.active, aiMove: state.aiMoveCG.active,
          damage: state.damageEffect.active,
          accusationPose: accusationPressure?.isPoseActive()
        }).filter(([, active]) => Boolean(active)).map(([reason]) => reason);
      }

      function activeWagerTierId() {
        // Tone follows the current stake, including a return to the opening tier.
        const economy = wagerEconomy?.snapshot();
        return wagerContext?.tier.id || economy?.active?.tierId || (state.gameOver && economy?.lastResult?.tierId) || "tier-1";
      }

      function wagerContentAllowed(event) {
        if (cheatForcingMechanics()) return true; /* cheat: triggered effect bypasses the wager budget */
        if (event?.id === STROKE_EVENT_ID && (!wagerContext || !wagerDialoguePolicyActive())) return false;
        if (!wagerDialoguePolicyActive()) return true;
        return window.ChessWagerDialoguePolicy?.allowsContent({ tierId: activeWagerTierId(), eventId: event?.id }) === true;
      }

      function dispatchWagerCopy(event, context = {}, viewOptions = {}) {
        if (!wagerEnabled || !wagerCopyController || !wagerEconomy || bridgePrototype?.snapshot().active) {
          return { played: false, reason: "inactive" };
        }
        const economy = wagerEconomy.snapshot();
        if (event === "betThreshold") {
          const tier = window.ChessWagerProgression.tierForWager(context.wager);
          if (!tier || economy.active || context.wager > economy.balance || tier.id !== context.tierId) {
            return { played: false, reason: "invalid-preview" };
          }
          return dispatchWagerCopyLine(event, {
            tierId: tier.id,
            key: context.key,
            values: { wager: context.wager, balance: economy.balance, opponentWinnings: economy.opponentWinnings }
          });
        }
        const liveEvent = event === "entry" || event === "accusationFeedback";
        const origin = liveEvent ? economy.active : economy.lastResult;
        const matchId = origin && (origin.id || origin.matchId);
        if (!matchId || context.matchId !== matchId || context.tierId !== origin.tierId) {
          return { played: false, reason: "stale-match" };
        }
        if (liveEvent && state.gameOver) return { played: false, reason: "settled" };
        if (!liveEvent && economy.active) return { played: false, reason: "match-active" };
        const requiredWinner = { win: BLACK, loss: RED, forfeit: "forfeit" }[event];
        if (requiredWinner && origin.winner !== requiredWinner) return { played: false, reason: "wrong-outcome" };
        const opponentWinCopy = event === "askNextBet" || window.ChessWagerCopy.SETTLEMENT_EVENTS.includes(event);
        if (opponentWinCopy && (![BLACK, "forfeit"].includes(origin.winner) || context.winner !== origin.winner
          || event === "askNextBet" && economy.balance <= 0)) return { played: false, reason: "wrong-outcome" };
        if (event === "bankruptcy" && (economy.balance !== 0 || ![BLACK, "forfeit"].includes(origin.winner))) {
          return { played: false, reason: "not-bankrupt" };
        }
        return dispatchWagerCopyLine(event, {
          tierId: origin.tierId, matchId,
          key: context.key || `${matchId}:${event}`,
          winner: opponentWinCopy ? origin.winner : requiredWinner || null,
          accusationResult: event === "accusationFeedback" ? context.accusationResult : null,
          ...(context.actionId ? { actionId: context.actionId } : {}),
          ...(context.cause ? { cause: context.cause } : {}),
          ...(context.ruleId ? { ruleId: context.ruleId } : {}),
          values: { wager: origin.wager, balance: economy.balance, opponentWinnings: economy.opponentWinnings }
        }, viewOptions.present !== false);
      }

      function dispatchWagerCopyLine(event, context, present = true) {
        const selected = wagerCopyController.dispatch({ ...context, event });
        if (selected.played && present && !serviceEndingHoldsDialogue() && !serviceIntroHoldsDialogue(event) && !isTrueEndDialogueLocked()) {
          if (state.dialogue === selected.text) startDialogueAnimation("");
          setDialogueLine(selected.text, "wagerCopy");
          renderDialogue();
          finishDialogueAnimation();
        }
        return selected.played ? { ...selected, locale: state.locale } : selected;
      }

      function gameplayFeatureGateBypassed(context = {}) {
        const source = String(context.source || "");
        return Boolean(context.force || context.forced || /^(?:qa|test|debug)/i.test(source));
      }

      const eventDirector = window.ChessEventDirector.createEventDirector({
        getState: () => state,
        playerSide: RED,
        idPattern: CONTENT_EVENT_ID_PATTERN,
        host: {
          currentTurnIndex: () => currentTurnIndex(),
          arousalBand: (value) => arousalBand(value),
          arousalSnapshot: () => arousalSnapshot(),
          gameplayFeatureEnabled: (featureId) => gameplayFeatureEnabled(featureId),
          gameplayFeatureGateBypassed: (context) => gameplayFeatureGateBypassed(context),
          interactionBlocked: () => interactionBlocked(),
          isHidden: () => document.visibilityState === "hidden",
          gainArousal: (amount, source, options) => gainArousal(amount, source, options),
          contentById: (eventId) => contentEventById(eventId),
          contentEligible: (event, options) => contentEventEligible(event, options),
          startContent: (event, context, options) => startContentEvent(event, context, options),
          resolverEligible: (mechanic, context) => {
            if (mechanic === "visionDebuff") return visionDebuffResolverEligible(context);
            if (mechanic === "pieceNameCorruption") return pieceNameCorruptionResolverEligible(context);
            if (mechanic === "dualDebuff") {
              return visionDebuffResolverEligible(context) && pieceNameCorruptionResolverEligible(context);
            }
            if (mechanic === "advantageReversal") return advantageReversalResolverEligible(context);
            return true;
          }
        }
      });

      function choiceEventFeatureEnabled(eventDef, context = {}) {
        if (!eventDef || gameplayFeatureGateBypassed(context)) return Boolean(eventDef);
        const featureId = CHOICE_EVENT_FEATURES[eventDef.id];
        return !featureId || gameplayFeatureEnabled(featureId);
      }

      function cheatDirectorRuleFeatureEnabled(rule, context = {}) {
        if (!rule || gameplayFeatureGateBypassed(context)) return Boolean(rule);
        const featureId = CHEAT_DIRECTOR_RULE_FEATURES[rule.id];
        return !featureId || gameplayFeatureEnabled(featureId);
      }

      function gameplayFeatureSnapshot() {
        const values = { ...state.gameplayFeatures };
        const enabled = Object.keys(values).filter((featureId) => values[featureId]);
        const enabledMechanics = enabled.filter((featureId) => !GAMEPLAY_BASELINE_SAFE_FEATURES.has(featureId));
        return {
          baselineMode: enabledMechanics.length === 0,
          enabled,
          enabledMechanics,
          values
        };
      }

      function syncGameplayFeatureVisibility() {
        const featureSnapshot = gameplayFeatureSnapshot();
        document.body.dataset.baselineMode = featureSnapshot.baselineMode ? "1" : "0";
        document.querySelectorAll("[data-feature-controls]").forEach((node) => {
          const featureIds = String(node.dataset.featureControls || "").split(/\s+/).filter(Boolean);
          node.hidden = !featureIds.some((featureId) => gameplayFeatureEnabled(featureId))
            || (node === els.timeCheatMarker && !state.timeCheat.pendingAnimation);
        });
        return featureSnapshot;
      }

      function setGameplayFeatureEnabled(featureId, enabled) {
        if (!Object.prototype.hasOwnProperty.call(GAMEPLAY_FEATURE_DEFAULTS, featureId)) {
          return { ok: false, error: `Unknown gameplay feature: ${featureId}`, ...gameplayFeatureSnapshot() };
        }
        state.gameplayFeatures[featureId] = Boolean(enabled);
        restartGame();
        return { ok: true, featureId, ...gameplayFeatureSnapshot() };
      }

      const els = window.ChessUICore.queryElements(document);
      const dom = window.ChessUICore.createDOMUpdater({
        getCache: () => state.renderCache
      });
      const {
        setText: setTextIfChanged,
        setAttribute: setAttributeIfChanged,
        removeAttribute: removeAttributeIfPresent,
        setStyleProperty: setStylePropertyIfChanged,
        removeStyleProperty: removeStylePropertyIfPresent,
        toggleClass: toggleClassIfChanged,
        setHTML: setHTMLIfChanged
      } = dom;
      const escapeHTML = window.ChessUICore.escapeHTML;
      const boardView = window.ChessBoardView.createBoardView({
        elements: {
          board: els.board,
          boardPanel: els.boardPanel,
          hostPanel: els.hostPanel,
          hostess: els.hostess,
          deadRedTray: els.deadRedTray,
          deadBlackTray: els.deadBlackTray,
          moveLog: els.moveLog
        },
        rows: ROWS,
        cols: COLS,
        red: RED,
        black: BLACK,
        gridLinesHTML: BOARD_GRID_LINES_HTML,
        palaceLinesHTML: BOARD_PALACE_LINES_HTML,
        durations: {
          boardMove: BOARD_MOVE_ANIMATION_MS,
          boardCapture: BOARD_CAPTURE_ANIMATION_MS,
          switchChess: SWITCH_CHESS_ANIMATION_MS,
          reviveCheat: REVIVE_CHEAT_ANIMATION_MS,
          advantageReversal: ADVANTAGE_REVERSAL_ANIMATION_MS
        },
        losingPressureWords: LOSING_PRESSURE_BOARD_WORDS,
        losingPressureWallRows: LOSING_PRESSURE_WALL_ROWS,
        losingPressureWallRowStep: LOSING_PRESSURE_WALL_ROW_STEP,
        dom,
        getCache: () => state.renderCache,
        translate: t,
        escapeHTML,
        requestFrame: (callback) => window.requestAnimationFrame(callback),
        cancelFrame: (handle) => window.cancelAnimationFrame(handle),
        getActiveElement: () => document.activeElement,
        format: {
          displayLabel: displayLabelForPiece,
          pieceClass: pieceClassForPiece,
          pieceLabelClass,
          corruptionBadgeHTML: renderPieceCorruptionBadge,
          localizedPieceName,
          localizedPieceGlyph,
          sideName
        }
      });
      function cgPreloadSnapshot() {
        return gameBootstrapController.snapshot();
      }

      function observeCGPreload(listener) {
        return gameBootstrapController.observe(listener);
      }

      function preloadGameCGAssets() {
        return gameBootstrapController.preload();
      }

      function renderCGPreloadProgress(snapshot) {
        return gameBootstrapController.renderProgress(snapshot);
      }

      function hydrateGameCGImages() {
        return gameBootstrapController.hydrate();
      }

      function revealGameAfterCGPreload(summary) {
        return gameBootstrapController.reveal(summary);
      }

      if (els.choiceOverlay && els.choiceOverlay.parentElement !== document.body) {
        document.body.appendChild(els.choiceOverlay);
      }

      function advantageReversalBoardLocked() {
        return advantagePresentation.boardLocked();
      }

      function fatalBlunderBoardLocked() {
        return fatalPresentation.boardLocked();
      }

      // Player-only input lock; automatic glimpses separately hold only the player clock.
      function underTableBoardLocked() {
        return Boolean(state.underTableView.open && !state.gameOver && !strokeMode?.isOn());
      }

      function syncUnderTableBoardLock() {
        if (!underTableBoardLocked()) gameClock.clock.setPlayerPaused(false);
        toggleClassIfChanged(els.board, "under-table-board-locked", Boolean(state.underTableView.open && !state.gameOver));
        if (underTableBoardLocked() && (state.selectedId || state.legalTargets.length)) {
          clearSelection();
          renderBoard();
        }
      }

      els.board.addEventListener("click", event => {
        if (!underTableBoardLocked()) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        // Existing modals and wager locks retain priority over the return gesture.
        if (!interactionBlocked()) setUnderTableView(false, { reason: "board-return" });
      }, true);
      for (const type of ["keydown", "pointerdown", "dragstart"]) {
        els.board.addEventListener(type, event => {
          if (!underTableBoardLocked()) return;
          if (type === "keydown" && !["Enter", " ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
          event.preventDefault();
          event.stopImmediatePropagation();
        }, true);
      }

      function syncAppInert() {
        syncUnderTableBoardLock();
        const portraitSurrender = state.choice.open?.eventId === "baseline_surrender_confirm";
        const blockedByGlobalModal = Boolean(state.choice.open) && !portraitSurrender;
        const blockedByContentEvent = Boolean(state.contentEvents.active);
        const blockedByItemShop = isFetishItemShopBusy();
        const blockedByAdvantageReversal = advantageReversalBoardLocked();
        const blockedByFatalBlunder = fatalBlunderBoardLocked();
        const blockedByCumCutin = cumCutin.active();
        const blockedByWager = Boolean(wagerPresentation?.blocked());
        if (blockedByGlobalModal) setAttributeIfChanged(els.app, "inert", "");
        else removeAttributeIfPresent(els.app, "inert");
        if ((blockedByContentEvent || blockedByItemShop) && !blockedByGlobalModal) {
          setAttributeIfChanged(els.hostess, "inert", "");
        } else {
          removeAttributeIfPresent(els.hostess, "inert");
        }
        if ((blockedByContentEvent || blockedByItemShop || portraitSurrender) && !blockedByGlobalModal) {
          setAttributeIfChanged(els.boardPanel, "inert", "");
        } else {
          removeAttributeIfPresent(els.boardPanel, "inert");
        }
        if ((blockedByAdvantageReversal || blockedByFatalBlunder || blockedByCumCutin || blockedByWager) && !blockedByGlobalModal && !blockedByContentEvent) {
          setAttributeIfChanged(els.board, "inert", "");
          setAttributeIfChanged(els.board, "aria-disabled", "true");
        } else {
          removeAttributeIfPresent(els.board, "inert");
          removeAttributeIfPresent(els.board, "aria-disabled");
        }
        els.hostPanel.querySelector(".wager-dock")?.toggleAttribute("inert", blockedByItemShop);
        return blockedByGlobalModal || blockedByContentEvent || blockedByItemShop || blockedByAdvantageReversal || blockedByFatalBlunder || blockedByCumCutin || blockedByWager;
      }

      const contentEventView = window.ChessUICore.createContentEventView({
        document,
        elements: els,
        dom,
        fxPresets: CONTENT_EVENT_FX_PRESETS,
        isActive: () => Boolean(state.contentEvents.active),
        isSuspended: () => Boolean(state.contentEvents.active && state.contentEvents.active.suspended),
        onModalStateChange: () => { syncAppInert(); portraitCamera?.sync(); }
      });

      const contentEventValidator = window.ChessContentEvents.createValidator({
        supportedLocales: SUPPORTED_LOCALES,
        red: RED,
        black: BLACK,
        arousalMax: AROUSAL_MAX,
        activeVisionDebuffLevel: ACTIVE_VISION_DEBUFF_LEVEL,
        maxVisionDebuffLevel: MAX_VISION_DEBUFF_LEVEL,
        normalizeLocale
      });

      const contentEventController = window.ChessContentEvents.createController({
        getState: () => state.contentEvents,
        validator: contentEventValidator,
        catalog: {
          getPacks: () => window.CHESS_CONTENT_PACKS,
          getLocale: () => state.locale,
          normalizeLocale,
          localize: (value) => localizedContentText(value),
          defaultSpeaker: () => t("event.speaker"),
          progressText: (current, total) => t("event.progress", { current, total })
        },
        rules: {
          red: RED,
          black: BLACK,
          currentTurnIndex,
          getTurn: () => state.turn,
          isGameOver: () => state.gameOver,
          getPhase: () => state.phase,
          getAILevel: () => state.aiPressureLevel,
          interactionBlocked,
          contentAllowed: wagerContentAllowed,
          featureEnabled: gameplayFeatureEnabled,
          featureGateBypassed: gameplayFeatureGateBypassed
        },
        environment: {
          now: () => Date.now(),
          random: () => Math.random(),
          visibilityState: () => document.visibilityState,
          setTimeout: (callback, delay) => window.setTimeout(callback, delay),
          clearTimeout: (handle) => window.clearTimeout(handle)
        },
        view: contentEventView,
        flow: {
          cancelAI: cancelScheduledAIMove,
          pauseClock: setClockPaused,
          resumeClock: resumeClockFromPause,
          clockPausedForContent: () => state.clock.pausedReason === "contentEvent",
          scheduleAI: () => scheduleAIMove(),
          resumeFalseOpening: resumeDeferredFalseOpening,
          scheduleWarmup: scheduleAIWarmup
        },
        results: {
          setDialogueLine,
          setDialogueState: (line) => setDialogueLine(line, "contentEvent"),
          playSound: playChessSound,
          setAIPressure,
          setAIDifficulty: setDirectorAIDifficulty,
          adjustCheatPressure: adjustCheatDirectorPressure,
          adjustClock: (side, deltaMs) => {
            const key = side === RED ? "redMs" : "blackMs";
            state.clock[key] = Math.max(0, state.clock[key] + deltaMs);
            renderClock();
          },
          gainArousal,
          applyVisionDebuff: (level, turns, context) => {
            if (!visionDebuffResolverEligible(context)) return false;
            return applyVisionDebuff(level, turns);
          },
          applyPieceNameCorruption: (level, source, context) => {
            if (!pieceNameCorruptionResolverEligible(context)) return false;
            return Boolean(applyPieceNameCorruption(level, source));
          },
          commitAdvantageReversal: (context) => {
            const plan = state.advantageReversalScene.plan;
            return Boolean(plan && commitAdvantageReversalPlan(plan, {
              source: context.source || "contentEvent",
              force: Boolean(context.force),
              allowAnyTurn: Boolean(context.allowAnyTurn)
            }));
          }
        },
        director: {
          finalize: (event, reason, appliedResults) => finalizeEventDirectorDispatch(event, reason, appliedResults),
          abandon: (eventId, reason) => abandonEventDirectorDispatch(eventId, reason)
        },
        presentations: {
          startParallel: (event, context) => startFootrubParallelContentEvent(event, context),
          startAdvantage: (event, context) => startAdvantageReversalContentEvent(event, context)
        }
      });

      // Board stain left by the cum cut-in or a service climax. It belongs to one match (gameGeneration).
      // It sits above the pieces and fades while a piece is selected so move guides stay readable.
      const boardCumStain = (() => {
        // The shot plays on the board in step with the portrait (both start together);
        // its last frame is the finished stain, which the static layer then keeps for the match.
        // Two timings of the same shot: the reversal cut-in (spurts at 0.5/1.0/1.4 s) and the
        // service Spine burst (0/0.67/1.4 s, CUM_PULSES). Both end on the finished stain.
        const SHOTS = Object.freeze({
          cutin: Object.freeze({ src: "generated-assets/under_table/board_cum_stain_shot.webp", testId: "board-cum-stain-shot" }),
          service: Object.freeze({ src: "generated-assets/under_table/board_cum_stain_shot_service.webp", testId: "board-cum-stain-shot-service", landMs: 2500 }),
          stroke: Object.freeze({ src: "generated-assets/under_table/board_cum_stain_shot_service.webp", testId: "board-cum-stain-shot-service", landMs: 2500 })
        });
        let generation = null;
        let shotCount = 0;
        let shotPlaying = false;
        let shotGeneration = null;
        let shotVariant = "cutin";
        let shotTimer = null;
        // Cached: a board shell rebuild may drop them from the DOM, and sync() puts them back.
        let stainNode = null;
        const shotNodes = {};
        // Liquid in the air above the landing stain (runtime/board-cum-sim.js), drawn on a canvas.
        let simCanvas = null;
        let simPlayer = null;
        function sim() {
          if (simPlayer) return simPlayer;
          const api = window.ChessBoardCumSim, data = window.ChessBoardCumShot;
          const renderField = window.ChessServiceSpinePortrait && window.ChessServiceSpinePortrait.renderCumField;
          if (!api || !data || !renderField) return null;
          simCanvas = document.createElement("canvas");
          simCanvas.className = "board-cum-stain-sim";
          simCanvas.setAttribute("data-testid", "board-cum-stain-sim");
          simCanvas.setAttribute("aria-hidden", "true");
          simCanvas.hidden = true;
          simPlayer = api.createPlayer({ canvas: simCanvas, data, renderField });
          return simPlayer;
        }
        const node = () => stainNode || (stainNode = document.querySelector('[data-testid="board-cum-stain"]'));
        const shot = (variant) => shotNodes[variant] || (shotNodes[variant] = document.querySelector('[data-testid="' + SHOTS[variant].testId + '"]'));
        function visible() {
          return generation !== null && generation === state.gameGeneration;
        }
        function syncShot() {
          // A new match never inherits a shot still on screen.
          if (shotPlaying && shotGeneration !== state.gameGeneration) shotPlaying = false;
          if (!shotPlaying && simPlayer && simPlayer.playing()) simPlayer.stop();
          if (simCanvas) {
            const flying = shotPlaying && Boolean(simPlayer && simPlayer.playing());
            if (flying && simCanvas.parentNode !== els.board) els.board.appendChild(simCanvas);
            if (simCanvas.hidden === flying) simCanvas.hidden = !flying;
          }
          const activeLayer = shotPlaying && SHOTS[shotVariant] ? shot(shotVariant) : null;
          for (const variant of Object.keys(SHOTS)) {
            const layer = shot(variant);
            if (!layer) continue;
            const on = Boolean(activeLayer && layer === activeLayer);
            if (on && layer.parentNode !== els.board) els.board.appendChild(layer);
            if (layer.hidden === on) layer.hidden = !on;
            if (!on && layer.getAttribute("src")) layer.removeAttribute("src");
          }
        }
        // A squish on every spurt. The service climax already plays the first one (its spurt is at 0).
        let spurtTimers = [];
        function clearSpurtSounds() {
          spurtTimers.forEach((timer) => window.clearTimeout(timer));
          spurtTimers = [];
        }
        function scheduleSpurtSounds(variant, count) {
          if (variant === "stroke") return;
          const spurts = window.ChessBoardCumShot?.spurts?.[variant] || [];
          spurts.forEach((at, index) => {
            if (variant === "service" && index === 0) return;
            spurtTimers.push(window.setTimeout(() => {
              if (count === shotCount && shotPlaying && shotGeneration === state.gameGeneration) playChessSound(pickServiceStrokeSound("serviceCum"));
            }, Math.max(0, Number(at) || 0) * 1000));
          });
        }
        function startShot(variant) {
          const layer = shot(variant);
          const stain = node();
          if (!layer) return false;
          // Decode the finished stain now so the hand-over after the shot never blinks.
          if (stain && stain.getAttribute("src") && typeof stain.decode === "function") stain.decode().catch(() => {});
          if (shotTimer !== null) window.clearTimeout(shotTimer);
          shotTimer = null;
          shotCount += 1;
          shotPlaying = true;
          shotVariant = variant;
          shotGeneration = state.gameGeneration;
          // A fresh URL restarts the once-only animation from its first frame; the liquid in the
          // air starts on the same frame the shot starts to play.
          const count = shotCount;
          const player = sim();
          if (player) player.stop();
          clearSpurtSounds();
          layer.onload = () => {
            layer.onload = null;
            if (count !== shotCount || !shotPlaying || !player) return;
            player.play(variant, () => { if (simCanvas) simCanvas.hidden = true; });
            scheduleSpurtSounds(variant, count);
            syncShot();
          };
          layer.src = SHOTS[variant].src + "?shot=" + shotCount;
          syncShot();
          return true;
        }
        function endShot(variant) {
          if (!shotPlaying || (variant && variant !== shotVariant)) return;
          const count = shotCount;
          // Leave the shot up for two frames so the static stain (marked right after a
          // finished shot) is painted underneath before it goes; an aborted shot just ends.
          requestAnimationFrame(() => requestAnimationFrame(() => {
            if (count !== shotCount) return;
            shotPlaying = false;
            syncShot();
          }));
        }
        function sync() {
          const stain = node();
          if (!stain) return false;
          const show = visible();
          if (show && stain.parentNode !== els.board) els.board.appendChild(stain);
          if (stain.hidden === show) stain.hidden = !show;
          stain.classList.toggle("is-faded", show && Boolean(state.selectedId));
          syncShot();
          return show;
        }
        function playTimedShot(variant) {
          if (!startShot(variant)) return false;
          const count = shotCount;
          const generationAtShot = state.gameGeneration;
          shotTimer = window.setTimeout(() => {
            shotTimer = null;
            if (count !== shotCount || generationAtShot !== state.gameGeneration) return;
            generation = state.gameGeneration;
            sync();
            endShot(variant);
          }, SHOTS[variant].landMs);
          return true;
        }
        function completeShot(variant) {
          if (!shotPlaying || (variant && variant !== shotVariant)) return false;
          if (shotGeneration !== state.gameGeneration) return false;
          generation = state.gameGeneration;
          return sync();
        }
        function abortShot(variant) {
          if (variant && shotVariant !== variant) return false;
          if (shotTimer !== null) {
            window.clearTimeout(shotTimer);
            shotTimer = null;
          }
          clearSpurtSounds();
          const wasPlaying = shotPlaying;
          shotPlaying = false;
          shotCount += 1;
          syncShot();
          return wasPlaying;
        }
        return {
          playShot: () => startShot("cutin"),
          // The service burst has no cut-in to wait on: the stain stays once the shot has landed.
          playServiceShot: () => playTimedShot("service"),
          playStrokeShot: () => playTimedShot("stroke"),
          completeShot,
          abortShot,
          endShot,
          shotPlaying: () => shotPlaying,
          shotVariant: () => (shotPlaying ? shotVariant : null),
          simPlaying: () => Boolean(simPlayer && simPlayer.playing()),
          mark() {
            generation = state.gameGeneration;
            return sync();
          },
          clear() {
            generation = null;
            return sync();
          },
          visible,
          sync
        };
      })();

      // Shared once-only cut-in; presentation controllers own when its completion commits results.
      const cumCutin = (() => {
        const CUTIN_PAUSE_REASON = "cumCutin";
        const CLIP_SRC = "generated-assets/under_table/footjob_cum.webp";
        const CLIP_MS = 3500; // 105 frames at 30 fps, encoded to play once and hold its last frame
        const LOAD_TIMEOUT_MS = 2500;
        let failed = false;
        let playCount = 0;
        let onDone = null;
        let timer = null;
        const scene = () => document.querySelector('[data-testid="footjob-cum-cutin"]');
        const image = () => document.querySelector('[data-testid="footjob-cum-cutin-image"]');
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "hidden") finish();
        });
        function setTimer(callback, delay) {
          if (timer !== null) window.clearTimeout(timer);
          timer = window.setTimeout(callback, delay);
        }
        function hide() {
          const node = scene();
          const clip = image();
          if (timer !== null) window.clearTimeout(timer);
          timer = null;
          if (clip) {
            clip.onload = null;
            clip.onerror = null;
            clip.removeAttribute("src");
          }
          if (node) {
            node.hidden = true;
            node.setAttribute("aria-hidden", "true");
          }
          boardCumStain.endShot("cutin");
          resumeClockFromPause(CUTIN_PAUSE_REASON);
          syncAppInert();
          portraitCamera?.sync();
        }
        function finish() {
          if (!onDone) return;
          const callback = onDone;
          onDone = null;
          hide();
          callback();
          syncAppInert();
        }
        return Object.freeze({
          available: () => Boolean(scene() && image() && !failed && document.visibilityState !== "hidden"),
          active: () => Boolean(onDone),
/* release:test-cutin-0 */          play(done, onError) {
            const node = scene();
            const clip = image();
            if (!node || !clip || failed || onDone) return false;
            onDone = done;
            setUnderTableView(false, { force: true, reason: "cumCutin" });
            clearSelection();
            if (!state.clock.pausedReason) setClockPaused(CUTIN_PAUSE_REASON);
            node.hidden = false;
            node.setAttribute("aria-hidden", "false");
            syncAppInert();
            portraitCamera?.sync();
            playCount += 1;
            // A fresh URL restarts the once-only animation from its first frame on every cut-in.
            clip.onload = () => { if (onDone) setTimer(finish, CLIP_MS); };
            clip.onerror = () => {
              failed = true;
              if (typeof onError === "function") {
                onDone = null;
                hide();
                onError();
              } else finish();
            };
            setTimer(finish, LOAD_TIMEOUT_MS);
            clip.src = CLIP_SRC + "?cutin=" + playCount;
            boardCumStain.playShot();
            return true;
          },
          stop() {
            onDone = null;
            hide();
          }
        });
      })();

      var underTableSoundController;
      const parallelPresentationController = window.ChessParallelPresentation.createController({
        onPresentationChange: () => { syncUnderTableBoardLock(); portraitCamera?.sync(); },
        onViewChanging: (next, options, changed) => {
          if (!next) gameClock.clock.setPlayerPaused(false);
          else if (changed) gameClock.clock.setPlayerPaused(options.reason === "opening-glimpse" && !strokeMode?.isOn());
        },
        onViewOpened: () => {
          clearAIThinkingPresentation("under-table-view");
          clearAIMoveCGSequence("under-table-view");
        },
        onViewClosed: playQueuedWagerPortraitTease,
        tabletopBusy: () => aiReplyPortraitTransition || state.aiThinkingCG.active || state.aiMoveCG.active,
        getState: () => state,
        elements: els,
        dom,
        config: {
          red: RED,
          onceKey: UNDER_TABLE_PEEK_ONCE_KEY,
          pulseMs: UNDER_TABLE_PEEK_PULSE_MS,
          historyLimit: UNDER_TABLE_PEEK_HISTORY_LIMIT,
          motionIntervalMs: FOOTJOB_MOTION_PATTERN_INTERVAL_MS,
          sceneIds: UNDER_TABLE_PEEK_SCENE_IDS,
          scenes: UNDER_TABLE_PEEK_SCENES,
          mechanicIds: EVENT_DIRECTOR_MECHANICS
        },
        environment: {
          now: () => Date.now(),
          random: () => Math.random(),
          visibilityState: () => document.visibilityState,
          setTimeout: (callback, delay) => window.setTimeout(callback, delay),
          clearTimeout: (handle) => window.clearTimeout(handle),
          setInterval: (callback, delay) => window.setInterval(callback, delay),
          clearInterval: (handle) => window.clearInterval(handle),
          getComputedStyle: (node) => window.getComputedStyle(node)
        },
        rules: {
          currentTurnIndex,
          featureEnabled: gameplayFeatureEnabled,
          interactionBlocked
        },
        mechanics: {
          plans: (options = {}) => EVENT_DIRECTOR_MECHANICS
            .map((mechanicId) => prepareUnderTableMechanicPlan(mechanicId, options))
            .filter(Boolean),
          commit: (plan, sceneId) => commitUnderTableMechanicPlan(plan, sceneId),
          draw: (mechanicIds, rng, bagId) => drawUniformEventDirectorMechanic(mechanicIds, rng, bagId)
        },
        feedback: {
          translate: t,
          setDialogueLine,
          renderDialogue,
          renderStatus,
          renderGame: render,
          playSound: playChessSound,
          syncUnderTableSound: (cue) => underTableSoundController?.syncUnderTableSound(
            openingMoment && state.underTableView.open && !state.gameOver
              ? { key: "opening:" + openingMoment.moment, kind: "cloth" } : cue),
          triggerScreenFeedback,
          gainArousal,
          clearPortraitReaction: clearPortraitInteractionReaction
        },
        content: {
          localize: localizedContentText,
          pieceNameCorruptionResolverEligible,
          visionDebuffResolverEligible,
          corruptionDurationTurns,
          applyResult: applyContentEventResult,
          recordHistory: recordContentEventHistory,
          finalizeDispatch: finalizeEventDirectorDispatch,
          abandonDispatch: abandonEventDirectorDispatch
        }
      });

      const feedbackPresentation = window.ChessFeedbackPresentation.createController({
        onPresentationChange: (kind, active) => {
          if (active) endPlayerIdleBeat();
          portraitCamera?.sync();
          if (kind === "hostessDamage" && !active) playQueuedWagerPortraitTease();
        },
        getState: () => state,
        elements: {
          body: document.body,
          hostess: els.hostess,
          hostessDamageReactionImage: els.hostessDamageReactionImage
        },
        environment: {
          requestFrame: (callback) => window.requestAnimationFrame(callback),
          cancelFrame: (handle) => window.cancelAnimationFrame(handle),
          setTimeout: (callback, delay) => window.setTimeout(callback, delay),
          clearTimeout: (handle) => window.clearTimeout(handle),
          visibilityState: () => document.visibilityState
        },
        config: {
          screenCues: SCREEN_FEEDBACK_CUES,
          defaultScreenDurationMs: SCREEN_FEEDBACK_MS,
          minimumScreenDurationMs: 240,
          captureVisuals: CAPTURE_REACTION_VISUALS,
          shockedCaptureTypes: SHOCKED_CAPTURE_TYPES
        }
      });

      const advantagePresentation = window.ChessAdvantagePresentation.createController({
        cutin: cumCutin,
        getState: () => state,
        timings: {
          placeMs: ADVANTAGE_REVERSAL_PLACE_MS,
          dropMs: ADVANTAGE_REVERSAL_DROP_MS,
          approachMs: ADVANTAGE_REVERSAL_APPROACH_MS,
          revealHoldMs: ADVANTAGE_REVERSAL_REVEAL_HOLD_MS,
          sniffSoundMs: ADVANTAGE_REVERSAL_SNIFF_SOUND_MS
        },
        environment: {
          setTimeout: (callback, delay) => window.setTimeout(callback, delay),
          clearTimeout: (handle) => window.clearTimeout(handle),
          setInterval: (callback, delay) => window.setInterval(callback, delay),
          clearInterval: (handle) => window.clearInterval(handle),
          visibilityState: () => document.visibilityState
        },
        rules: {
          black: BLACK,
          currentTurnIndex,
          featureGateBypassed: gameplayFeatureGateBypassed,
          interactionBlocked
        },
        plan: {
          prepare: (options) => prepareAdvantageReversalPlan(options),
          validate: (plan, options) => advantageReversalPlanValidation(plan, options),
          valid: (plan, options) => advantageReversalPlanValid(plan, options)
        },
        content: {
          byId: (eventId) => contentEventById(eventId),
          localizedText: (value) => localizedContentText(value),
          applyResult: (result, context) => applyContentEventResult(result, context),
          start: (event, context, options) => startContentEvent(event, context, options),
          markCompleted: (event) => {
            state.contentEvents.completed[event.id] = (Number(state.contentEvents.completed[event.id]) || 0) + 1;
            state.contentEvents.cooldowns[event.id] = currentTurnIndex() + Math.max(1, Number(event.cooldownTurns) || 0);
          },
          recordHistory: (entry) => recordContentEventHistory(entry)
        },
        director: {
          finalize: (event, reason, appliedResults) => finalizeEventDirectorDispatch(event, reason, appliedResults),
          abandon: (eventId, reason) => abandonEventDirectorDispatch(eventId, reason),
          active: () => Boolean(state.eventDirector.activeDispatch),
          beginForced: (event) => {
            state.eventDirector.activeDispatch = {
              eventId: event.id,
              family: "seduction",
              trigger: "qa",
              weight: 1,
              turn: currentTurnIndex(),
              committed: false
            };
            recordEventDirectorHistory({ type: "dispatch", eventId: event.id, family: "seduction", trigger: "qa", weight: 1 });
            return true;
          }
        },
        flow: {
          restartGame: () => restartGame(),
          clearPortraitReaction: (reason, options) => clearPortraitInteractionReaction(reason, options),
          clearAIMoveCG: (reason) => clearAIMoveCGSequence(reason),
          closeUnderTable: () => setUnderTableView(false, { force: true, reason: "advantage-reversal-start" }),
          cancelAI: () => cancelScheduledAIMove(),
          scheduleAI: () => scheduleAIMove(),
          clearSelection: () => clearSelection(),
          pauseClock: (reason) => setClockPaused(reason),
          resumeClock: (reason) => resumeClockFromPause(reason),
          onFinish: finishWagerEndgame,
          onClimaxCommitted: () => boardCumStain.mark()
        },
        feedback: {
          playSound: (kind) => playChessSound(kind),
          setDialogueLine: (line, kind) => setDialogueLine(line, kind)
        },
        view: {
          elements: els,
          dom,
          boardLockLayer: () => advantageReversalBoardLockLayer(),
          syncInert: () => syncAppInert(),
          requestRender: () => render(),
          translate: (key) => t(key)
        }
      });

      const choiceOverlayController = window.ChessUICore.createChoiceOverlayController({
        window,
        document,
        overlay: els.choiceOverlay,
        fallbackFocus: els.clockRed,
        dom,
        isChoiceOpen: () => Boolean(state.choice.open),
        isContentEventActive: () => Boolean(state.contentEvents.active),
        focusContentEventControl: () => contentEventView.focusPrimary(),
        onModalStateChange: () => syncAppInert()
      });

      // Character presentation owns only the four visual state domains below.
      // Gameplay evaluation and content result calculation stay in this runtime
      // and enter through the explicit ports so the controller remains UI-only.
      const characterPresentation = window.ChessCharacterPresentation.createController({
        onTimerPress: () => playChessSound("timerPress"),
        canShowAIPortrait: () => !serviceInvitationActive && !state.underTableView.open && !state.serviceMatch?.active && !state.trueEndMatch?.active
          && !accusationPressure?.isPoseActive() && !strokeMode?.snapshot().running,
        onPresentationChange: (kind, active, reason) => {
          if (active) endPlayerIdleBeat();
          renderFootrubParallelPresentation();
          if (kind === "aiMove" && !active && (reason === "complete" || reason === "missingPress")) {
            playQueuedWagerPortraitTease();
          }
        },
        onPortraitAttention: () => portraitCamera?.requestView("center"),
        getState: () => ({
          aiThinkingCG: state.aiThinkingCG,
          aiMoveCG: state.aiMoveCG,
          portraitReaction: state.portraitReaction,
          losingPressurePresentation: state.losingPressurePresentation,
          footrubParallel: state.footrubParallel
        }),
        elements: {
          hostess: els.hostess,
          hostessThinkingImage: els.hostessThinkingImage,
          hostessAIMoveBodyImage: els.hostessAIMoveBodyImage,
          hostessAIMoveHandImage: els.hostessAIMoveHandImage,
          hostessAIMovePressImage: els.hostessAIMovePressImage,
          hostessReactionImage: els.hostessReactionImage,
          hostessBoobReactionScene: els.hostessBoobReactionScene,
          hostessBoobBackgroundImage: els.hostessBoobBackgroundImage,
          hostessBoobCharacterImage: els.hostessBoobCharacterImage,
          hostessBoobBoardImage: els.hostessBoobBoardImage,
          hostessBoobLendTauntImage: els.hostessBoobLendTauntImage,
          hostessBoobTauntImage: els.hostessBoobTauntImage,
          hostessLosingPressureImage: els.hostessLosingPressureImage
        },
        dom: {
          toggleClass: toggleClassIfChanged,
          setAttribute: setAttributeIfChanged,
          removeAttribute: removeAttributeIfPresent,
          setStyleProperty: setStylePropertyIfChanged,
          removeStyleProperty: removeStylePropertyIfPresent
        },
        environment: {
          requestFrame: (callback) => window.requestAnimationFrame(callback),
          cancelFrame: (handle) => window.cancelAnimationFrame(handle),
          setTimeout: (callback, delay) => window.setTimeout(callback, delay),
          clearTimeout: (handle) => window.clearTimeout(handle),
          now: () => Date.now(),
          visibilityState: () => document.visibilityState
        },
        config: {
          thinkingVisuals: AI_THINKING_VISUALS,
          portraitVariants: PORTRAIT_REACTION_VARIANTS,
          chestTauntVariants: PORTRAIT_CHEST_TAUNT_VARIANTS,
          portraitEventId: PORTRAIT_REACTION_EVENT_ID,
          losingAsset: LOSING_PRESSURE_CG_ASSET,
          losingCooldownTurns: LOSING_PRESSURE_REENTRY_COOLDOWN_TURNS,
          durations: {
            thinkingMin: AI_THINKING_MIN_MS,
            thinkingMax: AI_THINKING_MAX_MS,
            aiMoveBodyHold: AI_MOVE_CG_BODY_HOLD_MS,
            aiMovePressHold: AI_MOVE_CG_PRESS_HOLD_MS,
            portrait: PORTRAIT_REACTION_DURATION_MS,
            portraitChest: PORTRAIT_CHEST_REACTION_DURATION_MS,
            portraitChestTaunt: PORTRAIT_CHEST_TAUNT_DURATION_MS,
            portraitFade: PORTRAIT_REACTION_FADE_MS,
            portraitChestFlare: PORTRAIT_CHEST_FLARE_MS,
            losingEntry: LOSING_PRESSURE_CG_ENTRY_MS,
            losingFade: LOSING_PRESSURE_CG_FADE_MS
          }
        },
        analysis: {
          snapshot: () => analyzeAdvantageReversal()
        },
        losingPressure: {
          isEnabled: () => gameplayFeatureEnabled("losingPressure"),
          isGameOver: () => state.gameOver,
          currentTurnIndex: () => currentTurnIndex(),
          invalidateCache: () => {
            state.renderCache.losingPressureKey = "";
            state.renderCache.losingPressureState = null;
          }
        },
        portrait: {
          onStateChange: () => portraitCamera?.sync(),
          clear: (reason, options) => characterPresentation.portrait.clear(reason, options),
          canStart: (options) => Boolean(
            !state.gameOver && !serviceInvitationActive
            && !accusationPressure?.isPoseActive() && !strokeMode?.snapshot().running
            && (options.force || gameplayFeatureEnabled("portraitInteraction"))
            && !interactionBlocked()
          ),
          getEvent: (eventId) => contentEventById(eventId),
          setDialogue: (dialogueBeat) => setDialogueLine(localizedContentText(dialogueBeat.text), "portraitTaunt"),
          setChestTauntDialogue: (dialogueBeat) => setDialogueLine(localizedContentText(dialogueBeat.text), "portraitChestTaunt"),
          setLastEvent: (eventName) => { state.lastEvent = eventName; },
          renderDialogue: () => renderDialogue(),
          applyResult: (result, zone, eventId) => applyPortraitInteractionResult(result, zone, eventId),
          triggerFeedback: () => triggerSeductionPeekFeedback(),
          recordHistory: (entry) => recordContentEventHistory(entry),
          restoreEmotion: () => setEmotion(state.emotion)
        }
      });


      function t(key, variables = {}, locale = state.locale) {
        const normalized = normalizeLocale(locale);
        const catalog = I18N_CATALOGS[normalized] || I18N_CATALOGS[DEFAULT_LOCALE];
        const fallbackCatalog = I18N_CATALOGS[DEFAULT_LOCALE];
        const template = catalog[key] || fallbackCatalog[key] || String(key);
        return String(template).replace(/\{([a-zA-Z0-9_]+)\}/g, (match, variable) => (
          Object.prototype.hasOwnProperty.call(variables, variable) ? String(variables[variable]) : match
        ));
      }

      function localizedContentText(value, locale = state.locale) {
        if (typeof value === "string") return value;
        if (!value || typeof value !== "object" || Array.isArray(value)) return "";
        const normalized = normalizeLocale(locale);
        return String(value[normalized] || value[DEFAULT_LOCALE] || value.en || "");
      }

      function localizedPieceGlyph(piece) {
        if (!piece) return "";
        return PIECE_LABELS[piece.side][piece.type] || piece.label;
      }

      function localizedPieceName(piece) {
        if (!piece) return "";
        if (state.locale === "en") return PIECE_NAMES_EN[piece.side][piece.type] || piece.type || piece.label;
        return PIECE_LABELS[piece.side][piece.type] || piece.label;
      }

      function translateStaticUI() {
        document.querySelectorAll("[data-i18n]").forEach((node) => {
          setTextIfChanged(node, t(node.getAttribute("data-i18n")));
        });
        document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => {
          setAttributeIfChanged(node, "aria-label", t(node.getAttribute("data-i18n-aria-label")));
        });
        document.querySelectorAll("[data-i18n-title]").forEach((node) => {
          const key = node.getAttribute("data-i18n-title");
          setAttributeIfChanged(node, "title", t(key));
        });
        document.querySelectorAll("[data-i18n-alt]").forEach((node) => {
          setAttributeIfChanged(node, "alt", t(node.getAttribute("data-i18n-alt")));
        });
      }

      function syncLanguageButtons(locale = state.locale) {
        syncTitleReset(locale);
        document.querySelectorAll(".intro-title-language").forEach((group) => {
          group.dataset.reducedMotion = introMotion.matches ? "1" : "0";
          group.querySelectorAll("[data-title-locale]").forEach((button) => {
            button.setAttribute("aria-pressed", String(button.dataset.titleLocale === locale));
            if (introMotion.matches) languageButtonAnimations.get(button)?.cancel();
          });
        });
      }

      function setLocale(locale, options = {}) {
        const next = normalizeLocale(locale);
        const previous = state.locale;
        state.locale = next;
        syncLanguageButtons(next);
        document.documentElement.lang = next === "en" ? "en" : "zh-Hant";
        document.title = t("app.title", {}, next);
        if (options.persist !== false) gameStorage.persistLocale(next);
        translateStaticUI();
        if (state.cheatDeclaration.active) {
          const previousLine = state.cheatDeclaration.line;
          const translated = cheatDeclarationText(state.cheatDeclaration.kind, state.cheatDeclaration.lineOverride);
          state.cheatDeclaration.label = translated.label;
          state.cheatDeclaration.line = translated.line;
          state.cheatDeclaration.detail = translated.detail;
          if (state.dialogue === previousLine) state.dialogue = translated.line;
        }
        if (state.contractResult.active) {
          if (state.contractResult.labelKey) state.contractResult.label = t(state.contractResult.labelKey);
          if (state.contractResult.detailKey) state.contractResult.detail = t(state.contractResult.detailKey);
        }
        if (state.choice.open) {
          const activeChoice = state.choice.open;
          const eventDef = CHOICE_EVENTS.find((candidate) => candidate.id === activeChoice.eventId);
          const previousLine = activeChoice.line;
          const lineSource = eventDef?.id === "baseline_surrender_confirm" ? activeChoice.lineSource : eventDef
            ? (typeof eventDef.line === "function" ? eventDef.line(activeChoice.context || {}) : eventDef.line)
            : activeChoice.lineSource;
          activeChoice.lineSource = lineSource;
          activeChoice.line = localizedContentText(lineSource);
          activeChoice.choices = activeChoice.choices.map((choice) => {
            const definition = eventDef && eventDef.choices.find((candidate) => candidate.id === choice.id);
            const textSource = definition ? definition.text : choice.textSource;
            return { ...choice, textSource, text: localizedContentText(textSource) };
          });
          if (state.dialogue === previousLine) state.dialogue = activeChoice.line;
        }
        state.renderCache.boardStaticHTML = "";
        state.renderCache.boardRenderKey = "";
        state.renderCache.capturedRedHTML = "";
        state.renderCache.capturedBlackHTML = "";
        state.renderCache.clockRenderKey = "";
        state.renderCache.moveLogHTML = "";
        setAIPressure(state.aiPressureLevel, { preserveProgress: true });
        if (state.contentEvents.active) renderContentEventBeat();
        if (wagerDialoguePolicyActive() && next !== previous) setDialogueLine("", "wagerCopyLocale");
        if (introActive()) introScene.refresh();
        if (state.pieces.length && options.render !== false) render();
        return next;
      }

      function createPiece(id, side, type, x, y) {
        return {
          id,
          side,
          type,
          label: PIECE_LABELS[side][type],
          value: PIECE_VALUES[type],
          x,
          y,
          alive: true
        };
      }

      function createInitialPieces() {
        const pieces = [];
        const add = (id, side, type, x, y) => pieces.push(createPiece(id, side, type, x, y));

        add("b_r1", BLACK, "chariot", 0, 0);
        add("b_h1", BLACK, "horse", 1, 0);
        add("b_e1", BLACK, "elephant", 2, 0);
        add("b_a1", BLACK, "advisor", 3, 0);
        add("b_g", BLACK, "general", 4, 0);
        add("b_a2", BLACK, "advisor", 5, 0);
        add("b_e2", BLACK, "elephant", 6, 0);
        add("b_h2", BLACK, "horse", 7, 0);
        add("b_r2", BLACK, "chariot", 8, 0);
        add("b_c1", BLACK, "cannon", 1, 2);
        add("b_c2", BLACK, "cannon", 7, 2);
        [0, 2, 4, 6, 8].forEach((x, index) => add(`b_s${index}`, BLACK, "soldier", x, 3));

        add("r_r1", RED, "chariot", 0, 9);
        add("r_h1", RED, "horse", 1, 9);
        add("r_e1", RED, "elephant", 2, 9);
        add("r_a1", RED, "advisor", 3, 9);
        add("r_g", RED, "general", 4, 9);
        add("r_a2", RED, "advisor", 5, 9);
        add("r_e2", RED, "elephant", 6, 9);
        add("r_h2", RED, "horse", 7, 9);
        add("r_r2", RED, "chariot", 8, 9);
        add("r_c1", RED, "cannon", 1, 7);
        add("r_c2", RED, "cannon", 7, 7);
        [0, 2, 4, 6, 8].forEach((x, index) => add(`r_s${index}`, RED, "soldier", x, 6));
        return pieces;
      }

      // The rules engine has no DOM, timers, storage, or live game-state access.
      // Only these adapters supply the current board for presentation callers.
      const chessRules = window.ChessRules.createRules({
        rows: ROWS, cols: COLS, red: RED, black: BLACK,
        defaultOrderScore: cheapAIMoveOrderScore
      });
      const { inBounds, insidePalace, crossedRiver, opponent, applyMoveToBoard,
        invalidateBoard: invalidateBoardOccupancy } = chessRules;
      const wagerEndgamePlanner = window.ChessWagerEndgame.createPlanner({ rules: chessRules, playerMoves: getPlayerMoves });
      const aiEngine = window.ChessAIEngine.createEngine({
        rules: chessRules,
        getProfile: () => {
          const level = Math.max(
            AI_PRESSURE_MIN,
            Math.min(AI_PRESSURE_MAX, Math.round(Number(effectiveAILevel()) || AI_PRESSURE_MIN))
          );
          return { level, ...(AI_LEVEL_CONFIG[level] || AI_LEVEL_CONFIG[AI_PRESSURE_MIN]) };
        },
        getContext: () => ({
          pressureLevel: state.aiPressureLevel,
          cheatUnlocked: state.cheatUnlocked
        })
      });

      function getPieceAt(x, y, board = state.pieces) {
        return chessRules.getPieceAt(x, y, board);
      }

      function getPieceById(id, board = state.pieces) {
        return chessRules.getPieceById(id, board);
      }

      function cloneBoard(board = state.pieces) {
        return chessRules.cloneBoard(board);
      }

      function generateRawMoves(piece, board = state.pieces) {
        return chessRules.generateRawMoves(piece, board);
      }

      function pieceThreatensSquare(piece, x, y, board = state.pieces) {
        return chessRules.pieceThreatensSquare(piece, x, y, board);
      }

      function isGeneralThreatened(side, board = state.pieces) {
        return chessRules.isGeneralThreatened(side, board);
      }

      function wouldLeaveGeneralThreatened(piece, move, board = state.pieces) {
        return chessRules.wouldLeaveGeneralThreatened(piece, move, board);
      }

      function getLegalMoves(piece, board = state.pieces, respectSelfCheck = true) {
        return chessRules.getLegalMoves(piece, board, respectSelfCheck);
      }

      function getPlayerMoves(piece, board = state.pieces) {
        // Slice 9 allows the player to expose their general; AI legality stays strict.
        return getLegalMoves(piece, board, false);
      }

      function material(side, board = state.pieces) {
        return board
          .filter((piece) => piece.alive && piece.side === side && piece.type !== "general")
          .reduce((total, piece) => total + piece.value, 0);
      }

      function pickLine(eventName) {
        let lines = DIALOGUE[eventName] || [];
        if (wagerDialoguePolicyActive()) {
          const tierId = activeWagerTierId();
          if (wagerContext && !state.gameOver) {
            const turn = currentTurnIndex();
            const authored = wagerCopyController?.reactionLine({
              event: eventName, tierId, locale: state.locale,
              key: [wagerContext.match.id, eventName, turn].join(":"),
              previous: state.dialogue
            });
            if (authored) return authored;
          }
          lines = window.ChessWagerDialoguePolicy?.legacyLines({ eventName, lines, tierId, locale: state.locale }) || [];
        }
        if (!lines.length) return "";
        if (lines.length === 1) return lines[0];
        let line = lines[Math.floor(Math.random() * lines.length)];
        if (line === state.dialogue) {
          line = lines[(lines.indexOf(line) + 1) % lines.length];
        }
        return line;
      }

      let captureDialogueStamp = null;

      function setDialogueFromEvent(eventName, options = {}) {
        if (serviceEndingHoldsDialogue() || serviceIntroHoldsDialogue(eventName)) return state.dialogue;
        if (wagerContext && wagerContext.match?.trueEndMatch) {
          const tm = wagerContext.trueEndMatchState;
          if (eventName === "onCaptureEnemy") {
            const spokeOneOff = speakTrueEndMatchLine("playerCapture");
            if (!spokeOneOff) speakTrueEndEvent("playerCapture");
            trueEndRuntime.wasRedInCheckBeforeMove = false;
          } else if (eventName === "onCheckEnemyGeneral") {
            speakTrueEndEvent("playerCheck");
            trueEndRuntime.wasRedInCheckBeforeMove = false;
          } else if (eventName === "onMovePiece") {
            if (trueEndRuntime.wasRedInCheckBeforeMove && !isGeneralThreatened(RED)) {
              speakTrueEndEvent("playerEscapeCheck");
            }
            trueEndRuntime.wasRedInCheckBeforeMove = false;
          } else if (eventName === "onPlayerPieceCaptured") {
            if (!trueEndRuntime.ruleCheatThisMove) {
              const spokeOneOff = updateTrueEndMatchSpeedAndLines();
              if (!spokeOneOff) speakTrueEndEvent("herCapture");
            }
          } else if (eventName === "onPlayerInDanger") {
            const hadCheck = Boolean(tm && tm.spoken.herCheck);
            const spokeOneOff = updateTrueEndMatchSpeedAndLines({ herCheck: true });
            if (!spokeOneOff && hadCheck && !trueEndRuntime.ruleCheatThisMove) {
              speakTrueEndEvent("herCheck");
            }
          }
          return state.dialogue;
        }
        if (isTrueEndDialogueLocked()) return state.dialogue;
        if (eventName === "onIdle") return state.dialogue;
        const captureEvent = eventName === "onCaptureEnemy" || eventName === "onPlayerPieceCaptured";
        if (captureEvent) {
          if (state.serviceMatch?.active) return state.dialogue;
          if (captureDialogueStamp && captureDialogueStamp.generation === state.gameGeneration
            && state.moveSequence >= captureDialogueStamp.ply && state.moveSequence - captureDialogueStamp.ply < 4) return state.dialogue;
        }
        const line = pickLine(eventName);
        if (captureEvent && line) captureDialogueStamp = { generation: state.gameGeneration, ply: state.moveSequence };
        if (line && captureEvent && wagerContext && wagerDialoguePolicyActive()
          && state.dialogue === line && !state.dialogueAnimation.visibleText) {
          startDialogueAnimation("");
        }
        state.dialogue = line;
        return state.dialogue;
      }

      function serviceEndingHoldsDialogue() {
        const service = state.serviceMatch;
        return Boolean(service && service.active && service.finishing && !service.completed);
      }

      // The service opening (confirm + intro) also owns the callouts, but never board input;
      // accusation feedback stays audible because accusation is core gameplay.
      function serviceIntroHoldsDialogue(eventName = "") {
        const service = state.serviceMatch;
        return Boolean(service && service.active && service.pacing === "intro" && !/accus/i.test(String(eventName)));
      }

      function serviceEndingLineFullyShown() {
        const animation = state.dialogueAnimation;
        return Boolean(state.dialogue) && animation.fullText === state.dialogue && !animation.isAnimating
          && !animation.isFadingOut && animation.visibleText === animation.fullText;
      }

      function revealServiceEndingLine() {
        const animation = state.dialogueAnimation;
        if (animation.fullText !== state.dialogue || animation.isFadingOut) startDialogueAnimation(state.dialogue);
        finishDialogueAnimation();
      }

      function setDialogueLine(line, eventName, options = {}) {
        if (unlockIntro?.snapshot().active && eventName !== "unlockIntro") {
          if (["wagerCopy", "wagerCopyLocale", "wagerSeduction"].includes(eventName)) return state.dialogue;
          unlockIntro.interrupt();
        }
        if (serviceInvitationActive && eventName !== "serviceScene" && eventName !== "trueEnd") return state.dialogue;
        if (isTrueEndDialogueLocked()) {
          if (eventName !== "trueEnd") return state.dialogue;
          if (line && !allTrueEndScriptLines().includes(line)) return state.dialogue;
        }
        if (introActive() && eventName !== "introScene") return state.dialogue;
        if (Date.now() < surrenderResponseUntil && eventName !== "surrenderPortrait") return state.dialogue;
        // During a service ending/outro only the scene's own lines may speak.
        if (eventName !== "serviceScene" && (serviceEndingHoldsDialogue() || serviceIntroHoldsDialogue(eventName))) return state.dialogue;
        if (wagerDialoguePolicyActive() && line) {
          const last = wagerCopyController?.snapshot().last;
          const approvedCopy = (eventName === "wagerCopy" || eventName === "accusationResponse" && last?.event === "accusationFeedback")
            && last?.text === line;
          const approvedChestTaunt = eventName === "portraitChestTaunt"
            && window.ChessWagerDialoguePolicy?.allowsChestTauntLine({ line, tierId: activeWagerTierId(), locale: state.locale }) === true;
          const approvedItemDialogue = eventName === "fetishItem"
            && line === localizedContentText(window.ChessFetishItemDialogue?.[options.itemId]?.[options.kind]);
          const shimeiCopy = window.ChessFetishItemShop.SHIMEI_COPY[state.locale === "en" ? "en" : "zh"];
          const approvedShimei = eventName === "shimei" && !wagerEconomy.snapshot().active
            && [...shimeiCopy.open, ...Object.values(shimeiCopy.confirm), ...Object.values(shimeiCopy.player), shimeiCopy.short, shimeiCopy.close].includes(line);
          const approvedSeduction = eventName === "wagerSeduction"
            && Object.values(window.ChessWagerPresentation?.SEDUCTION_TAUNTS || {}).some((pools) => Object.values(pools).some((pool) => pool.includes(line)));
          const approvedServiceLine = eventName === "serviceScene"
            && window.ChessWagerDialoguePolicy?.allowsServiceLine({
              line, sceneId: options.sceneId, field: options.field, locale: state.locale
            }) === true;
          const approvedIntro = eventName === "introScene"
            && (window.ChessWagerDialoguePolicy?.allowsIntroLine({ line, index: options.index, locale: options.locale }) === true
              || (wagerEconomy.snapshot().returnVisitBeat != null
                && window.ChessWagerProgression.returnVisitLines(wagerEconomy.snapshot().runNumber)[options.index]?.[options.locale] === line));
          const approvedSurrender = eventName === "surrenderPortrait"
            && Object.values(SURRENDER_LINES).some(pool => pool.some(entry => Object.values(entry).includes(line)));
          const approvedSurrenderPlayer = eventName === "surrenderPlayer"
            && state.choice.open?.eventId === "baseline_surrender_confirm"
            && state.choice.open.choices.some(choice => choice.text === line);
          const approvedStrokeMode = (eventName === "strokeMode" || eventName === "strokeModePlayer")
            && window.ChessStrokeMode?.allLines().includes(line) === true;
          const approvedUnlockIntro = eventName === "unlockIntro" && window.ChessOnboarding.unlockLines().includes(line);
          const approvedTrueEnd = eventName === "trueEnd"
            && allTrueEndScriptLines().includes(line);
          if (!approvedUnlockIntro && !approvedTrueEnd && !approvedStrokeMode && !approvedSurrenderPlayer && !approvedSurrender && !approvedIntro && !approvedCopy && !approvedChestTaunt && !approvedItemDialogue && !approvedServiceLine && !approvedSeduction && !approvedShimei
            && window.ChessWagerDialoguePolicy?.allowsLegacyLine({ line, eventName, tierId: activeWagerTierId(), locale: state.locale }) !== true) {
            line = "";
          }
        }
        state.dialogue = String(line || "");
        return state.dialogue;
      }

      function selectSettlementWinningVisual(rng = Math.random) {
        if (wagerDialoguePolicyActive() && Number(activeWagerTierId().slice(5)) <= 4) return { id: "neutral", ...ORIGINAL_VISUAL };
        const selected = WINNING_VISUALS.find((visual) => visual.id === state.settlementWinningVisualId);
        if (selected) return selected;
        const rawSample = Number(typeof rng === "function" ? rng() : Math.random());
        const sample = Number.isFinite(rawSample) ? Math.max(0, Math.min(0.999999, rawSample)) : 0;
        const visual = WINNING_VISUALS[Math.floor(sample * WINNING_VISUALS.length)] || WINNING_VISUALS[0];
        state.settlementWinningVisualId = visual.id;
        return visual;
      }

      function emotionVisual(emotion) {
        if (emotion === "smug_victory" && state.gameOver && state.winner === BLACK) {
          return selectSettlementWinningVisual();
        }
        return playerIdleBeat.active && canShowPlayerIdleBeat() ? PLAYER_IDLE_VISUAL : EMOTION_VISUALS[emotion] || EMOTION_VISUALS.neutral;
      }

      function setEmotion(emotion) {
        state.emotion = EMOTIONS.includes(emotion) ? emotion : "neutral";
        setAttributeIfChanged(els.hostess, "data-emotion", state.emotion);
        const visual = surrenderVisual || (isFetishItemShopBusy() || braSlipCue ? WINNING_VISUALS[0] : emotionVisual(state.emotion));
        if (els.hostessImage && !els.hostessImage.src.endsWith(visual.src)) {
          els.hostessImage.src = visual.src;
        }
        if (els.hostessImage) {
          els.hostessImage.hidden = false;
          setAttributeIfChanged(els.hostessImage, "data-fit", visual.fit || "neutral");
          setStylePropertyIfChanged(els.hostessImage, "object-position", visual.objectPosition || "50% 40%");
          setAttributeIfChanged(els.hostessImage, "data-extra-pose", visual.src.startsWith("content-assets/wager-extra-poses-v1/") ? "1" : "0");
        }
      }

      function handleHostessVisualImageError() {
        if (!els.hostessImage) return false;
        const failedSettlementVisual = [...WINNING_VISUALS, DEFEATED_VISUAL].some((visual) => (
          els.hostessImage.src.endsWith(visual.src)
        ));
        if (!failedSettlementVisual) {
          els.hostessImage.hidden = true;
          return false;
        }
        els.hostessImage.src = ORIGINAL_VISUAL.src;
        setAttributeIfChanged(els.hostessImage, "data-extra-pose", "0");
        setAttributeIfChanged(els.hostessImage, "data-fit", ORIGINAL_VISUAL.fit);
        setStylePropertyIfChanged(els.hostessImage, "object-position", ORIGINAL_VISUAL.objectPosition);
        els.hostessImage.hidden = false;
        return true;
      }

      function setPhase(phase) {
        state.phase = phase;
        document.body.dataset.phase = phase;
        setEmotion(PHASE_EMOTION[phase] || "neutral");
      }

      function analyzePhase(context = {}) {
        if (context.forcePhase) return context.forcePhase;
        if (state.gameOver && state.winner === RED) return "flustered_defeated";
        if (state.gameOver && state.winner === BLACK) return "smug_victory";

        const redThreat = isGeneralThreatened(RED);
        const blackThreat = isGeneralThreatened(BLACK);
        const diff = material(RED) - material(BLACK);

        if (redThreat) return "dominant_check";
        if (blackThreat) return "nervous";
        if (diff >= 150) return "shy_impressed";
        if (context.capturedBy === RED && context.capturedValue >= 40) return "surprised";
        if (diff >= 45) return "interested";
        if (diff <= -150) return "smug_pressure";
        if (diff <= -45) return "amused_control";
        if (state.moveLog.length === 0) return "dominant_taunt";
        return "amused";
      }

      function loadDefeatRecord() { return gameStorage.loadDefeatRecord(); }

      function normalizeDefeatHistory(rawHistory, totalLosses = 0) {
        return window.ChessGameStorage.normalizeDefeatHistory(rawHistory, totalLosses, DEFEAT_HISTORY_LIMIT);
      }

      function mergeDefeatResultEvents(record, events) {
        return window.ChessGameStorage.mergeDefeatResultEvents(record, events, GAME_STORAGE_CONFIG);
      }

      function loadDefeatEventJournal() { return gameStorage.loadDefeatEventJournal(); }
      function journalDefeatResultEvent(event) { return gameStorage.journalDefeatResultEvent(event); }
      function compactDefeatEventJournal() { return gameStorage.compactDefeatEventJournal(); }
      function persistDefeatRecord() { return gameStorage.persistDefeatRecord(); }
      function handleDefeatRecordStorage(event) { return gameStorage.handleStorageEvent(event); }
      function cancelScheduledDefeatRecordPersist() { return gameStorage.cancelScheduledDefeatRecordPersist(); }
      function scheduleDefeatRecordPersist(options = {}) { return gameStorage.scheduleDefeatRecordPersist(options); }
      function flushDefeatRecordPersist() { return gameStorage.flushDefeatRecordPersist(); }
      function suspendDefeatRecordPersistence() { return gameStorage.suspendDefeatRecordPersistence(); }
      function resumeDefeatRecordPersistence() { return gameStorage.resumeDefeatRecordPersistence(); }
      function retryPendingDefeatRecordAfterStorageEvent() {
        return gameStorage.retryPendingDefeatRecordAfterStorageEvent();
      }
      function recordPlayerDefeat(reason = "loss") { return gameStorage.recordPlayerDefeat(reason); }
      function resetDefeatStreakOnPlayerWin(reason = "win") {
        return gameStorage.resetDefeatStreakOnPlayerWin(reason);
      }

      function emitEvent(eventName, context = {}) { gameFlow.emitEvent(eventName, context); }


      function isChoiceOpen() {
        return Boolean(state.choice.open);
      }

      function interactionBlocked() {
        return Boolean(wagerPresentation && wagerPresentation.blocked())
          || Boolean((fetishItemShop?.isOpen() || shimeiPanel?.isOpen()))
          || isChoiceOpen()
          || Boolean(state.contentEvents.active)
          || advantageReversalBoardLocked()
          || fatalBlunderBoardLocked()
          || cumCutin.active()
          || Boolean(strokeMode && strokeMode.isClimaxing && strokeMode.isClimaxing())
          || Boolean(bridgePrototype && bridgePrototype.blocked());
      }

      function currentTurnIndex() {
        return state.moveSequence;
      }

      function arousalBand(value = state.arousal.value) {
        const normalized = Math.max(0, Math.min(AROUSAL_MAX, Math.round(Number(value) || 0)));
        if (normalized >= 75) return "overwhelmed";
        if (normalized >= 45) return "high";
        if (normalized >= 20) return "rising";
        return "calm";
      }

      function resetArousalState() {
        state.arousal.value = 0;
        state.arousal.gainedThisTurn = {};
        state.arousal.history = [];
        return arousalSnapshot();
      }

      function gainArousal(amount, source = "scene", options = {}) {
        const requested = Math.max(0, Math.round(Number(amount) || 0));
        const turn = currentTurnIndex();
        const sourceId = typeof source === "string" && CONTENT_EVENT_ID_PATTERN.test(source) ? source : "scene";
        const onceKey = options.oncePerTurnKey
          ? `${turn}:${String(options.oncePerTurnKey).slice(0, 64)}`
          : "";
        if (onceKey && state.arousal.gainedThisTurn[onceKey]) {
          return { applied: false, amount: 0, value: state.arousal.value, source: sourceId, turn, reason: "once-per-turn" };
        }
        if (onceKey) {
          state.arousal.gainedThisTurn = Object.keys(state.arousal.gainedThisTurn).reduce((entries, key) => {
            if (key.startsWith(`${turn}:`)) entries[key] = true;
            return entries;
          }, {});
          state.arousal.gainedThisTurn[onceKey] = true;
        }
        const before = state.arousal.value;
        const value = Math.max(0, Math.min(AROUSAL_MAX, before + requested));
        const appliedAmount = value - before;
        const entry = {
          applied: appliedAmount > 0,
          amount: appliedAmount,
          requested,
          before,
          value,
          source: sourceId,
          turn,
          band: arousalBand(value),
          at: Date.now()
        };
        state.arousal.value = value;
        accusationPressure?.observe(value);
        state.arousal.history.push(entry);
        if (state.arousal.history.length > AROUSAL_HISTORY_LIMIT) {
          state.arousal.history.splice(0, state.arousal.history.length - AROUSAL_HISTORY_LIMIT);
        }
        return entry;
      }

      function arousalSnapshot() {
        return {
          value: state.arousal.value,
          max: AROUSAL_MAX,
          band: arousalBand(),
          gainedThisTurn: { ...state.arousal.gainedThisTurn },
          history: state.arousal.history.map((entry) => ({ ...entry }))
        };
      }

      function resetEventDirectorState() {
        return eventDirector.reset();
      }

      function recordEventDirectorHistory(entry) {
        return eventDirector.recordHistory(entry);
      }

      function drawWeightedEventDirectorCandidate(family, candidates, rng = Math.random) {
        return eventDirector.drawWeightedCandidate(family, candidates, rng);
      }

      function drawUniformEventDirectorMechanic(validMechanics, rng = Math.random, bagId = "underTable") {
        return eventDirector.drawUniformMechanic(validMechanics, rng, bagId);
      }

      function eventDirectorSnapshot() {
        return eventDirector.snapshot();
      }

      function eventDirectorSceneWeight(rule, value = state.arousal.value) {
        return eventDirector.sceneWeight(rule, value);
      }

      function eventDirectorFamilyCooldownTurns(family) {
        return eventDirector.familyCooldownFor(family);
      }

      function eventDirectorSceneEligible(rule, trigger, context = {}, options = {}) {
        return eventDirector.sceneEligible(rule, trigger, context, options);
      }

      function eventDirectorCandidates(trigger, context = {}, options = {}) {
        return eventDirector.candidates(trigger, context, options);
      }

      function advanceEventDirectorProgression(trigger, context = {}, options = {}) {
        return eventDirector.advanceProgression(trigger, context, options);
      }

      function eventDirectorCoverageCandidates(candidates) {
        return eventDirector.coverageCandidates(candidates);
      }

      function playQueuedWagerPortraitTease() {
        if (!wagerContext?.portraitTeasePending || state.gameOver || document.visibilityState === "hidden"
          || state.turn !== RED || aiReplyPortraitTransition || interactionBlocked()
          || !state.gameplayFeatures.portraitInteraction || state.underTableView.open
          || state.aiThinkingCG.active || state.aiMoveCG.active || state.damageEffect.active) return false;
        wagerContext.portraitTeasePending = false;
        const started = startPortraitInteractionReaction("portrait-edge", { force: true, visualOnly: true });
        if (started) wagerContext.lastPortraitTeaseReply = state.aiMovesCompleted;
        return started;
      }

      function maybeRunEventDirector(trigger, context = {}, options = {}) {
        if (state.serviceMatch?.active) return false;
        if (!wagerContext || options.force || gameplayFeatureGateBypassed(context)) return eventDirector.maybeRun(trigger, context, options);
        if (!context.completedAIReply) return false;
        const interval = wagerContext.tier.portraitTeaseInterval;
        if (interval) {
          const lastReply = wagerContext.lastPortraitTeaseReply;
          if (lastReply === 0 || state.aiMovesCompleted - lastReply >= interval) {
            wagerContext.portraitTeasePending = true;
          }
          return false;
        }
        eventDirector.advanceProgression(trigger, context, options);
        const round = wagerRound();
        const roundDirector = window.ChessWagerDirector;
        roundDirector.skip(round, "rule");
        if (round.selected !== "seduction" && round.selected !== "advantageReversal") return false;
        const started = eventDirector.maybeRun(trigger, context, { ...options, progression: false });
        if (!started) roundDirector.skip(round, "seduction");
        return started;
      }

      function finalizeEventDirectorDispatch(event, reason, appliedResults = []) {
        return eventDirector.finalizeDispatch(event, reason, appliedResults);
      }

      function abandonEventDirectorDispatch(eventId, reason = "dispose") {
        return eventDirector.abandonDispatch(eventId, reason);
      }

      function choiceCompletedMap() {
        if (!state.choice.completed) state.choice.completed = {};
        return state.choice.completed;
      }

      function isChoiceEventCompleted(eventId) {
        if (!eventId) return false;
        return Boolean(choiceCompletedMap()[eventId]) || state.choice.history.some((entry) => entry.eventId === eventId);
      }

      function recordChoiceHistory(entry) {
        if (!entry) return null;
        state.choice.history.push(entry);
        if (entry.eventId) choiceCompletedMap()[entry.eventId] = true;
        if (state.choice.history.length > CHOICE_HISTORY_LIMIT) {
          state.choice.history.splice(0, state.choice.history.length - CHOICE_HISTORY_LIMIT);
        }
        return entry;
      }

      function setChoiceEventCooldown(eventId, turns = 0) {
        if (!eventId) return false;
        state.choice.cooldowns[eventId] = currentTurnIndex() + Math.max(0, Number(turns) || 0);
        return true;
      }

      function canOpenChoiceEvent(eventDef, context = {}) {
        if (!eventDef || state.gameOver || interactionBlocked()) return false;
        if (CHOICE_EVENT_PRODUCTION_DISABLED.has(eventDef.id) && !gameplayFeatureGateBypassed(context)) return false;
        if (!choiceEventFeatureEnabled(eventDef, context)) return false;
        if (eventDef.once && isChoiceEventCompleted(eventDef.id)) return false;
        const cooldownUntil = state.choice.cooldowns[eventDef.id] || 0;
        if (currentTurnIndex() < cooldownUntil) return false;
        if (eventDef.source === "temptation" && !state.temptationTarget.active) return false;
        if (eventDef.source === "pressure" && state.aiPressureLevel < 3) return false;
        if (context.source && eventDef.source !== context.source) return false;
        return true;
      }

      function chooseChoiceEvent(context = {}) {
        return CHOICE_EVENTS
          .filter((eventDef) => canOpenChoiceEvent(eventDef, context))
          .sort((a, b) => b.priority - a.priority)[0] || null;
      }

      const SURRENDER_LINES = {
  "prompt": [
    {
      "zh-TW": "要投降了？｜……嗯？那就說出來給我聽呀♡",
      "en": "Giving up already? | ...Hm? Say it out loud♡"
    }
  ],
  "confirm": [
    {
      "zh-TW": "乖♡｜自己認輸的男人最可愛了……桌上的錢，我全收下囉。",
      "en": "Good boy♡ | ...I'll be taking the money on the table."
    }
  ],
  "cancel": [
    {
      "zh-TW": "哦？還不肯跪呀。｜那我就慢慢把你逼到哭著求我收下♡",
      "en": "Oh? Still holding on? | Then show me how long you can last♡"
    }
  ]
};
      const surrenderLastLine = {};
      let surrenderVisual = null;
      let surrenderVisualTimer = null;
      let surrenderResponseUntil = 0;
      function pickSurrenderLine(kind) {
        const variants = SURRENDER_LINES[kind];
        const pool = variants.length > 1 ? variants.filter(line => line !== surrenderLastLine[kind]) : variants;
        return surrenderLastLine[kind] = pool[Math.floor(Math.random() * pool.length)];
      }
      function showSurrenderVisual(kind) {
        window.clearTimeout(surrenderVisualTimer);
        surrenderResponseUntil = kind === "prompt" ? 0 : Date.now() + 3800;
        // Reuse the outfit-aware chest variants when that outfit is already active.
        const chest = Boolean(braSlipCue || state.portraitReaction?.chestTauntId);
        const pose = kind === "prompt" ? "lend" : kind === "confirm" ? "taunt" : "cross";
        surrenderVisual = { ...ORIGINAL_VISUAL, src: "generated-assets/" + (chest && pose !== "cross" ? "boob_" : "") + pose + ".png" };
        setEmotion(state.emotion);
        if (kind !== "prompt") surrenderVisualTimer = window.setTimeout(() => {
          surrenderVisual = null; setEmotion(state.emotion);
        }, 3800);
      }

      function openChoiceEvent(eventDef, context = {}) {
        if (!eventDef || !eventDef.line || interactionBlocked()) return false;
        cancelScheduledAIMove();
        choiceOverlayController.captureReturnFocus(document.activeElement);
        const lineSource = eventDef.id === "baseline_surrender_confirm" ? pickSurrenderLine("prompt")
          : typeof eventDef.line === "function" ? eventDef.line(context) : eventDef.line;
        const line = localizedContentText(lineSource);
        state.choice.open = {
          instanceId: `choice_${state.choice.nextId++}`,
          eventId: eventDef.id,
          source: eventDef.source,
          line,
          lineSource,
          choices: eventDef.choices.map((choice) => ({
            id: choice.id,
            text: localizedContentText(choice.text),
            textSource: choice.text
          })),
          context
        };
        setDialogueLine(line, eventDef.id === "baseline_surrender_confirm" ? "surrenderPortrait" : "choicePrompt");
        if (eventDef.id === "baseline_surrender_confirm") showSurrenderVisual("prompt");
        state.lastEvent = `choice:${eventDef.id}`;
        setClockPaused("choice");
        playChessSound("ui");
        render();
        return true;
      }

      function maybeOpenChoiceEvent(context = {}) {
        return openChoiceEvent(chooseChoiceEvent(context), context);
      }

      function canRunLegacySwitchChess() {
        return !wagerContext && !state.gameOver && state.turn === RED && state.cheatUnlocked && !interactionBlocked();
      }

      function maybeRunAutomaticSwitchChess(eventName, context = {}) {
        if (wagerContext) {
          if (!context.completedAIReply || interactionBlocked() || !state.underTableView.open) return false;
          const round = wagerRound();
          if (round.selected !== "switchChess" || round.spent) return false;
          const plan = prepareUnderTableMechanicPlan("switchChess");
          if (plan && commitUnderTableMechanicPlan(plan, state.underTableView.sceneId).applied) return true;
          window.ChessWagerDirector.skip(round, "switchChess");
          return maybeRunEventDirector(eventName, context, { progression: false });
        }
        if (!canRunLegacySwitchChess() || !gameplayFeatureEnabled("switchChess")) return false;
        if (cheatDirectorCooldownRemaining("switch_chess") > 0) return false;
        setCheatDirectorCooldown("switch_chess", 4);
        return performSwitchChessCheat({ source: "automatic" });
      }

      function getOpenChoiceDefinition() {
        if (!state.choice.open) return null;
        return CHOICE_EVENTS.find((eventDef) => eventDef.id === state.choice.open.eventId) || null;
      }

      function switchChessDistance(a, b) {
        return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
      }

      function simulateSwitchChessBoard(black, red, board = state.pieces) {
        const nextBoard = cloneBoard(board);
        const blackClone = getPieceById(black.id, nextBoard);
        const redClone = getPieceById(red.id, nextBoard);
        if (!blackClone || !redClone) return null;
        const blackPosition = { x: blackClone.x, y: blackClone.y };
        blackClone.x = redClone.x;
        blackClone.y = redClone.y;
        redClone.x = blackPosition.x;
        redClone.y = blackPosition.y;
        return nextBoard;
      }

      function switchChessBenefitForBlack(black, red, board = state.pieces) {
        const nextBoard = simulateSwitchChessBoard(black, red, board);
        if (!nextBoard || isGeneralThreatened(BLACK, nextBoard)) return -Infinity;
        if (wagerContext && (isGeneralThreatened(RED, nextBoard) || !hasLegalMoveForSide(RED, nextBoard))) return -Infinity;
        return evaluateBoardForBlack(nextBoard) - evaluateBoardForBlack(board);
      }

      function findSwitchChessTargetsInRange(maxDistance) {
        const blackPieces = state.pieces.filter((piece) => piece.alive && piece.side === BLACK && piece.type !== "general");
        const redPieces = state.pieces.filter((piece) => piece.alive && piece.side === RED && piece.type !== "general");
        if (!blackPieces.length || !redPieces.length) return null;
        const candidates = [];
        blackPieces.forEach((black) => {
          redPieces.forEach((red) => {
            const distance = switchChessDistance(black, red);
            if (distance > 0 && distance <= maxDistance) {
              const benefit = switchChessBenefitForBlack(black, red);
              if (benefit >= SWITCH_CHESS_MIN_BENEFIT) {
                candidates.push({
                  black,
                  red,
                  distance,
                  benefit,
                  score: benefit * 100 + black.value + red.value
                });
              }
            }
          });
        });
        candidates.sort((a, b) => (
          b.benefit - a.benefit ||
          b.score - a.score ||
          a.distance - b.distance ||
          a.black.id.localeCompare(b.black.id) ||
          a.red.id.localeCompare(b.red.id)
        ));
        return candidates[0] || null;
      }

      function findSwitchChessTargets() {
        return findSwitchChessTargetsInRange(SWITCH_CHESS_PREFERRED_DISTANCE) ||
          findSwitchChessTargetsInRange(SWITCH_CHESS_MAX_DISTANCE);
      }

      function createSwitchChessAnimation(black, red, from, to) {
        return {
          from,
          to,
          blackPieceId: black.id,
          redPieceId: red.id,
          blackLabel: black.label,
          redLabel: red.label,
          blackType: black.type,
          redType: red.type,
          distance: switchChessDistance(from, to),
          benefit: switchChessBenefitForBlack(black, red),
          durationMs: SWITCH_CHESS_ANIMATION_MS,
          startedAt: Date.now()
        };
      }

      function clearCheatAnimationTimer(timerKey) {
        if (state.cheat[timerKey]) {
          window.clearTimeout(state.cheat[timerKey]);
          state.cheat[timerKey] = null;
        }
      }

      function scheduleCheatAnimationClear(animationKey, timerKey, durationMs, clearFn = null) {
        clearCheatAnimationTimer(timerKey);
        const startedAt = state.cheat[animationKey] ? state.cheat[animationKey].startedAt : 0;
        state.cheat[timerKey] = window.setTimeout(() => {
          state.cheat[timerKey] = null;
          const animation = state.cheat[animationKey];
          if (!animation) return;
          if (startedAt && animation && animation.startedAt !== startedAt) return;
          if (typeof clearFn === "function") {
            clearFn(false);
          } else {
            state.cheat[animationKey] = null;
          }
          render();
        }, durationMs);
      }

      function clearCheatAnimationTimers() {
        clearCheatAnimationTimer("switchChessTimer");
        clearCheatAnimationTimer("reviveCheatTimer");
        clearCheatAnimationTimer("advantageReversalTimer");
      }

      function performSwitchChessCheat(context = {}) {
        const targets = findSwitchChessTargets();
        if (!targets) {
          recordCheatLog({
            turn: currentTurnIndex(),
            type: "switchChess",
            source: context.source || "unknown",
            skipped: true,
            reason: "no-valid-targets"
          });
          return false;
        }
        if (Number.isFinite(context.minBenefit) && targets.benefit < context.minBenefit) {
          recordCheatLog({
            turn: currentTurnIndex(),
            type: "switchChess",
            source: context.source || "unknown",
            skipped: true,
            reason: "benefit-below-minimum",
            benefit: targets.benefit,
            minBenefit: context.minBenefit
          });
          return false;
        }

        clearSelection();
        const { black, red } = targets;
        const from = { x: black.x, y: black.y };
        const to = { x: red.x, y: red.y };
        const animation = createSwitchChessAnimation(black, red, from, to);
        showCheatDeclaration("switch");
        black.x = to.x;
        black.y = to.y;
        red.x = from.x;
        red.y = from.y;
        invalidateBoardOccupancy(state.pieces);
        state.cheat.switchChessUsed = true;
        state.cheat.switchChessCount += 1;
        state.cheat.switchChessAnimation = animation;
        recordCheatLog({
          turn: currentTurnIndex(),
          type: "switchChess",
          source: context.source || "unknown",
          blackPieceId: black.id,
          redPieceId: red.id,
          distance: animation.distance,
          benefit: animation.benefit,
          from,
          to
        });
        state.lastMove = { from, to, actor: "cheat", pieceId: black.id, capturedId: null };
        scheduleCheatAnimationClear("switchChessAnimation", "switchChessTimer", SWITCH_CHESS_ANIMATION_MS);
        playChessSound("switchChess");
        render();
        return true;
      }

      function chooseUnfairExchangeCheat() {
        const bypassFeatureGate = Boolean(
          state.choice.open && gameplayFeatureGateBypassed(state.choice.open.context || {})
        );
        const switchTargets = findSwitchChessTargets();
        if ((gameplayFeatureEnabled("switchChess") || bypassFeatureGate) && switchTargets && switchTargets.benefit >= UNFAIR_EXCHANGE_MIN_BENEFIT) {
          return {
            type: "switchChess",
            benefit: switchTargets.benefit,
            reason: "beneficial-switch"
          };
        }
        if ((gameplayFeatureEnabled("reviveCheat") || bypassFeatureGate) && chooseReviveCheatPiece() && chooseReviveCheatTarget()) {
          return {
            type: "reviveCheat",
            benefit: 0,
            reason: "revive-fallback"
          };
        }
        return {
          type: "pressureOnly",
          benefit: 0,
          reason: "no-beneficial-board-cheat"
        };
      }

      function applyUnfairExchangeCheat(choice) {
        const before = evaluateBoardForBlack();
        const selected = chooseUnfairExchangeCheat();
        let applied = false;
        let after = before;

        if (selected.type === "switchChess") {
          applied = performSwitchChessCheat({
            source: "unfairExchangeContract",
            minBenefit: UNFAIR_EXCHANGE_MIN_BENEFIT
          });
          after = evaluateBoardForBlack();
        } else if (selected.type === "reviveCheat") {
          applied = performReviveCheat({ source: "unfairExchangeContract" });
          after = evaluateBoardForBlack();
        } else {
          adjustCheatDirectorPressure(2, "unfair-exchange-no-cheat");
        }

        return {
          choice,
          cheatAttempted: selected.type,
          cheatApplied: applied,
          evaluationBefore: before,
          evaluationAfter: after,
          reason: selected.reason,
          minBenefit: selected.type === "switchChess" ? UNFAIR_EXCHANGE_MIN_BENEFIT : null
        };
      }

      function resolveUnfairExchangeContract(choice = "hesitate") {
        const entry = {
          turn: currentTurnIndex(),
          type: "unfairExchangeContract",
          source: "choice",
          choice,
          compensation: null,
          cheatAttempted: null,
          cheatApplied: false,
          minBenefit: null,
          evaluationBefore: evaluateBoardForBlack(),
          evaluationAfter: evaluateBoardForBlack(),
          reason: ""
        };

        if (choice === "accept") {
          entry.compensation = applyUnfairExchangeCompensation();
          const result = applyUnfairExchangeCheat(choice);
          Object.assign(entry, result);
          const acceptDetailKey = entry.cheatApplied ? "contract.accept.applied" : "contract.accept.deferred";
          showContractResult(t("contract.accept.label"), t(acceptDetailKey), "accept", {
            labelKey: "contract.accept.label",
            detailKey: acceptDetailKey
          });
          state.choice.flags.unfair_exchange_accepted = true;
          state.lastEvent = "unfairExchangeContract";
          switchBGM("pressure");
        } else if (choice === "refuse") {
          adjustCheatDirectorPressure(3, "unfair-exchange-refused");
          setChoiceEventCooldown("unfair_exchange_contract", 2);
          state.choice.flags.unfair_exchange_refused = true;
          entry.reason = "refused-pressure";
          entry.evaluationAfter = evaluateBoardForBlack();
          showContractResult(t("contract.refuse.label"), t("contract.refuse.detail"), "refuse", {
            labelKey: "contract.refuse.label",
            detailKey: "contract.refuse.detail"
          });
          state.lastEvent = "unfairExchangeRefused";
        } else {
          applyPieceNameCorruption(1, "unfairExchangeHesitate");
          adjustCheatDirectorPressure(1, "unfair-exchange-hesitated");
          state.choice.flags.unfair_exchange_hesitated = true;
          entry.reason = "hesitated-light-interference";
          entry.evaluationAfter = evaluateBoardForBlack();
          showContractResult(t("contract.hesitate.label"), t("contract.hesitate.detail"), "hesitate", {
            labelKey: "contract.hesitate.label",
            detailKey: "contract.hesitate.detail"
          });
          state.lastEvent = "unfairExchangeHesitated";
        }

        recordCheatLog(entry);
        return true;
      }

      function applyChoiceResult(result) {
        if (!result || !result.type) return false;
        if (result.type === "visionDebuff") {
          applyVisionDebuff(result.level, result.turns);
          return true;
        }
        if (result.type === "pressureShift") {
          setAIPressure(Math.max(state.aiPressureLevel, result.level || state.aiPressureLevel));
          switchBGM("pressure");
          return true;
        }
        if (result.type === "cheatPressure") {
          adjustCheatDirectorPressure(result.amount || 0, result.reason || "choice");
          return true;
        }
        if (result.type === "cheatCooldown") {
          return setCheatDirectorCooldown(result.rule, result.turns || 1);
        }
        if (result.type === "dialogueFlag") {
          state.choice.flags[result.flag] = true;
          return true;
        }
        if (result.type === "hintPollutionFlag") {
          state.choice.flags.hintPollution = result.flag || true;
          return true;
        }
        if (result.type === "bgmSwitch") {
          switchBGM(result.track || "pressure");
          return true;
        }
        if (result.type === "soundCue") {
          playChessSound(result.kind || "ui");
          return true;
        }
        if (result.type === "temptationTarget") {
          applyTemptationTarget(null, {
            source: "choice",
            turns: result.turns || 2,
            whisper: result.whisper
          });
          return true;
        }
        if (result.type === "clearTemptationTarget") {
          clearTemptationTarget("choice");
          return true;
        }
        if (result.type === "acceptTemptationTarget") {
          if (!state.temptationTarget.active) applyTemptationTarget(null, { source: "choice", turns: result.turns || 2 });
          state.temptationTarget.accepted = true;
          state.temptationTarget.fulfilled = false;
          state.temptationTarget.remainingTurns = Math.max(state.temptationTarget.remainingTurns, Number(result.turns) || 2);
          return true;
        }
        if (result.type === "playerSurrender") {
          handlePlayerSurrender("choice");
          return true;
        }
        if (result.type === "unfairExchange") {
          return resolveUnfairExchangeContract(result.choice || "hesitate");
        }
        return false;
      }

      function applyChoiceConsequence(result) {
        return {
          type: "choiceConsequence",
          consequence: result && result.type ? result.type : "unknown",
          ok: applyChoiceResult(result)
        };
      }

      function resolveChoice(optionId) {
        const active = state.choice.open;
        const eventDef = getOpenChoiceDefinition();
        if (!active || !eventDef) return false;
        const option = eventDef.choices.find((choice) => choice.id === optionId);
        if (!option) return false;
        if (eventDef.id === "baseline_surrender_confirm") clearSurrenderVoice();
        const suppressDirectorAfterChoice = eventDef.id === "unfair_exchange_contract" && option.id === "refuse";
        setChoiceEventCooldown(eventDef.id, eventDef.cooldownTurns);
        const applied = option.results.map(applyChoiceConsequence);
        recordChoiceHistory({
          turn: currentTurnIndex(),
          instanceId: active.instanceId,
          eventId: active.eventId,
          optionId: option.id,
          results: applied
        });
        state.choice.open = null;
        if (eventDef.id === "baseline_surrender_confirm") {
          showSurrenderVisual(option.id);
          setDialogueLine(localizedContentText(pickSurrenderLine(option.id)), "surrenderPortrait");
          playChessSound("ui");
        } else setDialogueLine(localizedContentText(option.responseLine), "choiceResponse");
        state.lastEvent = `choice:${eventDef.id}:${option.id}`;
        if (
          eventDef.id === "surrender_offer" && option.id === "submit" ||
          eventDef.id === "baseline_surrender_confirm" && option.id === "confirm"
        ) {
          state.lastEvent = "playerSurrender";
        }
        if (!state.gameOver) {
          resumeClockFromPause("choice");
          if (!suppressDirectorAfterChoice) {
            maybeRunCheatDirector({
              source: "choice",
              eventId: eventDef.id,
              optionId: option.id
            });
          }
          if (state.turn === BLACK) scheduleAIMove();
          resumeDeferredFalseOpening();
          if (!interactionBlocked()) scheduleAIWarmup();
        }
        render();
        return true;
      }

      function forceChoiceEvent(id = "pressure_vision_1") {
        const eventDef = CHOICE_EVENTS.find((event) => event.id === id);
        return openChoiceEvent(eventDef, { source: eventDef ? eventDef.source : "qa", forced: true });
      }



      function deferLossForStrokeClimax(reason, finalize) {
        if (!strokeMode || !strokeMode.isOn() || (strokeMode.isClimaxing && strokeMode.isClimaxing())) return false;
        const gen = state.gameGeneration;
        return strokeMode.startLossClimax(() => {
          if (state.gameGeneration !== gen) return;
          setUnderTableView(false, { force: true, reason: "stroke-climax-done" });
          finalize();
        });
      }

      function handlePlayerSurrender(source = "clockHold") {
        if (state.gameOver) return false;
        cancelSurrenderHold("settled");
        cancelScheduledAIMove();
        state.gameOver = true;
        state.winner = BLACK;
        state.turn = BLACK;
        setClockPaused("gameOver");
        const finalize = () => {
          strokeMode?.turnOff(true);
          clearPlayerLossDebuffs("surrender");
          state.lastEvent = "playerSurrender";
          recordPlayerDefeat("playerSurrender");
          setDialogueLine(localizedContentText(Object.freeze({
            "zh-TW": "你已投降，本局由黑方獲勝。",
            en: "You surrendered. Black wins this game."
          })), "surrender");
          setPhase("smug_victory");
          switchBGM("victory");
          playChessSound("lose");
          triggerScreenFeedback("lose", 1040);
          if (gameplayFeatureEnabled("seductiveSurrender")) {
            recordCheatLog({
              type: "playerSurrender",
              source,
              turn: currentTurnIndex(),
              redMaterial: material(RED),
              blackMaterial: material(BLACK)
            });
          }
          serviceMatchController?.finish(BLACK);
          if (wagerContext?.match?.trueEndMatch) render();
        };
        if (deferLossForStrokeClimax("surrender", finalize)) return true;
        finalize();
        return true;
      }

      function openSurrenderOffer() {
        if (state.gameOver) return false;
        return forceChoiceEvent(gameplayFeatureEnabled("seductiveSurrender")
          ? "surrender_offer"
          : "baseline_surrender_confirm");
      }

      function surrenderHoldEligible() { return gameClock.surrender.eligible(); }

      function surrenderHoldSnapshot() { return gameClock.surrender.snapshot(); }

      function cancelSurrenderHold(reason = "cancel") { return gameClock.surrender.cancel(reason); }

      function completeSurrenderHold(source = state.surrenderHold.source || "clockHold") { return gameClock.surrender.complete(source); }

      function beginSurrenderHold(source = "pointer", pointerId = null) { return gameClock.surrender.begin(source, pointerId); }

      function handleSurrenderPointerDown(event) { return gameClock.surrender.handlePointerDown(event); }

      function handleSurrenderPointerRelease(event) { return gameClock.surrender.handlePointerRelease(event); }

      function handleSurrenderKeyDown(event) { return gameClock.surrender.handleKeyDown(event); }

      function handleSurrenderKeyUp(event) { return gameClock.surrender.handleKeyUp(event); }

/* release:test-mutators-0 */
/* release:test-mutators-1 */
      function chooseReviveCheatPiece() {
        return state.pieces
          .filter((piece) => !piece.alive && piece.side === BLACK && piece.type !== "general")
          .sort((a, b) => b.value - a.value || a.id.localeCompare(b.id))[0] || null;
      }

      function reviveCheatTargetCandidates() {
        const edgeFiles = [8, 0, 7, 1, 6, 2, 5, 3, 4];
        const blackHomeRows = [1, 2, 3, 4, 0];
        return blackHomeRows.flatMap((y) => edgeFiles.map((x) => ({ x, y })));
      }

      function chooseReviveCheatTarget() {
        return reviveCheatTargetCandidates().find((point) => !getPieceAt(point.x, point.y)) || null;
      }

      function createReviveCheatAnimation(piece, target) {
        const end = boardPointPercent(target);
        const start = { x: 112, y: Math.max(8, Math.min(92, end.y)) };
        const mid = {
          x: (start.x + end.x) / 2,
          y: Math.max(5, end.y - 5)
        };
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        return {
          pieceId: piece.id,
          label: piece.label,
          type: piece.type,
          side: piece.side,
          target: { ...target },
          startX: start.x,
          startY: start.y,
          midX: mid.x,
          midY: mid.y,
          endX: end.x,
          endY: end.y,
          pathW: Math.max(22, Math.hypot(dx, dy)),
          pathRotate: Math.atan2(dy, dx) * 180 / Math.PI,
          durationMs: REVIVE_CHEAT_ANIMATION_MS,
          startedAt: Date.now()
        };
      }

      function performReviveCheat(context = {}) {
        const piece = chooseReviveCheatPiece();
        const target = chooseReviveCheatTarget();
        if (!piece || !target) {
          recordCheatLog({
            turn: currentTurnIndex(),
            type: "reviveCheat",
            source: context.source || "unknown",
            skipped: true,
            reason: piece ? "no-edge-target" : "no-dead-black-piece"
          });
          return false;
        }

        clearSelection();
        const animation = createReviveCheatAnimation(piece, target);
        showCheatDeclaration("revive");
        piece.alive = true;
        piece.x = target.x;
        piece.y = target.y;
        state.cheat.reviveCheatCount += 1;
        state.cheat.reviveCheatAnimation = animation;
        recordCheatLog({
          turn: currentTurnIndex(),
          type: "reviveCheat",
          source: context.source || "unknown",
          pieceId: piece.id,
          target: { ...target }
        });
        state.lastMove = { from: { x: COLS, y: target.y }, to: { ...target }, actor: "cheat", pieceId: piece.id, capturedId: null };
        state.lastEvent = "reviveCheat";
        setDialogueLine("只要我想，像這樣讓棋子復活也是輕而易舉喔。", "directCheat");
        scheduleCheatAnimationClear("reviveCheatAnimation", "reviveCheatTimer", REVIVE_CHEAT_ANIMATION_MS);
        playChessSound("revive");
        render();
        return true;
      }

      function ensureBlackDeadPieceForRevive() {
        if (chooseReviveCheatPiece()) return true;
        const candidate = state.pieces
          .filter((piece) => piece.alive && piece.side === BLACK && piece.type !== "general")
          .sort((a, b) => b.value - a.value || a.id.localeCompare(b.id))[0] || null;
        if (!candidate) return false;
        candidate.alive = false;
        recordCheatLog({
          turn: currentTurnIndex(),
          type: "reviveSetup",
          source: "qaDirect",
          pieceId: candidate.id
        });
        return true;
      }

/* release:test-mutators-2 */
      function analyzeAdvantageReversal(board = state.pieces) {
        const redMaterial = material(RED, board);
        const blackMaterial = material(BLACK, board);
        const blackScore = evaluateBoardForBlack(board);
        const playerMajorCount = board.filter((piece) => piece.alive && piece.side === RED && piece.type !== "general" && piece.value >= 40).length;
        return {
          redMaterial,
          blackMaterial,
          materialLead: redMaterial - blackMaterial,
          blackScore,
          playerMajorCount,
          playerWinning: redMaterial - blackMaterial >= 40 || blackScore <= -60 || isGeneralThreatened(BLACK, board)
        };
      }

      function advantageReversalBoardPreview(board = state.pieces) {
        return board
          .filter((piece) => piece.alive)
          .map((piece) => ({
            id: piece.id,
            side: piece.side,
            type: piece.type,
            label: piece.label,
            x: piece.x,
            y: piece.y
          }));
      }

      function advantageReversalVictimCandidates(board = state.pieces, limit = 12) {
        return board
          .filter((piece) => piece.alive && piece.side === RED && piece.type !== "general")
          .sort((a, b) => b.value - a.value || a.y - b.y || a.id.localeCompare(b.id))
          .slice(0, Math.max(1, limit));
      }

      function advantageReversalReviveCandidates(board = state.pieces, limit = 8) {
        return board
          .filter((piece) => !piece.alive && piece.side === BLACK && piece.type !== "general")
          .sort((a, b) => b.value - a.value || a.id.localeCompare(b.id))
          .slice(0, Math.max(1, limit));
      }

      function createAdvantageReversalReservePiece(index = 0, sequence = state.cheat.advantageReversalCount + 1) {
        const reserveTypes = ["chariot", "cannon", "horse", "soldier"];
        const type = reserveTypes[index % reserveTypes.length];
        const piece = createPiece(`b_adv_reserve_${sequence}_${index}`, BLACK, type, COLS, 0);
        piece.alive = false;
        return piece;
      }

      function freezeAdvantageReversalPlan(plan) {
        const freezePoint = (point) => Object.freeze({ x: point.x, y: point.y });
        plan.victims = Object.freeze(plan.victims.map((entry) => Object.freeze({ ...entry, from: freezePoint(entry.from) })));
        plan.revivals = Object.freeze(plan.revivals.map((entry) => Object.freeze({ ...entry, target: freezePoint(entry.target) })));
        plan.before = Object.freeze({ ...plan.before });
        plan.after = Object.freeze({ ...plan.after });
        plan.boardBefore = Object.freeze(plan.boardBefore.map((entry) => Object.freeze({ ...entry })));
        plan.boardAfter = Object.freeze(plan.boardAfter.map((entry) => Object.freeze({ ...entry })));
        return Object.freeze(plan);
      }

      function applyAdvantageReversalPlanToBoard(board, plan) {
        if (!Array.isArray(board) || !plan) return false;
        plan.victims.forEach((victim) => {
          const piece = board.find((candidate) => candidate.id === victim.pieceId);
          if (!piece) throw new Error(`missing advantage-reversal victim ${victim.pieceId}`);
          piece.alive = false;
        });
        plan.revivals.forEach((revival) => {
          let piece = board.find((candidate) => candidate.id === revival.pieceId);
          if (!piece) {
            if (!revival.reserve) throw new Error(`missing advantage-reversal revival ${revival.pieceId}`);
            piece = createPiece(revival.pieceId, BLACK, revival.type, COLS, 0);
            piece.alive = false;
            board.push(piece);
          }
          piece.alive = true;
          piece.x = revival.target.x;
          piece.y = revival.target.y;
        });
        invalidateBoardOccupancy(board);
        return true;
      }

      function prepareAdvantageReversalPlan(options = {}) {
        const force = Boolean(options.force);
        const allowAnyTurn = Boolean(options.allowAnyTurn);
        const allowActiveScene = Boolean(options.allowActiveScene);
        if (
          state.gameOver
          || (!allowAnyTurn && state.turn !== RED)
          || (!allowActiveScene && state.advantageReversalScene.active)
        ) return null;
        const boardBefore = cloneBoard();
        const working = cloneBoard();
        const before = analyzeAdvantageReversal(working);
        if (!force && !before.playerWinning) return null;

        const victimCandidates = advantageReversalVictimCandidates(working, 12);
        if (!victimCandidates.length) return null;
        const victims = [];
        const revivals = [];
        const usedReviveIds = new Set();
        let victimIndex = 0;
        let reserveIndex = 0;
        let after = analyzeAdvantageReversal(working);
        const reserveSequence = state.cheat.advantageReversalCount + 1;

        while (
          (after.blackScore < ADVANTAGE_REVERSAL_TARGET_BLACK_SCORE
            || revivals.length < ADVANTAGE_REVERSAL_MIN_REVIVES
            || victims.length < 1)
          && (victimIndex < victimCandidates.length || revivals.length < ADVANTAGE_REVERSAL_MIN_REVIVES)
        ) {
          if (revivals.length < ADVANTAGE_REVERSAL_MIN_REVIVES) {
            const existing = advantageReversalReviveCandidates(working, 8).find((piece) => !usedReviveIds.has(piece.id));
            const revivePiece = existing || createAdvantageReversalReservePiece(reserveIndex, reserveSequence);
            reserveIndex += 1;
            if (!existing) {
              working.push(revivePiece);
              invalidateBoardOccupancy(working);
            }
            const target = reviveCheatTargetCandidates().find((point) => !getPieceAt(point.x, point.y, working));
            if (revivePiece && target) {
              usedReviveIds.add(revivePiece.id);
              revivePiece.alive = true;
              revivePiece.x = target.x;
              revivePiece.y = target.y;
              invalidateBoardOccupancy(working);
              revivals.push({
                pieceId: revivePiece.id,
                label: revivePiece.label,
                type: revivePiece.type,
                value: revivePiece.value,
                reserve: !existing,
                target: { ...target }
              });
              after = analyzeAdvantageReversal(working);
              continue;
            }
          }

          const victim = victimCandidates[victimIndex];
          victimIndex += 1;
          if (!victim || !victim.alive) continue;
          victims.push({
            pieceId: victim.id,
            label: victim.label,
            type: victim.type,
            value: victim.value,
            from: { x: victim.x, y: victim.y }
          });
          victim.alive = false;
          invalidateBoardOccupancy(working);
          after = analyzeAdvantageReversal(working);
        }

        while (after.blackScore < ADVANTAGE_REVERSAL_TARGET_BLACK_SCORE && victimIndex < victimCandidates.length) {
          const victim = victimCandidates[victimIndex];
          victimIndex += 1;
          if (!victim || !victim.alive) continue;
          victims.push({
            pieceId: victim.id,
            label: victim.label,
            type: victim.type,
            value: victim.value,
            from: { x: victim.x, y: victim.y }
          });
          victim.alive = false;
          invalidateBoardOccupancy(working);
          after = analyzeAdvantageReversal(working);
        }

        if (
          !victims.length
          || revivals.length < ADVANTAGE_REVERSAL_MIN_REVIVES
          || after.blackScore < ADVANTAGE_REVERSAL_TARGET_BLACK_SCORE
        ) return null;

        return freezeAdvantageReversalPlan({
          mechanicId: "advantageReversal",
          planId: `adv-${state.gameGeneration}-${reserveSequence}-${currentTurnIndex()}`,
          generation: state.gameGeneration,
          preparedTurn: currentTurnIndex(),
          boardKey: boardStateKey(state.pieces),
          afterBoardKey: boardStateKey(working),
          before,
          after,
          victims,
          revivals,
          boardBefore: advantageReversalBoardPreview(boardBefore),
          boardAfter: advantageReversalBoardPreview(working)
        });
      }

      function advantageReversalPlanValidation(plan, options = {}) {
        const fail = (reason) => ({ valid: false, reason });
        if (!plan || plan.mechanicId !== "advantageReversal") return fail("missing-plan");
        if (state.gameOver) return fail("game-over");
        if (plan.finalEndgame) {
          if (!wagerContext?.finalPending || wagerContext.finalPlan !== plan || plan.generation !== state.gameGeneration
            || plan.boardKey !== window.ChessWagerEndgame.boardKey(state.pieces)) return fail("stale-final-plan");
          return { valid: true, reason: "playable-final-plan" };
        }
        if (!options.allowAnyTurn && state.turn !== RED) return fail("wrong-turn");
        if (!options.force && document.visibilityState === "hidden") return fail("hidden");
        if (plan.generation !== state.gameGeneration) return fail("stale-generation");
        if (plan.preparedTurn !== currentTurnIndex()) return fail("stale-turn");
        if (plan.boardKey !== boardStateKey(state.pieces)) return fail("stale-board");
        const targetKeys = new Set();
        for (const victim of plan.victims) {
          const piece = getPieceById(victim.pieceId);
          if (
            !piece || !piece.alive || piece.side !== RED || piece.type === "general"
            || piece.x !== victim.from.x || piece.y !== victim.from.y
          ) return fail("stale-victim");
        }
        for (const revival of plan.revivals) {
          const piece = getPieceById(revival.pieceId);
          const targetKey = `${revival.target.x},${revival.target.y}`;
          if (!inBounds(revival.target.x, revival.target.y)) return fail("revival-out-of-bounds");
          if (targetKeys.has(targetKey)) return fail("duplicate-revival-target");
          if (getPieceAt(revival.target.x, revival.target.y)) return fail("occupied-revival-target");
          if (piece && (piece.alive || piece.side !== BLACK || piece.type === "general")) return fail("stale-revival-piece");
          if (!piece && !revival.reserve) return fail("missing-revival-piece");
          targetKeys.add(targetKey);
        }
        const candidateBoard = state.pieces.map((piece) => ({ ...piece }));
        try {
          applyAdvantageReversalPlanToBoard(candidateBoard, plan);
        } catch (_error) {
          return fail("apply-failed");
        }
        const occupied = new Set();
        for (const piece of candidateBoard.filter((candidate) => candidate.alive)) {
          const key = `${piece.x},${piece.y}`;
          if (!inBounds(piece.x, piece.y)) return fail("result-out-of-bounds");
          if (occupied.has(key)) return fail("result-overlap");
          occupied.add(key);
        }
        const redGenerals = candidateBoard.filter((piece) => piece.alive && piece.side === RED && piece.type === "general").length;
        const blackGenerals = candidateBoard.filter((piece) => piece.alive && piece.side === BLACK && piece.type === "general").length;
        const after = analyzeAdvantageReversal(candidateBoard);
        if (redGenerals !== 1 || blackGenerals !== 1) return fail("general-count");
        if (wagerContext && (plan.victims.length > 1 || isGeneralThreatened(RED, candidateBoard) || !hasLegalMoveForSide(RED, candidateBoard))) return fail("wager-safe-response");
        if (plan.afterBoardKey !== boardStateKey(candidateBoard)) return fail("result-signature");
        if (after.blackScore < ADVANTAGE_REVERSAL_TARGET_BLACK_SCORE) return fail("insufficient-result");
        if (plan.victims.length < 1) return fail("missing-victim");
        if (plan.revivals.length < ADVANTAGE_REVERSAL_MIN_REVIVES) return fail("insufficient-revivals");
        return { valid: true, reason: "ok" };
      }

      function advantageReversalPlanValid(plan, options = {}) {
        return advantageReversalPlanValidation(plan, options).valid;
      }

      function advantageReversalResolverEligible(context = {}) {
        const force = gameplayFeatureGateBypassed(context) || Boolean(context.force);
        if (!force && !gameplayFeatureEnabled("advantageReversal")) return false;
        if (!force && !wagerMechanicEligible("advantageReversal")) return false;
        return Boolean(prepareAdvantageReversalPlan({ force }));
      }

      // Centre of a captured-tray piece in board-layer percent, plus its size relative to a board ghost.
      function advantageReversalTrayPoint(pieceId, side) {
        const layerNode = els.board?.querySelector?.('[data-testid="board-dynamic-layer"]') || els.board;
        const node = document.querySelector(`[data-testid="dead-${side === RED ? "red" : "black"}-piece-${pieceId}"]`);
        if (!layerNode || !node) return null;
        const r = node.getBoundingClientRect(), b = layerNode.getBoundingClientRect();
        if (!r.width || !b.width || !b.height) return null;
        return {
          x: (r.left + r.width / 2 - b.left) / b.width * 100,
          y: (r.top + r.height / 2 - b.top) / b.height * 100,
          scale: Math.max(.3, Math.min(1, r.width / (b.width * .10444)))
        };
      }

      function createAdvantageReversalAnimation(victims, revivals, before, after, boardBefore, boardAfter) {
        const durationMs = ADVANTAGE_REVERSAL_ANIMATION_MS;
        return {
          active: true,
          victims: victims.map((piece) => {
            const start = boardPointPercent(piece.from);
            return {
              pieceId: piece.pieceId,
              label: piece.label,
              type: piece.type,
              from: { ...piece.from },
              startX: start.x,
              startY: start.y,
              endX: start.x,
              endY: start.y
            };
          }),
          revivals: revivals.map((entry) => {
            const target = boardPointPercent(entry.target);
            // The revived piece still sits in her captured tray before the commit render.
            const tray = advantageReversalTrayPoint(entry.pieceId, BLACK) || { x: 104, y: target.y, scale: .56 };
            return {
              pieceId: entry.pieceId,
              label: entry.label,
              type: entry.type,
              target: { ...entry.target },
              trayScale: tray.scale,
              startX: tray.x,
              startY: tray.y,
              endX: target.x,
              endY: target.y
            };
          }),
          boardBefore: advantageReversalBoardPreview(boardBefore),
          boardAfter: advantageReversalBoardPreview(boardAfter),
          before,
          after,
          durationMs,
          startedAt: Date.now()
        };
      }

      function clearAdvantageReversalAnimation(renderAfter = true) {
        state.cheat.advantageReversal = null;
        if (renderAfter) render();
      }

      function commitAdvantageReversalPlan(plan, context = {}) {
        const finalEndgame = Boolean(plan?.finalEndgame && wagerContext?.finalPlan === plan && wagerContext.finalPending);
        if (!finalEndgame && wagerContext && !wagerMechanicEligible("advantageReversal")) return false;
        if (!advantageReversalPlanValid(plan, {
          force: Boolean(context.force),
          allowAnyTurn: Boolean(context.allowAnyTurn)
        })) return false;
        const boardBefore = state.pieces.map((piece) => ({ ...piece }));
        const committedBoard = state.pieces.map((piece) => ({ ...piece }));
        try {
          applyAdvantageReversalPlanToBoard(committedBoard, plan);
        } catch (_error) {
          return false;
        }
        const after = analyzeAdvantageReversal(committedBoard);
        if (finalEndgame) {
          if ((wagerContext.uses.advantageReversal || 0) > 0
            || window.ChessWagerEndgame.boardKey(committedBoard) !== plan.afterBoardKey
            || isGeneralThreatened(BLACK, committedBoard) || !hasLegalMoveForSide(RED, committedBoard)
            || wagerEndgamePlanner.prove(committedBoard, 3)) return false;
          wagerContext.uses.advantageReversal = 1;
          wagerContext.endgame = plan;
          wagerContext.colorblindRemaining = 0;
          if (state.turn !== RED) {
            state.turn = RED;
            switchClockTo(RED);
            setClockPaused("advantageReversalScene");
          }
        } else if (after.blackScore < ADVANTAGE_REVERSAL_TARGET_BLACK_SCORE
          || boardStateKey(committedBoard) !== plan.afterBoardKey || !wagerSpendMechanic("advantageReversal")) return false;
        const animation = createAdvantageReversalAnimation(plan.victims, plan.revivals, plan.before, after, boardBefore, committedBoard);
        animation.finalEndgame = finalEndgame;
        state.pieces = committedBoard;
        clearSelection();
        state.cheat.advantageReversalCount += 1;
        state.cheat.advantageReversal = animation;
        recordCheatLog({
          turn: currentTurnIndex(),
          type: "advantageReversal",
          source: context.source || "unknown",
          planId: plan.planId,
          before: plan.before,
          after,
          victims: plan.victims.map((entry) => ({ ...entry, from: { ...entry.from } })),
          revivals: plan.revivals.map((entry) => ({ ...entry, target: { ...entry.target } }))
        });
        state.lastMove = {
          from: plan.victims.length ? { ...plan.victims[0].from } : { x: COLS, y: plan.revivals[0].target.y },
          to: plan.victims.length ? { x: -1, y: plan.victims[0].from.y } : { ...plan.revivals[0].target },
          actor: "cheat",
          pieceId: (plan.victims[0] || plan.revivals[0]).pieceId,
          capturedId: null
        };
        clearCheatDeclaration(false);
        setPhase("smug_pressure");
        state.lastEvent = finalEndgame ? "wagerEndgameReversal" : "advantageReversal";
        setDialogueLine("終於肯回到棋局了？你好不容易拿到的那點優勢，已經被你的無能弄丟了呢。", "directCheat");
        playChessSound("cheat");
        scheduleCheatAnimationClear("advantageReversal", "advantageReversalTimer", ADVANTAGE_REVERSAL_ANIMATION_MS, clearAdvantageReversalAnimation);
        if (finalEndgame) {
          clearPieceNameCorruption("silent");
          clearVisionDebuff();
        }
        render();
        // Removed red pieces now have tray slots: fly each ghost into its own slot, and keep the
        // real tray piece hidden until its ghost lands there.
        let trayPathsChanged = false;
        animation.victims.forEach((victim) => {
          const tray = advantageReversalTrayPoint(victim.pieceId, RED);
          if (!tray) {
            victim.endX = -4;
            trayPathsChanged = true;
            return;
          }
          Object.assign(victim, { endX: tray.x, endY: tray.y, trayScale: tray.scale });
          trayPathsChanged = true;
          const node = document.querySelector(`[data-testid="dead-red-piece-${victim.pieceId}"]`);
          node?.style.setProperty("--advantage-duration", ADVANTAGE_REVERSAL_ANIMATION_MS + "ms");
          node?.classList.add("advantage-reversal-incoming");
        });
        if (trayPathsChanged) render();
        return true;
      }

/* release:test-mutators-3 */
      function choiceSnapshot() {
        return {
          open: state.choice.open ? { ...state.choice.open } : null,
          history: state.choice.history.slice(),
          completed: { ...choiceCompletedMap() },
          cooldowns: { ...state.choice.cooldowns },
          flags: { ...state.choice.flags },
          cheatLog: state.cheat.log.slice(),
          switchChessUsed: state.cheat.switchChessUsed,
          switchChessCount: state.cheat.switchChessCount,
          switchChessAnimation: state.cheat.switchChessAnimation ? { ...state.cheat.switchChessAnimation } : null,
          reviveCheatCount: state.cheat.reviveCheatCount,
          reviveCheatAnimation: state.cheat.reviveCheatAnimation ? { ...state.cheat.reviveCheatAnimation } : null,
          advantageReversalCount: state.cheat.advantageReversalCount,
          advantageReversal: state.cheat.advantageReversal ? { ...state.cheat.advantageReversal } : null
        };
      }

      function pieceNameCorruptionEntry(pieceId) {
        return state.pieceNameCorruption.entries.find((entry) => entry.pieceId === pieceId) || null;
      }

      function displayLabelForPiece(piece) {
        const entry = pieceNameCorruptionEntry(piece.id);
        return entry ? entry.fakeLabel : localizedPieceGlyph(piece);
      }

      function pieceLabelClass(piece) {
        const entry = pieceNameCorruptionEntry(piece.id);
        if (!entry) return "piece-label";
        return `piece-label piece-name-corrupted level-${entry.level}`;
      }

      function pieceClassForPiece(piece) {
        const entry = pieceNameCorruptionEntry(piece.id);
        const classes = ["piece", piece.side, piece.type];
        if (entry) classes.push("name-corrupted", `level-${entry.level}`);
        return classes.join(" ");
      }

      function renderPieceCorruptionBadge(piece) {
        // The fake engraving is the effect; the repeated name-tag pill is decoration.
        if (state.serviceMatch?.active) return "";
        return pieceNameCorruptionEntry(piece.id)
          ? '<span class="piece-corruption-badge" aria-hidden="true">偽名</span>'
          : "";
      }

      function isCorruptablePiece(piece) {
        return Boolean(piece && piece.alive && CORRUPTABLE_TYPES.includes(piece.type));
      }

      function corruptionTargetCount(level) {
        if (level >= 3) return 6;
        if (level >= 2) return 4;
        return 2;
      }

      function corruptionDurationTurns(level) {
        return level >= 2 ? 3 : 2;
      }

      function fakeLabelsForPiece(piece, level) {
        return CORRUPTION_FAKE_LABEL_POOL.filter((label) => label !== piece.label);
      }

      function chooseFakeLabel(piece, index, level) {
        const labels = fakeLabelsForPiece(piece, level);
        return labels[(currentTurnIndex() + index + level) % labels.length];
      }

      function chooseCorruptionTargets(level, source = "director") {
        const targetCount = corruptionTargetCount(level);
        const keyPieces = state.pieces
          .filter(isCorruptablePiece)
          .sort((a, b) => {
            const sideBias = (a.side === RED ? -1 : 1) - (b.side === RED ? -1 : 1);
            if (sideBias) return sideBias;
            const valueDiff = b.value - a.value;
            if (valueDiff) return valueDiff;
            return a.id.localeCompare(b.id);
          });
        return keyPieces.slice(0, targetCount);
      }

      function pieceNameCorruptionSnapshot() {
        return {
          level: state.pieceNameCorruption.level,
          remainingTurns: state.pieceNameCorruption.remainingTurns,
          source: state.pieceNameCorruption.source,
          startedTurn: state.pieceNameCorruption.startedTurn,
          entries: state.pieceNameCorruption.entries.map((entry) => {
            const piece = getPieceById(entry.pieceId);
            return {
              ...entry,
              trueLabel: piece ? piece.label : entry.trueLabel,
              trueType: piece ? piece.type : entry.trueType,
              displayedLabel: piece ? displayLabelForPiece(piece) : entry.fakeLabel
            };
          })
        };
      }

      function clearPieceNameCorruption(reason = "manual") {
        const hadEntries = state.pieceNameCorruption.entries.length > 0;
        state.pieceNameCorruption.level = 0;
        state.pieceNameCorruption.remainingTurns = 0;
        state.pieceNameCorruption.entries = [];
        state.pieceNameCorruption.source = null;
        state.pieceNameCorruption.startedTurn = 0;
        if (state.footrubParallel.active && ["pieceNameCorruption", "dualDebuff"].includes(state.footrubParallel.effectType)) {
          clearFootrubParallelPresentation(`piece-name-${reason}`);
        }
        if (hadEntries && reason !== "silent") {
          setDialogueFromEvent("onPieceNameCorruptionCleared");
          state.lastEvent = "pieceNameCorruptionCleared";
          render();
        }
        return pieceNameCorruptionSnapshot();
      }

      function pieceNameCorruptionResolverEligible(context = {}) {
        if (!gameplayFeatureGateBypassed(context) && !gameplayFeatureEnabled("pieceNameCorruption")) return false;
        if (!gameplayFeatureGateBypassed(context) && !wagerMechanicEligible("pieceNameCorruption")) return false;
        return Boolean(
          !state.gameOver
          && state.pieceNameCorruption.remainingTurns <= 0
          && state.pieceNameCorruption.entries.length === 0
          && state.pieces.some(isCorruptablePiece)
        );
      }

      function applyPieceNameCorruption(level = 1, source = "director") {
        if (!wagerSpendMechanic("pieceNameCorruption")) return false;
        const normalizedLevel = Math.max(1, Math.min(3, Number(level) || 1));
        const targets = chooseCorruptionTargets(normalizedLevel, source);
        const entries = targets.map((piece, index) => ({
          pieceId: piece.id,
          trueType: piece.type,
          trueLabel: piece.label,
          fakeLabel: chooseFakeLabel(piece, index, normalizedLevel),
          startedTurn: currentTurnIndex(),
          level: normalizedLevel
        })).filter((entry) => entry.fakeLabel !== entry.trueLabel);

        state.pieceNameCorruption.level = normalizedLevel;
        state.pieceNameCorruption.remainingTurns = corruptionDurationTurns(normalizedLevel);
        state.pieceNameCorruption.entries = entries;
        state.pieceNameCorruption.source = source;
        state.pieceNameCorruption.startedTurn = currentTurnIndex();
        state.cheatDirector.lastCorruptionTurn = currentTurnIndex();
        recordCheatDirectorHistory({
          turn: currentTurnIndex(),
          type: "pieceNameCorruption",
          level: normalizedLevel,
          source,
          count: entries.length
        });
        const eventName = normalizedLevel >= 3 ? "onPieceNameCorruptionStrong" : "onPieceNameCorruption";
        setDialogueFromEvent(eventName);
        state.lastEvent = "pieceNameCorruption";
        setPhase(normalizedLevel >= 3 ? "dominant_check" : "smug_pressure");
        playChessSound("vision");
        render();
        return pieceNameCorruptionSnapshot();
      }

      function tickPieceNameCorruptionAfterPlayerMove() {
        if (state.pieceNameCorruption.remainingTurns <= 0) return false;
        state.pieceNameCorruption.remainingTurns -= 1;
        if (state.pieceNameCorruption.remainingTurns <= 0) {
          clearPieceNameCorruption("expired");
          return true;
        }
        if (state.footrubParallel.active && ["pieceNameCorruption", "dualDebuff"].includes(state.footrubParallel.effectType)) {
          state.footrubParallel.remainingTurns = state.pieceNameCorruption.remainingTurns;
        }
        return false;
      }

/* release:test-mutators-4 */
/* release:test-mutators-5 */
/* release:test-mutators-6 */
/* release:test-mutators-7 */
      function cheatDirectorSnapshot() {
        return {
          stage: state.cheatDirector.stage,
          enabled: state.cheatDirector.enabled,
          lastCorruptionTurn: state.cheatDirector.lastCorruptionTurn,
          lastTriggeredTurn: state.cheatDirector.lastTriggeredTurn,
          pressure: state.cheatDirector.pressure,
          cooldowns: { ...state.cheatDirector.cooldowns },
          pendingPrelude: state.cheatDirector.pendingPrelude ? { ...state.cheatDirector.pendingPrelude } : null,
          history: state.cheatDirector.history.slice(),
          pieceNameCorruption: pieceNameCorruptionSnapshot()
        };
      }

      function recordCheatDirectorHistory(entry) {
        if (!entry) return null;
        state.cheatDirector.history.push(entry);
        if (state.cheatDirector.history.length > CHEAT_DIRECTOR_HISTORY_LIMIT) {
          state.cheatDirector.history.splice(0, state.cheatDirector.history.length - CHEAT_DIRECTOR_HISTORY_LIMIT);
        }
        return entry;
      }

      function recordCheatDirectorEvent(type, detail = {}) {
        return recordCheatDirectorHistory({
          turn: currentTurnIndex(),
          type,
          ...detail
        });
      }

      function updateCheatDirectorPressure(context = {}, stage = state.cheatDirector.stage, previousStage = state.cheatDirector.stage) {
        let delta = Math.max(0, stage - previousStage);
        if (context.blackThreat) delta += 2;
        if (context.captured && context.captured.value >= 45) delta += 2;
        if (context.source === "playerLowTime") delta += 3;
        if (context.source === "choice") delta += 1;
        if (context.choicePressure) delta += context.choicePressure;
        state.cheatDirector.pressure = Math.max(0, Math.min(12, state.cheatDirector.pressure + delta));
        return state.cheatDirector.pressure;
      }

      function adjustCheatDirectorPressure(amount = 0, reason = "manual") {
        const before = state.cheatDirector.pressure;
        state.cheatDirector.pressure = Math.max(0, Math.min(12, state.cheatDirector.pressure + Number(amount || 0)));
        recordCheatDirectorEvent("pressureAdjusted", {
          before,
          after: state.cheatDirector.pressure,
          amount: Number(amount || 0),
          reason
        });
        return state.cheatDirector.pressure;
      }

      function setCheatDirectorCooldown(ruleId, turns = 1) {
        if (!ruleId) return false;
        state.cheatDirector.cooldowns[ruleId] = Math.max(
          state.cheatDirector.cooldowns[ruleId] || 0,
          currentTurnIndex() + Math.max(1, Number(turns) || 1)
        );
        return true;
      }

      function currentCheatDirectorStage(context = {}) {
        let stage = state.cheatDirector.stage;
        const diff = material(RED) - material(BLACK);
        if (state.reversalStage >= 1 || state.falseHope >= 1 || context.captured && context.captured.value >= 40) stage = Math.max(stage, 1);
        if (diff >= 70 || context.blackThreat || state.reversalStage >= 3) stage = Math.max(stage, 2);
        if (state.cheatUnlocked || context.source === "playerLowTime" || state.reversalStage >= FALSE_HOPE_TAKEOVER_STAGE) stage = Math.max(stage, 3);
        state.cheatDirector.stage = Math.max(state.cheatDirector.stage, stage);
        return state.cheatDirector.stage;
      }

      function canAutoCorruptPieceNames(level, context = {}) {
        if ((!state.cheatDirector.enabled && !gameplayFeatureGateBypassed(context)) || state.gameOver) return false;
        if (state.pieceNameCorruption.entries.length && state.pieceNameCorruption.level >= level) return false;
        return currentTurnIndex() - state.cheatDirector.lastCorruptionTurn >= 3;
      }

      function cheatDirectorChoiceContext(eventDef, rule, context = {}) {
        return {
          ...context,
          source: eventDef ? eventDef.source : "cheat",
          directorRule: rule ? rule.id : "",
          force: gameplayFeatureGateBypassed(context)
        };
      }

      function isCheatDirectorRuleReady(rule, context = {}, stage = state.cheatDirector.stage) {
        if (!rule || stage < rule.minStage || state.cheatDirector.pressure < rule.minPressure) return false;
        if (!cheatDirectorRuleFeatureEnabled(rule, context)) return false;
        if (state.cheatDirector.pendingPrelude) return false;
        if (currentTurnIndex() < (state.cheatDirector.cooldowns[rule.id] || 0)) return false;
        if (rule.once && state.cheatDirector.history.some((entry) => entry.type === "ruleExecuted" && entry.ruleId === rule.id)) return false;
        if (rule.action === "switchChess") return canRunLegacySwitchChess() && Boolean(findSwitchChessTargets());
        if (rule.action === "visionDebuff") return state.visionDebuffLevel <= 0;
        if (rule.action === "pieceNameCorruption") {
          const level = stage >= 3 ? Math.max(rule.level, 3) : rule.level;
          return canAutoCorruptPieceNames(level, context);
        }
        if (rule.action === "choiceEvent") {
          if (state.turn !== RED) return false;
          const eventDef = CHOICE_EVENTS.find((event) => event.id === rule.eventId);
          return canOpenChoiceEvent(eventDef, cheatDirectorChoiceContext(eventDef, rule, context));
        }
        if (rule.action === "pressureShift") return state.aiPressureLevel < rule.level;
        return false;
      }

      function compareCheatDirectorRules(a, b) {
        return b.minPressure - a.minPressure
          || b.minStage - a.minStage
          || (b.priority || 0) - (a.priority || 0);
      }

      function chooseCheatDirectorRule(context = {}, stage = state.cheatDirector.stage) {
        return CHEAT_DIRECTOR_RULES
          .filter((rule) => isCheatDirectorRuleReady(rule, context, stage))
          .sort(compareCheatDirectorRules)[0] || null;
      }

      function executeCheatDirectorRule(rule, context = {}, stage = state.cheatDirector.stage) {
        if (!rule) return false;


        let ok = false;
        if (rule.action === "switchChess") {
          ok = performSwitchChessCheat({ source: rule.id });
        } else if (rule.action === "visionDebuff") {
          applyVisionDebuff(1, rule.turns || 2);
          ok = true;
        } else if (rule.action === "pieceNameCorruption") {
          const level = stage >= 3 ? Math.max(rule.level, 3) : rule.level;
          ok = Boolean(applyPieceNameCorruption(level, context.source || rule.id));
        } else if (rule.action === "choiceEvent") {
          const eventDef = CHOICE_EVENTS.find((event) => event.id === rule.eventId);
          ok = openChoiceEvent(eventDef, cheatDirectorChoiceContext(eventDef, rule, context));
        } else if (rule.action === "pressureShift") {
          setAIPressure(Math.max(state.aiPressureLevel, rule.level || state.aiPressureLevel));
          switchBGM("pressure");
          ok = true;
        }

        if (ok) {
          state.cheatDirector.lastTriggeredTurn = currentTurnIndex();
          state.cheatDirector.cooldowns[rule.id] = currentTurnIndex() + rule.cooldownTurns;
          state.cheatDirector.pressure = Math.max(0, state.cheatDirector.pressure - 2);
          recordCheatDirectorEvent("ruleExecuted", {
            ruleId: rule.id,
            action: rule.action,
            source: context.source || "director",
            remainingPressure: state.cheatDirector.pressure
          });
        } else {
          recordCheatDirectorEvent("ruleSkipped", {
            ruleId: rule.id,
            action: rule.action,
            source: context.source || "director"
          });
        }
        state.cheatDirector.pendingPrelude = null;
        if (ok && rule.action !== "choiceEvent") render();
        return ok;
      }

      function maybeRunCheatDirector(context = {}) {
        const bypassFeatureGate = gameplayFeatureGateBypassed(context);
        if (!gameplayFeatureEnabled("cheatDirector") && !bypassFeatureGate) return false;
        if (!state.cheatDirector.enabled && !bypassFeatureGate) return false;
        if (state.gameOver || interactionBlocked()) return false;
        const previousStage = state.cheatDirector.stage;
        const stage = currentCheatDirectorStage(context);
        updateCheatDirectorPressure(context, stage, previousStage);
        const rule = chooseCheatDirectorRule(context, stage);
        if (!rule) return false;
        return executeCheatDirectorRule(rule, context, stage);
      }

      function cheatDirectorActionLabel(action) {
        const labels = {
          choiceEvent: "選項陷阱",
          switchChess: "偷換棋",
          pieceNameCorruption: "棋名污染",
          visionDebuff: "視野干擾",
          pressureShift: "升高棋力"
        };
        return labels[action] || action || "未知";
      }

      function cheatDirectorRuleName(rule) {
        if (!rule) return "無";
        return `${cheatDirectorActionLabel(rule.action)} / ${rule.id}`;
      }

      function cheatDirectorCooldownRemaining(ruleId) {
        return Math.max(0, (state.cheatDirector.cooldowns[ruleId] || 0) - currentTurnIndex());
      }

      function nextCheatDirectorRulePreview(context = {}) {
        const stage = state.cheatDirector.stage;
        const rule = CHEAT_DIRECTOR_RULES
          .filter((candidate) => isCheatDirectorRuleReady(candidate, context, stage))
          .sort(compareCheatDirectorRules)[0] || null;
        if (!rule) return null;
        return {
          id: rule.id,
          action: rule.action,
          label: cheatDirectorRuleName(rule),
          minStage: rule.minStage,
          minPressure: rule.minPressure,
          cooldown: cheatDirectorCooldownRemaining(rule.id)
        };
      }

      function cheatDirectorHistoryLine(entry) {
        if (!entry) return "";
        if (entry.type === "ruleExecuted") return `${cheatDirectorActionLabel(entry.action)} 成立`;
        if (entry.type === "ruleSkipped") return `${cheatDirectorActionLabel(entry.action)} 跳過`;
        if (entry.type === "pressureAdjusted") return `壓迫 ${entry.before}→${entry.after}`;
        if (entry.type === "stageAdjusted") return `階段 ${entry.before}→${entry.after}`;
        if (entry.type === "cooldownsCleared") return "冷卻清除";
        if (entry.type === "prelude") return `預告 ${cheatDirectorActionLabel(entry.action)}`;
        return entry.type || "事件";
      }

      function qaPanelOpen() {
        return Boolean(els.qaPanel && els.qaPanel.classList.contains("open"));
      }

      function renderCheatDirectorDebug() {
        if (!qaPanelOpen()) return;
        qaPanel.refreshStatus();
        if (!els.cheatDirectorDebug) return;
        if (!gameplayFeatureEnabled("cheatDirector")) return;
        const snapshot = cheatDirectorSnapshot();
        const pressurePercent = Math.round(snapshot.pressure / 12 * 100);
        const next = nextCheatDirectorRulePreview({ source: "debugPreview" });
        const cooldownText = CHEAT_DIRECTOR_RULES
          .map((rule) => {
            const remaining = cheatDirectorCooldownRemaining(rule.id);
            return remaining > 0 ? `${cheatDirectorActionLabel(rule.action)} ${remaining}` : null;
          })
          .filter(Boolean)
          .join(" / ") || "無";
        const history = snapshot.history.slice(-4).reverse();
        const historyHTML = history.length
          ? history.map((entry) => `
              <div class="cheat-director-history-row">
                <span>T${entry.turn}</span>
                <b>${escapeHTML(cheatDirectorHistoryLine(entry))}</b>
              </div>
            `).join("")
          : '<div class="cheat-director-history-empty">尚未觸發。</div>';

        const html = `
          <div class="cheat-director-topline">
            <strong>作弊導演</strong>
            <span class="cheat-director-pill">${snapshot.enabled ? "啟用" : "停用"} / 階段 ${snapshot.stage}</span>
          </div>
          <div class="cheat-director-pressure" style="--pressure:${pressurePercent}%"></div>
          <div class="cheat-director-grid">
            <div class="cheat-director-kv"><span>壓迫</span><b>${snapshot.pressure}/12</b></div>
            <div class="cheat-director-kv"><span>棋力</span><b>Lv.${state.aiPressureLevel}</b></div>
            <div class="cheat-director-kv"><span>冷卻</span><b>${escapeHTML(cooldownText)}</b></div>
            <div class="cheat-director-kv"><span>上次</span><b>${snapshot.lastTriggeredTurn >= 0 ? `T${snapshot.lastTriggeredTurn}` : "無"}</b></div>
          </div>
          <div class="cheat-director-next">
            <span>下一條</span>
            <b>${next ? escapeHTML(next.label) : "暫無可用規則"}</b>
          </div>
          <div class="cheat-director-history">
            <div class="cheat-director-history-title">最近紀錄</div>
            ${historyHTML}
          </div>
        `;
        setHTMLIfChanged(els.cheatDirectorDebug, html, "cheatDirectorDebugHTML");
      }

/* release:test-mutators-8 */
/* release:test-mutators-9 */
      function clearCheatDirectorCooldowns() {
        state.cheatDirector.cooldowns = {};
        recordCheatDirectorEvent("cooldownsCleared", { source: "qa" });
        renderCheatDirectorDebug();
        return cheatDirectorSnapshot();
      }

/* release:test-mutators-10 */
      function temptationTargetSnapshot() {
        return {
          active: state.temptationTarget.active,
          x: state.temptationTarget.x,
          y: state.temptationTarget.y,
          whisper: state.temptationTarget.whisper,
          remainingTurns: state.temptationTarget.remainingTurns,
          source: state.temptationTarget.source,
          startedTurn: state.temptationTarget.startedTurn,
          accepted: state.temptationTarget.accepted,
          fulfilled: state.temptationTarget.fulfilled
        };
      }

      function chooseTemptationTargetSquare() {
        const moves = legalMovesForSide(RED)
          .filter(({ move }) => !move.captureId)
          .sort((a, b) => {
            const centerA = Math.abs(4 - a.move.x) + Math.abs(5 - a.move.y);
            const centerB = Math.abs(4 - b.move.x) + Math.abs(5 - b.move.y);
            if (centerA !== centerB) return centerA - centerB;
            return a.piece.id.localeCompare(b.piece.id);
          });
        const fallback = legalMovesForSide(RED).sort((a, b) => a.piece.id.localeCompare(b.piece.id));
        const picked = moves[0] || fallback[0] || null;
        return picked ? { x: picked.move.x, y: picked.move.y, pieceId: picked.piece.id } : null;
      }

      function clearTemptationTarget(reason = "manual") {
        const wasActive = state.temptationTarget.active;
        state.temptationTarget.active = false;
        state.temptationTarget.x = null;
        state.temptationTarget.y = null;
        state.temptationTarget.whisper = "";
        state.temptationTarget.remainingTurns = 0;
        state.temptationTarget.source = null;
        state.temptationTarget.startedTurn = 0;
        state.temptationTarget.accepted = false;
        state.temptationTarget.fulfilled = false;
        if (wasActive && reason === "manual") {
          state.lastEvent = "temptationTargetCleared";
          render();
        }
        return temptationTargetSnapshot();
      }

      function clearContractResult() {
        if (state.contractResult.timer) {
          window.clearTimeout(state.contractResult.timer);
          state.contractResult.timer = null;
        }
        state.contractResult.active = false;
        state.contractResult.label = "";
        state.contractResult.detail = "";
        state.contractResult.labelKey = "";
        state.contractResult.detailKey = "";
        state.contractResult.kind = "";
        state.contractResult.startedAt = 0;
      }

      function cheatDeclarationText(kind, line = "") {
        const presets = {
          switch: {
            label: t("cheat.switch.label"),
            line: t("cheat.switch.line"),
            detail: t("cheat.switch.detail")
          },
          revive: {
            label: t("cheat.revive.label"),
            line: t("cheat.revive.line"),
            detail: t("cheat.revive.detail")
          },
          time: {
            label: t("cheat.time.label"),
            line: t("cheat.time.line"),
            detail: t("cheat.time.detail")
          },
          director: {
            label: t("cheat.director.label"),
            line: t("cheat.director.line"),
            detail: t("cheat.director.detail")
          }
        };
        const preset = presets[kind] || presets.director;
        return {
          label: preset.label,
          line: line || preset.line,
          detail: preset.detail
        };
      }

      function clearCheatDeclaration(renderAfterClear = false) {
        if (state.cheatDeclaration.timer) {
          window.clearTimeout(state.cheatDeclaration.timer);
          state.cheatDeclaration.timer = null;
        }
        state.cheatDeclaration.active = false;
        state.cheatDeclaration.kind = "";
        state.cheatDeclaration.label = "";
        state.cheatDeclaration.line = "";
        state.cheatDeclaration.lineOverride = "";
        state.cheatDeclaration.detail = "";
        state.cheatDeclaration.startedAt = 0;
        if (renderAfterClear) render();
      }

      function showCheatDeclaration(kind = "director", line = "") {
        clearCheatDeclaration(false);
        const text = cheatDeclarationText(kind, line);
        state.cheatDeclaration.active = true;
        state.cheatDeclaration.kind = kind;
        state.cheatDeclaration.label = text.label;
        state.cheatDeclaration.line = text.line;
        state.cheatDeclaration.lineOverride = line;
        state.cheatDeclaration.detail = text.detail;
        state.cheatDeclaration.startedAt = Date.now();
        state.cheatDeclaration.timer = window.setTimeout(() => {
          clearCheatDeclaration(true);
        }, CHEAT_DECLARATION_MS);
        setDialogueLine(text.line, "cheatDeclaration");
        state.lastEvent = `cheatDeclaration:${kind}`;
        playChessSound("contract");
        return { ...state.cheatDeclaration, timer: null };
      }

      function showContractResult(label, detail = "", kind = "contract", translation = {}) {
        clearContractResult();
        state.contractResult.active = true;
        state.contractResult.label = label;
        state.contractResult.detail = detail;
        state.contractResult.labelKey = String(translation.labelKey || "");
        state.contractResult.detailKey = String(translation.detailKey || "");
        state.contractResult.kind = kind;
        state.contractResult.startedAt = Date.now();
        const startedAt = state.contractResult.startedAt;
        state.contractResult.timer = window.setTimeout(() => {
          if (state.contractResult.startedAt === startedAt) {
            clearContractResult();
            render();
          }
        }, CONTRACT_RESULT_MS);
        render();
        return true;
      }

      function applyTemptationTarget(target = null, options = {}) {
        if (state.gameOver) return temptationTargetSnapshot();
        const picked = target && Number.isInteger(target.x) && Number.isInteger(target.y)
          ? target
          : chooseTemptationTargetSquare();
        if (!picked) return temptationTargetSnapshot();
        const whisperIndex = Math.abs((picked.x * 3 + picked.y + currentTurnIndex()) % TEMPTATION_WHISPER_POOL.length);
        state.temptationTarget.active = true;
        state.temptationTarget.x = Math.max(0, Math.min(COLS - 1, picked.x));
        state.temptationTarget.y = Math.max(0, Math.min(ROWS - 1, picked.y));
        state.temptationTarget.whisper = options.whisper || TEMPTATION_WHISPER_POOL[whisperIndex];
        state.temptationTarget.remainingTurns = Math.max(1, Number(options.turns) || 2);
        state.temptationTarget.source = options.source || "debug";
        state.temptationTarget.startedTurn = currentTurnIndex();
        state.temptationTarget.accepted = Boolean(options.accepted);
        state.temptationTarget.fulfilled = false;
        state.lastEvent = "temptationTarget";
        recordCheatLog({
          type: "temptationTarget",
          x: state.temptationTarget.x,
          y: state.temptationTarget.y,
          whisper: state.temptationTarget.whisper,
          source: state.temptationTarget.source,
          turn: currentTurnIndex()
        });
        playChessSound("cheat");
        render();
        return temptationTargetSnapshot();
      }

      function tickTemptationTargetAfterPlayerMove() {
        if (!state.temptationTarget.active) return false;
        state.temptationTarget.remainingTurns -= 1;
        if (state.temptationTarget.remainingTurns <= 0) {
          clearTemptationTarget("expired");
          return true;
        }
        return false;
      }

/* release:test-mutators-11 */
/* release:test-mutators-12 */
      function resolveTemptationMoveResult(move) {
        if (!state.temptationTarget.active || !state.temptationTarget.accepted || state.temptationTarget.fulfilled) return false;
        const hit = move && move.x === state.temptationTarget.x && move.y === state.temptationTarget.y;
        if (hit) {
          state.temptationTarget.fulfilled = true;
          state.choice.flags.temptationFulfilled = true;
          adjustCheatDirectorPressure(2, "temptationFulfilled");
          recordCheatLog({
            type: "temptationFulfilled",
            x: state.temptationTarget.x,
            y: state.temptationTarget.y,
            turn: currentTurnIndex()
          });
          state.lastEvent = "temptationFulfilled";
          clearTemptationTarget("fulfilled");
          return true;
        }
        state.choice.flags.temptationIgnored = true;
        recordCheatLog({
          type: "temptationIgnored",
          x: state.temptationTarget.x,
          y: state.temptationTarget.y,
          turn: currentTurnIndex()
        });
        clearTemptationTarget("ignored");
        return false;
      }

      const gameClock = window.ChessGameClock.createController({
        getState: () => state,
        elements: { clockRed: els.clockRed, clockBlack: els.clockBlack, clockRedTime: els.clockRedTime, clockBlackTime: els.clockBlackTime, clockStrip: els.clockStrip, timeCheatMarker: els.timeCheatMarker, hostPanel: els.hostPanel, boardPanel: els.boardPanel },
        environment: {
          now: () => performance.now(), wallNow: () => Date.now(),
          setInterval: (callback, delay) => window.setInterval(callback, delay), clearInterval: (handle) => window.clearInterval(handle),
          setTimeout: (callback, delay) => window.setTimeout(callback, delay), clearTimeout: (handle) => window.clearTimeout(handle),
          visibilityState: () => document.visibilityState
        },
        lifecycle: {
          interactionBlocked, idleActive: () => gameLifecycle.isIdleActive(), stopIdle: stopIdleTimer, startIdle: startIdleTimer,
          cancelAIWarmup, clearFalseOpeningTimer
        },
        effects: {
          featureEnabled: gameplayFeatureEnabled, translate: t,
          onPlayerLowTime: () => { setDialogueFromEvent("onPlayerLowTime"); setPhase("smug_pressure"); renderDialogue(); renderStatus(); maybeRunCheatDirector({ source: "playerLowTime" }); playChessSound("check"); },
          onAILowTime: () => { setDialogueFromEvent("onAILowTime"); setPhase("dominant_taunt"); renderDialogue(); renderStatus(); playChessSound("ui"); },
          onClockTimeout: (side) => handleClockTimeout(side),
          onSurrender: (source) => handlePlayerSurrender(source),
          currentTurnIndex, recordTimeCheat: (entry) => recordTimeCheatLog(entry),
          announceTimeCheat: () => { setDialogueFromEvent("onAITimeCheat"); setPhase("smug_pressure"); showCheatDeclaration("time"); },
          presentTimeCheat: () => { switchBGM("pressure"); playChessSound("cheat"); render(); },
          renderAll: () => render(),
          onClockRender: snapshot => {
            if (snapshot.pausedReason || state.gameOver) underTableSoundController?.stopUnderTableSound();
            portraitClock?.sync(snapshot);
          }
        },
        dom: { toggleClass: toggleClassIfChanged, setAttribute: setAttributeIfChanged, removeAttribute: removeAttributeIfPresent, setText: setTextIfChanged },
        config: { redSide: RED, blackSide: BLACK, tickIntervalMs: 250, surrenderHoldMs: SURRENDER_HOLD_MS, timeCheatAnimationMs: 1400, aiTimeCheatRestoreMs: AI_TIME_CHEAT_RESTORE_MS, unfairExchangeCompensationMs: UNFAIR_EXCHANGE_COMPENSATION_MS }
      });

      function clockNow() { return gameClock.clock.now(); }

      function formatClockMs(ms) { return window.ChessGameClock.formatClockMs(ms); }

      function clockStatusClass(ms) { return window.ChessGameClock.clockStatusClass(ms); }

      function clockSnapshot() { return gameClock.clock.snapshot(); }

      function clockPressureAtmosphereActive() { return gameClock.clock.pressureAtmosphereActive(); }

      function applyClockPressureAtmosphere() { return gameClock.clock.applyPressureAtmosphere(); }

      function isClockPaused() { return gameClock.clock.isPaused(); }

      function renderClock() { return gameClock.clock.render(); }

      function applyUnfairExchangeCompensation() { return gameClock.clock.applyUnfairExchangeCompensation(); }



      function tickClock(now = clockNow()) { return gameClock.clock.tick(now); }

      function clockTickIntervalMs() { return gameClock.clock.tickIntervalMs(); }

      function startClockLoop() { return gameClock.clock.start(); }

      function stopClockLoop() { return gameClock.clock.stop(); }

      function setClockPaused(reason) {
        underTableSoundController?.stopUnderTableSound();
        return gameClock.clock.pause(reason);
      }

      function resumeClockFromPause(reason) { return gameClock.clock.resume(reason); }

      function addClockIncrement(side) { return gameClock.clock.addIncrement(side); }

      function switchClockTo(side) { return gameClock.clock.switchTo(side); }

      function resetClockState() { return gameClock.clock.reset(); }

      function setClockEnabled(enabled) { return gameClock.clock.setEnabled(enabled); }

      function setClockTime(side, seconds) { return gameClock.clock.setTime(side, seconds); }

/* release:test-tick-0 */
      function aiIsDisadvantaged(board = state.pieces) {
        return analyzeAdvantageReversal(board).playerWinning;
      }

      function syncAIThinkingEligibility(analysis = analyzeAdvantageReversal()) {
        setAttributeIfChanged(els.hostess, "data-ai-thinking-eligible", analysis.playerWinning ? "1" : "0");
        setAttributeIfChanged(els.hostess, "data-ai-thinking-score", String(analysis.blackScore));
        setAttributeIfChanged(els.hostess, "data-ai-thinking-material-lead", String(analysis.materialLead));
        return analysis;
      }

      function aiBaselineMoveDelayMs() {
        if (!state.clock.enabled) return 340;
        if (state.clock.blackMs <= 10000) return state.cheatUnlocked ? 120 : 220;
        if (state.aiPressureLevel >= 4) return 260;
        return 420 + Math.max(0, 4 - state.aiPressureLevel) * 80;
      }

      function aiMoveDelayMs(rng = Math.random, board = state.pieces) {
        if (!aiIsDisadvantaged(board)) return aiBaselineMoveDelayMs();
        const rawSample = Number(typeof rng === "function" ? rng() : Math.random());
        const sample = Number.isFinite(rawSample) ? Math.max(0, Math.min(0.999999, rawSample)) : 0;
        return Math.round(AI_THINKING_MIN_MS + sample * (AI_THINKING_MAX_MS - AI_THINKING_MIN_MS));
      }

      function handleClockTimeout(side) {
        if (state.gameOver) return false;
        if (side === RED) return handlePlayerTimeout();
        return handleAITimeout();
      }

      function clearPlayerLossDebuffs(reason = "loss") { return gameFlow.clearPlayerLossDebuffs(reason); }

      function clearPlayerWinEffects(reason = "win") { return gameFlow.clearPlayerWinEffects(reason); }

      function handlePlayerTimeout() { return gameFlow.handlePlayerTimeout(); }

      function clearTimeCheatAnimationTimer() { return gameClock.timeCheat.clearAnimationTimer(); }

      function showTimeCheatAnimation(source = "timeout", detail = {}) { return gameClock.timeCheat.showAnimation(source, detail); }

      function aiTimeCheatTargetMs(source = "timeout") { return gameClock.timeCheat.targetMs(source); }

      function performAITimeCheatSave(source = "timeout") {
        if (wagerContext?.tier.finalDefeatAfterAI && !state.timeCheat.aiSaveUsed
          && !(wagerContext.uses.aiTimeCheat || 0)) {
          const saved = gameClock.timeCheat.performSave(source);
          if (saved) wagerContext.uses.aiTimeCheat = 1;
          return saved;
        }
        if (!wagerSpendMechanic("aiTimeCheat")) return false;
        return gameClock.timeCheat.performSave(source);
      }

      function handleAITimeout() { return gameFlow.handleAITimeout(); }

/* release:test-mutators-13 */
/* release:test-mutators-14 */
/* release:test-mutators-15 */
/* release:test-mutators-16 */
      function clearHostessPulse() {
        return feedbackPresentation.hostessPulse.clear();
      }

      function startHostessPulse(expectedFrame) {
        feedbackPresentation.hostessPulse.start(expectedFrame);
      }

      function pulseHostess() {
        feedbackPresentation.hostessPulse.trigger();
      }

      function clearHostessDamage(resetCount = false) {
        return feedbackPresentation.hostessDamage.clear(resetCount);
      }

      function captureReactionVisualKey(captured) {
        return feedbackPresentation.hostessDamage.visualKey(captured);
      }

      function captureReactionVisualAvailable(key) {
        return feedbackPresentation.hostessDamage.visualAvailable(key);
      }

      function triggerHostessDamage(captured = null) {
        feedbackPresentation.hostessDamage.trigger(captured);
      }

      function handleHostessDamageImageError() {
        return feedbackPresentation.hostessDamage.handleImageError();
      }

      function clearPlayerDamage(resetCount = false) {
        return feedbackPresentation.playerDamage.clear(resetCount);
      }

      function triggerPlayerDamage() {
        feedbackPresentation.playerDamage.trigger();
      }

      const audioController = window.ChessAudio.createController({
        getState: () => state,
        getAmbienceScene: () => {
          const intro = introScene?.snapshot();
          const economy = wagerEconomy?.snapshot();
          const presentation = wagerPresentation?.snapshot();
          return {
            inside: titleStarted && !titleActive && (!intro?.active || intro.index >= 1),
            isolated: Boolean(presentation?.declaration?.visible || economy?.ending),
            duck: Boolean(state.underTableView.open || accusationAudio?.snapshot().active),
            // Narrative clock holds are occupied room scenes, not a user pause.
            paused: Boolean(state.clock.pausedReason && !["wager", "gameOver", "inputLock", "choice", "contentEvent",
              "advantageReversalScene", "fatalBlunderScene", "cumCutin", "accusation", "bridgeReview"].includes(state.clock.pausedReason)),
            movePending: Boolean(state.selectedId || (!state.gameOver && state.turn === BLACK))
          };
        },
        environment: {
          now: () => Date.now(),
          performanceNow: () => performance.now(),
          requestFrame: (callback) => window.requestAnimationFrame(callback),
          cancelFrame: (handle) => window.cancelAnimationFrame(handle),
          setTimeout: (callback, delayMs) => window.setTimeout(callback, delayMs),
          clearTimeout: (handle) => window.clearTimeout(handle),
          getAudioContextConstructor: () => window.AudioContext || window.webkitAudioContext,
          createAudioAsset: (src) => typeof window.Audio === "function" ? new window.Audio(src) : null,
          createBGMElement: () => document.createElement("audio"),
          visibilityState: () => document.visibilityState
        },
        elements: {
          soundToggle: els.soundToggle,
          bgmToggle: els.bgmToggle,
          soundVolume: els.soundVolume
        },
        view: {
          translate: t,
          toggleClass: toggleClassIfChanged,
          setText: setTextIfChanged,
          setAttribute: setAttributeIfChanged
        },
        refreshAccusationAudio: () => { if (accusationAudio) accusationAudio.refresh(); }
      });

      underTableSoundController = audioController;

      // Capture gestures on loading overlays, inert content and QA controls; keep retries.
      document.addEventListener("pointerdown", unlockSoundContext, { capture: true });
      document.addEventListener("keydown", unlockSoundContext, { capture: true });
      document.addEventListener("pointerdown", () => audioController.holdAmbience(), { capture: true });
      document.addEventListener("keydown", () => audioController.holdAmbience(), { capture: true });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState !== "hidden") startBGM();
      });

      function soundPriorityProfile(kind) { return audioController.soundPriorityProfile(kind); }
      function resetSoundPriority() { return audioController.resetSoundPriority(); }
      function shouldEmitChessSound(kind, now = Date.now()) { return audioController.shouldEmitChessSound(kind, now); }
      function cancelBGMDuckFrame() { return audioController.cancelBGMDuckFrame(); }
      function animateBGMDuck(target, durationMs) { return audioController.animateBGMDuck(target, durationMs); }
      function releaseBGMDuck() { return audioController.releaseBGMDuck(); }
      function beginBGMDuck(kind, now = Date.now()) { return audioController.beginBGMDuck(kind, now); }
      function clearBGMDuck() { return audioController.clearBGMDuck(); }
      function clearAudioMixState() { return audioController.clearAudioMixState(); }
      function renderSoundControls() { return audioController.renderSoundControls(); }
      function releaseAudioElement(audio) { return audioController.releaseAudioElement(audio); }
      function releaseSoundAssetPools() { return audioController.releaseSoundAssetPools(); }
      function setSoundEnabled(enabled) { return audioController.setSoundEnabled(enabled); }
      function setSoundVolume(value) { return audioController.setSoundVolume(value); }
      function applyAccusationBGMRate(audio) { return audioController.applyAccusationBGMRate(audio); }
      function updateBGMVolume() { return audioController.updateBGMVolume(); }
      function ensureBGM() { return audioController.ensureBGM(); }
      function switchBGM(track) { return audioController.switchBGM(track); }
      function startBGM() { return audioController.startBGM(); }
      function pauseBGM(options = {}) { return audioController.pauseBGM(options); }
      function toggleBGM() { return audioController.toggleBGM(); }
      function ensureSoundContext() { return audioController.ensureSoundContext(); }
      function shouldUnlockSoundContext() { return audioController.shouldUnlockSoundContext(); }
      function unlockSoundContext() { return audioController.unlockSoundContext(); }
      function playClickLayer(ctx, startTime, frequency, duration, gainValue, filterFrequency) { return audioController.playClickLayer(ctx, startTime, frequency, duration, gainValue, filterFrequency); }
      function soundAssetKind(kind) { return audioController.soundAssetKind(kind); }
      function releaseSoundAssetKind(assetKind) { return audioController.releaseSoundAssetKind(assetKind); }
      function persistentAudioAssetFailure(error, audio = null) { return audioController.persistentAudioAssetFailure(error, audio); }
      function markSoundAssetFailed(assetKind) { return audioController.markSoundAssetFailed(assetKind); }
      function audioAssetInstance(assetKind) { return audioController.audioAssetInstance(assetKind); }
      function playAudioAssetSound(kind, onFailure = null) { return audioController.playAudioAssetSound(kind, onFailure); }
      function suspendSoundContextForVisibility() { return audioController.suspendSoundContextForVisibility(); }
      function resumeSoundContextAfterVisibility() { return audioController.resumeSoundContextAfterVisibility(); }
      function playChessSound(kind = "move", details) { return audioController.playChessSound(kind, details); }
      // Sample pools: a pooled stroke sound plays one random member, never the same one twice in a row.
      const SERVICE_STROKE_SOUND_POOLS = Object.freeze({
        serviceWet: Object.freeze(Array.from({ length: 14 }, (_, index) => "serviceWet" + (index + 1))),
        serviceSlap: Object.freeze(Array.from({ length: 5 }, (_, index) => "serviceSlap" + (index + 1))),
        // Every release (the service climax and each spurt of a board shot) is a wet squish.
        serviceCum: Object.freeze(Array.from({ length: 6 }, (_, index) => "serviceSquish" + (index + 1)))
      });
      const lastServiceStrokePick = Object.create(null);
      function pickServiceStrokeSound(kind) {
        const pool = SERVICE_STROKE_SOUND_POOLS[kind];
        if (!pool) return kind;
        let index = Math.floor(Math.random() * pool.length);
        if (pool.length > 1 && index === lastServiceStrokePick[kind]) index = (index + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
        lastServiceStrokePick[kind] = index;
        return pool[index];
      }

      function clearScreenFeedback() {
        return feedbackPresentation.screen.clear();
      }

      function triggerScreenFeedback(cue, durationMs = SCREEN_FEEDBACK_MS) {
        return feedbackPresentation.screen.trigger(cue, durationMs);
      }

      function triggerSeductionPeekFeedback(options = {}) {
        return parallelPresentationController.triggerPeekFeedback(options);
      }

      function isPlainContentObject(value) {
        return window.ChessContentEvents.isPlainObject(value);
      }

      function contentObjectHasOnlyKeys(value, allowedKeys) {
        return window.ChessContentEvents.hasOnlyKeys(value, allowedKeys);
      }

      function contentValueHasExecutable(value, seen = new Set()) {
        return window.ChessContentEvents.containsExecutable(value, seen);
      }

      function validLocalizedContentText(value, maxLength = 600) {
        return contentEventValidator.validLocalizedText(value, maxLength);
      }

      function safeContentAssetPath(src) {
        return window.ChessContentEvents.safeAssetPath(src);
      }

      function validateContentEventResult(result) {
        return contentEventValidator.validateResult(result);
      }

      function validateContentEventBeat(beat, beatIndex = 0, beatCount = CONTENT_EVENT_MAX_BEATS) {
        return contentEventValidator.validateBeat(beat, beatIndex, beatCount);
      }

      function validateContentEventWhen(when) {
        return contentEventValidator.validateWhen(when);
      }

      function validateContentEventDefinition(event, packId) {
        return contentEventValidator.validateDefinition(event, packId);
      }

      function initializeContentEventRuntime() {
        return contentEventController.initialize();
      }

      function setContentPackEnabled(packId, enabled) {
        return contentEventController.setPackEnabled(packId, enabled);
      }

      function contentEventRatingAllowed(event) {
        return contentEventController.ratingAllowed(event);
      }

      function contentEventWindowAvailable(event, options = {}) {
        return contentEventController.windowAvailable(event, options);
      }

      function contentEventConditionsMet(event) {
        return contentEventController.conditionsMet(event);
      }

      function contentEventEligible(event, options = {}) {
        if (!wagerContentAllowed(event) || !hasRequiredContentArt(event)) return false;
        // The existing dual-effect scene can stack two readability penalties;
        // wager matches retain one active penalty at a time.
        if (wagerContext && event?.id === "slice10.shoesniff-max") return false;
        return contentEventController.eligible(event, options);
      }

      function hasRequiredContentArt(event) {
        return event?.id !== STROKE_EVENT_ID || state.footrubParallel.strokeStillAvailable;
      }

      function clearContentEventTimer() {
        return contentEventController.clearTimer();
      }

      function recordContentEventHistory(entry) {
        return contentEventController.recordHistory(entry);
      }

      function contentEventById(eventId) {
        return contentEventController.byId(eventId);
      }
      function footrubParallelSnapshot() {
        return parallelPresentationController.snapshot();
      }

      function footrubParallelEventRunning() {
        return parallelPresentationController.eventRunning();
      }

      function underTableViewSnapshot() {
        return parallelPresentationController.snapshotUnderTable();
      }

      function underTablePeekScene(sceneId = state.underTableView.sceneId) {
        return parallelPresentationController.peekScene(sceneId);
      }

      function underTablePeekSceneAssetAvailable(sceneId) {
        return parallelPresentationController.sceneAssetAvailable(sceneId);
      }

      function underTablePeekEligibleSceneIds(value = state.arousal.value) {
        return parallelPresentationController.eligibleSceneIds(value);
      }

      function shuffleUnderTableSceneBag(sceneIds, rng = Math.random) {
        return parallelPresentationController.shuffleSceneBag(sceneIds, rng);
      }

      function recordUnderTableSceneHistory(sceneId, reason) {
        return parallelPresentationController.recordSceneHistory(sceneId, reason);
      }

      function setUnderTablePeekScene(sceneId, options = {}) {
        return parallelPresentationController.setPeekScene(sceneId, options);
      }

      function rollUnderTablePeekSceneForTurn(options = {}) {
        return parallelPresentationController.rollSceneForTurn(options);
      }

      function underTablePeekSpentThisTurn() {
        return parallelPresentationController.peekSpentThisTurn();
      }

      function underTableMechanicRoutingEnabled(options = {}) {
        return parallelPresentationController.mechanicRoutingEnabled(options);
      }

      function freezeUnderTableMechanicPlan(plan) {
        Object.keys(plan).forEach((key) => {
          if (plan[key] && typeof plan[key] === "object" && !Object.isFrozen(plan[key])) {
            Object.freeze(plan[key]);
          }
        });
        return Object.freeze(plan);
      }

      function prepareUnderTableMechanicPlan(mechanicId, options = {}) {
        const bypassFeatureGate = Boolean(options.bypassFeatureGate);
        if (!EVENT_DIRECTOR_MECHANICS.includes(mechanicId)) return null;
        if (!bypassFeatureGate && !gameplayFeatureEnabled(mechanicId)) return null;
        if (!bypassFeatureGate && !wagerMechanicEligible(mechanicId)) return null;
        if (state.gameOver || state.turn !== RED || !state.underTableView.open) return null;

        if (mechanicId === "switchChess") {
          const targets = findSwitchChessTargets();
          if (!targets) return null;
          return freezeUnderTableMechanicPlan({
            mechanicId,
            blackPieceId: targets.black.id,
            redPieceId: targets.red.id,
            blackPosition: { x: targets.black.x, y: targets.black.y },
            redPosition: { x: targets.red.x, y: targets.red.y },
            benefit: targets.benefit,
            preparedTurn: currentTurnIndex()
          });
        }

        if (mechanicId === "reviveCheat") {
          const piece = chooseReviveCheatPiece();
          const target = chooseReviveCheatTarget();
          if (!piece || !target) return null;
          return freezeUnderTableMechanicPlan({
            mechanicId,
            pieceId: piece.id,
            target: { ...target },
            preparedTurn: currentTurnIndex()
          });
        }

        if (
          mechanicId === "aiTimeCheat"
          && state.clock.enabled
          && state.clock.activeSide === RED
          && !state.clock.pausedReason
          && Number.isFinite(state.clock.blackMs)
        ) {
          return freezeUnderTableMechanicPlan({
            mechanicId,
            beforeBlackMs: state.clock.blackMs,
            restoreMs: AI_TIME_CHEAT_RESTORE_MS,
            preparedTurn: currentTurnIndex()
          });
        }
        return null;
      }

      function underTableMechanicPlans(options = {}) {
        return parallelPresentationController.mechanicPlans(options);
      }

      function underTableMechanicPlanValid(plan) {
        if (!plan || state.gameOver || state.turn !== RED || !state.underTableView.open || document.visibilityState === "hidden") return false;
        if (plan.preparedTurn !== currentTurnIndex()) return false;
        if (plan.mechanicId === "switchChess") {
          const black = getPieceById(plan.blackPieceId);
          const red = getPieceById(plan.redPieceId);
          if (
            !black || !red || !black.alive || !red.alive
            || black.side !== BLACK || red.side !== RED
            || black.type === "general" || red.type === "general"
            || black.x !== plan.blackPosition.x || black.y !== plan.blackPosition.y
            || red.x !== plan.redPosition.x || red.y !== plan.redPosition.y
          ) return false;
          return switchChessBenefitForBlack(black, red) >= SWITCH_CHESS_MIN_BENEFIT;
        }
        if (plan.mechanicId === "reviveCheat") {
          const piece = getPieceById(plan.pieceId);
          return Boolean(
            piece && !piece.alive && piece.side === BLACK && piece.type !== "general"
            && !getPieceAt(plan.target.x, plan.target.y)
          );
        }
        if (plan.mechanicId === "aiTimeCheat") {
          return Boolean(
            state.clock.enabled
            && state.clock.activeSide === RED
            && !state.clock.pausedReason
            && state.clock.blackMs === plan.beforeBlackMs
            && plan.restoreMs === AI_TIME_CHEAT_RESTORE_MS
          );
        }
        return false;
      }

      function commitUnderTableSwitchChessPlan(plan, source) {
        const black = getPieceById(plan.blackPieceId);
        const red = getPieceById(plan.redPieceId);
        const from = { ...plan.blackPosition };
        const to = { ...plan.redPosition };
        clearSelection();
        const animation = createSwitchChessAnimation(black, red, from, to);
        showCheatDeclaration("switch");
        black.x = to.x;
        black.y = to.y;
        red.x = from.x;
        red.y = from.y;
        state.cheat.switchChessUsed = true;
        state.cheat.switchChessCount += 1;
        state.cheat.switchChessAnimation = animation;
        recordCheatLog({
          turn: currentTurnIndex(),
          type: "switchChess",
          source,
          blackPieceId: black.id,
          redPieceId: red.id,
          distance: animation.distance,
          benefit: animation.benefit,
          from,
          to
        });
        state.lastMove = { from, to, actor: "cheat", pieceId: black.id, capturedId: null };
        state.lastEvent = "switchChess";
        scheduleCheatAnimationClear("switchChessAnimation", "switchChessTimer", SWITCH_CHESS_ANIMATION_MS);
        playChessSound("revive");
        render();
        return true;
      }

      function commitUnderTableRevivePlan(plan, source) {
        const piece = getPieceById(plan.pieceId);
        const target = { ...plan.target };
        clearSelection();
        const animation = createReviveCheatAnimation(piece, target);
        showCheatDeclaration("revive");
        piece.alive = true;
        piece.x = target.x;
        piece.y = target.y;
        state.cheat.reviveCheatCount += 1;
        state.cheat.reviveCheatAnimation = animation;
        recordCheatLog({
          turn: currentTurnIndex(),
          type: "reviveCheat",
          source,
          pieceId: piece.id,
          target
        });
        state.lastMove = { from: { x: COLS, y: target.y }, to: target, actor: "cheat", pieceId: piece.id, capturedId: null };
        state.lastEvent = "reviveCheat";
        scheduleCheatAnimationClear("reviveCheatAnimation", "reviveCheatTimer", REVIVE_CHEAT_ANIMATION_MS);
        playChessSound("revive");
        render();
        return true;
      }

      function commitUnderTableTimeCheatPlan(plan, source) {
        const beforeBlackMs = state.clock.blackMs;
        const afterBlackMs = beforeBlackMs + plan.restoreMs;
        recordTimeCheatLog({
          turn: currentTurnIndex(),
          type: "aiTimeCheat",
          source,
          beforeBlackMs,
          afterBlackMs,
          restoredMs: plan.restoreMs
        });
        state.clock.blackMs = afterBlackMs;
        state.lastEvent = "aiTimeCheat";
        showCheatDeclaration("time");
        showTimeCheatAnimation("underTable", {
          beforeBlackMs,
          afterBlackMs,
          restoredMs: plan.restoreMs
        });
        setPhase("smug_pressure");
        switchBGM("pressure");
        playChessSound("cheat");
        render();
        return true;
      }

      function commitUnderTableMechanicPlan(plan, sceneId) {
        const mechanicId = plan && plan.mechanicId;
        const source = `slice7.under-table:${sceneId}`;
        if (!underTableMechanicPlanValid(plan)) {
          recordEventDirectorHistory({ type: "mechanic-cancel", family: "underTable", selectedId: mechanicId || "", reason: "plan-invalid" });
          return { applied: false, mechanicId: mechanicId || "", reason: "plan-invalid" };
        }
        if (wagerContext && mechanicId === "reviveCheat") {
          const next = cloneBoard();
          const revived = next.find(piece => piece.id === plan.pieceId);
          if (!revived) return { applied: false, mechanicId, reason: "wager-safe-response" };
          revived.alive = true; revived.x = plan.target.x; revived.y = plan.target.y;
          if (isGeneralThreatened(RED, next) || !hasLegalMoveForSide(RED, next)) return { applied: false, mechanicId, reason: "wager-safe-response" };
        }
        if (!wagerSpendMechanic(mechanicId)) return { applied: false, mechanicId, reason: "wager-budget" };
        let applied = false;
        if (mechanicId === "switchChess") applied = commitUnderTableSwitchChessPlan(plan, source);
        if (mechanicId === "reviveCheat") applied = commitUnderTableRevivePlan(plan, source);
        if (mechanicId === "aiTimeCheat") applied = commitUnderTableTimeCheatPlan(plan, source);
        recordEventDirectorHistory({
          type: applied ? "mechanic-commit" : "mechanic-cancel",
          family: "underTable",
          selectedId: mechanicId,
          sceneId,
          reason: applied ? "committed" : "resolver-failed"
        });
        return { applied, mechanicId, reason: applied ? "committed" : "resolver-failed" };
      }

      function clearUnderTableShoePeekPulse() {
        return parallelPresentationController.clearShoePeekPulse();
      }

      function triggerUnderTableShoePeekPulse() {
        return parallelPresentationController.triggerShoePeekPulse();
      }

      function peekUnderTableShoes(options = {}) {
        return parallelPresentationController.peek(options);
      }

/* release:test-mutators-17 */
/* release:test-mutators-18 */
/* release:test-mutators-19 */
/* release:test-mutators-20 */
/* release:test-mutators-21 */
/* release:test-mutators-22 */
      function setUnderTableView(open, options = {}) {
        return parallelPresentationController.setView(open, options);
      }

      function toggleUnderTableView(options = {}) {
        return parallelPresentationController.toggleView(options);
      }

      function renderFootrubParallelPresentation() {
        return parallelPresentationController.render();
      }

      function handleUnderTablePeekImageError(kind) {
        return parallelPresentationController.handleImageError(kind);
      }

      function clearFootjobMotionPatternTimer() {
        return parallelPresentationController.clearMotionTimer();
      }

      function advanceFootjobMotionPattern() {
        return parallelPresentationController.advanceMotionPattern();
      }

      function startFootjobMotionPatternTimer() {
        return parallelPresentationController.startMotionTimer();
      }

      function suspendFootjobMotionForVisibility() {
        return parallelPresentationController.suspendMotionForVisibility();
      }

      function resumeFootjobMotionAfterVisibility() {
        return parallelPresentationController.resumeMotionAfterVisibility();
      }

      function clearFootrubParallelPresentation(reason = "complete") {
        return parallelPresentationController.clear(reason);
      }

      function startFootrubParallelContentEvent(event, context = {}) {
        if (event?.id === STROKE_EVENT_ID && !wagerMechanicEligible("pieceNameCorruption")) return false;
        return parallelPresentationController.start(event, context);
      }

      function advantageReversalRequiredAssetsAvailable() {
        return advantagePresentation.requiredAssetsAvailable();
      }

      function clearAdvantageReversalSceneTimers() {
        return advantagePresentation.clearTimers();
      }

      function advantageReversalSceneSnapshot() {
        return advantagePresentation.snapshot();
      }

      function advantageReversalHintKey(phase = state.advantageReversalScene.phase) {
        return advantagePresentation.hintKey(phase);
      }

      function advantageReversalHintCue(phase = state.advantageReversalScene.phase) {
        return advantagePresentation.hintCue(phase);
      }

      function advantageReversalDialogueText(index = 0, fallback = "") {
        return advantagePresentation.dialogueText(index, fallback);
      }

      function renderAdvantageReversalBoardLock() {
        return advantagePresentation.renderBoardLock();
      }

      function renderAdvantageReversalScenePresentation() {
        return advantagePresentation.render();
      }

      function scheduleAdvantageReversalScenePhase(nextPhase, delayMs) {
        return advantagePresentation.schedulePhase(nextPhase, delayMs);
      }

      function commitAdvantageReversalSceneResults() {
        return advantagePresentation.commitResults();
      }

      function enterAdvantageReversalScenePhase(phase) {
        return advantagePresentation.enterPhase(phase);
      }

      function startAdvantageReversalContentEvent(event, context = {}) {
        return advantagePresentation.start(event, context);
      }

      function openAdvantageReversalFloorView() {
        return advantagePresentation.openFloor();
      }

      function closeAdvantageReversalFloorView() {
        return advantagePresentation.closeFloor();
      }

      function triggerAdvantageReversalTrap() {
        return advantagePresentation.triggerTrap();
      }

      function returnFromAdvantageReversalSniff() {
        const finalEndgame = state.advantageReversalScene.plan?.finalEndgame;
        const revealed = advantagePresentation.returnFromSniff();
        if (revealed && finalEndgame) els.board.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
        return revealed;
      }

      function finishAdvantageReversalScene(reason = "player-exit", options = {}) {
        return advantagePresentation.finish(reason, options);
      }

      function handleAdvantageReversalSceneAssetError(assetKey) {
        return advantagePresentation.assetError(assetKey);
      }

/* release:test-mutators-23 */      function startContentEvent(eventOrId, context = {}, options = {}) {
        if (serviceInvitationActive) return false;
        const event = typeof eventOrId === "string" ? contentEventById(eventOrId) : eventOrId;
        if (!wagerContentAllowed(event)) return false;
        return contentEventController.start(eventOrId, context, options);
      }

      function scheduleContentEventAdvance(durationMs, options = {}) {
        return contentEventController.scheduleAdvance(durationMs, options);
      }

      function suspendContentEventForVisibility() {
        return contentEventController.suspend();
      }

      function resumeContentEventFromVisibility() {
        return contentEventController.resume();
      }

      function renderContentEventBeat(viewOptions = {}) {
        return contentEventController.render({
          resumeOffsetMs: Number(viewOptions.resumeFXOffsetMs) || 0
        });
      }

      function advanceContentEvent() {
        return contentEventController.advance();
      }

      function applyContentEventResult(result, options = {}) {
        return contentEventController.applyResult(result, options);
      }

      function commitContentEventResults(event, reason = "complete") {
        return contentEventController.commitResults(event, reason);
      }

      function resolveContentEventChoice(optionId) {
        return contentEventController.resolveChoice(optionId);
      }

      function completeContentEvent(reason = "complete") {
        return contentEventController.complete(reason);
      }

      function skipContentEvent(reason = "skip") {
        return contentEventController.skip(reason);
      }

      function disposeContentEvent(reason = "skip") {
        return contentEventController.dispose(reason);
      }

      function maybeTriggerContentEvent(trigger, context = {}) {
        return contentEventController.maybeTrigger(trigger, context);
      }
/* release:test-mutators-24 */
/* release:test-mutators-25 */
/* release:test-mutators-26 */
/* release:test-mutators-27 */
/* release:test-mutators-28 */
/* release:test-mutators-29 */
      function contentEventSnapshot() {
        return contentEventController.snapshot();
      }

      function contentEventLocalizationReadiness(locale = "en") {
        return contentEventController.localizationReadiness(locale);
      }
      function formatCoord(x, y) {
        return `${x},${y}`;
      }

      function recordCheatLog(entry) {
        if (!entry) return null;
        state.cheat.log.push(entry);
        if (state.cheat.log.length > CHEAT_LOG_LIMIT) {
          state.cheat.log.splice(0, state.cheat.log.length - CHEAT_LOG_LIMIT);
        }
        return entry;
      }

      function recordTimeCheatLog(entry) {
        if (!entry) return null;
        state.timeCheat.log.push(entry);
        if (state.timeCheat.log.length > TIME_CHEAT_LOG_LIMIT) {
          state.timeCheat.log.splice(0, state.timeCheat.log.length - TIME_CHEAT_LOG_LIMIT);
        }
        return entry;
      }

      function sideName(side) {
        return t(side === RED ? "side.red" : "side.black");
      }

      function logMove(actor, piece, from, to, captured) {
        const entry = {
          actor,
          piece: piece.label,
          pieceSide: piece.side,
          pieceType: piece.type,
          pieceId: piece.id,
          from,
          to,
          captured: captured ? captured.label : null,
          capturedSide: captured ? captured.side : null,
          capturedType: captured ? captured.type : null,
          capturedId: captured ? captured.id : null
        };
        state.moveSequence += 1;
        state.moveLog.push(entry);
        if (state.moveLog.length > 12) state.moveLog.shift();
      }

      function defeatReplaySummary() {
        const isTimeout = state.lastEvent === "playerTimeout";
        const isSurrender = state.lastEvent === "playerSurrender";
        const reasonLabel = t(isTimeout ? "replay.reason.timeout" : isSurrender ? "replay.reason.surrender" : "replay.reason.checkmate");
        const cheatLog = Array.isArray(state.cheat.log) ? state.cheat.log.filter((entry) => entry && !entry.skipped) : [];
        const timeLog = state.timeCheat && Array.isArray(state.timeCheat.log)
          ? state.timeCheat.log.filter((entry) => entry && entry.type === "aiTimeCheat" && !entry.skipped)
          : [];
        const directorHistory = state.cheatDirector && Array.isArray(state.cheatDirector.history)
          ? state.cheatDirector.history.filter((entry) => entry && entry.type === "ruleExecuted")
          : [];
        const countType = (type) => cheatLog.filter((entry) => entry.type === type).length;
        const countDirectorAction = (actions) => directorHistory.filter((entry) => actions.includes(entry.action)).length;
        const switchCount = countType("switchChess");
        const reviveCount = countType("reviveCheat");
        const unfairCount = countType("unfairExchangeContract");
        const temptationCount = cheatLog.filter((entry) => entry.type === "temptationTarget" || entry.type === "temptationFulfilled").length;
        const perceptionCount = countDirectorAction(["visionDebuff", "pieceNameCorruption"]);
        const boardShiftCount = countDirectorAction(["boardSkin"]);
        const restoredMs = timeLog.reduce((sum, entry) => sum + (Number(entry.restoredMs) || 0), 0);
        const events = [];
        if (switchCount) events.push(t("replay.event.switch", { count: switchCount }));
        if (reviveCount) events.push(t("replay.event.revive", { count: reviveCount }));
        if (timeLog.length) events.push(t("replay.event.time", { count: timeLog.length, seconds: Math.round(restoredMs / 1000) }));
        if (perceptionCount) events.push(t("replay.event.perception", { count: perceptionCount }));
        if (unfairCount) events.push(t("replay.event.unfair", { count: unfairCount }));
        if (temptationCount) events.push(t("replay.event.temptation", { count: temptationCount }));
        if (boardShiftCount) events.push(t("replay.event.board", { count: boardShiftCount }));
        const totalCheats = switchCount + reviveCount + timeLog.length + perceptionCount + unfairCount + temptationCount + boardShiftCount;
        if (!events.length) {
          events.push(t("replay.event.none"));
        }
        const closingLine = t(isTimeout ? "replay.closing.timeout" : isSurrender ? "replay.closing.surrender" : "replay.closing.checkmate");
        return {
          reasonLabel,
          lossStreak: Math.max(0, Number(state.defeatRecord.lossStreak) || 0),
          totalCheats,
          events: events.slice(0, 4),
          closingLine
        };
      }

      function renderDefeatReplay() {
        if (!(state.gameOver && state.winner === BLACK && state.defeatReplayOpen)) return "";
        const summary = defeatReplaySummary();
        const eventHtml = summary.events
          .map((eventText) => `<li>${escapeHTML(eventText)}</li>`)
          .join("");
        return `
          <section class="defeat-replay" data-testid="defeat-replay" aria-label="${escapeHTML(t("replay.aria"))}">
            <h3>${escapeHTML(t("replay.title"))} <span>${escapeHTML(t(summary.totalCheats === 1 ? "replay.meta.one" : "replay.meta", { reason: summary.reasonLabel, streak: summary.lossStreak, count: summary.totalCheats }))}</span></h3>
            <ul>${eventHtml}</ul>
            <p class="defeat-replay-closing">${escapeHTML(summary.closingLine)}</p>
          </section>`;
      }

      function resetBoardCellRenderCache() {
        boardView.invalidate();
      }

      function boardCellNode(x, y) {
        return boardView.cellAt(x, y);
      }

      function boardAtmosphereLayer() {
        return boardView.layer("atmosphere");
      }

      function boardDynamicLayer() {
        return boardView.layer("dynamic");
      }

      function advantageReversalBoardLockLayer() {
        return boardView.layer("lock");
      }

      function boardPopupLayer() {
        return boardView.layer("popup");
      }

      function syncBoardDynamicHTMLCache() {
        boardView.syncLayerCache("dynamic");
      }

      function syncBoardAtmosphereHTMLCache() {
        boardView.syncLayerCache("atmosphere");
      }

      function syncBoardPopupHTMLCache() {
        boardView.syncLayerCache("popup");
      }

      function boardRenderKey(losingPressure) {
        const itemId = activeFetishItemId();
        return window.ChessBoardView.createBoardRenderKey({
          pieces: state.pieces,
          locale: state.locale,
          selectedId: state.selectedId,
          legalTargets: state.legalTargets,
          hideMoveHints: itemId === "panties" || Boolean(state.serviceMatch?.active),
          stockingsActive: itemId === "stockings",
          lastMove: state.lastMove,
          gameOver: state.gameOver,
          winner: state.winner,
          lastEvent: state.lastEvent,
          defeatReplayOpen: state.defeatReplayOpen,
          falseOpening: state.falseOpening,
          temptationTarget: state.temptationTarget,
          serviceSuggestion: state.serviceMatch?.active ? state.serviceMatch.suggestion : null,
          serviceWhisper: state.serviceMatch?.whisper || "",
          pieceNameCorruption: state.pieceNameCorruption,
          losingPressure,
          contractResult: state.contractResult,
          cheatDeclaration: state.cheatDeclaration,
          boardMoveAnimation: state.boardMoveFX.animation,
          switchAnimation: state.cheat.switchChessAnimation,
          reviveAnimation: state.cheat.reviveCheatAnimation,
          advantageAnimation: state.cheat.advantageReversal,
          fatalBlunder: state.fatalBlunder
        });
      }

      function boardRenderContext(losingPressure) {
        const itemId = activeFetishItemId();
        const isPlayerCheckmated = state.gameOver && state.winner === BLACK;
        const isPlayerTimeoutLoss = state.lastEvent === "playerTimeout";
        const isPlayerSurrenderLoss = state.lastEvent === "playerSurrender";
        const isPlayerFinalDefeat = state.lastEvent === "wagerFinalDefeat";
        const redGeneral = state.pieces.find((piece) => piece.alive && piece.side === RED && piece.type === "general");
        const redInCheck = Boolean(!state.gameOver && redGeneral && losingPressure.redInCheck);
        const generalInCheck = Boolean(!state.gameOver && redGeneral && (redInCheck || isGeneralThreatened(RED)));
        const attackers = isPlayerCheckmated && !isPlayerTimeoutLoss && !isPlayerSurrenderLoss && !isPlayerFinalDefeat ? checkmateAttackers() : [];
        return {
          pieces: state.pieces,
          legalTargets: state.legalTargets,
          hideMoveHints: itemId === "panties" || Boolean(state.serviceMatch?.active),
          stockingsActive: itemId === "stockings",
          selected: state.selectedId ? getPieceById(state.selectedId) : null,
          gameOver: state.gameOver,
          isPlayerCheckmated,
          isPlayerWinner: state.gameOver && state.winner === RED,
          isPlayerTimeoutLoss,
          isPlayerSurrenderLoss,
          isPlayerFinalDefeat,
          redGeneral,
          redInCheck,
          generalInCheck,
          attackers,
          lastMove: state.lastMove,
          lastEvent: state.lastEvent,
          losingPressure,
          falseOpening: state.falseOpening,
          temptationTarget: state.temptationTarget,
          serviceSuggestion: state.serviceMatch?.active ? state.serviceMatch.suggestion : null,
          serviceWhisper: state.serviceMatch?.whisper || "",
          contractResult: state.contractResult,
          cheatDeclaration: state.cheatDeclaration,
          moveAnimation: state.boardMoveFX.animation,
          switchAnimation: state.cheat.switchChessAnimation,
          reviveAnimation: state.cheat.reviveCheatAnimation,
          advantageAnimation: state.cheat.advantageReversal,
          fatalBlunder: state.fatalBlunder.active ? state.fatalBlunder : null,
          defeatReplayHTML: isPlayerCheckmated && !isPlayerFinalDefeat ? renderDefeatReplay() : ""
        };
      }

      function renderBoard(losingPressure = playerLosingPressureState()) {
        const stockings = activeFetishItemId() === "stockings";
        document.body.toggleAttribute("data-fetish-stockings-onset", stockings && state.moveSequence === 0);
        if (stockings) document.body.dataset.fetishStockings = "1";
        else delete document.body.dataset.fetishStockings;
        syncVisionDebuffDataset();
        const renderKey = boardRenderKey(losingPressure);
        const rendered = boardView.render(renderKey, () => boardRenderContext(losingPressure));
        portraitBoard?.sync(renderKey);
        if (bridgePrototype) bridgePrototype.sync();
        return rendered;
      }
      function innerVoiceSeedFromKey(key) {
        let hash = 0;
        for (let index = 0; index < key.length; index += 1) {
          hash = (hash * 31 + key.charCodeAt(index)) >>> 0;
        }
        return hash;
      }

      // Reserve the face hit frame and visible controls/callouts. Each candidate
      // includes the complete drift, rotation and scale animation envelope.
      function layoutInnerVoiceFloaters() {
        const layer = els.portraitLosingPressureBubbles;
        if (!layer?.classList.contains("is-active")) return;
        const layoutRect = node => window.ChessLayout ? window.ChessLayout.rect(node) : node.getBoundingClientRect();
        const frame = layoutRect(layer);
        const portrait = layoutRect(els.hostess);
        const width = Math.min(portrait.width, frame.width);
        const left = portrait.left + (portrait.width - width) / 2;
        const isTrueEndRide = document.body.dataset.trueEndRide === "1";
        const rideHead = isTrueEndRide ? trueEndRidingPlayer?.snapshot()?.headBounds : null;
        const blocked = [rideHead
          ? {
            left: portrait.left + portrait.width * Math.max(0, rideHead.left - 0.04),
            right: portrait.left + portrait.width * Math.min(1, rideHead.right + 0.04),
            top: portrait.top + portrait.height * Math.max(0, rideHead.top - 0.02),
            bottom: portrait.top + portrait.height * Math.min(1, rideHead.bottom + 0.04)
          }
          : { left: left + width * .32, right: left + width * .68,
            top: portrait.top + portrait.height * .08, bottom: portrait.top + portrait.height * .34 }];
        for (const node of document.querySelectorAll('.portrait-callout, [data-testid="board"], .clock-strip, .wager-dock, .wager-wallet-icon, .board-service-layer, .service-thought')) {
          const style = getComputedStyle(node), box = layoutRect(node);
          const callout = node.classList.contains("portrait-callout") && node.textContent.trim()
            && node.closest(node.classList.contains("right") ? ".has-right-callout" : ".has-left-callout");
          if (!node.hidden && style.display !== "none" && (callout || style.visibility !== "hidden" && Number(style.opacity) > 0) && box.width && box.height) {
            blocked.push({ left: box.left - 8, right: box.right + 8, top: box.top - 8, bottom: box.bottom + 8 });
          }
        }
        const clock = portraitClock?.snapshot(), canvas = document.querySelector('.portrait-clock-projection canvas');
        if (clock?.visible && canvas && clock.screenCorners) {
          const rect = layoutRect(canvas), points = [...clock.screenCorners, ...clock.keyCorners];
          const xs = points.map(p => rect.left + p[0] * rect.width / canvas.width);
          const ys = points.map(p => rect.top + p[1] * rect.height / canvas.height);
          blocked.push({ left: Math.min(...xs) - 12, right: Math.max(...xs) + 12, top: Math.min(...ys) - 12, bottom: Math.max(...ys) + 12 });
        }
        const board = document.querySelector('[data-projection-for="hostess-board-layer"]');
        if (board && !board.hidden) {
          const rect = layoutRect(board), scale = Math.max(rect.width / 1000, rect.height / 832);
          const x = rect.left + (rect.width - 1000 * scale) / 2;
          const y = rect.top + (rect.height - 832 * scale) * .4;
          // Include counter height and the board's perspective-expanded near edge.
          blocked.push({ left: x + 165 * scale, right: x + 835 * scale,
            top: y + 680 * scale, bottom: y + 1080 * scale });
        }
        const intersects = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
        const minX = Math.max(4, frame.left), maxX = Math.min((document.body.dataset.layoutDesktop === "1" ? 1440 : innerWidth) - 4, frame.right);
        const minY = Math.max(4, isTrueEndRide && rideHead ? portrait.top + portrait.height * Math.min(0.65, rideHead.bottom + 0.06) : frame.top + frame.height * .20), maxY = Math.min((document.body.dataset.layoutDesktop === "1" ? 900 : innerHeight) - 4, frame.bottom);
        const preferredY = Math.max(minY, frame.top + frame.height * (isTrueEndRide ? .50 : .36));
        const sizes = [...layer.children].map(node => {
          const style = getComputedStyle(node);
          return { node, width: parseFloat(style.width), height: parseFloat(style.height) };
        });
        for (const [index, { node, width, height }] of sizes.entries()) {
          const w = width * 1.05 + height * .13 + 24;
          const h = height * 1.05 + width * .13 + 24;
          let chosen = null;
          const sides = (state.innerVoice.seed + index) % 2 ? [maxX - w, minX] : [minX, maxX - w];
          for (let x = minX + 8; x + w <= maxX; x += 8) sides.push(x);
          const rows = [];
          for (let y = preferredY; y + h <= maxY; y += 8) rows.push(y);
          // Short phone portraits can need the upper side margin; the face
          // exclusion still applies to every candidate in this fallback.
          for (let y = minY; y < preferredY && y + h <= maxY; y += 8) rows.push(y);
          for (const y of rows) {
            if (chosen) break;
            for (const x of sides) {
              const box = { left: x, right: x + w, top: y, bottom: y + h };
              if (x >= minX && box.right <= maxX && !blocked.some(other => intersects(box, other))) { chosen = box; break; }
            }
          }
          node.style.visibility = chosen ? "" : "hidden";
          if (chosen) {
            node.style.setProperty("--voice-left", `${chosen.left + w / 2 - frame.left}px`);
            node.style.setProperty("--voice-top", `${chosen.top + 12 - frame.top}px`);
            blocked.push(chosen);
          }
        }
      }
      window.addEventListener("resize", () => requestAnimationFrame(layoutInnerVoiceFloaters));
      new ResizeObserver(() => requestAnimationFrame(layoutInnerVoiceFloaters)).observe(els.portraitLosingPressureBubbles);
      const innerVoiceCalloutObserver = new MutationObserver(() => requestAnimationFrame(layoutInnerVoiceFloaters));
      innerVoiceCalloutObserver.observe(els.hostess, { attributes: true, attributeFilter: ["class"] });
      for (const callout of [els.portraitCallout, els.portraitCalloutRight]) {
        if (!callout) continue;
        innerVoiceCalloutObserver.observe(callout, { childList: true, characterData: true, subtree: true });
        callout.addEventListener("transitionend", layoutInnerVoiceFloaters);
      }

      function clearInnerVoiceFadeTimer() {
        if (!state.innerVoice || !state.innerVoice.fadeTimer) return;
        window.clearTimeout(state.innerVoice.fadeTimer);
        state.innerVoice.fadeTimer = null;
      }

      function finishLosingPressureBubbleFade() {
        if (!state.innerVoice) return;
        state.innerVoice.fadeTimer = null;
        if (els.portraitLosingPressureBubbles && els.portraitLosingPressureBubbles.classList.contains("is-active")) return;
        setHTMLIfChanged(els.portraitLosingPressureBubbles, "", "losingPressureBubblesHTML");
        toggleClassIfChanged(els.portraitLosingPressureBubbles, "is-fading", false);
        state.innerVoice.key = "";
      }

      function fadeOutLosingPressureBubbles() {
        if (!els.portraitLosingPressureBubbles) return;
        const hasMountedText = Boolean(state.renderCache.losingPressureBubblesHTML || els.portraitLosingPressureBubbles.textContent.trim());
        toggleClassIfChanged(els.portraitLosingPressureBubbles, "is-active", false);
        toggleClassIfChanged(els.portraitLosingPressureBubbles, "is-fading", hasMountedText);
        clearInnerVoiceFadeTimer();
        if (!hasMountedText) {
          state.innerVoice.key = "";
          return;
        }
        state.innerVoice.fadeTimer = window.setTimeout(finishLosingPressureBubbleFade, PORTRAIT_POPUP_FADE_OUT_MS);
      }

      // Owner-approved W07 prompts and honorific.
      const LOSING_PRESSURE_PROMPTS_EN = Object.freeze({
        "要被女人榨乾了……": "I'm losing...",
        "根本贏不了她……": "Can't win...",
        "紫瑄大人……我錯了……": "Mistress Zixuan...",
        "求您……放過我吧……": "Please, let me go...",
        "被她踩著，動不了……": "No way out...",
        "不要……再這樣下去會射……": "No, please...",
        "只剩下跪著了……": "No moves left...",
        "全被她看穿了……": "She sees right through me...",
        "手抖得停不下來……": "My hands are shaking...",
        "腦子裡只剩她的黑絲腿……": "Where do I move next...",
        "逃不出女人的手掌心……": "I can't get out...",
        "眼前一片粉紅色……": "I can't read the board...",
        "再走一步就要跪了……": "One more move and I lose...",
        "腦子要融化了……": "I can't think...",
        "被女人完全壓住了……": "Completely pinned down...",
        "只能向她低頭了……": "All I can do is bow...",
        "她在等我開口求饒……": "She's waiting for me to give up...",
        "每一步都被女人玩弄……": "Every move is wrong...",
        "呼吸亂成一片……": "I can't even breathe right...",
        "下面硬得好難受……": "I'm cornered...",
        "逃不出她的腳底……": "Can't escape her game...",
        "身心都被女人掌控了……": "She's already in control of me..."
      });

      function renderLosingPressureBubbles(pressure) {
        if (!els.portraitLosingPressureBubbles || document.body.dataset.trueEndRide === "1") return;
        const active = Boolean(pressure && pressure.active);
        if (!active) {
          fadeOutLosingPressureBubbles();
          return;
        }
        clearInnerVoiceFadeTimer();
        toggleClassIfChanged(els.portraitLosingPressureBubbles, "is-fading", false);
        toggleClassIfChanged(els.portraitLosingPressureBubbles, "is-active", true);
        const seed = (state.moveLog.length + pressure.level + state.actionClock) % LOSING_PRESSURE_PROMPTS.length;
        const anchor = pressure.level >= 2
          ? LOSING_PRESSURE_ANCHOR_PROMPTS[seed % LOSING_PRESSURE_ANCHOR_PROMPTS.length]
          : LOSING_PRESSURE_PROMPTS[seed];
        const prompts = [
          anchor,
          ...Array.from({ length: LOSING_PRESSURE_INNER_VOICE_LIMIT + 1 }, (_, index) => LOSING_PRESSURE_PROMPTS[(seed + index * 2 + 1) % LOSING_PRESSURE_PROMPTS.length])
            .filter((prompt) => prompt !== anchor)
        ].slice(0, LOSING_PRESSURE_INNER_VOICE_LIMIT);
        const voiceKey = [
          state.actionClock,
          state.moveLog.length,
          pressure.level,
          pressure.score,
          state.lastEvent,
          Number(state.defeatRecord.totalLosses) || 0,
          Math.floor(Date.now() / 3600)
        ].join("|");
        if (state.innerVoice.key !== voiceKey) {
          state.innerVoice.key = voiceKey;
          state.innerVoice.seed = innerVoiceSeedFromKey(voiceKey);
        }
        const html = prompts
          .map((prompt, index) => {
            const placement = INNER_VOICE_PLACEMENTS[(state.innerVoice.seed + index) % INNER_VOICE_PLACEMENTS.length];
            return `<span class="losing-pressure-sigil" style="--voice-left:${placement.left};--voice-top:${placement.top};--voice-tilt:${placement.tilt}">${escapeHTML(state.locale === "en" ? LOSING_PRESSURE_PROMPTS_EN[prompt] : prompt)}</span>`;
          })
          .join("");
        setHTMLIfChanged(els.portraitLosingPressureBubbles, html, "losingPressureBubblesHTML");
        layoutInnerVoiceFloaters();
        requestAnimationFrame(layoutInnerVoiceFloaters);
      }

      function deadPieces(side) {
        return state.pieces.filter((piece) => !piece.alive && piece.side === side);
      }

      function renderCapturedPieces() {
        boardView.renderCapturedPieces({
          red: deadPieces(RED),
          black: deadPieces(BLACK),
          stockingsActive: activeFetishItemId() === "stockings"
        });
      }
      function setBoardSkin(skin) {
        state.boardSkin = BOARD_SKINS.includes(skin) ? skin : "classic";
        document.body.dataset.boardSkin = state.boardSkin;
      }

      // Resolve the search level at use time so toggles affect the next move,
      // including engine scorers that do not go through aiLevelConfig.
      function effectiveAILevel(level = state.aiPressureLevel) {
        if (wagerEnabled && wagerContext) {
          return strokeMode?.isOn() ? AI_PRESSURE_MAX : wagerContext.tier.aiLevel;
        }
        return level;
      }

      function aiLevelConfig(level = state.aiPressureLevel) {
        level = effectiveAILevel(level);
        const profile = aiEngine.profile(level);
        return {
          ...profile,
          label: t(`ai.level.${profile.level}`) || profile.label
        };
      }

      function aiProfileKey() {
        const profile = aiLevelConfig();
        return `${profile.level}:${profile.scorer}:${profile.plies}:${profile.rootLimit}:${profile.branchLimit}:${profile.legalLimit}:${profile.quiescenceDepth}:${profile.quiescenceBranch}`;
      }

      function setAIPressure(level, options = {}) {
        level = effectiveAILevel(level);
        const next = Math.max(AI_PRESSURE_MIN, Math.min(AI_PRESSURE_MAX, Math.round(Number(level) || 2)));
        if (!state.aiDifficulty) {
          state.aiDifficulty = { baseLevel: next, effectiveLevel: next, directorOverride: null };
        }
        if (options.manual || options.setBase) {
          state.aiDifficulty.baseLevel = next;
          state.aiDifficulty.directorOverride = null;
        } else if (options.director) {
          state.aiDifficulty.directorOverride = next;
        } else if (options.clearDirectorOverride) {
          state.aiDifficulty.directorOverride = null;
        }
        state.aiDifficulty.effectiveLevel = next;
        state.aiPressureLevel = next;
        if (!options.preserveProgress) state.aiPressureProgress = next;
        if (options.manual) state.autoAIPressure = false;
        if (els.aiPressure) els.aiPressure.value = String(next);
        setTextIfChanged(els.aiPressureValue, String(next));
        const profile = aiLevelConfig(next);
        setAttributeIfChanged(els.aiPressure, "title", `Lv.${next} ${profile.label} · ${profile.plies} ply`);
        setAttributeIfChanged(els.aiPressure, "aria-label", `${t("ai.control")} Lv.${next} ${profile.label}`);
        document.body.dataset.aiPressure = String(next);
        document.body.dataset.aiProfile = profile.scorer;
        if (options.manual) {
          markAIIntelligencePriority("manual", {
            targetLevel: next,
            appliedLevel: next,
            reason: "manual-lock"
          });
        }
        if (state.aiWarmup && state.aiWarmup.profileKey !== aiProfileKey()) state.aiWarmup.warmed = false;
        if (document.visibilityState !== "hidden") scheduleAIWarmup();
        return aiDifficultySnapshot();
      }

      function setDirectorAIDifficulty(level) {
        const result = setAIPressure(level, { director: true, preserveProgress: true });
        markAIIntelligencePriority("director", {
          targetLevel: result.effectiveLevel,
          appliedLevel: result.effectiveLevel,
          reason: "director-override"
        });
        return result;
      }

      function resetDirectorAIDifficulty() {
        const baseLevel = Math.max(AI_PRESSURE_MIN, Math.min(AI_PRESSURE_MAX, Math.round(Number(state.aiDifficulty.baseLevel) || 1)));
        state.aiDifficulty.directorOverride = null;
        return setAIPressure(baseLevel, { clearDirectorOverride: true, preserveProgress: true });
      }

      function aiDifficultySnapshot() {
        return {
          baseLevel: state.aiDifficulty.baseLevel,
          effectiveLevel: state.aiDifficulty.effectiveLevel,
          directorOverride: state.aiDifficulty.directorOverride,
          legacyPressureLevel: state.aiPressureLevel,
          adaptive: aiIntelligenceCurveSnapshot({ includeHistory: false })
        };
      }

      function initialDynamicAIIntelligenceState() {
        return window.ChessGameState.createDynamicAIIntelligenceState({
          openingLevel: DYNAMIC_AI_OPENING_LEVEL,
          downgradeInterval: DYNAMIC_AI_DOWNGRADE_INTERVAL
        });
      }

      function dynamicAIPhase(aiMoveCount = state.aiMovesCompleted) {
        const completed = Math.max(0, Math.floor(Number(aiMoveCount) || 0));
        if (completed < DYNAMIC_AI_OPENING_MOVE_LIMIT) {
          return { id: "opening", level: DYNAMIC_AI_OPENING_LEVEL, aiMoveCount: completed };
        }
        if (completed < DYNAMIC_AI_MIDGAME_MOVE_LIMIT) {
          return { id: "midgame", level: DYNAMIC_AI_MIDGAME_LEVEL, aiMoveCount: completed };
        }
        return { id: "endgame", level: DYNAMIC_AI_ENDGAME_LEVEL, aiMoveCount: completed };
      }

      function analyzeDynamicAIIntelligence(board = state.pieces, options = {}) {
        const phase = dynamicAIPhase(Number.isFinite(options.aiMoveCount) ? options.aiMoveCount : state.aiMovesCompleted);
        const analysis = analyzeAdvantageReversal(board);
        const blackInCheck = isGeneralThreatened(BLACK, board);
        const severeDisadvantage = analysis.materialLead >= DYNAMIC_AI_MAJOR_MATERIAL_GAP
          || analysis.blackScore <= -DYNAMIC_AI_MAJOR_SCORE_GAP;
        const clearlyAhead = analysis.materialLead <= -DYNAMIC_AI_MAJOR_MATERIAL_GAP
          || analysis.blackScore >= DYNAMIC_AI_MAJOR_SCORE_GAP;
        let position = "balanced";
        let positionModifier = 0;
        let targetLevel = phase.level;
        let reason = `${phase.id}-balanced`;
        let emergency = false;

        if (blackInCheck) {
          position = "in-check";
          targetLevel = AI_PRESSURE_MAX;
          positionModifier = targetLevel - phase.level;
          reason = "in-check-emergency";
          emergency = true;
        } else if (severeDisadvantage) {
          position = "severe-disadvantage";
          targetLevel = AI_PRESSURE_MAX;
          positionModifier = targetLevel - phase.level;
          reason = `${phase.id}-severe-disadvantage`;
        } else if (analysis.playerWinning) {
          position = "disadvantage";
          positionModifier = 1;
          targetLevel = phase.level + positionModifier;
          reason = `${phase.id}-disadvantage`;
        } else if (clearlyAhead) {
          position = "ahead";
          positionModifier = -1;
          targetLevel = phase.level + positionModifier;
          reason = `${phase.id}-ahead`;
        }

        targetLevel = Math.max(DYNAMIC_AI_OPENING_LEVEL, Math.min(AI_PRESSURE_MAX, targetLevel));
        return {
          phase: phase.id,
          phaseLevel: phase.level,
          aiMoveCount: phase.aiMoveCount,
          position,
          positionModifier,
          targetLevel,
          reason,
          emergency,
          materialLead: analysis.materialLead,
          blackScore: analysis.blackScore,
          blackInCheck
        };
      }

      function resolveDynamicAILevel(currentLevel, plan, curve = state.aiIntelligenceCurve) {
        const current = Math.max(AI_PRESSURE_MIN, Math.min(AI_PRESSURE_MAX, Math.round(Number(currentLevel) || AI_PRESSURE_MIN)));
        const target = Math.max(DYNAMIC_AI_OPENING_LEVEL, Math.min(AI_PRESSURE_MAX, Math.round(Number(plan.targetLevel) || DYNAMIC_AI_OPENING_LEVEL)));
        if (plan.emergency) return AI_PRESSURE_MAX;
        if (target > current) return Math.min(target, current + 1);
        const lastChange = Number.isFinite(curve.lastChangeAIMove)
          ? curve.lastChangeAIMove
          : -DYNAMIC_AI_DOWNGRADE_INTERVAL;
        if (target < current && plan.aiMoveCount - lastChange >= DYNAMIC_AI_DOWNGRADE_INTERVAL) {
          return Math.max(target, current - 1);
        }
        return current;
      }

      function syncAIIntelligenceMetadata() {
        const curve = state.aiIntelligenceCurve;
        if (!curve) return;
        document.body.dataset.aiIntelligencePhase = curve.phase;
        document.body.dataset.aiIntelligencePosition = curve.position;
        document.body.dataset.aiIntelligenceTarget = String(curve.targetLevel);
        document.body.dataset.aiIntelligenceApplied = String(curve.appliedLevel);
        document.body.dataset.aiIntelligencePriority = curve.priority;
        document.body.dataset.aiIntelligenceReason = curve.reason;
      }

      function markAIIntelligencePriority(priority, changes = {}) {
        if (!state.aiIntelligenceCurve) state.aiIntelligenceCurve = initialDynamicAIIntelligenceState();
        Object.assign(state.aiIntelligenceCurve, changes, { priority });
        syncAIIntelligenceMetadata();
        return aiIntelligenceCurveSnapshot({ includeHistory: false });
      }

      function resetDynamicAIIntelligence() {
        state.aiMovesCompleted = 0;
        state.aiIntelligenceCurve = initialDynamicAIIntelligenceState();
        syncAIIntelligenceMetadata();
        return aiIntelligenceCurveSnapshot();
      }

      function aiIntelligenceCurveSnapshot(options = {}) {
        const curve = state.aiIntelligenceCurve || initialDynamicAIIntelligenceState();
        const snapshot = {
          phase: curve.phase,
          phaseLevel: curve.phaseLevel,
          position: curve.position,
          positionModifier: curve.positionModifier,
          targetLevel: curve.targetLevel,
          appliedLevel: curve.appliedLevel,
          priority: curve.priority,
          reason: curve.reason,
          emergency: curve.emergency,
          aiMovesCompleted: state.aiMovesCompleted,
          lastChangeAIMove: curve.lastChangeAIMove
        };
        if (options.includeHistory !== false) snapshot.history = curve.history.map((entry) => ({ ...entry }));
        return snapshot;
      }

      function updateDynamicAIIntelligence(context = {}, options = {}) {
        if (!state.aiIntelligenceCurve) state.aiIntelligenceCurve = initialDynamicAIIntelligenceState();
        const curve = state.aiIntelligenceCurve;
        const plan = analyzeDynamicAIIntelligence(options.board || state.pieces, {
          aiMoveCount: Number.isFinite(options.aiMoveCount) ? options.aiMoveCount : state.aiMovesCompleted
        });
        Object.assign(curve, {
          phase: plan.phase,
          phaseLevel: plan.phaseLevel,
          position: plan.position,
          positionModifier: plan.positionModifier,
          targetLevel: plan.targetLevel,
          reason: plan.reason,
          emergency: plan.emergency
        });

        if (!gameplayFeatureEnabled("adaptivePressure")) {
          return markAIIntelligencePriority("disabled", {
            appliedLevel: state.aiPressureLevel,
            reason: "adaptive-disabled"
          });
        }
        if (state.aiDifficulty.directorOverride !== null) {
          return markAIIntelligencePriority("director", {
            targetLevel: state.aiDifficulty.directorOverride,
            appliedLevel: state.aiPressureLevel,
            reason: "director-override"
          });
        }
        if (!state.autoAIPressure) {
          return markAIIntelligencePriority("manual", {
            targetLevel: state.aiPressureLevel,
            appliedLevel: state.aiPressureLevel,
            reason: "manual-lock"
          });
        }

        const evaluationToken = `${state.gameGeneration}:${plan.aiMoveCount}:${currentTurnIndex()}:${boardStateKey(options.board || state.pieces)}`;
        if (!options.force && curve.lastEvaluationToken === evaluationToken) {
          syncAIIntelligenceMetadata();
          return aiIntelligenceCurveSnapshot();
        }
        const beforeLevel = state.aiPressureLevel;
        const appliedLevel = resolveDynamicAILevel(beforeLevel, plan, curve);
        if (appliedLevel !== beforeLevel) {
          setAIPressure(appliedLevel, { preserveProgress: true, adaptiveCurve: true });
          curve.lastChangeAIMove = plan.aiMoveCount;
        }
        state.aiPressureProgress = appliedLevel;
        curve.appliedLevel = appliedLevel;
        curve.priority = "adaptive";
        curve.lastEvaluationToken = evaluationToken;
        curve.history.push({
          aiMoveCount: plan.aiMoveCount,
          phase: plan.phase,
          position: plan.position,
          targetLevel: plan.targetLevel,
          appliedLevel,
          reason: plan.reason,
          source: String(context.source || "playerMove").slice(0, 48)
        });
        if (curve.history.length > DYNAMIC_AI_HISTORY_LIMIT) curve.history.shift();
        syncAIIntelligenceMetadata();
        return aiIntelligenceCurveSnapshot();
      }

      function aiSearchPlies() {
        return aiLevelConfig().plies;
      }

      function initialFrontlinePressureState() {
        return window.ChessGameState.createFrontlinePressureState();
      }

      function frontlinePressureSnapshot() {
        return { ...state.frontlinePressure };
      }

      function analyzePlayerFrontlinePressure(board = state.pieces) {
        const majorPieces = board.filter((piece) => (
          piece.alive
          && piece.side === RED
          && FRONTLINE_PRESSURE_MAJOR_TYPES.includes(piece.type)
        ));
        const advancedPieces = majorPieces.filter((piece) => piece.y <= FRONTLINE_PRESSURE_ADVANCED_Y);
        const deepPieces = majorPieces.filter((piece) => piece.y <= FRONTLINE_PRESSURE_DEEP_Y);
        const chariotOrCannonDeep = deepPieces.filter((piece) => piece.type === "chariot" || piece.type === "cannon").length;
        const score = advancedPieces.length + deepPieces.length * 2 + chariotOrCannonDeep;
        return {
          score,
          advancedCount: advancedPieces.length,
          deepCount: deepPieces.length,
          advancedPieces: advancedPieces.map((piece) => piece.id),
          deepPieces: deepPieces.map((piece) => piece.id)
        };
      }

      function applyFrontlinePressureReaction(snapshot, reason, targetLevel) {
        const amount = reason === "deep" ? 2 : 1;
        state.frontlinePressure.warned = true;
        state.frontlinePressure.baselineTriggered = state.frontlinePressure.baselineTriggered || reason === "baseline";
        state.frontlinePressure.maxLevelReached = Math.max(state.frontlinePressure.maxLevelReached, targetLevel);
        state.frontlinePressure.lastTriggeredTurn = currentTurnIndex();
        state.frontlinePressure.score = snapshot.score;
        state.frontlinePressure.advancedCount = snapshot.advancedCount;
        state.frontlinePressure.deepCount = snapshot.deepCount;
        state.frontlinePressure.lastReason = reason;
        state.cheatDirector.stage = Math.max(state.cheatDirector.stage, reason === "deep" ? 2 : 1);
        adjustCheatDirectorPressure(amount, "frontlinePressure");
        state.lastEvent = reason === "baseline" ? "frontlineBaseline" : "frontlinePressure";
        setPhase(reason === "deep" ? "smug_pressure" : "amused_control");
        playChessSound(reason === "baseline" ? "check" : "cheat");
        return true;
      }

      function maybeReactToPlayerFrontlinePressure(context = {}) {
        if (!gameplayFeatureEnabled("adaptivePressure")) return false;
        if (!state.autoAIPressure || state.gameOver) return false;
        if (context.captured || context.blackThreat || context.temptationResolved) return false;
        const snapshot = analyzePlayerFrontlinePressure();
        state.frontlinePressure.score = snapshot.score;
        state.frontlinePressure.advancedCount = snapshot.advancedCount;
        state.frontlinePressure.deepCount = snapshot.deepCount;

        const hasDeepIntrusion = snapshot.deepCount > 0;
        const hasForwardMajorCluster = snapshot.advancedCount >= FRONTLINE_PRESSURE_MIN_MAJOR_COUNT;
        const targetLevel = hasDeepIntrusion ? FRONTLINE_PRESSURE_DEEP_AI_LEVEL : FRONTLINE_PRESSURE_ADVANCED_AI_LEVEL;
        if ((hasDeepIntrusion || hasForwardMajorCluster) && targetLevel > state.frontlinePressure.maxLevelReached) {
          return applyFrontlinePressureReaction(snapshot, hasDeepIntrusion ? "deep" : "advanced", targetLevel);
        }

        const quietOpeningTooLong = (
          !state.frontlinePressure.baselineTriggered
          && state.aiPressureLevel <= 1
          && currentTurnIndex() >= FRONTLINE_PRESSURE_BASELINE_TURN
        );
        if (quietOpeningTooLong) {
          return applyFrontlinePressureReaction(snapshot, "baseline", FRONTLINE_PRESSURE_ADVANCED_AI_LEVEL);
        }
        return false;
      }

      function adjustAIPressureAfterPlayerMove(context = {}) {
        return updateDynamicAIIntelligence({ ...context, source: context.source || "playerMove" });
      }

      function triggerReversalCue(kind) {
        state.lastEvent = kind;
        if (kind === "warning2" || kind === "takeover") {
          setBoardSkin(kind === "takeover" ? "judgment" : "queen");
        }
        if (kind === "warning2" || kind === "takeover") {
          switchBGM("pressure");
        }
        playChessSound(kind === "takeover" ? "cheat" : "check");
        render();
      }

      function advanceFalseHope(reason = "advantage") {
        if (state.cheatUnlocked || state.gameOver) return;
        state.falseHope = Math.min(FALSE_HOPE_TAKEOVER_STAGE, state.falseHope + 1);
        if (state.falseHope <= state.reversalStage) return;
        state.reversalStage = state.falseHope;
        if (state.reversalStage === 1) {
          setAIPressure(2);
          triggerReversalCue("warning1");
        } else if (state.reversalStage === 2 || state.reversalStage === 3) {
          setAIPressure(3);
          triggerReversalCue("warning2");
        } else if (state.reversalStage === 4) {
          setAIPressure(4);
          triggerReversalCue("warning2");
        } else {
          state.cheatUnlocked = true;
          setAIPressure(4);
          triggerReversalCue("takeover");
        }
      }

      function considerFalseHopeAfterPlayerMove(context = {}) {
        if (!gameplayFeatureEnabled("falseHopeTakeover")) return;
        if (state.cheatUnlocked || state.gameOver) return;
        const diff = material(RED) - material(BLACK);
        if (context.blackThreat) {
          advanceFalseHope("check");
        } else if (context.captured && context.captured.value >= 40) {
          advanceFalseHope("capture");
        } else if (diff >= 70) {
          advanceFalseHope("material");
        }
      }

      function clearFalseOpening() {
        state.falseOpening = null;
      }

      function applyVisionDebuff(level = 1, turns = 1) {
        if (Number(level) > 0 && !wagerSpendMechanic("visionDebuff")) return false;
        const requestedLevel = Number(level);
        state.visionDebuffLevel = requestedLevel > 0
          ? Math.max(ACTIVE_VISION_DEBUFF_LEVEL, Math.min(MAX_VISION_DEBUFF_LEVEL, Math.floor(requestedLevel)))
          : 0;
        state.visionDebuffTurns = state.visionDebuffLevel > 0 ? Math.max(1, Number(turns) || 1) : 0;
        syncVisionDebuffDataset();
        if (state.visionDebuffLevel > 0) {
          const line = REVERSAL_DIALOGUE[`vision${state.visionDebuffLevel}`];
          if (line) setDialogueLine(line, "reversalCue");
          state.lastEvent = "visionDebuff";
          playChessSound("vision");
        }
        render();
        return true;
      }

      function visionDebuffResolverEligible(context = {}) {
        if (!gameplayFeatureGateBypassed(context) && !gameplayFeatureEnabled("visionDebuff")) return false;
        if (!gameplayFeatureGateBypassed(context) && !wagerMechanicEligible("visionDebuff")) return false;
        return !state.gameOver && state.visionDebuffLevel <= 0 && state.visionDebuffTurns <= 0;
      }

/* release:test-mutators-30 */
      function clearVisionDebuff() {
        state.visionDebuffLevel = 0;
        state.visionDebuffTurns = 0;
        syncVisionDebuffDataset();
        clearFootrubParallelPresentation("vision-cleared");
        render();
        return {
          level: state.visionDebuffLevel,
          turns: state.visionDebuffTurns
        };
      }

      function tickVisionDebuffAfterPlayerMove() {
        if (FORCE_VISION_DEBUFF_FOR_TESTING) {
          state.visionDebuffLevel = FORCED_VISION_DEBUFF_LEVEL;
          state.visionDebuffTurns = 999;
          syncVisionDebuffDataset();
          return;
        }
        if (state.visionDebuffTurns <= 0) return;
        state.visionDebuffTurns -= 1;
        if (state.visionDebuffTurns <= 0) {
          state.visionDebuffLevel = 0;
          state.visionDebuffTurns = 0;
          clearFootrubParallelPresentation("vision-expired");
        } else {
          state.visionDebuffLevel = Math.min(
            MAX_VISION_DEBUFF_LEVEL,
            Math.max(ACTIVE_VISION_DEBUFF_LEVEL, state.visionDebuffLevel + 1)
          );
          if (state.footrubParallel.active) {
            state.footrubParallel.remainingTurns = state.visionDebuffTurns;
          }
        }
        syncVisionDebuffDataset();
      }

      function scorePlayerMoveForBait(piece, move) {
        let score = move.captureValue * 10;
        const testBoard = cloneBoard();
        applyMoveToBoard(testBoard, piece.id, move);
        if (isGeneralThreatened(BLACK, testBoard)) score += 700;
        if (isGeneralThreatened(RED, testBoard)) score -= 1000;
        score += Math.max(0, 8 - Math.abs(4 - move.x));
        return score;
      }

      function falseOpeningMoveCandidates() {
        return state.pieces
          .filter((piece) => piece.alive && piece.side === RED)
          .flatMap((piece) => getPlayerMoves(piece).map((move) => ({ piece, move })));
      }

      function createFalseOpening() {
        if (!state.cheatUnlocked || state.gameOver || state.turn !== RED) {
          state.falseOpeningDeferred = false;
          return false;
        }
        if (interactionBlocked() || document.visibilityState === "hidden") {
          state.falseOpeningDeferred = true;
          return false;
        }
        state.falseOpeningDeferred = false;
        const rawCandidates = falseOpeningMoveCandidates();
        const candidates = rawCandidates
          .map((candidate) => ({
            piece: candidate.piece,
            move: candidate.move,
            score: scorePlayerMoveForBait(candidate.piece, candidate.move)
          }))
          .filter((candidate) => candidate.score < 350);
        if (candidates.length < 2) return false;
        candidates.sort((a, b) => a.score - b.score || deterministicMoveTieBreak(a.piece, a.move) - deterministicMoveTieBreak(b.piece, b.move));
        const choice = candidates[Math.min(2, candidates.length - 1)];
        state.falseOpening = {
          pieceId: choice.piece.id,
          x: choice.move.x,
          y: choice.move.y,
          score: choice.score
        };
        state.lastEvent = "falseOpening";
        playChessSound("cheat");
        render();
        return true;
      }

      function clearFalseOpeningTimer() { gameFlow.clearFalseOpeningTimer(); }

      function deferFalseOpeningTimer() { gameFlow.deferFalseOpeningTimer(); }

      function resumeDeferredFalseOpening() { return gameFlow.resumeDeferredFalseOpening(); }

      function scheduleFalseOpening() { return gameFlow.scheduleFalseOpening(); }

      function applySettlementAtmosphere() {
        const hostessVictory = Boolean(state.gameOver && state.winner === BLACK);
        const playerVictory = Boolean(state.gameOver && state.winner === RED);
        [els.hostPanel, els.boardPanel].forEach((node) => {
          if (!node) return;
          toggleClassIfChanged(node, "settlement-hostess-victory", hostessVictory);
          toggleClassIfChanged(node, "settlement-player-victory", playerVictory);
        });
      }

      function activePortraitEffectBadges(losingPressure = playerLosingPressureState()) {
        if (state.gameOver) return [];
        const effects = [];
        if (activeFetishItemId() !== "panties" && state.visionDebuffLevel > 0 && state.visionDebuffTurns > 0) {
          effects.push({
            id: "visionDebuff",
            label: t("effect.vision.label", { level: state.visionDebuffLevel }),
            aria: t(state.serviceMatch?.active ? "effect.vision.service.aria" : state.visionDebuffTurns === 1 ? "effect.vision.aria.one" : "effect.vision.aria", {
              level: state.visionDebuffLevel,
              turns: state.visionDebuffTurns
            })
          });
        }
        if (state.pieceNameCorruption.entries.length > 0 && state.pieceNameCorruption.remainingTurns > 0) {
          effects.push({
            id: "pieceNameCorruption",
            label: t(state.serviceMatch?.active ? "effect.pieceName.service.label" : "effect.pieceName.label", { turns: state.pieceNameCorruption.remainingTurns }),
            aria: t(state.serviceMatch?.active ? "effect.pieceName.service.aria" : state.pieceNameCorruption.remainingTurns === 1 ? "effect.pieceName.aria.one" : "effect.pieceName.aria", { turns: state.pieceNameCorruption.remainingTurns })
          });
        }
        if (state.temptationTarget.active) {
          effects.push({
            id: "temptationTarget",
            label: t("effect.temptation.label", { turns: state.temptationTarget.remainingTurns }),
            aria: t(state.temptationTarget.remainingTurns === 1 ? "effect.temptation.aria.one" : "effect.temptation.aria", { turns: state.temptationTarget.remainingTurns })
          });
        }
        if (state.falseOpening) {
          effects.push({
            id: "falseOpening",
            label: t("effect.falseOpening.label"),
            aria: t("effect.falseOpening.aria")
          });
        }
        if (losingPressure && losingPressure.active) {
          effects.push({
            id: "losingPressure",
            label: t("effect.losingPressure.label", { level: losingPressure.level }),
            aria: t("effect.losingPressure.aria", { level: losingPressure.level })
          });
        }
        return effects;
      }

      function renderPortraitEffectBadges(losingPressure = playerLosingPressureState()) {
        if (!els.portraitEffectBadges) return;
        const effects = activePortraitEffectBadges(losingPressure);
        const html = effects
          .map((effect) => `<span class="portrait-effect-badge" data-effect-id="${escapeHTML(effect.id)}" aria-label="${escapeHTML(effect.aria)}">${escapeHTML(effect.label)}</span>`)
          .join("");
        setHTMLIfChanged(els.portraitEffectBadges, html, "portraitEffectBadgesHTML");
        setAttributeIfChanged(els.portraitEffectBadges, "aria-hidden", effects.length ? "false" : "true");
        applyPortraitEffectAtmosphere(effects);
      }

      function applyPortraitEffectAtmosphere(effects = []) {
        const count = effects.length;
        const active = count > 0 && !state.gameOver;
        const intensity = count >= 4 ? "high" : count >= 2 ? "mid" : count === 1 ? "low" : "none";
        [els.hostess, els.hostPanel, els.boardPanel].forEach((node) => {
          if (!node) return;
          toggleClassIfChanged(node, "has-active-effects", active);
          if (active) {
            setStylePropertyIfChanged(node, "--effect-count", String(count));
            setAttributeIfChanged(node, "data-effect-count", String(count));
            setAttributeIfChanged(node, "data-effect-intensity", intensity);
            return;
          }
          removeStylePropertyIfPresent(node, "--effect-count");
          removeAttributeIfPresent(node, "data-effect-count");
          removeAttributeIfPresent(node, "data-effect-intensity");
        });
      }

      function renderStatus(losingPressure = playerLosingPressureState()) {
        const redMaterial = Number.isFinite(losingPressure.redMaterial) ? losingPressure.redMaterial : material(RED);
        const blackMaterial = Number.isFinite(losingPressure.blackMaterial) ? losingPressure.blackMaterial : material(BLACK);
        renderPortraitEffectBadges(losingPressure);
        renderLosingPressureBubbles(losingPressure);
        applySettlementAtmosphere();
        setTextIfChanged(els.phase, t(`phase.${state.phase}`) || PHASE_LABELS[state.phase] || state.phase);
        setTextIfChanged(els.material, t("status.material", { red: redMaterial, black: blackMaterial }));
        setTextIfChanged(els.result, state.lastEvent === "prototypeComplete" ? (state.locale === "en" ? "Stage complete" : "關卡結束") : t(state.gameOver ? (state.winner === RED ? "status.redWin" : "status.blackWin") : "status.playing"));
        if (els.clockRed) {
          const surrenderLabel = t("clock.surrenderHold");
          setAttributeIfChanged(els.clockRed, "aria-label", surrenderLabel);
          setAttributeIfChanged(els.clockRed, "title", surrenderLabel);
          els.clockRed.disabled = Boolean(state.gameOver);
        }
        if (!els.hint) return;
        let hintText = "";
        if (state.gameOver) {
          if (state.lastEvent === "prototypeComplete") {
            hintText = state.locale === "en" ? "Open the campaign result." : "可開啟旅程結果。";
          } else if (state.lastEvent === "playerTimeout") {
            hintText = t("hint.playerTimeout");
          } else if (state.lastEvent === "playerSurrender") {
            hintText = t("hint.playerSurrender");
          } else if (state.lastEvent === "aiTimeout") {
            hintText = t("hint.aiTimeout");
          } else {
            hintText = t(state.winner === RED ? "hint.playerWin" : "hint.playerLose");
          }
        } else if (state.turn === BLACK) {
          hintText = t("hint.aiThinking");
        } else if (state.selectedId) {
          hintText = t("hint.target");
        } else {
          hintText = t("hint.select");
        }
        setTextIfChanged(els.hint, hintText);
      }

      function splitPortraitCalloutText(text) {
        const raw = String(text || "").trim();
        if (!raw) return { left: "", right: "" };
        const manualIndex = raw.includes(PORTRAIT_CALLOUT_MANUAL_SPLIT)
          ? raw.indexOf(PORTRAIT_CALLOUT_MANUAL_SPLIT)
          : raw.indexOf(PORTRAIT_CALLOUT_ALT_SPLIT);
        if (manualIndex >= 0) {
          return {
            left: raw.slice(0, manualIndex).trim(),
            right: raw.slice(manualIndex + 1).trim()
          };
        }
        // English lines reflow in one horizontal callout to preserve word boundaries.
        if (state.locale === "en" && wagerDialoguePolicyActive()) return { left: raw, right: "" };
        if (raw.length < PORTRAIT_CALLOUT_AUTO_MIN_LENGTH) return { left: raw, right: "" };

        const punctuation = ["。", "！", "？", "，", "、", "；", "：", ".", "!", "?", ",", ";", ":"];
        let splitAt = -1;
        for (const mark of punctuation) {
          const index = raw.indexOf(mark);
          if (index > 0 && index + 1 <= PORTRAIT_CALLOUT_LEFT_MAX + 2) {
            splitAt = index + 1;
            break;
          }
        }
        if (splitAt < 0) splitAt = Math.min(PORTRAIT_CALLOUT_LEFT_MAX, Math.ceil(raw.length * 0.34));
        return {
          left: raw.slice(0, splitAt).trim(),
          right: raw.slice(splitAt).trim()
        };
      }

      function visiblePortraitCalloutText() {
        const split = state.dialogueAnimation.calloutSplit || { left: "", right: "" };
        // Intro is instant: preserve the authored halves, including English spacing.
        if (introActive()) return { leftText: split.left, rightText: split.right };
        const sourceText = state.dialogueAnimation.isFadingOut
          ? state.dialogueAnimation.fadingText
          : state.dialogueAnimation.visibleText;
        const visiblePlain = sourceText
          .split(PORTRAIT_CALLOUT_MANUAL_SPLIT).join("")
          .split(PORTRAIT_CALLOUT_ALT_SPLIT).join("");
        const leftText = visiblePlain.slice(0, split.left.length);
        const rightText = visiblePlain.slice(split.left.length, split.left.length + split.right.length);
        return { leftText, rightText };
      }

      function setCalloutText(node, text) {
        if (text.includes("♡")) setHTMLIfChanged(node, escapeHTML(text).replace(/♡/g, '<span class="surrender-heart">♡</span>'));
        else setTextIfChanged(node, text);
      }

      function renderDialogueFrame() {
        const { leftText, rightText } = visiblePortraitCalloutText();
        const calloutsVisible = !state.dialogueAnimation.isFadingOut;
        const dialogueFrameKey = [
          state.dialogueAnimation.visibleText,
          state.dialogueAnimation.fadingText,
          state.dialogueAnimation.isFadingOut ? 1 : 0,
          leftText,
          rightText
        ].join("|");
        if (state.renderCache.dialogueFrameKey === dialogueFrameKey) return;
        state.renderCache.dialogueFrameKey = dialogueFrameKey;
        setTextIfChanged(els.dialogue, state.dialogueAnimation.isFadingOut ? state.dialogueAnimation.fadingText : state.dialogueAnimation.visibleText);
        setTextIfChanged(els.portraitCallout, leftText);
        setTextIfChanged(els.portraitCalloutRight, rightText);
        toggleClassIfChanged(els.hostess, "has-left-callout", Boolean(leftText && calloutsVisible));
        toggleClassIfChanged(els.hostess, "has-right-callout", Boolean(rightText && calloutsVisible));
        const tutorialThought = state.dialogueAnimation.fullText === "……剛剛那顆棋，是不是動過了？" || state.dialogueAnimation.fullText === "...Did that piece just move?";
        document.body.dataset.dialogueOrigin = tutorialThought ? "onboarding" : "";
        setCalloutText(els.portraitCallout, leftText);
        const playerThought = Boolean(document.body.dataset.shimeiVoice) || state.dialogue === "……剛剛那顆棋，是不是動過了？" || state.dialogue === "...Did that piece just move?";
        els.portraitCallout.classList.toggle("is-player-thought", playerThought);
        els.portraitCalloutRight.classList.toggle("is-player-thought", playerThought);
        setCalloutText(els.portraitCalloutRight, rightText);
      }

      function randomRange(min, max) {
        return min + Math.random() * (max - min);
      }

      function randomizeDialoguePosition() {
        let nextX = Math.round(randomRange(-10, 10));
        let nextY = Math.round(randomRange(-12, 12));
        let nextRotate = Number(randomRange(-0.7, 0.7).toFixed(2));
        if (
          nextX === state.dialoguePosition.x &&
          nextY === state.dialoguePosition.y &&
          nextRotate === state.dialoguePosition.rotate
        ) {
          nextX = Math.max(-14, Math.min(14, nextX + 5));
        }
        state.dialoguePosition = {
          x: nextX,
          y: nextY,
          rotate: nextRotate,
          index: state.dialoguePosition.index + 1
        };
        setStylePropertyIfChanged(els.dialogue, "--dialogue-x", "0px");
        setStylePropertyIfChanged(els.dialogue, "--dialogue-y", "0px");
        setStylePropertyIfChanged(els.dialogue, "--dialogue-rotate", "0deg");
        setStylePropertyIfChanged(els.portraitCallout, "--callout-x", `${nextX}px`);
        setStylePropertyIfChanged(els.portraitCallout, "--callout-y", `${nextY}px`);
        setStylePropertyIfChanged(els.portraitCallout, "--callout-rotate", `${nextRotate}deg`);
      }

      function clearDialogueTimer() {
        if (state.dialogueAnimation.timer) {
          window.clearInterval(state.dialogueAnimation.timer);
          state.dialogueAnimation.timer = null;
        }
      }

      function clearDialogueExpiryTimer() {
        if (state.dialogueAnimation.expireTimer) {
          window.clearTimeout(state.dialogueAnimation.expireTimer);
          state.dialogueAnimation.expireTimer = null;
        }
      }

      function clearDialogueFadeTimer() {
        if (state.dialogueAnimation.fadeTimer) {
          window.clearTimeout(state.dialogueAnimation.fadeTimer);
          state.dialogueAnimation.fadeTimer = null;
        }
      }

      function finishDialogueCalloutFade() {
        state.dialogueAnimation.fadeTimer = null;
        if (!state.dialogueAnimation.isFadingOut) return;
        state.dialogueAnimation.fadingText = "";
        state.dialogueAnimation.isFadingOut = false;
        renderDialogueFrame();
      }

      function beginDialogueCalloutFade() {
        clearDialogueFadeTimer();
        state.dialogueAnimation.fadingText = state.dialogueAnimation.visibleText;
        state.dialogueAnimation.visibleText = "";
        state.dialogueAnimation.index = 0;
        state.dialogueAnimation.isFadingOut = true;
        renderDialogueFrame();
        state.dialogueAnimation.fadeTimer = window.setTimeout(finishDialogueCalloutFade, PORTRAIT_POPUP_FADE_OUT_MS);
      }

      function expireDialogueCallouts() {
        state.dialogueAnimation.expireTimer = null;
        if (state.choice.open?.eventId === "baseline_surrender_confirm" || state.dialogueAnimation.isAnimating || !state.dialogueAnimation.visibleText) return;
        beginDialogueCalloutFade();
      }

      function scheduleDialogueCalloutExpiry() {
        clearDialogueExpiryTimer();
        if (introActive() || (fetishItemShop?.isOpen() || shimeiPanel?.isOpen()) || !state.dialogueAnimation.fullText || state.dialogueAnimation.isAnimating) return;
        state.dialogueAnimation.expireTimer = window.setTimeout(expireDialogueCallouts, PORTRAIT_CALLOUT_LIFETIME_MS);
      }

      function finishDialogueAnimation() {
        clearDialogueTimer();
        state.dialogueAnimation.visibleText = state.dialogueAnimation.fullText;
        state.dialogueAnimation.index = state.dialogueAnimation.fullText.length;
        state.dialogueAnimation.isAnimating = false;
        els.dialogue.classList.remove("dialogue-enter", "dialogue-typing");
        renderDialogueFrame();
        scheduleDialogueCalloutExpiry();
      }

      function startDialogueAnimation(text) {
        clearDialogueTimer();
        clearDialogueExpiryTimer();
        clearDialogueFadeTimer();
        randomizeDialoguePosition();
        state.dialogueAnimation.fullText = text;
        state.dialogueAnimation.calloutSplit = splitPortraitCalloutText(text);
        state.dialogueAnimation.visibleText = "";
        state.dialogueAnimation.index = 0;
        state.dialogueAnimation.fadingText = "";
        state.dialogueAnimation.isFadingOut = false;
        state.dialogueAnimation.isAnimating = false;
        els.dialogue.classList.remove("dialogue-enter", "dialogue-typing");
        if (text.length === 0) {
          renderDialogueFrame();
          scheduleDialogueCalloutExpiry();
          return;
        }
        state.dialogueAnimation.isAnimating = true;
        els.dialogue.classList.add("dialogue-enter");
        els.dialogue.classList.add("dialogue-typing");
        renderDialogueFrame();

        state.dialogueAnimation.timer = window.setInterval(() => {
          state.dialogueAnimation.index += 1;
          state.dialogueAnimation.visibleText = state.dialogueAnimation.fullText.slice(0, state.dialogueAnimation.index);
          renderDialogueFrame();
          if (state.dialogueAnimation.index >= state.dialogueAnimation.fullText.length) {
            finishDialogueAnimation();
          }
        }, state.dialogueAnimation.tickMs);
      }

      function renderDialogue() {
        if (isTrueEndDialogueLocked() && state.dialogue && !allTrueEndScriptLines().includes(state.dialogue)) {
          state.dialogue = "";
        }
        if (state.dialogue !== state.dialogueAnimation.fullText) {
          startDialogueAnimation(state.dialogue);
          return;
        }
        renderDialogueFrame();
      }

      function renderMoveLog() {
        boardView.renderMoveLog(state.moveLog);
      }
      function boardPointPercent(point) {
        return window.ChessBoardView.boardPointPercent(point, ROWS, COLS);
      }
      let surrenderVoice = null;
      let surrenderSpeechTimer = 0;
      function clearSurrenderVoice() {
        window.clearTimeout(surrenderSpeechTimer);
        surrenderSpeechTimer = 0;
        if (!surrenderVoice) return;
        surrenderVoice = null;
        delete document.body.dataset.shimeiVoice;
        delete document.body.dataset.shimeiMotion;
      }
      function paintSurrenderVoice() {
        const active = state.choice.open;
        if (!surrenderVoice || active?.instanceId !== surrenderVoice.instanceId) return;
        const option = active.choices.find(choice => choice.id === surrenderVoice.optionId);
        if (!option) return;
        document.body.dataset.shimeiVoice = surrenderVoice.kind;
        document.body.dataset.shimeiMotion = introMotion.matches
          || document.documentElement.dataset.motion === "still" || document.body.dataset.motion === "still" ? "still" : "full";
        setDialogueLine(option.text, "surrenderPlayer");
        renderDialogue();
        finishDialogueAnimation();
        clearDialogueExpiryTimer();
      }
      function previewSurrender(optionId) {
        const active = state.choice.open;
        if (active?.eventId !== "baseline_surrender_confirm" || surrenderSpeechTimer) return;
        surrenderVoice = { instanceId: active.instanceId, optionId, kind: "preview" };
        paintSurrenderVoice();
      }
      function hideSurrenderPreview() {
        if (surrenderVoice?.kind !== "preview") return;
        clearSurrenderVoice();
        if (state.choice.open?.eventId !== "baseline_surrender_confirm") return;
        setDialogueLine(state.choice.open.line, "surrenderPortrait");
        renderDialogue();
        finishDialogueAnimation();
      }
      function saySurrender(optionId) {
        const active = state.choice.open;
        if (active?.eventId !== "baseline_surrender_confirm") return false;
        if (surrenderSpeechTimer) return true;
        surrenderVoice = { instanceId: active.instanceId, optionId, kind: "said" };
        paintSurrenderVoice();
        surrenderSpeechTimer = window.setTimeout(() => {
          const current = state.choice.open?.instanceId === active.instanceId;
          clearSurrenderVoice();
          if (current) resolveChoice(optionId);
        }, 1000);
        return true;
      }
      function cycleSurrender(direction) {
        if (surrenderSpeechTimer) return;
        const buttons = [...els.choiceOverlay.querySelectorAll("[data-choice-option]")];
        const index = buttons.indexOf(document.activeElement);
        buttons[(index + direction + buttons.length) % buttons.length]?.focus({ preventScroll: true });
      }
      function renderChoiceOverlay() {
        if (!els.choiceOverlay) return false;
        const portrait = state.choice.open?.eventId === "baseline_surrender_confirm";
        if (surrenderVoice && surrenderVoice.instanceId !== state.choice.open?.instanceId) clearSurrenderVoice();
        if (portrait && surrenderVoice) paintSurrenderVoice();
        const parent = portrait ? els.hostess.closest(".hostess-stage") : document.body;
        if (parent && els.choiceOverlay.parentElement !== parent) parent.appendChild(els.choiceOverlay);
        els.choiceOverlay.classList.toggle("surrender-portrait", portrait);
        return choiceOverlayController.render({
          active: state.choice.open,
          dialogLabel: t("choice.dialog"),
          speakerLabel: t("event.speaker")
        });
      }

      const fatalPresentation = window.ChessFatalPresentation.createController({
        getState: () => state.fatalBlunder,
        environment: {
          now: () => Date.now(),
          setTimeout: (callback, delay) => window.setTimeout(callback, delay),
          clearTimeout: (handle) => window.clearTimeout(handle),
          visibilityState: () => document.visibilityState
        },
        config: { pointHoldMs: FATAL_BLUNDER_POINT_HOLD_MS, previewHoldMs: FATAL_BLUNDER_KILLER_PREVIEW_HOLD_MS },
        view: {
          dom,
          documentPositionFollowing: Node.DOCUMENT_POSITION_FOLLOWING,
          elements: {
            baseImage: els.hostessFatalBlunderImage,
            pointImage: els.hostessFatalBlunderPointFingerImage,
            hostess: els.hostess,
            hostessBoard: els.hostessBoard,
            board: els.board
          }
        },
        flow: {
          beforeStart: () => {
            if (state.advantageReversalScene.active) {
              finishAdvantageReversalScene("fatal-blunder", { abort: !state.advantageReversalScene.committed, resumeClock: false });
            }
            cancelScheduledAIMove();
            resetAIMoveCGSequence();
            clearPortraitInteractionReaction("fatal-blunder", { immediate: true });
            clearHostessDamage(true);
            setUnderTableView(false, { reason: "fatal-blunder" });
          },
          pauseClock: () => setClockPaused("fatalBlunderScene"),
          resumeClock: () => resumeClockFromPause("fatalBlunderScene"),
          renderGame: () => render(),
          canRender: () => Boolean(state.pieces.length),
          canScheduleAI: () => !state.gameOver && state.turn === BLACK && !interactionBlocked() && !state.clock.pausedReason,
          scheduleAI: () => scheduleAIMove()
        },
        game: {
          canStart: () => !state.gameOver && state.turn === BLACK,
          getGeneration: () => state.gameGeneration,
          resolveKiller: () => resolveFatalBlunderKiller(),
          commitKiller: commitFatalBlunderKillerMove,
          invalidateBoard: () => { state.renderCache.boardRenderKey = ""; },
          setLastEvent: (event) => { state.lastEvent = event; },
          showDialogue: () => setDialogueLine(fatalBlunderDialogueLine(), "fatalBlunder"),
          playSound: playChessSound,
          clockPausedReason: () => state.clock.pausedReason
        }
      });

      function fatalBlunderImageElements() {
        return fatalPresentation.imageElements();
      }

      function fatalBlunderImagesReady() {
        return fatalPresentation.imagesReady();
      }

      function fatalBlunderSnapshot() {
        return fatalPresentation.snapshot();
      }

      function renderFatalBlunderPresentation() {
        return fatalPresentation.render();
      }

      function handleFatalBlunderImageError() {
        return fatalPresentation.imageError();
      }

      // Owner-made Spine portrait for service scenes that have one (created with the service controller).
      var serviceSpinePresenter = null;
      function render() {
        syncWagerOutcome();
        syncGameplayFeatureVisibility();
        const losingPressure = playerLosingPressureState();
        syncLosingPressurePresentation(losingPressure);
        renderFatalBlunderPresentation();
        renderBoard(losingPressure);
        boardCumStain.sync();
        renderCapturedPieces();
        renderStatus(losingPressure);
        renderFootrubParallelPresentation();
        renderAdvantageReversalScenePresentation();
        syncBraSlipFeedback();
        renderDialogue();
        serviceSpinePresenter?.sync(state.serviceMatch);
        renderMoveLog();
        renderSoundControls();
        renderChoiceOverlay();
        renderClock();
        renderCheatDirectorDebug();
        if (state.gameOver || state.fatalBlunder.active) { accusationPressure?.clearPose(); }
        if (gameplayFeatureEnabled("accusationBlur") && !bridgePrototype?.blocked()) {
          const applied = accusationPressure?.afterAI(state.aiMovesCompleted, { eligible: canPresentAccusationBlur() && wagerMechanicEligible("accusationBlur") });
          if (applied && wagerContext && window.ChessWagerDirector.spend(wagerRound(), "accusationBlur")) {
            wagerContext.uses.accusationBlur = (wagerContext.uses.accusationBlur || 0) + 1;
          }
        }
        if (bridgePrototype) bridgePrototype.sync();
        syncFetishItemPresentation();
        if (wagerPresentation) wagerPresentation.sync();
        unlockIntro?.sync();
        portraitCamera?.sync();
        portraitBoard?.sync(state.renderCache.boardRenderKey);
        portraitClock?.sync(clockSnapshot());
        syncPlayerIdleBeat();
      }

      function clearSelection() { return gameFlow.clearSelection(); }

      // Esc puts a picked-up piece back down; it never changes the turn or the position.
      function cancelSelection() {
        if (!state.selectedId || state.gameOver || interactionBlocked()) return false;
        clearSelection();
        render();
        return true;
      }

      function selectPiece(piece) { if (!underTableBoardLocked()) gameFlow.selectPiece(piece); }

      function handleBoardPointerOver(event) {
        return gameInputController.board.handlePointerOver(event);
      }

      function findLegalTarget(x, y) { return gameFlow.findLegalTarget(x, y); }

      function rejectMove(reason) { return gameFlow.rejectMove(reason); }

      function settleBoardWinner(winner, reason) { return gameFlow.settleBoardWinner(winner, reason); }

      function checkTerminalAfterMove(captured) { return gameFlow.checkTerminalAfterMove(captured); }

      function settleSideWithoutLegalMove(side) { return gameFlow.settleSideWithoutLegalMove(side); }

      function clearBoardMoveAnimation(renderAfter = false) { return gameFlow.clearBoardMoveAnimation(renderAfter); }

      function startBoardMoveAnimation(piece, from, to, captured, actor) { return gameFlow.startBoardMoveAnimation(piece, from, to, captured, actor); }


      function canRollbackAccusedMove(action) { return gameFlow.canRollbackAccusedMove(action); }
      function rollbackAccusedMove(action) { return gameFlow.rollbackAccusedMove(action); }
      function canPresentAccusationBlur() {
        return !serviceInvitationActive && !state.gameOver && state.turn === RED && document.visibilityState !== "hidden"
          && !isChoiceOpen() && !state.contentEvents.active && !advantageReversalBoardLocked()
          && !fatalBlunderBoardLocked() && !footrubParallelEventRunning() && !state.underTableView.open;
      }
      function applyLiveMove(piece, move, actor) { return gameFlow.applyLiveMove(piece, move, actor); }

      function cancelScheduledAIMove() {
        return aiScheduler.cancelMove();
      }

      function scheduleAIMove(delayMs = aiMoveDelayMs()) {
        if (Boolean(window.ChessCheatState && window.ChessCheatState.freeze)) delayMs = 0; /* cheat: opponent frozen */
        const motion = state.boardMoveFX.animation;
        if (motion?.moveShift && (!state.clock.enabled || state.clock.blackMs > 10000)) {
          delayMs = Math.max(delayMs, motion.durationMs);
        }
        return aiScheduler.scheduleMove(delayMs);
      }

      function fatalBlunderCandidateKind(candidate, board = state.pieces) {
        if (!candidate || !candidate.piece || !candidate.move) return "";
        const nextBoard = cloneBoard(board);
        const result = applyMoveToBoard(nextBoard, candidate.piece.id, candidate.move);
        if (result.captured && result.captured.type === "general" && result.captured.side === RED) {
          return "generalCapture";
        }
        if (isGeneralThreatened(RED, nextBoard) && !hasLegalMoveForSide(RED, nextBoard)) {
          return "checkmate";
        }
        return "";
      }

      function findFatalBlunderKillerMove(board = state.pieces) {
        if (wagerContext?.endgame) return null;
        const redGeneral = board.find((piece) => piece.alive && piece.side === RED && piece.type === "general");
        if (!redGeneral) return null;
        const lethal = legalMovesForSide(BLACK, board)
          .map((candidate) => ({ candidate, kind: fatalBlunderCandidateKind(candidate, board) }))
          .filter((entry) => Boolean(entry.kind))
          .sort((a, b) => {
            const kindGap = (b.kind === "generalCapture" ? 2 : 1) - (a.kind === "generalCapture" ? 2 : 1);
            if (kindGap) return kindGap;
            const captureGap = (b.candidate.move.captureValue || 0) - (a.candidate.move.captureValue || 0);
            if (captureGap) return captureGap;
            return String(a.candidate.piece.id).localeCompare(String(b.candidate.piece.id));
          });
        if (!lethal.length) return null;
        const { candidate, kind } = lethal[0];
        return Object.freeze({
          kind,
          generation: state.gameGeneration,
          boardKey: boardStateKey(board),
          pieceId: candidate.piece.id,
          pieceType: candidate.piece.type,
          label: displayLabelForPiece(candidate.piece),
          from: Object.freeze({ x: candidate.piece.x, y: candidate.piece.y }),
          to: Object.freeze({ x: candidate.move.x, y: candidate.move.y }),
          general: Object.freeze({ x: redGeneral.x, y: redGeneral.y }),
          move: Object.freeze({ ...candidate.move })
        });
      }

      function resolveFatalBlunderKiller(plan = state.fatalBlunder.killer) {
        if (!plan || plan.generation !== state.gameGeneration || plan.boardKey !== boardStateKey(state.pieces)) return null;
        const candidate = legalMovesForSide(BLACK).find(({ piece, move }) => (
          piece.id === plan.pieceId
          && piece.x === plan.from.x
          && piece.y === plan.from.y
          && move.x === plan.to.x
          && move.y === plan.to.y
          && (move.captureId || null) === (plan.move.captureId || null)
        ));
        if (!candidate || fatalBlunderCandidateKind(candidate) !== plan.kind) return null;
        return candidate;
      }

      function clearFatalBlunderTimer() {
        return fatalPresentation.clearTimer();
      }

      function runFatalBlunderStep(step) {
        return fatalPresentation.runStep(step);
      }

      function scheduleFatalBlunderStep(step, delayMs) {
        return fatalPresentation.schedule(step, delayMs);
      }

      function suspendFatalBlunderForVisibility() {
        return fatalPresentation.suspend();
      }

      function resumeFatalBlunderAfterVisibility() {
        return fatalPresentation.resume();
      }

      function fatalBlunderDialogueLine() {
        const lines = ["呵……親手把帥送到我的腳下了嗎。將死。"];
        return lines[Math.floor(Math.random() * lines.length)];
      }

      function enterFatalBlunderKillerPreview() {
        return fatalPresentation.enterPreview();
      }

      function finishFatalBlunderSequence(reason = "finish", options = {}) {
        return fatalPresentation.finish(reason, options);
      }

      function commitFatalBlunderKillerMove(killer) { return gameFlow.commitFatalBlunderKillerMove(killer); }

      function executeFatalBlunderKillerMove() {
        return fatalPresentation.execute();
      }

      function startFatalBlunderSequence(killer, playerMove = state.lastMove) {
        if (wagerDialoguePolicyActive() && Number(activeWagerTierId().slice(5)) <= 4) {
          // Keep the actual losing move, without the late-stage taunt scene.
          const resolved = resolveFatalBlunderKiller(killer);
          return resolved ? commitFatalBlunderKillerMove(resolved) : false;
        }
        return fatalPresentation.start(killer, playerMove);
      }

      function makePlayerMove(move) { if (!underTableBoardLocked()) gameFlow.makePlayerMove(move); }

      function legalMovesForSide(side, board = state.pieces, options = {}) {
        return chessRules.legalMovesForSide(side, board, options);
      }

      function hasLegalMoveForSide(side, board = state.pieces) {
        return chessRules.hasLegalMoveForSide(side, board);
      }

      function attackersOfSquare(side, x, y, board = state.pieces) {
        return chessRules.attackersOfSquare(side, x, y, board);
      }

      function checkmateAttackers(board = state.pieces) {
        const redGeneral = board.find((piece) => piece.alive && piece.side === RED && piece.type === "general");
        if (!redGeneral) return [];
        return attackersOfSquare(BLACK, redGeneral.x, redGeneral.y, board);
      }

      function minAttackerValue(side, x, y, board = state.pieces) {
        return chessRules.minAttackerValue(side, x, y, board);
      }

      function sideHasSquareAttacker(side, x, y, board = state.pieces, ignoredPieceId = "") {
        return chessRules.sideHasSquareAttacker(side, x, y, board, ignoredPieceId);
      }

      function sideCanCaptureGeneral(side, targetSide, board = state.pieces) {
        return chessRules.sideCanCaptureGeneral(side, targetSide, board);
      }

      function pieceActivityBonus(piece, board = state.pieces) {
        return aiEngine.pieceActivityBonus(piece, board);
      }

      function evaluateSideTacticalStructure(side, board = state.pieces) {
        return aiEngine.evaluateSideTacticalStructure(side, board);
      }

      function boardEvaluationBreakdown(board = state.pieces) {
        return aiEngine.boardEvaluationBreakdown(board);
      }

      function evaluateBoardForBlack(board = state.pieces) {
        return aiEngine.evaluateBoardForBlack(board);
      }

      function isPlayerTrulyLosingForPressure({ score, materialGap, redInCheck, immediateThreat }, thresholds = {}) {
        const scoreLevel1 = Number.isFinite(thresholds.scoreLevel1) ? thresholds.scoreLevel1 : LOSING_PRESSURE_SCORE_LEVEL_1;
        const scoreLevel2 = Number.isFinite(thresholds.scoreLevel2) ? thresholds.scoreLevel2 : LOSING_PRESSURE_SCORE_LEVEL_2;
        const materialLevel1 = Number.isFinite(thresholds.materialLevel1) ? thresholds.materialLevel1 : LOSING_PRESSURE_MATERIAL_LEVEL_1;
        const combinedMaterialLevel1 = Number.isFinite(thresholds.combinedMaterialLevel1) ? thresholds.combinedMaterialLevel1 : LOSING_PRESSURE_COMBINED_MATERIAL_LEVEL_1;
        const materialLevel2 = Number.isFinite(thresholds.materialLevel2) ? thresholds.materialLevel2 : LOSING_PRESSURE_MATERIAL_LEVEL_2;
        const combinedDeficit = materialGap >= combinedMaterialLevel1 && score >= scoreLevel1;
        const severeMaterialDeficit = materialGap >= materialLevel2;
        const severeBoardScore = score >= scoreLevel2;
        const supportedCheck = redInCheck && materialGap >= materialLevel1 && score >= scoreLevel1;
        const collapsingCheck = immediateThreat && (severeMaterialDeficit || severeBoardScore);
        return combinedDeficit || severeMaterialDeficit || severeBoardScore || supportedCheck || collapsingCheck;
      }

      function losingPressureLevelFromSignals(signals, useReleaseThresholds = false) {
        const thresholds = useReleaseThresholds
          ? {
              scoreLevel1: LOSING_PRESSURE_RELEASE_SCORE_LEVEL_1,
              scoreLevel2: LOSING_PRESSURE_RELEASE_SCORE_LEVEL_2,
              scoreLevel3: LOSING_PRESSURE_RELEASE_SCORE_LEVEL_3,
              materialLevel1: LOSING_PRESSURE_RELEASE_MATERIAL_LEVEL_1,
              combinedMaterialLevel1: LOSING_PRESSURE_RELEASE_COMBINED_MATERIAL_LEVEL_1,
              materialLevel2: LOSING_PRESSURE_RELEASE_MATERIAL_LEVEL_2,
              materialLevel3: LOSING_PRESSURE_RELEASE_MATERIAL_LEVEL_3
            }
          : {
              scoreLevel1: LOSING_PRESSURE_SCORE_LEVEL_1,
              scoreLevel2: LOSING_PRESSURE_SCORE_LEVEL_2,
              scoreLevel3: LOSING_PRESSURE_SCORE_LEVEL_3,
              materialLevel1: LOSING_PRESSURE_MATERIAL_LEVEL_1,
              combinedMaterialLevel1: LOSING_PRESSURE_COMBINED_MATERIAL_LEVEL_1,
              materialLevel2: LOSING_PRESSURE_MATERIAL_LEVEL_2,
              materialLevel3: LOSING_PRESSURE_MATERIAL_LEVEL_3
            };
        const trulyLosing = isPlayerTrulyLosingForPressure(signals, thresholds);
        if (!trulyLosing) return 0;
        let level = 1;
        if (
          signals.score >= thresholds.scoreLevel2
          || signals.materialGap >= thresholds.materialLevel2
          || (signals.redInCheck && signals.materialGap >= thresholds.combinedMaterialLevel1)
        ) level = 2;
        if (
          signals.score >= thresholds.scoreLevel3
          || signals.materialGap >= thresholds.materialLevel3
          || (signals.immediateThreat && (signals.score >= thresholds.scoreLevel2 || signals.materialGap >= thresholds.materialLevel2))
        ) level = 3;
        return level;
      }

      function resolveLosingPressureLevel(signals, previousLevel = 0) {
        const rawLevel = losingPressureLevelFromSignals(signals, false);
        const latchedLevel = Math.max(0, Math.min(3, Math.round(Number(previousLevel) || 0)));
        if (latchedLevel === 0 || rawLevel >= latchedLevel) {
          return { level: rawLevel, rawLevel, releaseLevel: rawLevel };
        }
        const releaseLevel = losingPressureLevelFromSignals(signals, true);
        return {
          level: Math.max(rawLevel, Math.min(latchedLevel, releaseLevel)),
          rawLevel,
          releaseLevel
        };
      }

      function boardStateKey(board = state.pieces) {
        return board
          .filter((piece) => piece.alive)
          .map((piece) => `${piece.id}:${piece.x},${piece.y}`)
          .join("|");
      }

      function cloneLosingPressureState(pressure) {
        return { ...pressure };
      }

      function playerLosingPressureState(board = state.pieces) {
        if (!gameplayFeatureEnabled("losingPressure")) {
          return { active: false, level: 0, score: 0, materialGap: 0, redInCheck: false, immediateThreat: false };
        }
        if (state.gameOver) {
          return { active: false, level: 0, score: 0, materialGap: 0, redInCheck: false, immediateThreat: false };
        }
        const cacheKey = board === state.pieces ? boardStateKey(board) : "";
        if (
          cacheKey &&
          state.renderCache.losingPressureKey === cacheKey &&
          state.renderCache.losingPressureState
        ) {
          return cloneLosingPressureState(state.renderCache.losingPressureState);
        }
        const score = evaluateBoardForBlack(board);
        const redMaterial = material(RED, board);
        const blackMaterial = material(BLACK, board);
        const materialGap = blackMaterial - redMaterial;
        const redInCheck = isGeneralThreatened(RED, board);
        const immediateThreat = sideCanCaptureGeneral(BLACK, RED, board);
        const signals = { score, materialGap, redInCheck, immediateThreat };
        const previousLevel = board === state.pieces ? state.losingPressurePresentation.level : 0;
        const resolution = resolveLosingPressureLevel(signals, previousLevel);
        const level = resolution.level;
        const copy = LOSING_PRESSURE_COPY[level] || null;
        const pressure = {
          active: level > 0,
          level,
          rawLevel: resolution.rawLevel,
          releaseLevel: resolution.releaseLevel,
          hysteresisApplied: level !== resolution.rawLevel,
          score,
          materialGap,
          redMaterial,
          blackMaterial,
          redInCheck,
          immediateThreat,
          title: copy ? copy.title : "",
          detail: copy ? copy.detail : ""
        };
        if (cacheKey) {
          state.renderCache.losingPressureKey = cacheKey;
          state.renderCache.losingPressureState = cloneLosingPressureState(pressure);
        }
        return pressure;
      }

      function losingPressurePresentationSnapshot() {
        return characterPresentation.losingPressure.snapshot();
      }

      function cancelLosingPressurePresentationFrame() {
        return characterPresentation.losingPressure.cancelFrame();
      }

      function clearLosingPressurePresentationTimers() {
        return characterPresentation.losingPressure.clearTimers();
      }

      function finishLosingPressureCGEntryPulse() {
        return characterPresentation.losingPressure.finishPulse();
      }

      function resetLosingPressurePresentation() {
        return characterPresentation.losingPressure.reset();
      }

      function canTriggerLosingPressureCG(turnIndex = currentTurnIndex()) {
        return characterPresentation.losingPressure.canTrigger(turnIndex);
      }

      function triggerLosingPressureCGEntry(level, reason = "entry") {
        return characterPresentation.losingPressure.trigger(level, reason);
      }

      function scheduleLosingPressureCGHide() {
        return characterPresentation.losingPressure.scheduleHide();
      }

      function syncLosingPressurePresentation(pressure) {
        return characterPresentation.losingPressure.sync(pressure);
      }

      function handleLosingPressureImageError() {
        return characterPresentation.losingPressure.handleImageError();
      }

      function deterministicMoveTieBreak(piece, move) {
        return aiEngine.deterministicMoveTieBreak(piece, move);
      }

      function cheapAIMoveOrderScore(candidate) {
        return aiEngine.cheapMoveOrderScore(candidate);
      }

      function cheapSoftAIMoveOrderScore(candidate) {
        return aiEngine.cheapSoftMoveOrderScore(candidate);
      }

      function limitAIMoveScoringCandidates(moves, board = state.pieces, metrics = null) {
        return aiEngine.limitRootCandidates(moves, board, metrics, aiEngine.profile());
      }

      function quiescenceSearchForBlack(board, sideToMove, depth, alpha = -Infinity, beta = Infinity, metrics = null, rootDepth = depth) {
        return aiEngine.quiescenceSearch(
          board,
          sideToMove,
          depth,
          alpha,
          beta,
          metrics,
          rootDepth,
          aiEngine.profile()
        );
      }

      function searchBoardForBlack(board, sideToMove, depth, alpha = -Infinity, beta = Infinity, metrics = null) {
        return aiEngine.search(board, sideToMove, depth, alpha, beta, metrics, aiEngine.profile());
      }

      function scoreAIMove(candidate, board = state.pieces, metrics = null) {
        return aiEngine.scoreSearchMove(candidate, board, metrics, aiEngine.profile());
      }

      function scoreSoftAIMove(candidate, board = state.pieces) {
        return aiEngine.scoreSoftMove(candidate, board);
      }

      function scoreMaterialAIMove(candidate, board = state.pieces) {
        return aiEngine.scoreMaterialMove(candidate, board, aiEngine.profile());
      }

      function selectAIMoveScorer(metrics = null, board = state.pieces) {
        return aiEngine.selectScorer(metrics, board, aiEngine.profile());
      }

      function rankAIMoves(moves, scorer, board = state.pieces, metrics = null) {
        return aiEngine.rankMoves(moves, scorer, board, metrics, aiEngine.profile());
      }

      function percentileValue(values, percentile = 0.95) {
        if (!values.length) return 0;
        const sorted = values.slice().sort((a, b) => a - b);
        const index = Math.max(0, Math.min(sorted.length - 1, Math.ceil(sorted.length * percentile) - 1));
        return sorted[index];
      }

      function cancelAIWarmup() {
        return aiScheduler.cancelWarmup();
      }

      function markAIWarmupComplete() {
        cancelAIWarmup();
        state.aiWarmup.warmed = true;
        state.aiWarmup.profileKey = aiProfileKey();
      }

      function warmAIPath() {
        const profileKey = aiProfileKey();
        if (document.visibilityState === "hidden" || state.gameOver || interactionBlocked() || state.aiWarmup.warmed && state.aiWarmup.profileKey === profileKey || state.pieces.length === 0) return false;
        const warmBoard = cloneBoard(state.pieces);
        const profile = aiLevelConfig();
        const moves = legalMovesForSide(BLACK, warmBoard, {
          prelimit: profile.legalLimit,
          orderScore: profile.scorer === "soft" ? cheapSoftAIMoveOrderScore : cheapAIMoveOrderScore
        });
        if (!moves.length) {
          state.aiWarmup.warmed = true;
          state.aiWarmup.profileKey = profileKey;
          return false;
        }
        const metrics = aiEngine.createMetrics(profile);
        const candidate = limitAIMoveScoringCandidates(moves, warmBoard)[0];
        if (candidate) selectAIMoveScorer(metrics, warmBoard)(candidate);
        state.aiWarmup.warmed = true;
        state.aiWarmup.profileKey = profileKey;
        return true;
      }

      function scheduleAIWarmup() {
        return aiScheduler.scheduleWarmup();
      }

      function makeAIMove() {
        aiReplyPortraitTransition = true;
        try {
          return gameFlow.makeAIMove();
        } finally {
          clearAIThinkingPresentation("aiReply");
          aiReplyPortraitTransition = false;
          renderFootrubParallelPresentation();
          playQueuedWagerPortraitTease();
        }
      }

      function setBoardKeyboardFocus(x, y, focus = false) {
        return gameInputController.board.setKeyboardFocus(x, y, focus);
      }
      function handleBoardFocusIn(event) {
        return gameInputController.board.handleFocusIn(event);
      }

      function handleBoardKeyDown(event) {
        return gameInputController.board.handleKeyDown(event);
      }

      function handleCellClick(event) {
        return gameInputController.board.handleCellClick(event);
      }

      function restartGame() {
        if (wagerEnabled && wagerPresentation && !bridgePrototype?.snapshot().active) {
          wagerPresentation.requestWager();
          return;
        }
        return gameSession.restartGame();
      }

/* release:debug-mutators-0 */      function detectClickZone(event, zoneRoot = null) {
        const target = event && event.target;
        if (target && target.closest && target.closest('[data-testid="advantage-reversal-chess-hotspot"]')) {
          return "advantage-reversal-chess";
        }
        const root = zoneRoot || (target && target.closest ? target.closest("[data-testid='hostess'], [data-testid='board']") : null);
        if (!root) return "scene-edge";
        if (root === els.board || root.dataset && root.dataset.testid === "board") return "board";
        if (root === els.hostess || root.dataset && root.dataset.testid === "hostess") {
          const reversal = state.advantageReversalScene;
          if (event?.detail === 0 && target === root && reversal.plan?.finalEndgame) {
            if (reversal.phase === "floorBait") return "advantage-reversal-chess";
            if (reversal.phase === "waiting" || reversal.phase === "sniffing") return "under-table-toggle";
          }
          const rect = root.getBoundingClientRect();
          // Keep the original gameplay hit frame around the character. The
          // panoramic art is wider, but face/chest zones must not expand with it.
          const frameWidth = portraitCamera?.snapshot().enabled
            ? Math.min(rect.width, root.closest('[data-testid="hostess-stage"]').getBoundingClientRect().width)
            : rect.width;
          const frameLeft = rect.left + (rect.width - frameWidth) / 2;
          const width = Math.max(1, frameWidth);
          const height = Math.max(1, rect.height);
          const xRatio = ((event && Number(event.clientX)) || frameLeft) - frameLeft;
          const yRatio = ((event && Number(event.clientY)) || rect.top) - rect.top;
          const x = xRatio / width;
          const y = yRatio / height;
          if (state.underTableView.open && event && event.detail === 0) return "under-table-shoe";
          if (x < 0 || x > 1) return "portrait-edge";
          if (y >= 0.8) return "under-table-toggle";
          if (state.underTableView.open) {
            if (event && event.detail === 0) return "under-table-shoe";
            if (x >= 0.18 && x <= 0.82 && y >= 0.22 && y <= 0.64) return "under-table-shoe";
            return "under-table-view";
          }
          if (x >= 0.32 && x <= 0.68 && y >= 0.08 && y <= 0.34) return "portrait-face";
          if (x >= 0.22 && x <= 0.78 && y > 0.34 && y <= 0.72) return "portrait-chest";
          return "portrait-edge";
        }
        return "scene-edge";
      }

      function rememberClickZone(zone) {
        state.lastClickZone = zone || "scene-edge";
        return state.lastClickZone;
      }

      function cancelPortraitInteractionReactionFrame() {
        return characterPresentation.portrait.cancelFrame();
      }

      function availablePortraitReactionVariants() {
        return characterPresentation.portrait.available();
      }

      function choosePortraitReactionVariant(rng = Math.random) {
        return characterPresentation.portrait.choose(rng);
      }

      function portraitReactionSnapshot() {
        return characterPresentation.portrait.snapshot();
      }

      function schedulePortraitInteractionReactionFrame(variant) {
        return characterPresentation.portrait.scheduleFrame(variant);
      }

      function showStandardPortraitInteractionLayer() {
        return characterPresentation.portrait.showStandard();
      }

      function showChestPortraitInteractionLayer() {
        return characterPresentation.portrait.showChest();
      }

      function availableAIThinkingVisuals() {
        return characterPresentation.aiThinking.available();
      }

      function chooseAIThinkingVisual(rng = Math.random) {
        return characterPresentation.aiThinking.choose(rng);
      }

      function aiThinkingCGSnapshot() {
        return characterPresentation.aiThinking.snapshot();
      }

      function cancelAIThinkingFrame() {
        return characterPresentation.aiThinking.cancelFrame();
      }

      function clearAIThinkingPresentation(reason = "complete") {
        return characterPresentation.aiThinking.clear(reason);
      }

      function startAIThinkingPresentation(durationMs, rng = Math.random) {
        return characterPresentation.aiThinking.start(durationMs, rng);
      }

      function resetAIThinkingPresentation() {
        return characterPresentation.aiThinking.reset();
      }

      function handleAIThinkingImageError() {
        return characterPresentation.aiThinking.handleImageError();
      }

      function aiMoveCGSnapshot() {
        return characterPresentation.aiMove.snapshot();
      }

      function cancelAIMoveCGFrame() {
        return characterPresentation.aiMove.cancelFrame();
      }

      function clearAIMoveCGSequence(reason = "complete") {
        return characterPresentation.aiMove.clear(reason);
      }

      function resetAIMoveCGSequence() {
        return characterPresentation.aiMove.reset();
      }

      function scheduleAIMoveCGClass(phase, token) {
        return characterPresentation.aiMove.scheduleClass(phase, token);
      }

      function showAIMoveCGPressPhase(token = state.aiMoveCG.sequence) {
        return characterPresentation.aiMove.showPress(token);
      }

      function startAIMoveCGSequence(options = {}) {
        if (serviceInvitationActive) return false;
        return characterPresentation.aiMove.start(options);
      }

      function handleAIMoveCGImageError(kind) {
        return characterPresentation.aiMove.handleImageError(kind);
      }

      function finalizePortraitInteractionReactionLayer() {
        return characterPresentation.portrait.finalize();
      }

      function clearPortraitInteractionReaction(reason = "complete", options = {}) {
        return characterPresentation.portrait.clear(reason, options);
      }

      function handlePortraitInteractionImageError() {
        return characterPresentation.portrait.handleImageError();
      }

      function handlePortraitChestReactionImageError() {
        return characterPresentation.portrait.handleChestImageError();
      }

      function applyPortraitInteractionResult(result, zone, eventId) {
        if (!result || result.type !== "arousalGain") {
          return { applied: applyContentEventResult(result, { eventId }), type: result && result.type || "" };
        }
        if (validateContentEventResult(result)) return { applied: false, type: result.type };
        const chestPeek = zone === "portrait-chest";
        return {
          ...gainArousal(
            chestPeek ? DISTRACTING_PEEK_AROUSAL_GAIN : result.amount,
            chestPeek ? "portraitChestPeek" : result.source || eventId || "portraitTaunt",
            { oncePerTurnKey: result.oncePerTurn ? PORTRAIT_INTERACTION_ONCE_KEY : "" }
          ),
          type: result.type
        };
      }

      function startPortraitInteractionReaction(zone = "portrait-edge", options = {}) {
        return characterPresentation.portrait.start(zone, options);
      }

      function handleScenePointerClick(event) {
        if (wagerPresentation?.handleBankruptcyPortraitClick()) return "bankruptcy-portrait";
        if (state.gameOver) {
          // Tap/click/Enter on the portrait during a service ending only paces the ending lines.
          if (serviceEndingHoldsDialogue()) {
            serviceMatchController.advanceEnding();
            return "service-ending";
          }
          restartGame();
          return "restart";
        }
        if (state.trueEndMatch?.active) return "true-end-match";
        // A portrait tap during the service opening paces its lines; the board stays playable.
        if (serviceIntroHoldsDialogue() && serviceMatchController.advancePaced().ok) return "service-intro";
        const zone = rememberClickZone(detectClickZone(event));
        if (state.advantageReversalScene.active) {
          if (state.advantageReversalScene.phase === "waiting" && zone === "under-table-toggle") {
            openAdvantageReversalFloorView();
            return zone;
          }
          if (state.advantageReversalScene.phase === "floorBait" && zone === "advantage-reversal-chess") {
            triggerAdvantageReversalTrap();
            return zone;
          }
          if (state.advantageReversalScene.phase === "floorBait" && zone === "under-table-toggle") {
            closeAdvantageReversalFloorView();
            return zone;
          }
          if (state.advantageReversalScene.phase === "sniffing" && zone === "under-table-toggle") {
            returnFromAdvantageReversalSniff();
            return zone;
          }
          return "advantage-reversal-locked";
        }
        if (interactionBlocked()) return "interaction-locked";
        if (zone === "under-table-toggle") {
          toggleUnderTableView({ reason: "bottom-click" });
          return zone;
        }
        if (zone === "under-table-shoe") {
          peekUnderTableShoes();
          return zone;
        }
        if (zone.startsWith("portrait-")) {
          handleHostClick(zone);
        }
        return zone;
      }

      function handleHostClick(zone = "portrait-edge", options = {}) {
        return startPortraitInteractionReaction(zone, options);
      }

/* release:test-mutators-31 */
/* release:test-mutators-32 */
/* release:test-mutators-33 */
/* release:test-mutators-34 */
/* release:test-mutators-35 */
/* release:test-mutators-36 */
/* release:test-mutators-37 */
/* release:test-mutators-38 */
/* release:test-mutators-39 */
/* release:test-mutators-40 */
/* release:test-mutators-41 */
/* release:test-mutators-42 */
/* release:test-mutators-43 */
/* release:test-mutators-44 */
/* release:test-mutators-45 */
/* release:test-mutators-46 */
      function bindEvents() {
        return gameInputController.bind();
      }

      function canShowPlayerIdleBeat() {
        const trueEndLocked = typeof isTrueEndDialogueLocked === "function"
          ? isTrueEndDialogueLocked()
          : Boolean(state.trueEndMatch?.active || document.body?.dataset?.trueEndRide === "1");
        return !state.gameOver && state.turn === RED && !state.clock.pausedReason
          && document.visibilityState !== "hidden" && !interactionBlocked()
          && !serviceInvitationActive && !state.serviceMatch?.active && !trueEndLocked && !bridgePrototype?.snapshot().active
          && !isFetishItemShopBusy() && !braSlipCue
          && !state.losingPressurePresentation.active && portraitCameraBlockReasons().length === 0;
      }

      function syncPlayerIdleBeat() {
        const key = [state.gameGeneration, state.moveSequence, state.turn].join(":");
        if (playerIdleBeat.key !== key) {
          playerIdleBeat.key = key;
          playerIdleBeat.fired = false;
          playerIdleBeat.active = false;
          startIdleTimer();
          setEmotion(state.emotion);
        } else if (playerIdleBeat.active && !canShowPlayerIdleBeat()) {
          playerIdleBeat.active = false;
          setEmotion(state.emotion);
        }
      }

      function endPlayerIdleBeat() {
        if (playerIdleBeat.active) {
          playerIdleBeat.active = false;
          setEmotion(state.emotion);
        }
      }

      function onPlayerIdleActivity() {
        endPlayerIdleBeat();
        startIdleTimer();
      }

      function showPlayerIdleBeat() {
        if (playerIdleBeat.fired || !canShowPlayerIdleBeat()) return false;
        playerIdleBeat.fired = true;
        playerIdleBeat.active = true;
        state.lastEvent = "idle";
        setEmotion(state.emotion);
        return true;
      }

      function idleTickIntervalMs() {
        return 15000;
      }

      function stopIdleTimer() {
        endPlayerIdleBeat();
        return gameLifecycle.stopIdle();
      }

      function startIdleTimer() {
        return gameLifecycle.startIdle();
      }


      function suspendTransientEffectsForVisibility() {
        return gameSession.suspendTransientEffectsForVisibility();
      }

      function resumeTransientEffectsAfterVisibility() {
        return gameSession.resumeTransientEffectsAfterVisibility();
      }

      function handlePageHideLifecycle() {
        if (localSaveWipeReloading || titleProgressResetting) return;
        fetishItemShop?.close("pagehide");
        shimeiPanel?.close("pagehide");
        if (fetishItemSale && !fetishItemSale.paying) finishFetishItemSale(fetishItemSale);
        return gameSession.handlePageHideLifecycle();
      }

      function suspendDocumentRuntimeForVisibility() {
        if (localSaveWipeReloading || titleProgressResetting) return;
        return gameSession.suspendDocumentRuntimeForVisibility();
      }

      function resumeDocumentRuntimeAfterVisibility() {
        if (titleProgressResetting) return;
        gameSession.resumeDocumentRuntimeAfterVisibility();
        syncWagerOutcome();
        playQueuedWagerPortraitTease();
        syncFetishItemPresentation();
      }

      const aiScheduler = window.ChessGameLifecycle.createAIScheduler({
        timers: {
          now: () => Date.now(),
          setTimeout: (callback, delayMs) => window.setTimeout(callback, delayMs),
          clearTimeout: (handle) => window.clearTimeout(handle),
          requestIdleCallback: typeof window.requestIdleCallback === "function"
            ? (callback, options) => window.requestIdleCallback(callback, options)
            : null,
          cancelIdleCallback: typeof window.cancelIdleCallback === "function"
            ? (handle) => window.cancelIdleCallback(handle)
            : null
        },
        move: {
          getGeneration: () => state.gameGeneration,
          canSchedule: () => !state.gameOver
            && state.turn === BLACK
            && !interactionBlocked()
            && !state.clock.pausedReason
            && document.visibilityState !== "hidden",
          onScheduled: ({ delayMs }) => {
            const disadvantage = syncAIThinkingEligibility();
            if (delayMs > 0 && disadvantage.playerWinning) startAIThinkingPresentation(delayMs);
          },
          onClear: (reason) => {
            if (reason !== "elapsed") clearAIThinkingPresentation(reason);
          },
          onRun: () => (Boolean(window.ChessCheatState && window.ChessCheatState.freeze) ? cheatPassAITurn() : makeAIMove())
        },
        warmup: {
          timeoutMs: () => AI_WARMUP_IDLE_TIMEOUT_MS,
          canSchedule: () => document.visibilityState !== "hidden"
            && !state.gameOver
            && !interactionBlocked()
            && !(state.aiWarmup.warmed && state.aiWarmup.profileKey === aiProfileKey()),
          onRun: () => warmAIPath()
        }
      });

      /* ---- local cheat panel hooks (not part of the original game; see runtime/cheat-panel.js) ---- */
      function cheatPassAITurn() {
        if (state.gameOver || state.turn !== BLACK) return false;
        clearAIThinkingPresentation("cheat-freeze");
        state.turn = RED;
        switchClockTo(RED);
        render();
        return true;
      }
      /* Start position, but your two edge columns (x = 0 and 8) hold 5 chariots each on your half (rows 5-9). */
      function cheatRookStartPieces() {
        const pieces = createInitialPieces().filter((piece) => !(piece.side === RED && (piece.x === 0 || piece.x === 8)));
        [0, 8].forEach((x) => {
          for (let y = 5; y <= 9; y += 1) pieces.push(createPiece("r_cheat_r_" + x + "_" + y, RED, "chariot", x, y));
        });
        return pieces;
      }
      function cheatForcingMechanics() {
        return Boolean(window.ChessCheatState && window.ChessCheatState.forceUntil > Date.now());
      }
      const CHEAT_EFFECTS = Object.freeze([
        { id: "footrub", group: "Scenes (animation + effect)", label: "Foot rub → vision blur", event: "slice4.footrub-vision" },
        { id: "footjob", group: "Scenes (animation + effect)", label: "Footjob → name corruption", event: "slice5.footjob-corruption" },
        { id: "stroke", group: "Scenes (animation + effect)", label: "Stroke → name corruption", event: "seduction.stroke-corruption" },
        { id: "shoesniff", group: "Scenes (animation + effect)", label: "Shoe sniff → vision jam + name corruption", event: "slice10.shoesniff-max" },
        { id: "taunt", group: "Scenes (animation + effect)", label: "Portrait taunt", event: "slice2.portrait-taunt" },
        { id: "sensory", group: "Scenes (animation + effect)", label: "Sensory temptation (choice)", event: "core.sensory-pressure-demo" },
        { id: "reversal", group: "Scenes (animation + effect)", label: "Advantage reversal (her board cheat)", event: "slice8.advantage-reversal" },
        { id: "vision1", group: "Debuffs (direct)", label: "Vision jam Lv.1 (3 turns)" },
        { id: "vision2", group: "Debuffs (direct)", label: "Vision jam Lv.2 (3 turns)" },
        { id: "vision3", group: "Debuffs (direct)", label: "Vision jam Lv.3 (3 turns)" },
        { id: "corrupt1", group: "Debuffs (direct)", label: "Name corruption Lv.1" },
        { id: "corrupt2", group: "Debuffs (direct)", label: "Name corruption Lv.2" },
        { id: "corrupt3", group: "Debuffs (direct)", label: "Name corruption Lv.3" },
        { id: "falseOpening", group: "Debuffs (direct)", label: "False opening (bait move)" },
        { id: "switchChess", group: "Her cheats", label: "Switch chess (swaps pieces)" },
        { id: "revive", group: "Her cheats", label: "Revive one of her captured pieces" },
        { id: "pressure_vision_1", group: "Choice prompts", label: "Vision pressure prompt", choice: true },
        { id: "temptation_target_offer", group: "Choice prompts", label: "Temptation target prompt", choice: true },
        { id: "unfair_exchange_contract", group: "Choice prompts", label: "Unfair exchange contract", choice: true }
      ].map((effect) => Object.freeze(effect)));
      function cheatTriggerEffect(id) {
        const effect = CHEAT_EFFECTS.find((entry) => entry.id === id);
        if (!effect) return { ok: false, error: "unknown-effect" };
        if (state.gameOver) return { ok: false, error: "game-over" };
        window.ChessCheatState = window.ChessCheatState || {};
        window.ChessCheatState.forceUntil = Date.now() + 45000;
        let ok = false;
        if (effect.event) ok = Boolean(startContentEvent(effect.event, { trigger: "cheat" }, { force: true }));
        else if (/^vision[123]$/.test(id)) ok = Boolean(applyVisionDebuff(Number(id.slice(-1)), 3));
        else if (/^corrupt[123]$/.test(id)) ok = Boolean(applyPieceNameCorruption(Number(id.slice(-1)), "cheat"));
        else if (id === "falseOpening") {
          const unlocked = state.cheatUnlocked;
          state.cheatUnlocked = true;
          try { ok = Boolean(createFalseOpening()); } finally { state.cheatUnlocked = unlocked; }
        } else if (id === "switchChess") ok = Boolean(performSwitchChessCheat({ source: "cheat" }));
        else if (id === "revive") ok = Boolean(performReviveCheat({ source: "cheat" }));
        else if (effect.choice) ok = Boolean(forceChoiceEvent(id));
        render();
        if (!ok) window.ChessCheatState.forceUntil = 0;
        return ok ? { ok: true } : { ok: false, error: "not-available-now" };
      }
      function cheatClearDebuffs() {
        clearVisionDebuff();
        clearPieceNameCorruption("cheat");
        clearTemptationTarget("cheat");
        clearFalseOpening();
        render();
        return { ok: true };
      }
      window.ChessCheat = Object.freeze({
        effects: CHEAT_EFFECTS.map(({ id, group, label }) => ({ id, group, label })),
        triggerEffect: cheatTriggerEffect,
        clearDebuffs: cheatClearDebuffs,
        snapshot() {
          const economy = wagerEconomy ? wagerEconomy.snapshot() : null;
          return {
            balance: economy ? economy.balance : null,
            matchActive: Boolean(economy && economy.active),
            turn: state.turn === RED ? "you" : "opponent",
            gameOver: Boolean(state.gameOver),
            frozen: Boolean(window.ChessCheatState && window.ChessCheatState.freeze),
            unlimitedTime: Boolean(window.ChessCheatState && window.ChessCheatState.unlimitedTime),
            yourTimeMs: Math.round(state.clock.redMs)
          };
        },
        setMoney(amount) {
          if (!wagerEconomy || typeof wagerEconomy.cheatSetBalance !== "function") return { ok: false, error: "money-unavailable" };
          const result = wagerEconomy.cheatSetBalance(amount);
          render();
          return result;
        },
        unlockAllRequests() {
          if (!wagerEconomy || typeof wagerEconomy.cheatUnlockAllRequests !== "function") return { ok: false, error: "unavailable" };
          const result = wagerEconomy.cheatUnlockAllRequests();
          render();
          return result;
        },
        resetBoard(options = {}) {
          if (state.gameOver) return { ok: false, error: "game-over" };
          cancelScheduledAIMove();
          clearAIThinkingPresentation("cheat-reset");
          clearBoardMoveAnimation(false);
          state.cheat.switchChessAnimation = null;
          state.cheat.reviveCheatAnimation = null;
          state.cheat.advantageReversal = null;
          state.pieces = options.rooks ? cheatRookStartPieces() : createInitialPieces();
          state.turn = RED;
          clearSelection();
          state.lastMove = null;
          switchClockTo(RED);
          resetBoardCellRenderCache();
          state.renderCache.boardRenderKey = "";
          render();
          return { ok: true };
        },
        setFreeze(on) {
          window.ChessCheatState = window.ChessCheatState || {};
          window.ChessCheatState.freeze = Boolean(on);
          if (!state.gameOver && state.turn === BLACK) {
            if (on) { cancelScheduledAIMove(); cheatPassAITurn(); }
            else scheduleAIMove();
          }
          return { ok: true };
        },
        setUnlimitedTime(on) {
          window.ChessCheatState = window.ChessCheatState || {};
          window.ChessCheatState.unlimitedTime = Boolean(on);
          if (on) {
            const baseMs = (Number(state.clock.baseSeconds) || 180) * 1000;
            if (state.clock.redMs < baseMs) state.clock.redMs = baseMs;
            state.clock.playerLowTimeWarned = false;
          }
          renderClock();
          return { ok: true };
        }
      });
      /* ---- end cheat panel hooks ---- */

      const gameLifecycle = window.ChessGameLifecycle.createGameLifecycle({
        clock: {
          setInterval: (callback, delayMs) => window.setInterval(callback, delayMs),
          clearInterval: (handle) => window.clearInterval(handle)
        },
        events: {
          windowTarget: window,
          documentTarget: document,
          getVisibilityState: () => document.visibilityState
        },
        idle: {
          intervalMs: idleTickIntervalMs,
          canStart: () => !state.gameOver && !interactionBlocked() && !isTrueEndDialogueLocked(),
          canTick: () => !state.gameOver && state.turn === RED && !interactionBlocked() && !isTrueEndDialogueLocked(),
          onTick: showPlayerIdleBeat
        },
        page: {
          onPageHide: handlePageHideLifecycle,
          onHidden: suspendDocumentRuntimeForVisibility,
          onVisible: resumeDocumentRuntimeAfterVisibility
        }
      });

      function serviceSceneById(sceneId) {
        const scenes = Array.isArray(window.ChessServiceScenes) ? window.ChessServiceScenes : [];
        const scene = scenes.find((scene) => scene && scene.id === sceneId) || null;
        return scene?.forLocale ? scene.forLocale(state.locale) : scene;
      }

      function resumableServiceResult(snapshot = wagerEconomy?.snapshot()) {
        const result = snapshot?.lastResult;
        if (!result?.serviceId || ![RED, BLACK].includes(result.winner)) return null;
        if (snapshot.serviceProgress?.seenSceneIds?.includes(result.serviceId)) return null;
        return serviceSceneById(result.serviceId) ? result : null;
      }

      function prepareServiceProfile(sceneId) {
        if (!serviceSceneById(sceneId) || state.gameOver) return { ok: false, error: "service-profile-unavailable" };
        if (state.visionDebuffLevel > 0 || state.pieceNameCorruption.entries.length) {
          return { ok: false, error: "service-profile-conflict" };
        }
        const targets = chooseCorruptionTargets(3, "service");
        if (!targets.length) return { ok: false, error: "service-profile-no-targets" };
        const entries = targets.map((piece, index) => ({
          pieceId: piece.id, trueType: piece.type, trueLabel: piece.label,
          fakeLabel: chooseFakeLabel(piece, index, 3), startedTurn: currentTurnIndex(), level: 3
        })).filter((entry) => entry.fakeLabel !== entry.trueLabel);
        if (!entries.length) return { ok: false, error: "service-profile-no-corruption" };
        return { ok: true, sceneId, entries, profile: { visionLevel: 3, pieceNameLevel: 3 } };
      }

      function commitServiceProfile(plan) {
        if (!plan?.ok || state.gameOver || state.visionDebuffLevel > 0 || state.pieceNameCorruption.entries.length) {
          return { ok: false, error: "service-profile-stale" };
        }
        state.visionDebuffLevel = 3;
        state.visionDebuffTurns = 999;
        state.pieceNameCorruption = {
          level: 3, remainingTurns: 999, entries: plan.entries,
          source: "service", startedTurn: currentTurnIndex()
        };
        syncVisionDebuffDataset();
        state.renderCache.boardRenderKey = "";
        return { ok: true, profile: { visionLevel: 3, pieceNameLevel: 3, themeItemId: wagerContext?.match.themeItemId || null } };
      }

      serviceMatchController = window.ChessServiceMatch.createController({
        getState: () => state,
        getScene: serviceSceneById,
        canCompleteEnding: service => !serviceSpinePresenter || serviceSpinePresenter.canCompleteEnding(service),
        spineMedia: (sceneId) => Boolean(serviceSpinePresenter && window.ChessServiceSpinePortrait.SCENES[sceneId] && !serviceSpinePresenter.snapshot().failed.includes(sceneId)),
        legalMoves: () => !state.gameOver && state.turn === RED ? legalMovesForSide(RED) : [],
        scoreMove: scorePlayerMoveForBait,
        setDialogueLine,
        render,
        markSeen: (sceneId, matchId) => wagerEconomy?.markServiceSeen?.(sceneId, matchId),
        showThought: (line) => {
          if (!els.serviceThought) return;
          els.serviceThought.textContent = String(line || "");
          els.serviceThought.hidden = !line;
        },
        document,
        elements: { animated: els.servicePortraitAnimated, still: els.servicePortraitStill, thought: els.serviceThought },
        prefersReducedMotion: () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true,
        isLineFullyShown: serviceEndingLineFullyShown,
        revealLine: revealServiceEndingLine,
        setTimeout: (callback, delay) => window.setTimeout(callback, delay),
        clearTimeout: (handle) => window.clearTimeout(handle)
      });
      els.servicePortraitAnimated?.addEventListener("error", () => serviceMatchController.handleMediaError());
      els.servicePortraitStill?.addEventListener("error", () => serviceMatchController.handleStillError());
      document.addEventListener("visibilitychange", () => serviceMatchController.syncMedia());
      // The pooled stroke/release samples are tiny: load them now so every hit lands on its frame.
      audioController.primeAudioAssets?.(Object.values(SERVICE_STROKE_SOUND_POOLS).flat());
      serviceSpinePresenter = window.ChessServiceSpinePortrait?.createPresenter({
        getScene: serviceSceneById,
        host: document.querySelector('[data-testid="hostess-scene"]') || els.servicePortraitStill?.parentElement || null,
        windowNode: document.querySelector('[data-testid="hostess-stage"]'),
        prefersReducedMotion: () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true,
        onStroke: (stroke) => playChessSound(pickServiceStrokeSound((stroke && stroke.sound) || "serviceStroke")),
        onCum: () => boardCumStain.playServiceShot(),
        onFailure: () => serviceMatchController.handleMediaError()
      }) || null;

      const gameFlow = window.ChessGameFlow.createController({
        getState: () => state,
        config: {
          red: RED, black: BLACK,
          boardMoveAnimationMs: BOARD_MOVE_ANIMATION_MS,
          boardCaptureAnimationMs: BOARD_CAPTURE_ANIMATION_MS,
          boardMoveAnimationClearBufferMs: BOARD_MOVE_ANIMATION_CLEAR_BUFFER_MS,
          falseOpeningDelayMs: 260,
          falseHopeTakeoverStage: FALSE_HOPE_TAKEOVER_STAGE,
          reversalDialogue: REVERSAL_DIALOGUE
        },
        environment: {
          now: () => performance.now(),
          setTimeout: (callback, delay) => window.setTimeout(callback, delay),
          clearTimeout: (handle) => window.clearTimeout(handle),
          visibilityState: () => document.visibilityState
        },
        rules: { getPieceById, getPieceAt, getPlayerMoves, hasLegalMoveForSide, opponent, isGeneralThreatened, legalMovesForSide },
        clock: {
          tick: (...args) => tickClock(...args),
          addIncrement: addClockIncrement,
          switchTo: switchClockTo,
          pause: setClockPaused,
          saveAIFromTimeout: performAITimeCheatSave
        },
        ai: {
          cancelScheduledMove: cancelScheduledAIMove, scheduleMove: scheduleAIMove, scheduleWarmup: scheduleAIWarmup,
          levelConfig: aiLevelConfig, createMetrics: window.ChessAIEngine.createMetrics,
          cheapSoftMoveOrderScore: cheapSoftAIMoveOrderScore, cheapMoveOrderScore: cheapAIMoveOrderScore,
          rankMoves: rankAIMoves, selectMoveScorer: selectAIMoveScorer, markWarmupComplete: markAIWarmupComplete,
          chooseForcedMove: board => wagerEndgamePlanner.chooseMove(wagerContext?.endgame, board)
        },
        bridge: {
          get: () => bridgePrototype,
          rollbackPlan: (action, board) => window.ChessAccusationPressure.rollbackPlan(action, board),
        },
        feedback: {
          displayLabel: displayLabelForPiece, formatCoord, logMove, playSound: playChessSound,
          triggerHostessDamage, triggerPlayerDamage, startAIMovePresentation: startAIMoveCGSequence, render
        },
        onPlayerActivity: onPlayerIdleActivity,
        narrative: { analyzePhase, setPhase, setDialogueFromEvent, switchBGM, triggerScreenFeedback },
        progression: {
          maybeRunEventDirector, maybeOpenChoiceEvent, maybeRunAutomaticSwitchChess,
          maybeTriggerContentEvent, maybeRunCheatDirector,
          adjustAIPressureAfterPlayerMove, interactionBlocked, gameplayFeatureEnabled
        },
        mechanics: {
          getShiftedPlayerMove: getBraShiftedMove,
          clearFalseOpening, createFalseOpening, resolveTemptationMoveResult, considerFalseHopeAfterPlayerMove,
          tickVisionDebuffAfterPlayerMove, tickPieceNameCorruptionAfterPlayerMove, tickTemptationTargetAfterPlayerMove,
          maybeReactToPlayerFrontlinePressure, setAIPressure, setDialogueLine, findFatalBlunderKillerMove,
          startFatalBlunderSequence, rollUnderTablePeekSceneForTurn,
          serviceAfterPlayerMove: (context) => {
            if (!strokeModeAutoMoveInFlight) strokeMode?.onPlayerMove?.();
            return serviceMatchController.afterPlayerMove(context);
          },
          serviceAfterHerMove: (context) => serviceMatchController.afterHerMove(context),
          refreshServiceSuggestion: () => serviceMatchController.refreshSuggestion()
        },
        outcome: {
          beforePlayerMove: (piece, move) => {
            if (wagerContext?.match?.trueEndMatch) {
              trueEndRuntime.wasRedInCheckBeforeMove = isGeneralThreatened(RED);
              if (trueEndRuntime.thinkLongTimer !== null) {
                window.clearTimeout(trueEndRuntime.thinkLongTimer);
                trueEndRuntime.thinkLongTimer = null;
              }
            }
            return interceptFinalPlayerMove(piece, move);
          },
          isTrueEndUnwinnable: () => Boolean(wagerContext?.match?.trueEndMatch),
          interceptTerminal: (winner, reason) => !state.serviceMatch?.active
            && !state.trueEndMatch?.active
            && winner === RED && reason !== "aiTimeout" && startWagerEndgame(reason),
          finishAdvantageReversal: finishAdvantageReversalScene,
          clearPortraitReaction: clearPortraitInteractionReaction, clearUnderTableShoePeekPulse,
          clearFootrubParallel: clearFootrubParallelPresentation, clearPieceNameCorruption, clearTemptationTarget,
          clearTimeCheatAnimationTimer, clearCheatDeclaration, clearContractResult,
          setVisionDebuffDataset: syncVisionDebuffDataset,
          clearHostessDamage, recordPlayerDefeat, resetDefeatStreakOnPlayerWin,
          finishServiceMatch: (winner) => serviceMatchController.finish(winner),
          resetStrokeMode: () => { if (!strokeMode?.isWagerArmed()) strokeMode?.turnOff(true); },
          deferLossForStrokeClimax
        }
      });

      const gameSession = window.ChessGameSession.createController({
        getState: () => state,
        restart: {
          resetSessionState: () => window.ChessGameState.resetGameSessionState(state, {
            pieces: createInitialPieces(),
            now: clockNow(),
            boardSkin: "queen",
            config: gameStateConfig(),
            requireClean: true
          }),
          setGameStartDialogue: () => setDialogueFromEvent("onGameStart"),
          resetDirectorAI: () => resetDirectorAIDifficulty(),
          updateDynamicAI: (context, options) => updateDynamicAIIntelligence(context, options),
          resetAIMetrics: () => window.ChessGameState.resetAIMetrics(
            state.aiMetrics,
            window.ChessAIEngine.createMetrics(aiLevelConfig())
          ),
          setBoardSkin: (skin) => setBoardSkin(skin),
          setPhase: (phase) => setPhase(phase),
          notifyBridgeRestarted: () => { if (bridgePrototype) bridgePrototype.restarted(); }
        },
        presentation: {
          finishFatalBlunder: (reason, options) => finishFatalBlunderSequence(reason, options),
          finishAdvantageReversal: (reason, options) => finishAdvantageReversalScene(reason, options),
          clearUnderTableShoePeekPulse: () => clearUnderTableShoePeekPulse(),
          clearFootrubParallel: (reason) => clearFootrubParallelPresentation(reason),
          clearBoardMoveAnimation: (renderAfter) => clearBoardMoveAnimation(renderAfter),
          clearScreenFeedback: () => clearScreenFeedback(),
          clearCheatAnimationTimers: () => clearCheatAnimationTimers(),
          clearTimeCheatAnimationTimer: () => clearTimeCheatAnimationTimer(),
          clearHostessPulse: () => clearHostessPulse(),
          clearPortraitReaction: (reason, options) => clearPortraitInteractionReaction(reason, options),
          resetAIThinking: () => resetAIThinkingPresentation(),
          resetAIMove: () => resetAIMoveCGSequence(),
          resetLosingPressure: () => resetLosingPressurePresentation(),
          clearCheatDeclaration: (renderAfter) => clearCheatDeclaration(renderAfter),
          clearContractResult: () => clearContractResult(),
          clearHostessDamage: (resetCount) => clearHostessDamage(resetCount),
          clearPlayerDamage: (resetCount) => clearPlayerDamage(resetCount),
          clearInnerVoiceFadeTimer: () => clearInnerVoiceFadeTimer(),
          fatalImagesReady: () => fatalBlunderImagesReady(),
          clearAIThinking: (reason) => clearAIThinkingPresentation(reason),
          clearAIMove: (reason) => clearAIMoveCGSequence(reason),
          suspendFatalBlunder: () => suspendFatalBlunderForVisibility(),
          resumeFatalBlunder: () => resumeFatalBlunderAfterVisibility(),
          suspendFootjobMotion: () => suspendFootjobMotionForVisibility(),
          resumeFootjobMotion: () => resumeFootjobMotionAfterVisibility()
        },
        dialogue: {
          clearTypingTimer: () => clearDialogueTimer(),
          clearExpiryTimer: () => clearDialogueExpiryTimer(),
          clearFadeTimer: () => clearDialogueFadeTimer(),
          finishTypingVisual: () => els.dialogue.classList.remove("dialogue-enter", "dialogue-typing"),
          scheduleExpiry: () => scheduleDialogueCalloutExpiry()
        },
        content: {
          dispose: (reason) => disposeContentEvent(reason),
          suspend: () => suspendContentEventForVisibility(),
          resume: () => resumeContentEventFromVisibility()
        },
        ai: {
          cancelMove: () => cancelScheduledAIMove(),
          cancelWarmup: () => cancelAIWarmup(),
          canResumeMove: () => !state.gameOver
            && state.turn === BLACK
            && !interactionBlocked()
            && !state.clock.pausedReason,
          scheduleMove: () => scheduleAIMove(),
          scheduleWarmup: () => scheduleAIWarmup()
        },
        persistence: {
          clearFalseOpening: () => clearFalseOpeningTimer(),
          deferFalseOpening: () => deferFalseOpeningTimer(),
          resumeFalseOpening: () => resumeDeferredFalseOpening(),
          suspendDefeatRecord: () => suspendDefeatRecordPersistence(),
          resumeDefeatRecord: () => resumeDefeatRecordPersistence()
        },
        clock: {
          stop: () => stopClockLoop(),
          start: () => startClockLoop(),
          pause: (reason) => setClockPaused(reason),
          resume: (reason) => resumeClockFromPause(reason)
        },
        audio: {
          clearMix: () => clearAudioMixState(),
          leaveAccusation: (options) => accusationAudio?.leave(options),
          releasePools: () => releaseSoundAssetPools(),
          suspendContext: () => suspendSoundContextForVisibility(),
          resumeContext: () => resumeSoundContextAfterVisibility(),
          pauseBGM: () => pauseBGM(),
          startBGM: () => startBGM(),
          switchBGM: (track) => switchBGM(track),
          refreshAccusation: () => accusationAudio?.refresh()
        },
        idle: {
          start: () => startIdleTimer(),
          isActive: () => gameLifecycle.isIdleActive()
        },
        game: {
          cancelSurrenderHold: (reason) => cancelSurrenderHold(reason),
          dismissChoice: () => { state.choice.open = null; },
          interactionBlocked: () => interactionBlocked()
        },
        pressure: {
          clearWindow: () => accusationPressure?.clearWindow(),
          clearPose: () => accusationPressure?.clearPose(),
          reset: () => accusationPressure?.reset()
        },
        view: {
          render: () => render(),
          renderClock: () => renderClock(),
          setVisionDataset: syncVisionDebuffDataset
        },
        environment: {
          isHidden: () => document.visibilityState === "hidden"
        }
      });

/* release:qa-host-0 */      const qaPanel = { refreshStatus() {} };
      const localSaveWipeReloading = false;
      accusationAudio = window.ChessAccusationAudio.create({
        window, context: () => { const ctx = ensureSoundContext(); if (state.bgm.enabled && !state.bgm.started && document.visibilityState !== "hidden") startBGM(); return ctx; },
        settings: () => ({ enabled: state.soundEffect.enabled, music: state.bgm.enabled, volume: state.soundEffect.volume, visible: document.visibilityState !== "hidden" }),
        mix: (multiplier, rate) => {
          state.bgm.accusationMultiplier = multiplier;
          state.bgm.accusationRate = rate;
          updateBGMVolume();
        }
      });



      accusationPressure = window.ChessAccusationPressure.create({
        onPresentationChange: () => portraitCamera?.sync(),
        document, arousal: () => state.arousal.value, canPresent: canPresentAccusationBlur,
        onCorruption: () => {
          clearAIThinkingPresentation("accusationBlur"); clearAIMoveCGSequence("accusationBlur");
          clearPortraitInteractionReaction("accusationBlur", { immediate: true });
          state.lastEvent = "accusationBlur"; setEmotion("tease");
          setDialogueLine(state.locale === "en" ? "You say I cheated? Where's your proof?" : "說我作弊？證據呢？你的眼睛……現在可不太可靠吧？", "accusationBlur");
          renderDialogue(); finishDialogueAnimation(); playChessSound("vision");
        }
      });
      window.addEventListener("keydown", (event) => {
        if (state.choice.open?.eventId !== "baseline_surrender_confirm") return;
        if (event.key === "Escape") {
          event.preventDefault(); event.stopImmediatePropagation();
          clearSurrenderVoice(); resolveChoice("cancel");
        } else if ((event.key === "Enter" || event.key === " ") && event.target.closest("[data-choice-option]")) {
          event.preventDefault(); event.stopImmediatePropagation();
          if (!event.repeat) saySurrender(event.target.closest("[data-choice-option]").dataset.choiceOption);
        }
      }, true);
      els.choiceOverlay?.addEventListener("click", event => {
        if (state.choice.open?.eventId !== "baseline_surrender_confirm") return;
        const button = event.target.closest("[data-choice-option]");
        if (!button) return;
        event.preventDefault(); event.stopImmediatePropagation();
        saySurrender(button.dataset.choiceOption);
      }, true);
      for (const type of ["pointerover", "focusin"]) els.choiceOverlay?.addEventListener(type, event => {
        const button = event.target.closest("[data-choice-option]");
        if (button) previewSurrender(button.dataset.choiceOption);
      });
      for (const type of ["pointerout", "focusout"]) els.choiceOverlay?.addEventListener(type, event => {
        if (!event.target.closest("[data-choice-option]")) return;
        if (event.relatedTarget && event.target.closest("[data-choice-option]").contains(event.relatedTarget)) return;
        hideSurrenderPreview();
      });
      els.choiceOverlay?.addEventListener("wheel", event => {
        if (state.choice.open?.eventId !== "baseline_surrender_confirm") return;
        event.preventDefault();
        if (event.deltaY || event.deltaX) cycleSurrender((event.deltaY || event.deltaX) > 0 ? 1 : -1);
      }, { passive: false });
      window.addEventListener("keydown", event => {
        if (state.choice.open?.eventId !== "baseline_surrender_confirm" || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault(); event.stopImmediatePropagation();
        cycleSurrender(event.key === "ArrowRight" ? 1 : -1);
      }, true);
      // Route declaration keys before the bridge's global Space shortcut.
      window.addEventListener("keydown", (event) => {
        if (shimeiPanel?.isOpen()) shimeiPanel.handleKeyDown(event);
        else if (wagerPresentation?.handleTrueEndKeyDown(event)) return;
        else wagerPresentation?.handleBankruptcyKeyDown(event);
      }, true);
      bridgePrototype = window.ChessBridgePrototype.create({
        state, document,
        wagerCheatPolicy: () => {
          if (!wagerContext) return null;
          if (wagerContext.match?.trueEndMatch) {
            return { allowed: true, trueEndUnwinnable: true, rules: ["horse-leg", "rook-path", "cannon-screen"] };
          }
          const round = wagerRound();
          return { allowed: Boolean(round?.permitted && !round.spent && round.selected === "rule"), rules: wagerContext.tier.cheatRules };
        },
        onWagerCheat: () => {
          if (wagerContext) {
            if (wagerContext.match?.trueEndMatch) {
              trueEndRuntime.ruleCheatThisMove = true;
              speakTrueEndEvent("ruleCheat", { force: true });
            } else {
              window.ChessWagerDirector.spend(wagerRound(), "rule");
            }
          }
        },
        onWagerCheatUnavailable: () => { if (wagerContext) window.ChessWagerDirector.skip(wagerRound(), "rule"); },
        blocked: () => underTableBoardLocked() || Boolean(wagerPresentation?.blocked()) || Boolean(wagerEconomy?.snapshot().ending) || isChoiceOpen() || Boolean(state.contentEvents.active) || advantageReversalBoardLocked() || fatalBlunderBoardLocked(),
        onboardingBlocked: interactionBlocked,
        tickClock, pauseClock: setClockPaused, resumeClock: resumeClockFromPause, sound: playChessSound, accusationAudio, accusationPressure,
        captureMoveState: () => ({ lastMove: state.lastMove ? JSON.parse(JSON.stringify(state.lastMove)) : null, moveLog: state.moveLog.map(entry => ({ ...entry })), incrementMs: state.clock.enabled ? state.clock.incrementSeconds * 1000 : 0 }),
        canRollback: canRollbackAccusedMove, rollbackMove: rollbackAccusedMove, afterRollback: () => render(),
        refreshCheat: () => {
          const selected = state.selectedId && getPieceById(state.selectedId);
          if (selected) state.legalTargets = getPlayerMoves(selected);
          renderBoard();
        },
        inCheck: isGeneralThreatened, hasSafeMove: hasLegalMoveForSide,
        replayThreats: (board, side) => {
          if (!Array.isArray(board)) return [];
          const general = board.find(piece => piece.alive && piece.side === side && piece.type === "general");
          return general ? board.filter(piece => piece.alive && piece.side !== side && pieceThreatensSquare(piece, general.x, general.y, board))
            .map(piece => ({ pieceId: piece.id, type: piece.type, from: { x: piece.x, y: piece.y }, to: { x: general.x, y: general.y } })) : [];
        },
        dialogue: (line) => { setDialogueLine(line, "bridgePrototype"); renderDialogue(); },
        onboardingThought: (line) => { setDialogueLine(line, "onboarding"); renderDialogue(); },
        accusationResponse: (line, success, context = {}) => {
          const active = wagerEconomy?.snapshot().active;
          if (active && context.actionId) {
            const selected = dispatchWagerCopy("accusationFeedback", {
              matchId: active.id, tierId: active.tierId,
              key: `${active.id}:accusation:${context.actionId}`,
              actionId: context.actionId,
              accusationResult: success ? "success" : "failure",
              cause: context.cause || (success ? "rule" : "incorrect"),
              ruleId: context.ruleId
            }, { present: false });
            if (selected.played) line = selected.text;
          }
          accusationPressure.clearPose();
          els.hostess.dataset.accusationReaction = success ? "success" : "failure";
          setEmotion(success ? "surprised" : "tease");
          setDialogueLine(line, "accusationResponse");
          renderDialogue();
          finishDialogueAnimation();
        },
        clearAccusationResponse: () => {
          delete els.hostess.dataset.accusationReaction;
          setEmotion(PHASE_EMOTION[state.phase] || "neutral");
        },
        initialPieces: createInitialPieces, clearSelection,
        setAI: setAIPressure, restart: restartGame,
        finishChallenge: () => {
          cancelScheduledAIMove();
          clearSelection();
          state.gameOver = true;
          strokeMode?.turnOff(true);
          state.winner = null;
          state.lastEvent = "prototypeComplete";
          setClockPaused("gameOver");
          render();
        }
      });
      // "Watch her" stroke mode (unlocked after the first bankruptcy): an idle player turn plays the worst legal move.
      function strokeWagerEntry() {
        return Boolean(wagerPresentation?.snapshot().phase === "wagering" && !titleActive && !introActive()
          && !wagerEconomy?.snapshot().active && !wagerEconomy?.snapshot().ending
          && !serviceInvitationActive && !state.serviceMatch?.active && !state.trueEndMatch?.active
          && !state.choice.open && !state.contentEvents.active && !bridgePrototype?.blocked()
          && !accusationPressure?.isPoseActive() && !isFetishItemShopBusy());
      }
      function strokeModeSuspendReason() {
        if (strokeMode && strokeMode.isClimaxing && strokeMode.isClimaxing()) {
          return document.visibilityState === "hidden" ? "hidden" : "";
        }
        if (titleActive || introActive()) return "intro";
        if (strokeWagerEntry() || strokeMode?.isWagerArmed() && !wagerEconomy?.snapshot().active
          && !wagerEconomy?.snapshot().ending) return "wager";
        if (state.gameOver) return "gameOver";
        if (!wagerContext || !wagerEconomy?.snapshot().active) return "noMatch";
        if (document.visibilityState === "hidden") return "hidden";
        if (state.clock.pausedReason) return "pause";
        if (serviceInvitationActive || state.serviceMatch?.active || isTrueEndDialogueLocked()) return "service";
        if (state.underTableView.open) return "underTable";
        if (bridgePrototype?.snapshot().accusationBusy || accusationPressure?.isPoseActive()) return "accusation";
        if (fetishItemShop?.isOpen() || shimeiPanel?.isOpen() || isFetishItemShopBusy()) return "shop";
        if (interactionBlocked()) return "blocked";
        return "";
      }
      function chooseStrokeModeMove() {
        const after = (board, { piece, move }) => { const next = cloneBoard(board); applyMoveToBoard(next, piece.id, move); return next; };
        const moves = legalMovesForSide(RED).filter(({ piece, move }) => getPlayerMoves(piece).some(candidate => candidate.x === move.x
          && candidate.y === move.y && (candidate.captureId || null) === (move.captureId || null) && !candidate.cheatRule));
        return window.ChessStrokeMode.pickWorst({
          moves, after: choice => after(state.pieces, choice), replies: board => legalMovesForSide(BLACK, board),
          afterReply: after, evaluate: evaluateBoardForBlack
        });
      }
      function strokeModeSay(line, player) {
        if (player) document.body.dataset.shimeiVoice = "said"; else delete document.body.dataset.shimeiVoice;
        if (!player) setEmotion("tease");
        setDialogueLine(line, player ? "strokeModePlayer" : "strokeMode");
        renderDialogue();
        if (player) finishDialogueAnimation();
      }
      let strokeModeAutoMoveInFlight = false;
      strokeMode = window.ChessStrokeMode.create({
        document,
        host: document.querySelector('[data-testid="hostess-scene"]') || null,
        prefersReducedMotion: () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true,
        matchKey: () => [wagerEconomy?.snapshot().runNumber || 1, state.gameGeneration].join(":"),
        locale: () => state.locale,
        isUnlocked: () => /* release:stroke-unlock-0 */(wagerEconomy?.snapshot().runNumber || 1) >= 2,
        runNumber: () => wagerEconomy?.snapshot().runNumber || 1,
        runOver: () => Boolean(wagerEconomy?.snapshot().runOver || wagerEconomy?.snapshot().ending),
        isWagering: strokeWagerEntry,
        canToggle: () => strokeWagerEntry() || !state.selectedId && strokeModeSuspendReason() !== "intro" && !interactionBlocked()
          && (/* release:stroke-unlock-1 */state.turn === RED || !wagerContext || state.gameOver),
        suspendReason: strokeModeSuspendReason,
        isPlayerTurn: () => state.turn === RED && !state.gameOver,
        turnKey: () => [state.gameGeneration, state.moveSequence, state.turn].join(":"),
        playerBusy: () => Boolean(state.selectedId),
        isDialogueTyping: () => Boolean(state.dialogueAnimation.isAnimating),
        overlayOpen: () => Boolean(state.selectedId) || interactionBlocked() || state.underTableView.open || titleActive || introActive(),
        chooseWorstMove: chooseStrokeModeMove,
        playMove: ({ piece, move }) => {
          if (state.turn !== RED || state.gameOver) return false;
          state.selectedId = piece.id;
          const before = state.moveSequence;
          strokeModeAutoMoveInFlight = true;
          try {
            gameFlow.makePlayerMove(move, { shiftFetishItem: false });
          } finally {
            strokeModeAutoMoveInFlight = false;
          }
          return state.moveSequence !== before;
        },
        say: line => strokeModeSay(line, false),
        playerSay: line => strokeModeSay(line, true),
        muted: () => !state.soundEffect.enabled || !(state.soundEffect.volume > 0),
        playSound: () => playChessSound("strokeMode"),
        playReleaseSound: () => playChessSound("serviceCum"),
        onClimaxCum: () => boardCumStain.playStrokeShot(),
        onClimaxComplete: () => boardCumStain.completeShot("stroke"),
        onClimaxAbort: () => boardCumStain.abortShot("stroke"),
        stopSound: () => audioController.stopStrokeModeSound(),
        openUnderView: () => setUnderTableView(true, { force: true, reason: "stroke-climax" }),
        onModeChange: () => syncUnderTableBoardLock(),
        onLoopChange: () => {
          if (strokeMode?.snapshot().running) {
            clearAIThinkingPresentation("stroke");
            clearAIMoveCGSequence("stroke");
            clearPortraitInteractionReaction("stroke", { immediate: true });
          }
          syncUnderTableBoardLock(); portraitCamera?.sync();
        }
      });
      document.addEventListener("click", (event) => {
        if (!strokeMode || !strokeMode.isClimaxing || !strokeMode.isClimaxing()) return;
        const target = event.target;
        if (target && typeof target.closest === "function" && target.closest('[data-testid="stroke-mode-toggle"], .qa-panel')) return;
        event.preventDefault();
        event.stopPropagation();
        strokeMode.onClimaxClickThrough();
      }, true);
      window.addEventListener("keydown", (event) => {
        if (!strokeMode || !strokeMode.isClimaxing || !strokeMode.isClimaxing()) return;
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        event.stopPropagation();
        strokeMode.onClimaxClickThrough();
      }, true);
/* release:qa-api-0 */
/* release:qa-api-1 */

      const gameInputController = window.ChessGameInput.createController({
        getState: () => state,
        elements: {
          board: els.board,
          hostess: els.hostess,
          dialogue: els.dialogue,
          clockRed: els.clockRed,
          qaPanel: els.qaPanel,
          choiceOverlay: els.choiceOverlay,
          aiPressure: els.aiPressure,
          contentEventNext: els.contentEventNext,
          contentEventSkip: els.contentEventSkip,
          contentEventChoices: els.contentEventChoices,
          contentEventImage: els.contentEventImage
        },
        environment: {
          window,
          body: document.body,
          prefersReducedMotion: () => introMotion.matches,
          now: () => Date.now()
        },
        board: { redSide: RED, columns: COLS },
        gameplay: {
          setKeyboardFocus: (x, y, focus, gameOver) => boardView.setKeyboardFocus(x, y, focus, gameOver),
          interactionBlocked: () => underTableBoardLocked() || interactionBlocked(),
          rememberClickZone,
          detectClickZone,
          getPieceAt,
          selectPiece,
          rejectMove,
          findLegalTarget,
          makePlayerMove,
          setAIPressure,
          cancelSelection
        },
        audio: { unlock: unlockSoundContext, playChessSound },
        presentation: {
          handleSceneClick: handleScenePointerClick,
          finishDialogueAnimation
        },
        surrender: {
          pointerDown: handleSurrenderPointerDown,
          pointerRelease: handleSurrenderPointerRelease,
          keyDown: handleSurrenderKeyDown,
          keyUp: handleSurrenderKeyUp
        },
/* release:qa-input-config-0 */        qa: { isOpen: () => false },
        choice: {
          trapFocus: (event) => choiceOverlayController.trapFocus(event),
          resolve: resolveChoice
        },
        content: {
          trapFocus: (event) => contentEventView.trapFocus(event),
          skip: skipContentEvent,
          advance: advanceContentEvent,
          resolveChoice: resolveContentEventChoice,
          releaseImage: () => contentEventView.releaseImage()
        },
        lifecycle: {
          bind: () => gameLifecycle.bind(),
          unbind: () => gameLifecycle.unbind()
        },
        storage: { handle: handleDefeatRecordStorage },
        assetBindings: {
          error: [
            { image: els.hostessImage, onError: handleHostessVisualImageError },
            { image: els.hostessThinkingImage, onError: handleAIThinkingImageError },
            { image: els.hostessAIMoveBodyImage, onError: () => handleAIMoveCGImageError("body") },
            { image: els.hostessAIMoveHandImage, onError: () => handleAIMoveCGImageError("hand") },
            { image: els.hostessAIMovePressImage, onError: () => handleAIMoveCGImageError("press") },
            ...[
              [els.advantageReversalTableBackground, "tableBackground"],
              [els.advantageReversalTableSurface, "tableSurface"],
              [els.advantageReversalMoveBody, "moveBody"],
              [els.advantageReversalMoveHand, "moveHand"],
              [els.advantageReversalBoard, "board"],
              [els.advantageReversalChessBig, "chessBig"],
              [els.advantageReversalTaunt, "taunt"],
              [els.advantageReversalFloorBackground, "background"],
              [els.advantageReversalFloorShoes, "shoes"],
              [els.advantageReversalFeetUp, "feetUp"],
              [els.advantageReversalChessFloor, "chessFloor"],
              [els.advantageReversalFeetClose, "feetClose"],
              [els.advantageReversalSniffFeet, "sniffFeet"],
              [els.advantageReversalSniffBoy, "sniffBoy"]
            ].map(([image, assetKey]) => ({
              image,
              onError: () => handleAdvantageReversalSceneAssetError(assetKey)
            })),
            { image: els.hostessUnderTableShoeImage, onError: () => handleUnderTablePeekImageError("shoe") },
            { image: els.hostessUnderTableShoeOffImage, onError: () => handleUnderTablePeekImageError("shoeOff") },
            { image: els.hostessUnderTableFeetOffImage, onError: () => handleUnderTablePeekImageError("feetOff") },
            { image: els.hostessUnderTableFeetUpImage, onError: () => handleUnderTablePeekImageError("feetUp") },
            ...[els.hostessBoobBackgroundImage, els.hostessBoobCharacterImage, els.hostessBoobBoardImage]
              .map((image) => ({ image, onError: handlePortraitChestReactionImageError })),
            { image: els.hostessBoobLendTauntImage, onError: () => characterPresentation.portrait.handleChestTauntImageError("boob-lend") },
            { image: els.hostessBoobTauntImage, onError: () => characterPresentation.portrait.handleChestTauntImageError("boob-taunt") },
            { image: els.hostessLosingPressureImage, onError: handleLosingPressureImageError },
            ...fatalBlunderImageElements().map((image) => ({ image, onError: handleFatalBlunderImageError })),
            { image: els.hostessReactionImage, onError: handlePortraitInteractionImageError },
            { image: els.hostessDamageReactionImage, onError: handleHostessDamageImageError }
          ],
          state: [
            {
              image: els.hostessFootrubImage,
              onState: (available) => {
                state.footrubParallel.imageAvailable = available;
                renderFootrubParallelPresentation();
              }
            },
            {
              image: els.hostessFootrubFeetImage,
              onState: (available) => {
                state.footrubParallel.feetImageAvailable = available;
                renderFootrubParallelPresentation();
              }
            },
            ...[
              [els.hostessFootjobBodyImage, "body"],
              [els.hostessFootjobLegLeftImage, "legLeft"],
              [els.hostessFootjobLegRightImage, "legRight"],
              [els.hostessFootjobPenisImage, "penis"]
            ].map(([image, layer]) => ({
              image,
              getSource: (target) => target.getAttribute("src"),
              onState: (available, src) => parallelPresentationController.handleLayerImageState(layer, available, src)
            })),
            {
              image: els.hostessFootrubTabletopImage,
              onState: (available) => {
                state.footrubParallel.tabletopImageAvailable = available;
                renderFootrubParallelPresentation();
              }
            },
            ...[
              [els.hostessShoesniffTabletopBaseImage, "shoesniffBaseAvailable"],
              [els.hostessShoesniffTabletopShoeImage, "shoesniffShoeAvailable"],
              [els.hostessStrokeTabletopImage, "strokeTabletopAvailable"],
              [els.hostessStrokeTabletopStill, "strokeStillAvailable"]
            ].map(([image, field]) => ({
              image,
              onState: (available) => {
                state.footrubParallel[field] = available;
                renderFootrubParallelPresentation();
              }
            })),
            {
              image: els.hostessUnderTableBackgroundImage,
              onState: (available) => {
                state.underTableView.backgroundAvailable = available;
                renderFootrubParallelPresentation();
              }
            },
            {
              image: els.hostessUnderTableShoeImage,
              onState: (available) => {
                state.underTableView.shoeAvailable = available;
                renderFootrubParallelPresentation();
              }
            }
          ],
          errorContainers: [
            {
              container: els.advantageReversalSteam,
              onError: () => handleAdvantageReversalSceneAssetError("steam")
            },
            {
              container: els.advantageReversalSniff,
              onError: () => handleAdvantageReversalSceneAssetError("sniffSide")
            },
            {
              container: els.advantageReversalSniffSteam,
              onError: () => handleAdvantageReversalSceneAssetError("steam")
            },
            {
              container: els.underTableSteamParticles,
              onError: () => handleUnderTablePeekImageError("steam")
            },
            {
              container: els.footjobSteamParticles,
              onError: () => {
                state.footrubParallel.footjobSteamAvailable = false;
                renderFootrubParallelPresentation();
              }
            },
            {
              container: els.shoesniffTabletopSteam,
              onError: () => {
                state.footrubParallel.shoesniffSteamAvailable = false;
                renderFootrubParallelPresentation();
              }
            }
          ]
        }
      });

      const gameBootstrapController = window.ChessGameBootstrap.createController({
        config: {
          assetManifest: CG_ASSET_MANIFEST,
          preloadTimeoutMs: CG_PRELOAD_TIMEOUT_MS,
          hydrateTimeoutMs: CG_HYDRATE_TIMEOUT_MS,
          revealDelayMs: 200,
          workerLimit: 4,
          releaseBuildId: RELEASE_BUILD_ID
        },
        environment: {
          Image,
          now: () => Date.now(),
          performanceNow: () => performance.now(),
          setTimeout: (callback, delay) => window.setTimeout(callback, delay),
          clearTimeout: (handle) => window.clearTimeout(handle),
          queueMicrotask: (callback) => window.queueMicrotask(callback),
          isQAIsolated: () => Boolean(window.__QA_ISOLATED_FRAME__),
          warn: (...args) => console.warn(...args)
        },
        elements: {
          body: document.body,
          app: els.app,
          loadingTitle: els.cgLoadingTitle,
          loadingStatus: els.cgLoadingStatus,
          loadingProgress: els.cgLoadingProgress,
          loadingBar: els.cgLoadingBar,
          loadingScreen: els.cgLoadingScreen
        },
        view: {
          queryCGImages: () => Array.from(document.querySelectorAll("img[data-cg-src]")),
          firstFrameImages: () => [els.hostessBackground, els.hostessTable, els.hostessImage, els.hostessBoard],
          getLocale: () => state.locale,
          syncAppInert
        },
        startup: {
          initializeContentEvents: initializeContentEventRuntime,
          applyInitialLocale: () => setLocale(initialLocale, { persist: false, render: false }),
          bindInput: () => gameInputController.bind(),
          applyBoardSkin: () => setBoardSkin(state.boardSkin),
          applyAIPressure: () => setAIPressure(state.aiPressureLevel),
          restartGame: () => {
            if (!wagerEnabled) return restartGame();
            gameSession.restartGame();
            const resume = resumableServiceResult();
            if (resume) serviceMatchController.resumeEnding(resume.serviceId, resume.matchId, resume.winner);
            if (!bridgePrototype?.snapshot().active) {
              wagerPresentation.requestWager({ startup: true });
              if (!titleStarted) showTitle();
              if (resume) wagerPresentation.sync();
            }
          },
          isHidden: () => document.visibilityState === "hidden",
          handleVisibilityChange: () => gameLifecycle.handleVisibilityChange(),
          startBGM,
          startIdleTimer
        }
      });

/* release:qa-isolation-0 */

      async function startWagerSession() {
        if (!wagerEnabled) return gameBootstrapController.start();
        let leaseStatus = "unavailable";
        if (navigator.locks && typeof navigator.locks.request === "function") {
          const acquired = await new Promise((resolve) => {
            navigator.locks.request("chess.zixuan.wager.session.v1", { ifAvailable: true }, async (lock) => {
              if (!lock) { resolve(false); return; }
              const lifetime = new Promise((release) => { wagerLeaseRelease = release; });
              resolve(true);
              await lifetime;
            }).catch(() => resolve(false));
          });
          leaseStatus = acquired ? "ok" : "locked";
        }
        const economy = window.ChessWagerProgression.createController(leaseStatus === "ok" ? {} : { storage: null });
        wagerEconomy = leaseStatus === "ok" ? economy : {
          ...economy,
          snapshot: () => ({ ...economy.snapshot(), saveStatus: leaseStatus })
        };
        introScene = window.ChessWagerProgression.createIntroController({
          economy: wagerEconomy, lines: window.ChessIntroScene, onLine: renderIntroLine,
          onError: () => window.alert(state.locale === "en" ? "Progress could not be saved. Reload the game." : "無法儲存進度，請重新載入遊戲。"),
          onFinish: () => {
            clearIntroVisuals();
            delete document.body.dataset.introScene;
            setDialogueLine("", "introScene"); renderDialogue();
            wagerPresentation.requestWager();
          }
        });
        pendingFetishMaskId = wagerEconomy.snapshot().pendingFetishItemId || null;
        wagerCopyController = window.ChessWagerCopy.createController({
          records: window.CHESS_WAGER_COPY,
          additionalRecords: window.CHESS_WAGER_DIALOGUE,
          valueScale: window.ChessWagerPresentation.CURRENCY_UNIT,
          isRecordAllowed: (record) => window.ChessWagerDialoguePolicy?.allowsCopy(record) === true,
          isAdditionalRecordAllowed: (record) => window.ChessWagerDialoguePolicy?.allowsAdditionalCopy(record) === true,
          getLocale: () => state.locale,
          isCampaign: () => Boolean(bridgePrototype?.snapshot().active),
          onLine: () => {}
        });
        portraitCamera = window.ChessPortraitCameraView.createController({
          document,
          isEnabled: () => wagerEnabled && !bridgePrototype?.snapshot().active,
          canPan: () => portraitCameraBlockReasons().length === 0 && !strokeMode?.snapshot().running,
          getCinematicFocus: () => {
            const blockers = portraitCameraBlockReasons();
            if (!blockers.length) {
              const pickup = wagerPresentation?.pickupFocus();
              if (pickup) return pickup;
            }
            const move=state.aiMoveCG;
            if(!move.active||!move.pressAvailable||blockers.some(reason=>reason!=="aiMove"))return null;
            const hasMove=move.bodyAvailable&&move.handAvailable;
            const [x,y]=window.ChessPortraitPress.CONTACT;
            return{id:move.sequence,x,y,delayMs:hasMove?400:0,durationMs:hasMove?560:350};
          }
        });
        portraitBoard = window.ChessPortraitBoard.createController({
          document, board: els.board,
          getCapturedPieces: () => state.pieces.filter((piece) => !piece.alive).map((piece) => ({
            id: piece.id, side: piece.side, label: localizedPieceGlyph(piece)
          })),
          getMotion: () => ({ generation:state.boardMoveFX, move:state.boardMoveFX.animation, switch:state.cheat.switchChessAnimation, revive:state.cheat.reviveCheatAnimation, reversal:state.cheat.advantageReversal }),
          isEnabled: () => wagerEnabled && !bridgePrototype?.snapshot().active
        });
        portraitClock = window.ChessPortraitClock.createController({ document, isEnabled: () => wagerEnabled && !bridgePrototype?.snapshot().active });
        portraitClock.sync(clockSnapshot());
        const portraitStage = els.hostess.closest('[data-testid="hostess-stage"]');
        unlockIntro = window.ChessOnboarding.createUnlockIntro({
          document, mount: portraitStage, items: FETISH_ITEM_CATALOG,
          context: () => {
            const saved = wagerEconomy.snapshot();
            return { phase: wagerPresentation?.snapshot().phase, match: saved.active?.id || "",
              locale: state.locale, stroke: (saved.runNumber || 1) >= 2,
              shop: saved.fetishShopUnlocked, strokeIntroShown: saved.strokeIntroShown, shopIntroShown: saved.shopIntroShown,
              blocked: !strokeWagerEntry() || Boolean(saved.returnVisitBeat != null || saved.trueEndOffer
                || saved.pendingServiceId || isTrueEndDialogueLocked() || strokeMode?.isClimaxing()
                || bridgePrototype?.snapshot().accusationBusy || serviceEndingHoldsDialogue()) };
          },
          markShown: (kind) => wagerEconomy.markUnlockIntroShown(kind),
          speak: (line) => {
            setDialogueLine(line, "unlockIntro"); renderDialogue(); finishDialogueAnimation();
            clearDialogueExpiryTimer(); clearDialogueFadeTimer();
          },
          clear: () => { setDialogueLine("", "unlockIntro"); renderDialogue(); },
          motion: introMotion, reduced: () => introMotion.matches
        });
        fetishItemShop = window.ChessFetishItemShop.createController({
          document, mount: portraitStage, items: FETISH_ITEM_CATALOG,
          onSelectionChange: (id) => {
            setEmotion(state.emotion);
            showFetishItemDialogue(id, "preview");
            clearDialogueExpiryTimer();
            return localizedContentText(window.ChessFetishItemDialogue?.[id]?.preview);
          },
          onPurchase: (id) => canOpenFetishItemShop() && wagerPresentation.snapshot().phase === "wagering"
            ? wagerEconomy.purchaseFetishItem(id) : { ok: false },
          onShimeiSpeak: showShimeiDialogue,
          onRequestService: (id) => canOpenFetishItemShop() && wagerPresentation.snapshot().phase === "wagering"
            ? wagerEconomy.requestSeenService(id) : { ok: false },
          onClose: closeFetishItemShopView
        });
        shimeiPanel = window.ChessFetishItemShop.createController({
          document, mount: portraitStage, items: FETISH_ITEM_CATALOG, requestOnly: true,
          onPurchase: () => ({ ok: false }), onShimeiSpeak: showShimeiDialogue,
          onHover: () => playChessSound("hover"),
          onRequestService: (id) => canOpenFetishItemShop() && wagerPresentation.snapshot().phase === "wagering"
            ? wagerEconomy.requestSeenService(id) : { ok: false },
          onClose: closeFetishItemShopView
        });
        fetishItemFX = window.ChessFetishItemFX.createController({
          document, mount: portraitStage, onCovered: onFetishMaskCovered,
          onBeat: kind => playChessSound(kind),
          isLowTime: clockPressureAtmosphereActive
        });
        fetishItemScene = window.ChessFetishItemScene.createSceneGate({
          document, onChange: syncFetishItemPresentation
        });
        if (pendingFetishMaskId) syncFetishItemPresentation(false, false);
        // Her service invitation: the pose on the portrait, the body part as the accept button.
        serviceInvite = window.ChessServiceInvite?.createController({
          document, stage: portraitStage,
          onSound: (kind) => playChessSound(pickServiceStrokeSound(kind)),
          onSpeak: (sceneId) => {
            if (String(sceneId || "").startsWith("true-end-")) return;
            const scene = serviceSceneById(sceneId);
            if (!scene?.inviteLine || !wagerEnabled) return;
            if (state.dialogue === scene.inviteLine) startDialogueAnimation("");
            setDialogueLine(scene.inviteLine, "serviceScene", { source: "service", sceneId, field: "inviteLine" });
            renderDialogue();
            finishDialogueAnimation();
          }
        }) || null;
        const hostessScene = document.querySelector('[data-testid="hostess-scene"]');
        if (hostessScene && window.ChessPacingEndings?.createRidingPlayer) {
          trueEndRidingFlash = document.createElement("div");
          trueEndRidingFlash.className = "ending-climax-flash";
          trueEndRidingFlash.setAttribute("aria-hidden", "true");
          portraitStage.appendChild(trueEndRidingFlash);
          const ridingStill = () => document.body.dataset.layoutReduced === "1"
            || document.body.dataset.motion === "still"
            || document.documentElement.dataset.motion === "still";
          trueEndRidingPlayer = window.ChessPacingEndings.createRidingPlayer({
            doc: document, win: window, parent: hostessScene, flashNode: trueEndRidingFlash,
            still: ridingStill,
            onSound: (kind) => playChessSound(pickServiceStrokeSound(kind)),
            onEntranceSettled: () => {
              document.body.dataset.trueEndRideSettled = "1";
              trueEndRuntime.entrancePending = false;
              const clearInvite = trueEndRuntime.pendingEntranceClear;
              trueEndRuntime.pendingEntranceClear = null;
              if (clearInvite) { try { clearInvite(); } catch (_err) { /* cosmetic */ } }
              if (state.trueEndMatch?.active && !state.gameOver) {
                speakTrueEndMatchLine("matchStart");
                scheduleTrueEndAmbient(true);
                scheduleTrueEndThinkLong();
              }
            },
            onClimaxStart: () => {
              triggerTrueEndClimaxFloaters();
            },
            onClimaxDone: () => {
              wagerPresentation?.notifyTrueEndClimaxDone?.();
            }
          });
        }
        wagerPresentation = window.ChessWagerPresentation.createController({
          document, economy: wagerEconomy, getState: () => state,
          endingChestOutfit: () => Boolean(braSlipCue || state.portraitReaction?.chestTauntId),
          translate: t,
          onSurrender: () => { if (surrenderHoldEligible()) return forceChoiceEvent("baseline_surrender_confirm"); return false; },
          introActive, startIntro: () => introScene.start(),
          onTrueEndLine: (line) => speakTrueEndRawLine(line),
          onTrueEndRiding: (mode, payload) => setTrueEndRiding(mode, payload),
          canSkipTrueEndClimax: () => {
            const snap = trueEndRidingPlayer?.snapshot();
            return Boolean(snap && (snap.climaxCues >= 3 || (snap.cum && snap.cum.pulses >= 3)));
          },
          onServiceInvite: (invite) => {
            // Claim before clearing: callbacks and queued lines cannot reclaim the portrait.
            const starting = Boolean(invite) && !serviceInvitationActive;
            serviceInvitationActive = Boolean(invite);
            if (starting) {
              endPlayerIdleBeat();
              clearAIThinkingPresentation("serviceInvite");
              clearAIMoveCGSequence("serviceInvite");
              clearPortraitInteractionReaction("serviceInvite", { immediate: true });
              resetLosingPressurePresentation();
              clearOpeningMoment();
              accusationPressure?.clearPose();
              strokeMode?.turnOff(true);
              if (state.contentEvents.active) disposeContentEvent("serviceInvite");
            }
            return serviceInvite?.show(invite);
          },
          canFinishSettlement: () => {
            const service = serviceMatchController.snapshot();
            return !service.active || service.completed;
          },
          // The settlement storyboard (and its lines) waits for the service ending/outro.
          canStartSettlement: () => !serviceEndingHoldsDialogue() && !(state.serviceMatch?.active && state.gameOver
            && !state.serviceMatch.completed && !state.serviceMatch.seenError),
          shouldResumeSettlement: (_result, snapshot) => Boolean(resumableServiceResult(snapshot)),
          canOpenFetishItemShop,
          onOpenFetishItemShop: openFetishItemShop,
          onOpenShimei: openShimeiPanel,
          isFetishItemShopOpen: isFetishItemShopBusy,
          onSound: (kind, details) => playChessSound(kind, details),
          onEndingSound: (kind) => playChessSound(pickServiceStrokeSound(kind)),
          onCameraView: (view, options) => { portraitCamera.sync(); return portraitCamera.requestView(view, options); },
          onCopyEvent: (event, context) => dispatchWagerCopy(event, context),
          onSeductionTaunt: (line) => {
            if (!wagerEnabled || serviceEndingHoldsDialogue()) return;
            if (state.dialogue === line) startDialogueAnimation("");
            setDialogueLine(line, "wagerSeduction");
            renderDialogue();
            finishDialogueAnimation();
          },
          splitPortraitDialogue: splitPortraitCalloutText,
          hasSettlementCopy: (context) => wagerCopyController.hasSettlementCopy({
            ...context,
            values: { wager: context.wager, balance: context.balance, opponentWinnings: context.opponentWinnings }
          }),
          onClearCopy: (line) => {
            if (state.dialogue !== line) return;
            setDialogueLine("", "wagerCopy");
            renderDialogue();
          },
          onNewRun: () => {
            setTrueEndRiding("hide");
            clearWagerContext();
            pendingFetishMaskId = null;
            wagerCopyController.resetVisible();
            gameSession.restartGame();
            setAIPressure(1, { manual: true, setBase: true });
            setClockPaused("wager");
          },
          isCampaign: () => Boolean(bridgePrototype?.isActive()),
          onPause: () => {
            const saved = wagerEconomy.snapshot();
            if (saved.ending || saved.trueEndClimax || (!saved.active && Number(saved.balance) <= 0)) {
              state.gameOver = true;
              strokeMode?.turnOff(true);
              state.winner = BLACK;
              clearSelection();
            }
            cancelScheduledAIMove(); stopIdleTimer(); setClockPaused("wager"); syncAppInert();
          },
          onResume: () => {
            syncAppInert();
            if (state.gameOver || !wagerEconomy.snapshot().active) return;
            if (wagerContext?.match.fetishItemId) {
              wagerContext.fetishItemEquipped = true;
              pendingFetishMaskId = null;
              renderBoard();
              renderCapturedPieces();
            }
            resumeClockFromPause("wager");
            syncFetishItemPresentation();
            if (state.turn === BLACK) scheduleAIMove();
            else {
              startIdleTimer();
              playQueuedWagerPortraitTease();
            }
          },
          onStart: (match, tier) => {
            wagerCopyController.resetVisible();
            wagerContext = {
              match, tier, rounds: {}, uses: {}, colorblindRemaining: 0, lastAI: 0,
              lastPortraitTeaseReply: 0, portraitTeasePending: false,
              trueEndMatchState: match.trueEndMatch ? { speed: "slow", spoken: {}, pendingFastLine: false } : null
            };
            gameSession.restartGame();
            state.trueEndMatch = match.trueEndMatch ? { active: true, matchId: match.id } : null;
            // Reset DOM/media only after the new board clears the previous
            // terminal state, otherwise a render could settle the new escrow
            // against the old game's winner.
            serviceMatchController.clear();
            if (match.serviceId) {
              const started = serviceMatchController.start(match.serviceId, match.id);
              const profiled = started.ok
                ? serviceMatchController.applyProfile(prepareServiceProfile, commitServiceProfile)
                : started;
              if (!profiled.ok) {
                serviceMatchController.clear();
                return false;
              }
            }
            setAIPressure(tier.aiLevel, { manual: true, setBase: true });
            // Legacy takeover also changes the scorer. Lower tiers must keep
            // their soft/material profile while bridge rule cheats stay usable.
            state.cheatUnlocked = tier.aiLevel >= 3;
            accusationPressure.reset();
            if (tier.startingArousal > 0) gainArousal(tier.startingArousal, "wagerStart");
            document.body.dataset.wagerTier = tier.id;
            setClockPaused("wager");
            return true;
          },
          onForfeit: () => {
            const active = wagerEconomy.snapshot().active;
            if (active) {
              const settled = wagerEconomy.settle("forfeit", active.id);
              if (settled.ok) {
                serviceMatchController.clear();
                clearWagerContext();
                syncFetishItemPresentation();
                // Release the abandoned match without restarting/rendering:
                // the wager controller alone owns the upcoming settlement.
                gameSession.prepareForWager("wager-forfeit");
                clearPlayerLossDebuffs("wager-forfeit");
                renderBoard();
                renderCapturedPieces();
                renderAdvantageReversalScenePresentation();
                renderChoiceOverlay();
                renderLosingPressureBubbles({ active: false });
                renderPortraitEffectBadges({ active: false });
                portraitCamera?.sync();
              }
            }
          },
          onAbort: () => {
            setTrueEndRiding("hide");
            wagerCopyController.resetVisible();
            serviceMatchController.clear();
            clearWagerContext();
            gameSession.restartGame();
            setClockPaused("wager");
          }
        });
/* release:qa-api-2 */
        // Build the initial board before enabling the portrait wager input.
        return gameBootstrapController.start();
      }

      startWagerSession().catch((error) => console.error("Game startup failed", error));
    })();
