(function registerServiceScenes(root, factory) {
  "use strict";
  // zh-TW scene text authored by Claude for the owner, 2026-11-16
  const scenes = factory();
  if (typeof module === "object" && module.exports) module.exports = scenes;
  if (root) root.ChessServiceScenes = scenes;
})(typeof globalThis !== "undefined" ? globalThis : this, function createServiceScenes() {
  "use strict";

  // Parallel English slots leave the enumerable zh content and review IDs unchanged.
  function englishView(value, slots, prefix = "") {
    if (typeof value === "string") return slots[prefix];
    if (Array.isArray(value)) return Object.freeze(value.map((item, index) => englishView(item, slots, prefix ? prefix + "." + index : String(index))));
    if (!value || typeof value !== "object") return value;
    return Object.freeze(Object.fromEntries(Object.entries(value).map(([key, item]) => {
      const field = prefix ? prefix + "." + key : key;
      return [key, Object.keys(slots).some(id => id === field || id.startsWith(field + ".")) ? englishView(item, slots, field) : item];
    })));
  }

  const EN = Object.freeze({
    "scene-1": {
      "label": "Footjob Reward",
      "inviteLine": "You keep sneaking looks at my feet, right?...｜If you want my legs to make you cum, just say the word.",
      "confirmLine": "My black-stockinged soles will clamp that cock tight.",
      "intro.0": "Shoes off, and the heat comes right out.｜These stockings have been stewing all day...and I'll rub every bit of it on that hard cock of yours.",
      "beats.0": "First, a touch with my sole...you're burning hot.｜Are you really that eager to be done by a woman's feet?",
      "beats.1": "Your tip won't stop leaking.｜If only your chess were half as honest as this.",
      "beats.2": "Last few moves. My stockinged feet squeeze your tip, faster and faster—｜Will you mate me first, or cum in my feet first? Choose, loser.",
      "thoughts.0": "Stockings so smooth...so hot...",
      "thoughts.1": "Her breath in my ear...it tickles...",
      "climaxHerWin.0": "Checkmate. Held it in so long... you may.｜My feet squeeze you root to tip. Spill it all on my stockings, little masochist.",
      "playerWin.0": "Huh? With your cock under my foot, you still found the mate.｜Tch, a pervert's obsession is scary.",
      "outro.0": "You've dirtied my stockings with your cum."
    },
    "scene-2": {
      "label": "Sniff & Trample",
      "inviteLine": "My soles are still warm from my shoes.｜Want a sniff?...Bring your face closer.",
      "confirmLine": "One foot on your face, one on your pathetic cock.",
      "intro.0": "Shoes off, and even I can smell it.｜...And you look so eager, pervert.",
      "beats.0": "Panting like that at the opening?｜My soles haven't even started moving.",
      "beats.1": "I grind my heel down—...does it hurt?｜Hurts, and you're still leaking. A pervert who's happy to be crushed.",
      "beats.2": "Last stretch. My sole presses flat over your nose—｜Finish the game breathing my sweaty feet. You cum only when it's over.",
      "thoughts.0": "Her soles so damp...so hot...",
      "thoughts.1": "Can't get enough...need more...",
      "climaxHerWin.0": "Checkmate.｜You may...cum all over my feet.",
      "playerWin.0": "...Checkmate? With your face under my foot, you still won?｜...Tch, lucky you.",
      "outro.0": "Get up. You've made the floor all wet."
    },
    "scene-3": {
      "label": "Queen's Titjob",
      "inviteLine": "You've been sneaking looks here, right?...｜Want to take care of that lust with these?",
      "confirmLine": "A masochist's cock won't last long in my cleavage.",
      "intro.0": "I'm undoing my shirt, one button at a time.",
      "beats.0": "It's sunk all the way in.｜...Hm? Can't stand straight?",
      "beats.1": "Don't thrust so hard.｜...Are you playing chess, or fucking my tits?",
      "beats.2": "Almost over.｜Let's see: will you mate me first, or surrender right here?",
      "thoughts.0": "Her breasts so hot...so slick...",
      "thoughts.1": "Can't cum...not allowed yet...",
      "climaxHerWin.0": "Checkmate.｜You've held it so long...cum on my chest.",
      "playerWin.0": "...Checkmate? Squeezed between my breasts like that, and you still won...｜Tch, not bad.",
      "outro.0": "Cum all over my clothes. Disgusting."
    },
    "scene-4": {
      "label": "Facesit & Foot Rub",
      "inviteLine": "No feet this time.｜Next game, want me to sit on your face?",
      "confirmLine": "I'm sitting down. Don't move.",
      "intro.0": "Lie still. Don't move.",
      "beats.0": "About to suffocate?",
      "beats.1": "My soles are all sticky...｜You're leaking way too much precum.",
      "beats.2": "Endgame. I'll sit on your face even harder.｜Your nose is full of my scent. Can you still find the mate?",
      "thoughts.0": "Can't breathe under her...",
      "thoughts.1": "Her scent all over my face...",
      "thoughts.2": "Can't see the board...",
      "thoughts.3": "Her soles rubbing my tip...",
      "climaxHerWin.0": "Checkmate.｜...You may. Cum, all of it, right under me.",
      "climaxHerWin.1": "It shot so high...all over my stockings.｜Losing with a woman on your face and still cumming like that. You're hopeless.",
      "playerWin.0": "...You couldn't even see the board, and you still won?",
      "outro.0": "Enjoy the scent of your Mistress's ass. Slowly."
    }
  });

  function scene(id, label, costYuan, unlock, themeItemId, text) {
    const value = { id, label, costYuan, unlock: Object.freeze(unlock), themeItemId, ...text };
    Object.defineProperties(value, {
      en: { value: Object.freeze(EN[id]) },
      forLocale: { value: locale => /^en/i.test(String(locale)) ? englishView(value, EN[id]) : value }
    });
    return Object.freeze(value);
  }

  return Object.freeze([
    // footjob-reward
    scene("scene-1", "足交獎勵", 500, { type: "winAtTier", minTier: 2 }, "stockings", {
      // Spoken while she poses with what she offers; touching it accepts (owner 2026-11-22).
      inviteLine: "一直偷看我的腳對吧？……｜想被美腿弄出來的話，跟我說一聲就可以。",
      confirmLine: "黑絲腳掌會把那根肉棒牢牢夾住。",
      intro: Object.freeze(["鞋子一脫，熱氣就冒出來了呢。｜這雙黑絲悶了一整天……等等全部抹在你那根硬硬的肉棒上。"]),
      beats: Object.freeze(["先用腳底碰一下……燙到我了耶。｜真有這麼期待嗎？被女人用腳弄。","莖尖一直在吐水。｜你的棋要是有這裡一半老實就好了。","最後幾步了。黑絲腳夾緊你的莖尖，一下比一下快——｜是先將死我，還是先在我腳裡射出來？選啊，廢物。"]),
      thoughts: Object.freeze(["黑絲好滑……好熱……","她在耳邊……好癢……"]),
      climaxHerWin: Object.freeze(["將死。……忍得好辛苦吧？准你了。｜黑絲腳夾緊，從根部嚕到頭——全部射在我的絲襪上吧，Ｍ男—"]),
      playerWin: Object.freeze(["蛤？肉棒被踩著，還算得出這步殺棋。｜嘖，變態的執念真可怕。"]),
      outro: Object.freeze(["絲襪都被你的精液弄髒了。"])
    }),
    // sock-sniff-trample
    scene("scene-2", "聞襪踐踏", 1000, { type: "winWithItem", itemId: "stockings" }, "stockings", {
      // Spoken while she poses with what she offers; touching it accepts (owner 2026-11-22).
      inviteLine: "剛脫鞋還是暖暖的腳底呢。｜想聞的話……把臉湊過來啊。",
      confirmLine: "一隻腳踩你的臉，一隻踩你那根窩囊的肉棒。",
      intro: Object.freeze(["鞋一脫，連我自己都聞到了。｜……你倒是一臉期待呢，變態。"]),
      beats: Object.freeze(["才開局就喘成這樣？｜我的腳心還沒開始動呢。","腳跟往下碾——……痛嗎？｜痛還一直流水，被踩爛也開心的變態抖Ｍ。","最後了。腳心整個壓住你的鼻子——｜聞著我的腳臭把棋下完，下完才准射。"]),
      thoughts: Object.freeze(["腳心好濕……好燙……","吸不夠……還想聞……"]),
      climaxHerWin: Object.freeze(["將死。｜可以了……對著我的腳，全部射出來。"]),
      playerWin: Object.freeze(["……將死？臉被我踩在腳底下，居然還贏了？｜……嘖，算你走運。"]),
      outro: Object.freeze(["起來吧，地板都被你弄濕了。"])
    }),
    // femdom-boobjob
    scene("scene-3", "女王乳交", 1000, { type: "winWithItem", itemId: "bra" }, "bra", {
      // Spoken while she poses with what she offers; touching it accepts (owner 2026-11-22).
      inviteLine: "一直偷看這裡對吧？……｜想要用這裡處理一下性慾嗎？",
      confirmLine: "Ｍ男的肉棒，在我的乳溝忍不了多久的啊。",
      intro: Object.freeze(["襯衫扣子一顆一顆解開喔。"]),
      beats: Object.freeze(["整根都陷進去了呢。｜……嗯？站不穩啦？","腰別頂那麼用力。｜……你現在是在下棋，還是在幹我的胸？","快結束了。｜看你是先將死我，還是先在這裡投降。"]),
      thoughts: Object.freeze(["巨乳好熱……好滑……","不能射……還不准射……"]),
      climaxHerWin: Object.freeze(["將死。｜忍很久了吧……射在我胸口上吧。"]),
      playerWin: Object.freeze(["……將死了？被巨乳夾成那樣你還下得贏……｜嘖，算你厲害。"]),
      outro: Object.freeze(["精液都沾到衣服上了，髒死了。"])
    }),
    // facesitting-footrub
    scene("scene-4", "坐臉足揉", 2000, { type: "winWithItem", itemId: "panties" }, "panties", {
      // Spoken while she poses with what she offers; touching it accepts (owner 2026-11-22).
      inviteLine: "這次不用腳了。｜下一局想不想被我坐在臉上？",
      confirmLine: "我要坐下來了，別亂動。",
      intro: Object.freeze(["躺好，不准亂動。"]),
      beats: Object.freeze(["快要窒息了嗎？","腳底黏黏的……｜先走液流得也太多了吧你。","終局了，我再把你的臉坐死一點，｜鼻子裡全是我的味道，你還算得出殺棋嗎？"]),
      thoughts: Object.freeze(["被顏騎得喘不過氣……","女人的騷味糊滿臉……","看不到棋盤……","腳底在搓莖尖……"]),
      climaxHerWin: Object.freeze(["將死。｜……可以了，在我底下全部射出來。","噴好高……全沾到我的絲襪上了。｜被顏騎著輸棋還射成這樣，你真的沒救了。"]),
      playerWin: Object.freeze(["……看不到棋盤，居然還贏了？"]),
      outro: Object.freeze(["女性大人屁股的味道，慢慢享受吧。"])
    })
  ]);
});
