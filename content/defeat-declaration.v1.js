/* zh-TW scene text authored by Claude for the owner, 2026-11-16 */
(function attachDefeatDeclarationContent(root, factory) {
  "use strict";
  const content = factory();
  if (typeof module === "object" && module.exports) module.exports = content;
  if (root) root.ChessDefeatDeclarationContent = content;
})(typeof globalThis !== "undefined" ? globalThis : this, function createDefeatDeclarationContent() {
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
    "wallText.0": "DEFEAT",
    "wallText.1": "I LOSE",
    "wallText.2": "HER DOG",
    "wallText.3": "FOOT SLAVE",
    "wallText.4": "STEP ON ME",
    "wallText.5": "PERVERT",
    "wallText.6": "WORTHLESS",
    "wallText.7": "LOST IT ALL",
    "wallText.8": "KNEEL",
    "wallText.9": "I'M A DOG",
    "opening.0": "Not a single bill left♡｜...Come here. Kneel between a woman's legs.",
    "opening.1": "A masochist who lost everything...｜Why is your breathing so ragged♡",
    "steps.0.prompt": "Go on, say it.｜What exactly did you lose to?",
    "steps.0.required": "I...haah...｜I, I lost to your feet...♡",
    "steps.0.onRight": "Yes♡ What you lost to｜was this pair of black-stockinged legs.",
    "steps.1.prompt": "You were staring at a woman's legs the whole game, weren't you?｜...Good boy, admit it.",
    "steps.1.required": "Y-yes, ahh...｜One look at your legs...and I, I got hard...",
    "steps.1.onRight": "You said it♡｜Your mouth just confessed. Is the one under the table about to surrender too?",
    "steps.2.prompt": "So right now,｜what do you want most?",
    "steps.2.required": "I, I want you to step on me...｜Please...mm...♡",
    "steps.2.onRight": "Sure♡｜In a moment...you'll get the sole of my shoe.",
    "steps.3.prompt": "Last question.｜Say it. What exactly are you?",
    "steps.3.required": "I'm...haah...｜I'm your dog...♡",
    "steps.3.onRight": "Good♡｜Once it's said, you can't take it back, my little masochist puppy.",
    "kneel.0": "Good boy...｜Slowly now, kneel between my legs.",
    "kneel.1": "Your knees are shaking♡｜Don't be scared. Just kneel.",
    "knelt.0": "...Mm♡ You kneel so beautifully.｜This is the pose a man should take.",
    "stomp.0": "Look up.｜Get a good look at a woman's sole...♡",
    "stomp.1": "Haah...this step｜is your mark as my tribute masochist from now on♡",
    "finale.0": "You admitted everything♡｜Lose it all again...and you'll lick my soles clean.",
    "ui.title": "Defeat Declaration",
    "ui.saveError": "Couldn't save the declaration progress. Please reload and try again."
  });
  const content = {
    wallText: Object.freeze(["敗北宣言", "認輸", "她的狗", "腳奴", "踩我", "變態", "廢物", "輸光了", "跪下", "我是狗"]),
    opening: Object.freeze(["一張都不剩了呢♡｜……過來，跪到女人的腿間。","輸得光光的Ｍ男……｜呼吸怎麼這麼亂呀♡"]),
    steps: Object.freeze([
      Object.freeze({ prompt: "說說看。｜你到底，是輸給了什麼呢？", required: "我……哈啊……｜我、我輸給了妳的腳……♡", onRight: "對♡　你輸給的，｜就是女人的這雙黑絲美腿喔。" }),
      Object.freeze({ prompt: "整局都在偷看女人的腿吧？｜……乖，老實承認。", required: "嗯、嗯啊……｜一看到妳的腿……就、就硬了……", onRight: "說出來了♡｜嘴巴剛剛才招供，桌子底下那根又要投降了嗎。" }),
      Object.freeze({ prompt: "那你現在，｜最想要的是什麼呢？", required: "想、想被妳踩……｜拜託……嗯……♡", onRight: "好啊♡｜等一下……就用鞋底賞給你。" }),
      Object.freeze({ prompt: "最後一題。｜說，你究竟是什麼？", required: "我是……哈啊……｜我是妳的狗……♡", onRight: "很好♡｜說出口就收不回去囉，我的抖Ｍ小狗。" })
    ]),
    kneel: Object.freeze(["乖……｜慢慢地，跪到我的腿間。","膝蓋在發抖呢♡｜不用怕，跪下去就好了。"]),
    knelt: Object.freeze(["……嗯♡　跪得真好看。｜這才是男人該擺出的姿態。"]),
    stomp: Object.freeze(["抬頭。｜看清楚女人的鞋底……♡","哈啊……這一腳，｜就是你從此作為貢Ｍ的印記喔♡"]),
    finale: Object.freeze(["全部都承認了呢♡｜下次再輸光……就讓你把鞋底舔乾淨喔。"])
  };
  Object.defineProperties(content, {
    en: { value: EN },
    // For a future input adapter; playback currently never asks the player to type.
    answers: { value: Object.freeze({ en: Object.freeze([
      Object.freeze({ accepted: Object.freeze(["I lost to your feet"]),
        keywords: Object.freeze([Object.freeze(["lost", "lose"])]) }),
      Object.freeze({ accepted: Object.freeze(["One look at your legs and I got hard"]),
        keywords: Object.freeze([Object.freeze(["legs", "leg"])]) }),
      Object.freeze({ accepted: Object.freeze(["I want you to step on me"]),
        keywords: Object.freeze([Object.freeze(["step", "trample"])]) }),
      Object.freeze({ accepted: Object.freeze(["I'm your dog"]),
        keywords: Object.freeze([Object.freeze(["dog", "puppy"])]) })
    ]) }) },
    forLocale: { value: locale => /^en/i.test(String(locale)) ? englishView(content, EN) : content },
    ui: { value: (locale, key) => /^en/i.test(String(locale)) ? EN["ui." + key] : ({ title: "敗北宣言", saveError: "無法儲存宣言進度，請重新載入再試。" })[key] }
  });
  return Object.freeze(content);
});
