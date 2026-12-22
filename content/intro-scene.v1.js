// Owner-approved intro-dialogue.v1.md, verbatim and in authored order.
(function(root) {
  "use strict";
  const lines = Object.freeze([
  {
    "kind": "narration",
    "visual": "establish_door",
    "zh-TW": "朋友一直推薦這間「楚河間」。",
    "en": "A friend kept recommending this place, \"Chuhejian.\""
  },
  {
    "kind": "narration",
    "visual": "establish_inside",
    "zh-TW": "裡面沒有菸味，｜只有女人的香水味，和棋子落盤的聲音。",
    "en": "No smoke inside. | Just sweet perfume, and the click of pieces on wood."
  },
  {
    "kind": "narration",
    "zh-TW": "每一桌都有個女人貼著客人坐，｜陪他下棋。",
    "en": "At every table, a woman sat pressed against a client, | playing chess with him."
  },
  {
    "kind": "narration",
    "zh-TW": "最角落那一桌剛好空著。",
    "en": "The table in the far corner happened to be empty."
  },
  {
    "kind": "narration",
    "zh-TW": "那個女生一個人在擺棋，｜黑絲包著的雙腿，在桌下併得緊緊的。",
    "en": "A girl sat alone, setting up pieces, | her stockinged legs pressed tight together."
  },
  {
    "kind": "narration",
    "zh-TW": "她坐得太端正了，｜不像這種店裡的女人。",
    "en": "She sat far too properly, | not like the women in a place like this."
  },
  {
    "kind": "narration",
    "zh-TW": "……她發現我在偷看她了。",
    "en": "...She noticed me looking."
  },
  {
    "kind": "speech",
    "visual": "tease_1",
    "zh-TW": "啊。｜你是來下棋的客人嗎？",
    "en": "Oh. | Are you here to play?"
  },
  {
    "kind": "speech",
    "zh-TW": "請坐……｜坐近一點也沒關係喔。",
    "en": "Please, sit... | You can sit closer, it's fine."
  },
  {
    "kind": "speech",
    "zh-TW": "我叫紫瑄，是這裡的陪下員。｜才剛來沒多久。",
    "en": "I'm Zixuan, a playing partner here. | I only started recently."
  },
  {
    "kind": "speech",
    "visual": "tease_2",
    "zh-TW": "你一直盯著我……｜我臉上沾到什麼了嗎？",
    "en": "You keep staring... | Is something on my face?"
  },
  {
    "kind": "narration",
    "zh-TW": "她低頭拉了拉短裙的裙襬，｜一股甜膩的香味，從桌下飄了上來。",
    "en": "She tugged the hem of her short skirt down, | and a sweet scent drifted over."
  },
  {
    "kind": "speech",
    "visual": "tease_3",
    "zh-TW": "啊……｜你在看的，是別的地方吧？",
    "en": "Or... | are you looking somewhere else?"
  },
  {
    "kind": "speech",
    "zh-TW": "在這裡下棋，｜每一局都要押錢喔。",
    "en": "Every game here | needs a little bet."
  },
  {
    "kind": "speech",
    "visual": "tease_4",
    "zh-TW": "請手下留情，｜一開始不要押得那麼深嘛。",
    "en": "Please go easy on me. | Don't go in so deep right away."
  },
  {
    "kind": "speech",
    "zh-TW": "我棋下得很爛，｜一下子就會被你吃掉的。",
    "en": "I'm really bad at chess. | I get taken so easily."
  },
  {
    "kind": "speech",
    "zh-TW": "被你吃掉的時候……｜要溫柔一點喔。",
    "en": "When you take me... | please be gentle, okay?"
  },
  {
    "kind": "speech",
    "zh-TW": "其他姐姐都有客人了，｜只有我……今天是第一次接客。",
    "en": "The other girls all have clients. | Today is... my first time."
  },
  {
    "kind": "narration",
    "visual": "knee-in",
    "zh-TW": "桌子底下，｜她的膝蓋輕輕碰到了我的腿。",
    "en": "Under the table, | her knee brushed against mine."
  },
  {
    "kind": "speech",
    "visual": "knee-out",
    "zh-TW": "啊、對不起……｜桌子太小了嘛。",
    "en": "Ah, sorry... | the table's so small."
  },
  {
    "kind": "speech",
    "visual": "tease-hold",
    "zh-TW": "如果你贏了，｜桌上的錢就全部歸你喔。",
    "en": "If you win, | all the money on the table is yours."
  },
  {
    "kind": "speech",
    "zh-TW": "你掏錢包的手勢……｜好熟練呢。很常來這種店吧？",
    "en": "The way you reach for your wallet... | you look used to winning and losing."
  },
  {
    "kind": "speech",
    "zh-TW": "那我們開始吧。｜想先動哪裡都可以……我、我是說棋子啦。",
    "en": "Let's begin. | Touch whatever you like first... I-I mean the pieces."
  },
  {
    "kind": "speech",
    "zh-TW": "錢放那邊就好。",
    "en": "Just leave the money over there."
  }
].map(Object.freeze));
  if (typeof module === "object" && module.exports) module.exports = lines;
  root.ChessIntroScene = lines;
})(typeof globalThis !== "undefined" ? globalThis : this);
