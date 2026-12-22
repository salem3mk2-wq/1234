(function attachWagerDialogue(root) {
  "use strict";

  // Bilingual copy drawn from the W01, W02, W03 and W05 writing delivery.
  // Keep the authoring IDs so the proofreading catalog can track drafts.
  const records = [
  {
    "id": "proposal.tier-01.betThreshold.01",
    "event": "betThreshold",
    "tiers": [
      "tier-1",
      "tier-2"
    ],
    "text": {
      "zh-TW": "要、要跟人家賭錢嗎？我手心都濕了。",
      "en": "W-we're betting money? My palms are all sweaty."
    }
  },
  {
    "id": "proposal.tier-01.settleTake.01",
    "event": "settleTake",
    "tiers": [
      "tier-1",
      "tier-2"
    ],
    "winners": [
      "black",
      "forfeit"
    ],
    "text": {
      "zh-TW": "這、這些真的都是我的了嗎？好像在欺負你耶……",
      "en": "Th-this is really mine now?"
    }
  },
  {
    "id": "proposal.tier-01.settleShow.01",
    "event": "settleShow",
    "tiers": [
      "tier-1",
      "tier-2"
    ],
    "winners": [
      "black",
      "forfeit"
    ],
    "text": {
      "zh-TW": "你看你看，這一疊都是人家贏的耶！",
      "en": "Look, look! This whole stack is money I won!"
    }
  },
  {
    "id": "proposal.tier-01.accusation.failure.incorrect.01",
    "event": "accusationFeedback",
    "tiers": [
      "tier-1",
      "tier-2"
    ],
    "accusationResult": "failure",
    "cause": "incorrect",
    "text": {
      "zh-TW": "不是那樣啦。人家明明很乖，你冤枉我。",
      "en": "That's not it! I've been good, you're accusing me for nothing."
    }
  },
  {
    "id": "proposal.tier-01.accusation.failure.timeout.01",
    "event": "accusationFeedback",
    "tiers": [
      "tier-1",
      "tier-2"
    ],
    "accusationResult": "failure",
    "cause": "timeout",
    "text": {
      "zh-TW": "時間到了耶……你剛剛一直盯著我的腿看，對吧？",
      "en": "Time's up... What were you trying to catch me doing?"
    }
  },
  {
    "id": "w03.onPlayerPieceCaptured.tier-01-02.01",
    "event": "onPlayerPieceCaptured",
    "tiers": [
      "tier-1",
      "tier-2"
    ],
    "text": {
      "zh-TW": "咦，我吃到了？……人家這樣吃掉你，可以嗎？",
      "en": "Huh, I got it? ...Am I allowed to take that?"
    }
  },
  {
    "id": "w03.onCheckEnemyGeneral.tier-01-02.01",
    "event": "onCheckEnemyGeneral",
    "tiers": [
      "tier-1",
      "tier-2"
    ],
    "text": {
      "zh-TW": "將、將軍？等一下嘛……男生都這麼喜歡欺負女生嗎？",
      "en": "Ch-check? Wait, where does my general hide..."
    }
  },
  {
    "id": "w03.onPlayerInDanger.tier-01-02.01",
    "event": "onPlayerInDanger",
    "tiers": [
      "tier-1",
      "tier-2"
    ],
    "text": {
      "zh-TW": "這樣……是將軍嗎？人家、人家把你壓住了耶？",
      "en": "Is this... check? Did I actually do it?"
    }
  },
  {
    "id": "w03.onPlayerLowTime.tier-01-02.01",
    "event": "onPlayerLowTime",
    "tiers": [
      "tier-1",
      "tier-2"
    ],
    "text": {
      "zh-TW": "你的時間快到了！快、快一點啦……你又在想色色的事了吧？",
      "en": "You're running out of time! H-hurry..."
    }
  },
  {
    "id": "w03.onAILowTime.tier-01-03.01",
    "event": "onAILowTime",
    "tiers": [
      "tier-1",
      "tier-2",
      "tier-3",
      "tier-4"
    ],
    "text": {
      "zh-TW": "啊，我時間快沒了！別一直盯著人家，我會更慌。",
      "en": "Ah, I'm almost out of time! Stop staring at me, it makes me panic more."
    }
  },
  {
    "id": "proposal.tier-03.betThreshold.01",
    "event": "betThreshold",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "text": {
      "zh-TW": "押這麼多，害我腳趾都緊張到蜷起來了……很想看吧？",
      "en": "Betting that much? My toes are curling from nerves."
    }
  },
  {
    "id": "proposal.tier-04.settleTake.02",
    "event": "settleTake",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "winners": [
      "black",
      "forfeit"
    ],
    "text": {
      "zh-TW": "男人掏錢時，都是這個狼狽的表情呢。",
      "en": "Men always make that sorry face when they pay up."
    }
  },
  {
    "id": "proposal.tier-03.settleShow.01",
    "event": "settleShow",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "winners": [
      "black",
      "forfeit"
    ],
    "text": {
      "zh-TW": "你看～這些全是你偷看我腿的代價喔。",
      "en": "Look. You gave me all of these."
    }
  },
  {
    "id": "proposal.tier-04.askNextBet.01",
    "event": "askNextBet",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "text": {
      "zh-TW": "手別抖啊，最多就只是輸到只剩下內褲而已，不用怕。",
      "en": "Don't let your hands shake. Worst case, you lose down to your underwear. Nothing to fear."
    }
  },
  {
    "id": "proposal.tier-04.askNextBet.02",
    "event": "askNextBet",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "text": {
      "zh-TW": "還要繼續嗎？……我覺得你啊，天生就適合輸給女人呢。",
      "en": "Keep going? ...I think you were just born to lose to women."
    }
  },
  {
    "id": "proposal.tier-03.accusation.failure.incorrect.01",
    "event": "accusationFeedback",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "accusationResult": "failure",
    "cause": "incorrect",
    "text": {
      "zh-TW": "選錯了喔。……腦子裡全是色色的東西，當然選不對嘛。",
      "en": "Wrong pick. ...Your head's full of dirty thoughts, of course you can't choose right."
    }
  },
  {
    "id": "proposal.tier-04.accusation.failure.timeout.01",
    "event": "accusationFeedback",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "accusationResult": "failure",
    "cause": "timeout",
    "text": {
      "zh-TW": "時間到了喔，好可惜喔。",
      "en": "Time's up. What a shame."
    }
  },
  {
    "id": "wager.tier-03.win.01",
    "event": "win",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "winners": [
      "black"
    ],
    "text": {
      "zh-TW": "贏了耶！{wager}塊！謝謝嚕。",
      "en": "I won! {wager}! Thanks a lot~"
    }
  },
  {
    "id": "wager.tier-03.loss.01",
    "event": "loss",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "winners": [
      "red"
    ],
    "text": {
      "zh-TW": "輸了啦，錢拿去吧。",
      "en": "I lost... here, take the money."
    }
  },
  {
    "id": "wager.tier-03.accusation.success.02",
    "event": "accusationFeedback",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "accusationResult": "success",
    "ruleId": "horse-leg",
    "text": {
      "zh-TW": "馬腳？……咦，我以為那裡沒有棋子耶。",
      "en": "The horse's leg? ...Huh, I thought there wasn't a piece there."
    }
  },
  {
    "id": "wager.tier-03.forfeit.02",
    "event": "forfeit",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "winners": [
      "forfeit"
    ],
    "text": {
      "zh-TW": "不下了？好可惜，我的絲襪腳正要爬上你的大腿呢。",
      "en": "Quitting? Too bad. My stockinged foot was just about to climb your thigh."
    }
  },
  {
    "id": "w03.onPlayerPieceCaptured.tier-04-05.01",
    "event": "onPlayerPieceCaptured",
    "tiers": [
      "tier-3",
      "tier-4",
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "text": {
      "zh-TW": "咦，這顆就這樣送我了？……啊沒事，你本來就是來送的嘛。",
      "en": "Huh, you're just letting me have this one?"
    }
  },
  {
    "id": "w03.onCheckEnemyGeneral.tier-03.01",
    "event": "onCheckEnemyGeneral",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "text": {
      "zh-TW": "將軍呀……再逼我的話，我的腳會「不小心」踢到你喔。",
      "en": "Check, huh... Push me like that and I'll get nervous."
    }
  },
  {
    "id": "w03.onPlayerInDanger.tier-03.01",
    "event": "onPlayerInDanger",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "text": {
      "zh-TW": "將軍喔。腳尖已經抵在你褲襠上了，還想往哪逃？",
      "en": "Check. My toes are already pressed against your crotch. Where are you running to?"
    }
  },
  {
    "id": "w03.onPlayerLowTime.tier-03.01",
    "event": "onPlayerLowTime",
    "tiers": [
      "tier-3",
      "tier-4"
    ],
    "text": {
      "zh-TW": "時間快沒了啊。",
      "en": "You're running out of time."
    }
  },
  {
    "id": "proposal.tier-05.betThreshold.02",
    "event": "betThreshold",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "text": {
      "zh-TW": "…你掏錢的時候，下面也跟著硬了吧？",
      "en": "...When you pull out your money, you get hard down there too, don't you?"
    }
  },
  {
    "id": "proposal.tier-06.betThreshold.02",
    "event": "betThreshold",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "text": {
      "zh-TW": "突然押這麼多？……正好。",
      "en": "Suddenly betting this much? ...Perfect."
    }
  },
  {
    "id": "proposal.tier-07.betThreshold.01",
    "event": "betThreshold",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "text": {
      "zh-TW": "主人最喜歡聽話掏錢的小狗了。",
      "en": "Master loves an obedient puppy who pays."
    }
  },
  {
    "id": "proposal.tier-05.settleTake.02",
    "event": "settleTake",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "winners": [
      "black",
      "forfeit"
    ],
    "text": {
      "zh-TW": "拿過來。",
      "en": "Hand it over."
    }
  },
  {
    "id": "proposal.tier-06.settleTake.02",
    "event": "settleTake",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "winners": [
      "black",
      "forfeit"
    ],
    "text": {
      "zh-TW": "收下了。你輸到發抖的臉，比錢還好看。",
      "en": "Taken. Your face trembling from losing is prettier than the money."
    }
  },
  {
    "id": "proposal.tier-07.settleTake.01",
    "event": "settleTake",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "winners": [
      "black",
      "forfeit"
    ],
    "text": {
      "zh-TW": "錢先拿來。",
      "en": "Money first."
    }
  },
  {
    "id": "proposal.tier-07.settleTake.02",
    "event": "settleTake",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "winners": [
      "black",
      "forfeit"
    ],
    "text": {
      "zh-TW": "慢慢來，我不急。錢跟你，都跑不掉。",
      "en": "Take your time, I'm not in a hurry. Neither the money nor you is going anywhere."
    }
  },
  {
    "id": "proposal.tier-05.settleShow.01",
    "event": "settleShow",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "winners": [
      "black",
      "forfeit"
    ],
    "text": {
      "zh-TW": "辛苦賺來的錢…被女人拿在手上晃的感覺，很羞恥吧？",
      "en": "Your hard-earned money... dangling in a woman's hand. Humiliating, isn't it?"
    }
  },
  {
    "id": "proposal.tier-05.settleShow.02",
    "event": "settleShow",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "winners": [
      "black",
      "forfeit"
    ],
    "text": {
      "zh-TW": "看清楚，這些現在是我的玩具了。你也快了。",
      "en": "Look closely. These are my toys now. You're next."
    }
  },
  {
    "id": "proposal.tier-06.settleShow.01",
    "event": "settleShow",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "winners": [
      "black",
      "forfeit"
    ],
    "text": {
      "zh-TW": "紙鈔在我手上晃的時候，你下面也跟著晃了吧？",
      "en": "When the bills swing in my hand, something down there swings too, doesn't it?"
    }
  },
  {
    "id": "proposal.tier-05.askNextBet.01",
    "event": "askNextBet",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "text": {
      "zh-TW": "下一局押多少？押少了，我的腳可不陪你。",
      "en": "How much next? Bet too little and my feet won't play with you."
    }
  },
  {
    "id": "proposal.tier-05.askNextBet.02",
    "event": "askNextBet",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "text": {
      "zh-TW": "再來一局吧。",
      "en": "One more game."
    }
  },
  {
    "id": "proposal.tier-06.askNextBet.02",
    "event": "askNextBet",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "text": {
      "zh-TW": "下一局押多少？快點，我還沒榨夠呢。",
      "en": "How much next? Hurry, I haven't milked you dry yet."
    }
  },
  {
    "id": "proposal.tier-05.accusation.failure.incorrect.01",
    "event": "accusationFeedback",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "accusationResult": "failure",
    "cause": "incorrect",
    "text": {
      "zh-TW": "性奮得出現幻覺了嗎？",
      "en": "So horny you're hallucinating?"
    }
  },
  {
    "id": "proposal.tier-05.accusation.failure.timeout.01",
    "event": "accusationFeedback",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "accusationResult": "failure",
    "cause": "timeout",
    "text": {
      "zh-TW": "沒證據的話，就不要含血噴人。",
      "en": "No proof? Then don't make baseless accusations."
    }
  },
  {
    "id": "w03.onPlayerInDanger.tier-04-05.01",
    "event": "onPlayerInDanger",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "text": {
      "zh-TW": "將軍。",
      "en": "Check."
    }
  },
  {
    "id": "w03.onPlayerLowTime.tier-04-05.01",
    "event": "onPlayerLowTime",
    "tiers": [
      "tier-5",
      "tier-6",
      "tier-7"
    ],
    "text": {
      "zh-TW": "剩不到三十秒囉。",
      "en": "Less than thirty seconds left."
    }
  },
  {
    "id": "proposal.tier-09.betThreshold.01",
    "event": "betThreshold",
    "tiers": [
      "tier-8",
      "tier-9",
      "tier-10"
    ],
    "text": {
      "zh-TW": "……押這麼多？好啊，讓你一路輸到底。",
      "en": "...Betting that much? Fine, I'll let you lose all the way down."
    }
  },
  {
    "id": "proposal.tier-08.settleTake.01",
    "event": "settleTake",
    "tiers": [
      "tier-8",
      "tier-9",
      "tier-10"
    ],
    "winners": [
      "black",
      "forfeit"
    ],
    "text": {
      "zh-TW": "拿來。這種事，別讓我說第二次。",
      "en": "Hand it over. I shouldn't have to say it twice."
    }
  },
  {
    "id": "proposal.tier-10.settleShow.02",
    "event": "settleShow",
    "tiers": [
      "tier-8",
      "tier-9",
      "tier-10"
    ],
    "winners": [
      "black",
      "forfeit"
    ],
    "text": {
      "zh-TW": "看我把你的錢收進包包。",
      "en": "Watch me put your money in my purse."
    }
  },
  {
    "id": "proposal.tier-08.accusation.failure.incorrect.01",
    "event": "accusationFeedback",
    "tiers": [
      "tier-8",
      "tier-9",
      "tier-10"
    ],
    "accusationResult": "failure",
    "cause": "incorrect",
    "text": {
      "zh-TW": "你在亂指控什麼啊，Ｍ男。",
      "en": "What are you accusing me of, you little masochist?"
    }
  },
  {
    "id": "proposal.tier-08.accusation.failure.timeout.01",
    "event": "accusationFeedback",
    "tiers": [
      "tier-8",
      "tier-9",
      "tier-10"
    ],
    "accusationResult": "failure",
    "cause": "timeout",
    "text": {
      "zh-TW": "時間到。男人只配乖乖付錢。",
      "en": "Time's up. Men are only good for paying up quietly."
    }
  },
  {
    "id": "w03.onPlayerPieceCaptured.tier-09-10.01",
    "event": "onPlayerPieceCaptured",
    "tiers": [
      "tier-8",
      "tier-9",
      "tier-10"
    ],
    "text": {
      "zh-TW": "你的破綻多得讓我都有點不好意思下手了呢。",
      "en": "You have so many openings I almost feel bad taking them."
    }
  },
  {
    "id": "w03.onCheckEnemyGeneral.tier-09-10.01",
    "event": "onCheckEnemyGeneral",
    "tiers": [
      "tier-8",
      "tier-9",
      "tier-10"
    ],
    "text": {
      "zh-TW": "跪著將軍的男人，我還是第一次見。",
      "en": "A man calling check on his knees. That's a first for me."
    }
  },
  {
    "id": "w03.onPlayerInDanger.tier-09-10.01",
    "event": "onPlayerInDanger",
    "tiers": [
      "tier-8",
      "tier-9",
      "tier-10"
    ],
    "text": {
      "zh-TW": "將軍。跪著想，想好了再求我。",
      "en": "Check. Think it over on your knees, then beg me."
    }
  },
  {
    "id": "w03.onPlayerLowTime.tier-09-10.01",
    "event": "onPlayerLowTime",
    "tiers": [
      "tier-8",
      "tier-9",
      "tier-10"
    ],
    "text": {
      "zh-TW": "時鐘快歸零了。",
      "en": "The clock's almost at zero."
    }
  }
];

  const dialogue = Object.freeze(records.map((record) => Object.freeze({
    ...record,
    tiers: Object.freeze(record.tiers),
    ...(record.winners && { winners: Object.freeze(record.winners) }),
    text: Object.freeze(record.text)
  })));
  if (typeof module === "object" && module.exports) module.exports = dialogue;
  if (root) root.CHESS_WAGER_DIALOGUE = dialogue;
})(typeof globalThis !== "undefined" ? globalThis : this);
