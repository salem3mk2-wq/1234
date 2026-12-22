
/* Match-long accusation weakness, timed selection and obscured rule-card pollution. */
(function(root){
"use strict";
const DEFAULTS=Object.freeze({
 baseWindowMs:15000,       // Initial selection budget.
 minWindowMs:10000,        // Floor when tuning the weakness curve.
 weaknessReductionMs:50,   // Milliseconds removed per accumulated arousal point.
 autoBlur:true,
 blurFirstReply:3,
 blurEveryReplies:4,
 blurTurns:2
});
const clone=v=>JSON.parse(JSON.stringify(v)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function settings(input={},previous=DEFAULTS){
 const c={...previous};for(const [key,min,max]of [["baseWindowMs",100,120000],["minWindowMs",100,120000],["weaknessReductionMs",0,500],["blurFirstReply",1,30],["blurEveryReplies",1,30],["blurTurns",1,12]])if(Number.isFinite(input[key]))c[key]=clamp(input[key],min,max);
 c.minWindowMs=Math.min(c.baseWindowMs,c.minWindowMs);if(typeof input.autoBlur==="boolean")c.autoBlur=input.autoBlur;return c;
}
function duration(weakness,config=DEFAULTS){return Math.max(config.minWindowMs,config.baseWindowMs-clamp(Number(weakness)||0,0,100)*config.weaknessReductionMs);}
function urgency(window){
 const thresholdMs=Math.min(3000,Math.max(0,Number(window?.durationMs)||0)*.5),left=Number(window?.remainingMs);
 const active=Boolean(window&&!window.paused&&!window.settled&&!window.expired&&left>0&&left<=thresholdMs);
 const intensity=active?clamp(1-left/thresholdMs,0,1):0;
 return {active,intensity,intervalMs:Math.round(900-420*intensity),thresholdMs};
}
function boardKey(b){return b.map(p=>[p.id,p.type,p.side,Boolean(p.alive),p.x,p.y].join(":")).sort().join("|");}
const validPoint=p=>Boolean(p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<9&&p.y>=0&&p.y<10);
function validBoard(board){
 if(!Array.isArray(board)||board.some(p=>!p||typeof p!=="object"||typeof p.id!=="string"||!p.id||typeof p.alive!=="boolean"))return false;
 const live=board.filter(p=>p.alive);
 return new Set(board.map(p=>p.id)).size===board.length&&live.every(validPoint)&&new Set(live.map(p=>p.x+","+p.y)).size===live.length;
}
function rollbackPlan(action,current){
 if(!action||action.kind!=="move"||action.actor!=="ai"||!validPoint(action.from)||!validPoint(action.to)||!validBoard(action.before)||!validBoard(action.after)||!validBoard(current))return null;
 const before=action.before,after=action.after,m=before.find(p=>p.id===action.pieceId),moved=after.find(p=>p.id===action.pieceId),victim=before.find(p=>p.alive&&p.x===action.to.x&&p.y===action.to.y);
 if(!m||!moved||!m.alive||m.side!=="black"||m.x!==action.from.x||m.y!==action.from.y||!moved.alive||moved.side!==m.side||moved.type!==m.type||moved.x!==action.to.x||moved.y!==action.to.y||(m.x===moved.x&&m.y===moved.y))return null;
 const affected=[m.id];if(victim){if(victim.side===m.side||victim.type==="general"||after.find(p=>p.id===victim.id)?.alive!==false)return null;affected.push(victim.id);}
 // Rebase only the rejected move's inverse over unrelated declared events.
 if(before.length!==after.length||before.some(p=>!after.some(q=>q.id===p.id))||boardKey(before.filter(p=>!affected.includes(p.id)))!==boardKey(after.filter(p=>!affected.includes(p.id))))return null;
 if(affected.some(id=>boardKey(current.filter(p=>p.id===id))!==boardKey(after.filter(p=>p.id===id))))return null;
 const restored=current.map(p=>affected.includes(p.id)?clone(before.find(q=>q.id===p.id)):{...p});
 return validBoard(restored)?restored:null;
}
function install(doc){if(doc.querySelector("[data-accusation-pressure-style]"))return;const style=doc.createElement("style");style.dataset.accusationPressureStyle="";style.textContent=CSS;doc.head.appendChild(style);}
function create({document:doc,arousal=()=>0,canPresent=()=>true,onCorruption=()=>{},onPresentationChange=()=>{},cards=()=>root.ChessRuleCards?.accusationCards||[]}){
 install(doc);const win=doc.defaultView,now=()=>win.performance.now(),listeners=new Set();
 let config=settings(),weakness=0,pick=null,expire=null,timer=0,nextBlurReply=config.blurFirstReply,poseTimer=0,poseEpoch=0,disposed=false;
 let pollution={level:0,remainingTurns:0,activations:0,seed:0,blurredIds:[]};
 const observe=(value=arousal())=>{
  if(!disposed)weakness=Math.max(weakness,clamp(Number(value)||0,0,100));
  return weakness;
 };
 const remaining=()=>!pick?0:pick.settled||pick.paused?pick.remainingMs:Math.max(0,pick.deadline-now());
 const poseActive=()=>Boolean(poseTimer||doc.querySelector("[data-accusation-corruption-pose]"));
 function snapshot(){observe();const left=remaining();return {config:{...config},weakness,pollution:clone(pollution),window:pick?{...pick,remainingMs:left,fraction:pick.durationMs?left/pick.durationMs:0}:null,poseActive:poseActive(),poseVisible:Boolean(doc.querySelector(".accusation-corruption-active"))};}
 function notify(){for(const fn of listeners){try{fn();}catch{}}}
 function clearTimer(){win.clearTimeout(timer);timer=0;}
 function check(){if(pick?.expired)return true;if(pick&&!pick.settled&&!pick.paused&&remaining()<=0){clearTimer();pick.remainingMs=0;pick.expired=true;pick.settled=true;const fn=expire;expire=null;notify();fn?.();return true;}return false;}
 function schedule(){clearTimer();if(pick&&!pick.settled&&!pick.paused)timer=win.setTimeout(()=>{if(!check())schedule();},Math.ceil(Math.max(0,remaining())));}
 function clearWindow(){clearTimer();pick=null;expire=null;notify();}
 function begin(key,onExpire){
  if(disposed)return null;
  if(pick?.key===key){check();return snapshot().window;}
  clearWindow();observe();const ms=duration(weakness,config);pick={key,durationMs:ms,remainingMs:ms,deadline:now()+ms,paused:doc.visibilityState==="hidden",settled:false,expired:false};expire=onExpire;schedule();notify();return snapshot().window;
 }
 function settle(){if(disposed||!pick||pick.settled)return;pick.remainingMs=remaining();pick.settled=true;expire=null;clearTimer();notify();}
 function clearPose(notifyChange=true,reason="clear"){const wasActive=poseActive();poseEpoch++;win.clearTimeout(poseTimer);poseTimer=0;const portrait=doc.querySelector('[data-testid="hostess"]');portrait?.classList.remove("accusation-corruption-active");for(const n of doc.querySelectorAll("[data-accusation-corruption-pose]"))n.remove();if(wasActive&&notifyChange)onPresentationChange("accusationPose",false,reason);}
 function showPose(){
  clearPose();if(disposed||!canPresent()||doc.visibilityState==="hidden")return;
  const portrait=doc.querySelector('[data-testid="hostess"]'),motion=portrait?.querySelector(".hostess-character-motion");if(!motion)return;
  onCorruption();const epoch=poseEpoch,img=doc.createElement("img");img.className="hostess-layer accusation-corruption-pose";img.dataset.accusationCorruptionPose="";img.dataset.testid="accusation-corruption-pose";img.width=1000;img.height=832;img.alt="";img.setAttribute("aria-hidden","true");
  const ready=()=>{if(!disposed&&epoch===poseEpoch){portrait.classList.add("accusation-corruption-active");onPresentationChange("accusationPose",true,"ready");}};img.addEventListener("load",ready,{once:true});img.addEventListener("error",()=>{if(epoch===poseEpoch)clearPose(true,"assetError");},{once:true});img.src="generated-assets/taunt.png";motion.appendChild(img);if(img.complete&&img.naturalWidth)ready();const handle=win.setTimeout(()=>{if(poseTimer!==handle||epoch!==poseEpoch)return;clearPose(true,"timeout");},1800);poseTimer=handle;onPresentationChange("accusationPose",true,"start");
 }
 function applyBlur(level=1,turns=config.blurTurns){
  if(disposed)return snapshot();
  observe();pollution.level=clamp(Math.floor(Number(level)||1),1,3);pollution.remainingTurns=clamp(Math.floor(Number(turns)||config.blurTurns),1,12);pollution.activations++;pollution.seed=pollution.activations*997;
  const score=id=>{let h=pollution.seed;for(const ch of id)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;return h;};
  const deck=cards(),count=Math.min(Math.max(0,deck.length-1),[0,1,1,2][pollution.level]);
  pollution.blurredIds=deck.slice().sort((a,b)=>score(a.id)-score(b.id)).slice(0,count).map(c=>c.id);showPose();notify();return snapshot();
 }
 function clearBlur(){if(disposed)return;pollution.level=0;pollution.remainingTurns=0;pollution.blurredIds=[];clearPose();notify();}
 function playerTurn(){if(disposed)return;clearWindow();clearPose();if(pollution.remainingTurns>0&&--pollution.remainingTurns<=0)clearBlur();}
 function afterAI(reply,{eligible=true}={}){if(disposed)return false;observe();if(!config.autoBlur||reply<nextBlurReply||!eligible)return false;nextBlurReply=reply+config.blurEveryReplies;applyBlur(weakness>=65?3:weakness>=35?2:1);return true;}
 function reset(){if(disposed)return;clearWindow();clearPose();weakness=0;nextBlurReply=config.blurFirstReply;pollution={level:0,remainingTurns:0,activations:0,seed:0,blurredIds:[]};notify();}
 function visibility(){if(doc.visibilityState==="hidden")clearPose();if(!pick||pick.settled)return;if(doc.visibilityState==="hidden"){pick.remainingMs=remaining();pick.paused=true;clearTimer();}else if(pick.paused){pick.paused=false;pick.deadline=now()+pick.remainingMs;schedule();}notify();}
 doc.addEventListener("visibilitychange",visibility);
 return {snapshot,observe,begin,settle,check,clearWindow,applyBlur,clearBlur,clearPose,isPoseActive:poseActive,playerTurn,afterAI,reset,
  blurFor:id=>pollution.remainingTurns>0&&pollution.blurredIds.includes(id)?pollution.level:0,
  subscribe(fn){if(disposed||typeof fn!=="function")return()=>{};listeners.add(fn);return()=>listeners.delete(fn);},
  configure(next){if(disposed)return {...config};config=settings(next,config);if(!pollution.activations)nextBlurReply=config.blurFirstReply;notify();return {...config};},
  destroy(){if(disposed)return;disposed=true;clearWindow();clearPose();doc.removeEventListener("visibilitychange",visibility);listeners.clear();}
 };
}
const CSS="\n.accusation-countdown{position:fixed;left:var(--accusation-x);top:calc(var(--accusation-y) + var(--card-size)/2 + 22px);width:calc(var(--card-size)*.72);height:4px;transform:translateX(-50%);z-index:9;border-radius:2px;background:#e58fbd20;box-shadow:0 0 0 1px #e79cce20;pointer-events:none;transition:opacity .16s}\n.accusation-countdown-fill{position:absolute;inset:0;transform:scaleX(var(--accusation-time,1));transform-origin:left center;background:linear-gradient(90deg,#bd80f3,#ffe0b3);box-shadow:0 0 12px #ee84c6;border-radius:inherit}\n.accusation-countdown[data-critical=true] .accusation-countdown-fill{background:#ff6a9b;box-shadow:0 0 16px #ff448d;animation:accusationTimePulse .55s ease-in-out infinite}\n.accusation-scene.is-verdict .accusation-countdown{opacity:0}\n.accusation-vision-surface{position:absolute;inset:0;display:block;pointer-events:none}\n.accusation-card.is-obscured .accusation-vision-surface{animation:accusationCardHaze 2.3s ease-in-out infinite;filter:blur(var(--card-blur-low));transform:scale(1.035);transform-origin:center}\n.accusation-card.is-obscured .accusation-vision-surface::after{content:\"\";position:absolute;inset:0;z-index:5;background:radial-gradient(ellipse at 35% 40%,#f1bedc36,transparent 68%);pointer-events:none}\n.accusation-scene.is-verdict .accusation-vision-surface{animation:none!important;filter:none!important;transform:none!important}\n.accusation-scene.is-verdict .accusation-vision-surface::after{display:none}\n.accusation-result-fx.timeout{color:#ffb7cf}\n.accusation-result-fx.timeout .accusation-seal-disc{fill:#4c153c88;stroke:#ff82b2}\n.hostess-portrait.accusation-corruption-active:not(.fatal-blunder-active) .hostess-character-motion>.hostess-layer:not(.accusation-corruption-pose){opacity:0!important;visibility:hidden!important;animation:none!important}\n.hostess-portrait.accusation-corruption-active:not(.fatal-blunder-active) .hostess-ai-move-hand-layer,.hostess-portrait.accusation-corruption-active:not(.fatal-blunder-active) .hostess-ai-move-press-layer{opacity:0!important;visibility:hidden!important}\n.hostess-character-motion>.accusation-corruption-pose{z-index:14;opacity:0;visibility:hidden;pointer-events:none;--art-scale:1.02}\n.hostess-portrait.accusation-corruption-active:not(.fatal-blunder-active) .hostess-character-motion>.accusation-corruption-pose{opacity:1!important;visibility:visible!important;animation:accusationCorruptionLean 1.7s ease both}\n@keyframes accusationCardHaze{0%,100%{filter:blur(var(--card-blur-low));transform:translate(0,0) scale(1.035)}42%{filter:blur(var(--card-blur-high));transform:translate(.8%,-.5%) scale(1.05)}72%{filter:blur(var(--card-blur-high));transform:translate(-.6%,.5%) scale(1.04)}}\n@keyframes accusationTimePulse{50%{opacity:.45}}\n@keyframes accusationCorruptionLean{0%{scale:.97;translate:0 1%}35%{scale:1.045;translate:.8% -.8%}100%{scale:1;translate:0 0}}\n@media(prefers-reduced-motion:reduce){.accusation-card.is-obscured .accusation-vision-surface{animation:none;filter:blur(var(--card-blur-low));transform:none}.accusation-countdown-fill,.accusation-corruption-pose{animation:none!important}}\n";

root.ChessAccusationPressure=Object.freeze({create,defaults:DEFAULTS,duration,settings,rollbackPlan,urgency});
})(typeof window!=="undefined"?window:globalThis);
