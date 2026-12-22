/* Short campaign controller; existing Zixuan events remain authoritative. */
(function(root) {
"use strict";
const RULES = [
 {id:"horse-leg",type:"horse",title:"馬腳被拐，不能跳",en:"A blocked horse cannot jump",text:"馬走日字。先沿長邊走一格，那格是馬腳；有任何棋子擋住，就不能跳。",english:"A horse moves in an L. Its first square along the longer direction must be empty.",example:"g2 → h4：先檢查 g3。"},
 {id:"rook-path",type:"chariot",title:"車不能穿過棋子",en:"A chariot cannot pass through pieces",text:"車沿直線走。起點和終點之間不能有棋子，終點的敵子可以被吃掉。",english:"A chariot travels in a straight line. Intermediate squares must be empty.",example:"i1 → i4：檢查 i2、i3。"},
 {id:"cannon-screen",type:"cannon",title:"炮吃子，要恰好一個炮架",en:"A cannon needs exactly one screen to capture",text:"吃子時，起點和目標之間要恰好有一枚棋子。炮架可以是任何一方的棋子。不吃子時不能越子。",english:"A cannon captures over exactly one piece, of either color. A quiet move cannot cross pieces.",example:"先確認這步有吃子，再數中間的棋子。"}
];
const OPPONENT_CHEATS_PER_MATCH=2;
const OPPONENT_CHEAT_INTERVAL=4;
const GLYPHS={red:{general:"帥",advisor:"仕",elephant:"相",horse:"傌",chariot:"俥",cannon:"炮",soldier:"兵"},black:{general:"將",advisor:"士",elephant:"象",horse:"馬",chariot:"車",cannon:"砲",soldier:"卒"}};
const copy=v=>JSON.parse(JSON.stringify(v));
const at=(b,x,y)=>b.find(p=>p.alive&&p.x===x&&p.y===y);
const key=b=>b.map(p=>[p.id,p.type,p.side,p.alive,p.x,p.y].join(":")).sort().join("|");
const coord=p=>String.fromCharCode(97+p.x)+p.y;
const validPoint=p=>Boolean(p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<9&&p.y>=0&&p.y<10);
function opponentMicroTell(policy,ruleId){
 const rules=policy&&Array.isArray(policy.rules)?policy.rules:[];
 return Boolean(policy&&policy.allowed&&rules.length>=1&&rules.length<=2&&rules.includes(ruleId));
}
function validEvidenceBoard(board){
 if(!Array.isArray(board)||board.some(p=>!p||typeof p!=="object"||typeof p.id!=="string"||!p.id||typeof p.alive!=="boolean"||!p.side||!p.type))return false;
 const live=board.filter(p=>p.alive);
 return new Set(board.map(p=>p.id)).size===board.length&&live.every(validPoint)&&new Set(live.map(p=>p.x+","+p.y)).size===live.length;
}
function freeze(v){Object.keys(v).forEach(k=>{if(v[k]&&typeof v[k]==="object")freeze(v[k]);});return Object.freeze(v);}
function between(b,f,t){
 if(!validEvidenceBoard(b)||!validPoint(f)||!validPoint(t))return null;
 if(f.x!==t.x&&f.y!==t.y)return null;
 const dx=Math.sign(t.x-f.x),dy=Math.sign(t.y-f.y),list=[];
 if(!dx&&!dy)return list;
 for(let x=f.x+dx,y=f.y+dy;x!==t.x||y!==t.y;x+=dx,y+=dy){const p=at(b,x,y);if(p)list.push({id:p.id,x,y});}
 return list;
}
function evaluate(action,id){
 const rule=RULES.find(r=>r.id===id);
 if(!rule||!action||action.kind!=="move"||action.actor!=="ai"||action.ruleVersion!==1||!validEvidenceBoard(action.before)||!validPoint(action.from)||!validPoint(action.to)||!Array.isArray(action.permissions))return {violated:false,reason:"not-applicable",evidence:[]};
 const p=action.before.find(q=>q.alive&&q.id===action.pieceId);
 if(!p||p.side!=="black"||p.x!==action.from.x||p.y!==action.from.y||p.type!==rule.type||action.permissions.indexOf(id)>=0)return {violated:false,reason:"not-applicable",evidence:[]};
 const dx=action.to.x-action.from.x,dy=action.to.y-action.from.y;
 if(id==="horse-leg"){
  if(!((Math.abs(dx)===2&&Math.abs(dy)===1)||(Math.abs(dx)===1&&Math.abs(dy)===2)))return {violated:false,reason:"not-applicable",evidence:[]};
  const leg={x:action.from.x+(Math.abs(dx)===2?Math.sign(dx):0),y:action.from.y+(Math.abs(dy)===2?Math.sign(dy):0)};
  return {violated:Boolean(at(action.before,leg.x,leg.y)),reason:id,evidence:[leg]};
 }
 const list=between(action.before,action.from,action.to);
 if(!list||(!dx&&!dy))return {violated:false,reason:"not-applicable",evidence:[]};
 if(id==="rook-path")return {violated:list.length>0,reason:id,evidence:list};
 const victim=at(action.before,action.to.x,action.to.y);
 const capturing=Boolean(victim&&victim.side!==p.side);
 return {violated:capturing?list.length!==1:!victim&&list.length>0,reason:id,capturing,count:list.length,evidence:list};
}
function invariant(b){
 if(!validEvidenceBoard(b))return false;
 const live=b.filter(p=>p.alive);
 return ["red","black"].every(side=>live.filter(p=>p.side===side&&p.type==="general").length===1);
}
const SAVE_KEY="chess.zixuan.campaign.v1";
// Each layout teaches its objective through a different tactical shape.
// Stable stage IDs keep existing campaign saves compatible.
const STAGES=freeze([
 {id:"watch",title:"馬腳",en:"Watch the horse",rule:"horse-leg",turns:2,cap:3,captures:0,claims:1,
  intro:"馬走日字，一格直、一格斜。……看清楚了嗎？可別看到我的腿上去喔。",introEn:"Watching my horse? Don't blink.",
  board:{r_g:[4,9],r_a1:[3,9],r_a2:[5,9],r_r1:[0,8],r_h1:[1,8],r_c1:[1,7],r_c2:[7,7],r_s2:[4,6],b_g:[4,0],b_a1:[3,0],b_r1:[8,1],b_h1:[6,2],b_c1:[1,3],b_s2:[4,3],b_s3:[6,3],b_s4:[8,2],b_s0:[1,4]}},
 {id:"answer",title:"回敬",en:"Answer the chariot",rule:"rook-path",turns:3,cap:5,captures:0,claims:1,
  intro:"馬腿被擋住，就跳不過去喔。……眼睛給我盯好棋盤。",introEn:"Road blocked? Move something for me.",
  board:{r_g:[4,9],r_a1:[3,9],r_a2:[5,9],r_e1:[4,7],r_r1:[2,8],r_h1:[3,8],r_c1:[3,7],r_c2:[7,7],r_s2:[4,6],b_g:[4,0],b_a1:[3,0],b_a2:[5,0],b_e1:[2,0],b_e2:[6,0],b_r1:[4,1],b_h1:[7,2],b_c1:[0,3],b_s2:[4,3],b_s3:[7,3],b_s4:[8,2],b_s0:[0,4]}},
 {id:"screens",title:"炮架",en:"Count the screens",rule:"cannon-screen",turns:3,cap:7,captures:1,claims:1,
  intro:"炮要隔一顆子才吃得到。……一顆都不能多，一顆都不能少喔，小狗。",introEn:"Count the screens. One short won't do.",
  board:{r_g:[4,9],r_a1:[5,9],r_a2:[3,9],r_r1:[8,8],r_h1:[7,8],r_c1:[7,7],r_c2:[1,7],r_s2:[4,6],r_s1:[2,6],b_g:[4,0],b_a1:[5,0],b_h1:[2,2],b_c1:[7,3],b_c2:[2,3],b_s2:[4,3],b_s3:[2,4],b_s4:[0,2],b_s0:[7,4]}},
 {id:"read",title:"看穿",en:"Read Zixuan",rule:null,turns:6,cap:8,captures:0,claims:2,
  intro:"規則就這些。接下來我不會再提醒，看漏了，就要受罰喔。",introEn:"Remember everything? No hints this time.",
  board:{r_g:[4,9],r_a1:[3,9],r_a2:[5,9],r_e1:[2,9],r_e2:[6,9],r_r1:[0,8],r_r2:[8,8],r_h1:[1,8],r_h2:[7,8],r_c1:[1,7],r_c2:[7,7],r_s0:[0,6],r_s2:[4,6],r_s4:[8,6],b_g:[4,0],b_a1:[3,0],b_a2:[5,0],b_r1:[8,1],b_r2:[0,1],b_h1:[6,2],b_h2:[2,2],b_c1:[1,3],b_c2:[7,3],b_s0:[0,2],b_s1:[2,3],b_s2:[4,3],b_s3:[6,3],b_s4:[8,2]}}
]);
function startingBoard(initial,index){
 const st=STAGES[index];if(!st)throw new RangeError("Unknown campaign stage");
 const board=initial.filter(q=>Object.hasOwn(st.board,q.id)).map(q=>({...q,alive:true,x:st.board[q.id][0],y:st.board[q.id][1]}));
 if(board.length!==Object.keys(st.board).length||!invariant(board))throw new Error("Invalid campaign layout: "+st.id);
 return board;
}
const normalizeOnboarding=raw=>root.ChessOnboarding?root.ChessOnboarding.normalize(raw):{accused:Boolean(raw&&raw.accused),cues:Math.min(2,Math.max(0,Number(raw&&raw.cues)||0)),targetSeen:Boolean(raw&&raw.targetSeen),moves:raw&&raw.moves||{}};
const freshProgress=()=>({version:1,completed:[],records:[],current:0,active:false,final:false,onboarding:normalizeOnboarding()});
function normalizeProgress(raw){
 if(!raw||raw.version!==1||!Array.isArray(raw.completed)||raw.completed.length>STAGES.length||raw.completed.some((id,i)=>id!==STAGES[i].id)||!Number.isInteger(raw.current)||raw.current<0||raw.current>Math.min(raw.completed.length,STAGES.length-1)||typeof raw.active!=="boolean"||typeof raw.final!=="boolean"||(raw.final&&raw.completed.length!==STAGES.length))return null;
 const records=STAGES.map((_,i)=>{const r=raw.records&&raw.records[i];if(!r||!["turns","correct","captures"].every(k=>Number.isInteger(r[k])&&r[k]>=0&&r[k]<=1000))return null;return {turns:r.turns,correct:r.correct,captures:r.captures};});
 return {version:1,completed:raw.completed.slice(),records,current:raw.current,active:raw.active,final:raw.final,onboarding:normalizeOnboarding(raw.onboarding)};
}
function mergeProgress(local,stored){
 if(!local||!Array.isArray(local.completed)||!stored||!Array.isArray(stored.completed)||!Array.isArray(stored.records)||stored.completed.length<=local.completed.length)return local;
 return {...local,completed:stored.completed.slice(),records:stored.records.slice(),current:stored.current,final:stored.final};
}
function create(a){
 const s=a.state,doc=a.document;
 const cardAPI={...root.ChessRuleCards,cards:root.ChessRuleCards.accusationCards};
 let modal=null,focus=null,savedAI=null,syncing=false,storage=null,saveStatus="ok",futureSave=false,cardIndex=0,spaceHeld=false,accusationScene=null;
 let responseTimer=0,responseActive=false,rollbackPending=null;
 let ordinary=freshReview();
 function freshReview(){return {active:false,generation:s.gameGeneration,nextCheatTurn:1,lastCheatRule:null,opponentCheats:0,turns:0,playerTurns:0,accusationTurn:null,ledger:[],reviewId:null,answered:[],correct:0,incorrect:0,claimedRules:[],selectedEvidence:null,notice:"",verdict:null};}
 const review=()=>live()?p:ordinary;
 const accusationSpent=()=>{const q=review();return Boolean(q.generation===s.gameGeneration&&(q.accusationTurn===q.playerTurns||q.reviewId&&q.answered.includes(q.reviewId)));};
 const canAccuse=()=>!s.gameOver&&s.turn==="red"&&!a.blocked()&&!accusationSpent()&&!(s.trueEndMatch&&s.trueEndMatch.active)&&(!live()||p.phase==="playing");
 try{storage=a.storage===undefined?doc.defaultView&&doc.defaultView.localStorage:a.storage;if(!storage)saveStatus="unavailable";}catch{saveStatus="unavailable";}
 function readProgress(){
  if(!storage)return freshProgress();
  try{const raw=storage.getItem(SAVE_KEY);if(!raw)return freshProgress();if(raw.length>100000)throw Error("Oversized save");const parsed=JSON.parse(raw);if(parsed&&parsed.version!==1){futureSave=true;saveStatus="unsupported";return freshProgress();}const valid=normalizeProgress(parsed);if(!valid)throw Error("Invalid save");return valid;}catch{saveStatus="unavailable";return freshProgress();}
 }
 let progress=readProgress(),p=progress.active?{active:true}:null;
 function save(){
  if(!storage||futureSave){saveStatus=futureSave?"unsupported":"unavailable";return false;}
  try{
   const existing=storage.getItem(SAVE_KEY);let other=null;try{other=existing&&normalizeProgress(JSON.parse(existing));}catch{}
   progress=mergeProgress(progress,other);
   storage.setItem(SAVE_KEY,JSON.stringify(progress));saveStatus="ok";return true;
  }catch{saveStatus="unavailable";return false;}
 }
 const onboarding=root.ChessOnboarding.create({state:s,document:doc,getProgress:()=>progress.onboarding,save,open:()=>open("evidence"),thought:a.onboardingThought});
 const en=()=>s.locale==="en",t=(zh,eng)=>en()?eng:zh;
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const live=()=>Boolean(p&&p.active&&p.generation===s.gameGeneration);
 const stageIndex=()=>p&&Number.isInteger(p.stageIndex)?p.stageIndex:progress.current;
 const stage=()=>STAGES[stageIndex()];
 const unlocked=()=>RULES.slice(0,Math.min(3,Math.max(stageIndex()+1,progress.completed.length+1)));
 const claimsMade=()=>stage().rule?Number(p.claimedRules.includes(stage().rule)):p.claimedRules.length;
 const opponentCheatAvailable=(turn=ordinary.turns+1)=>ordinary.generation===s.gameGeneration
  &&ordinary.opponentCheats<OPPONENT_CHEATS_PER_MATCH&&turn>=ordinary.nextCheatTurn;
 const safe=()=>live()&&p.phase==="playing"&&!s.gameOver&&s.turn==="red"&&!a.blocked();
 const canReview=()=>{const q=review();return canAccuse()&&q.generation===s.gameGeneration&&q.reviewId&&q.answered.indexOf(q.reviewId)<0;};
 const toolbar=doc.createElement("div"),overlay=doc.createElement("div"),style=doc.createElement("style");
 toolbar.className="bridge-toolbar";toolbar.dataset.testid="bridge-toolbar";
 const panel=doc.querySelector('[data-testid="board-panel"]');
 panel.classList.add("bridge-mounted");panel.closest(".app").classList.add("bridge-app-mounted");panel.insertBefore(toolbar,panel.querySelector(".board-shell"));
 overlay.className="bridge-overlay";overlay.hidden=true;
 overlay.innerHTML='<section class="bridge-dialog" role="dialog" aria-modal="true" aria-labelledby="bridge-title" tabindex="-1"><header><h2 id="bridge-title"></h2><button data-bridge="close" data-testid="bridge-close" type="button">×</button></header><div data-testid="bridge-dialog-body"></div></section>';
 doc.body.appendChild(overlay);const dialog=overlay.querySelector("section"),body=overlay.querySelector('[data-testid="bridge-dialog-body"]'),title=overlay.querySelector("h2");
 style.textContent='.board-panel.bridge-mounted{grid-template-rows:52px auto minmax(0,1fr)}.bridge-toolbar{position:relative;z-index:4;display:flex;align-items:center;gap:4px;padding:3px 6px;border:1px solid #785b51;border-radius:5px;background:#241925;color:#f2e5cf;font:12px/1.35 system-ui}.bridge-toolbar button,.bridge-dialog button,.bridge-dialog select{font:inherit;min-height:30px;padding:4px 8px;border:1px solid #99744f;border-radius:5px;background:#352331;color:#f7e7ce;cursor:pointer}.bridge-toolbar button:disabled,.bridge-dialog button:disabled{opacity:.4;cursor:default}.bridge-toolbar button:focus-visible,.bridge-dialog button:focus-visible,.bridge-dialog select:focus-visible,.bridge-dialog summary:focus-visible{outline:3px solid #ffd07d;outline-offset:2px}.bridge-status{flex:1;min-width:0;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bridge-overlay[hidden]{display:none}.bridge-overlay{position:fixed;inset:0;z-index:12000;background:#08060dcc;display:grid;place-items:center;padding:12px}.bridge-dialog{width:min(560px,100%);max-height:calc(100dvh - 24px);overflow:auto;border:1px solid #c29469;border-radius:10px;background:#211822;color:#f2e6d3;box-shadow:0 18px 90px #0009;font:14px/1.55 system-ui;padding:16px}.bridge-dialog header{display:flex;justify-content:space-between;align-items:center;gap:10px}.bridge-dialog h2{font-size:19px;margin:0}.bridge-dialog p{margin:10px 0}.bridge-card{border:1px solid #776153;border-radius:6px;padding:10px;margin:10px 0;background:#30212c}.bridge-card summary{cursor:pointer}.bridge-card small,.bridge-muted{color:#c7b098}.bridge-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}.bridge-primary{background:#e1b87d!important;color:#281a21!important;font-weight:700}.bridge-boards{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bridge-mini{display:grid;grid-template-columns:16px repeat(9,1fr);gap:1px;margin:6px auto;background:#574234;padding:4px;border-radius:5px}.bridge-mini span{display:grid;place-items:center;aspect-ratio:1;min-width:0;font:12px/1 system-ui;color:#bda889}.bridge-mini .square{background:#ead7b7;color:#2e231e}.bridge-mini .red{color:#a0292a;font-weight:700}.bridge-mini .black{color:#242120;font-weight:700}.bridge-mini .marked{box-shadow:inset 0 0 0 2px #9862bc;background:#f7e8cc}.bridge-dialog label{display:block;margin:10px 0}.bridge-dialog select{width:100%}.bridge-verdict{padding:8px;border-left:3px solid #e1b87d;background:#362837}.bridge-goal{margin:12px 0;font-weight:600}.bridge-objectives{display:flex;flex-wrap:wrap;gap:6px 14px;list-style:none;padding:0;margin:12px 0}.bridge-stage-list{display:grid;gap:6px;margin:12px 0}.bridge-stage-list button{text-align:left}.bridge-toolbar .bridge-menu{padding:4px 10px}@media(max-width:960px){.app.bridge-app-mounted{width:100%;grid-template-columns:minmax(0,1fr)}.board-panel.bridge-mounted{width:100%;grid-template-rows:52px auto auto}}@media(max-width:540px){.bridge-dialog{padding:12px}.bridge-toolbar{font-size:11px}.bridge-toolbar button{padding:4px 5px}.bridge-mini span{font-size:10px}}';
 style.textContent+='.board-panel.bridge-mounted.bridge-no-toolbar{grid-template-rows:52px minmax(0,1fr)}.bridge-toolbar[hidden]{display:none!important}';
 style.dataset.bridgeStyle="";doc.head.appendChild(style);
 function initial(index){return {active:true,generation:s.gameGeneration,stageIndex:index,phase:"opening",turns:0,playerTurns:0,accusationTurn:null,ledger:[],reviewId:null,correct:0,incorrect:0,captures:0,claimedRules:[],answered:[],result:null,selectedEvidence:null,notice:"",lastBoard:key(s.pieces),observedBoard:copy(s.pieces),clockLog:0,cheatLog:0,seenCheats:[]};}
 function objectives(){
  const st=stage(),claims=claimsMade();
  const list=[{label:t(st.rule?({"horse-leg":"抓馬腳","rook-path":"抓穿子","cannon-screen":"抓炮架"}[st.rule]):"抓兩種",st.rule?"Catch "+({"horse-leg":"horse","rook-path":"chariot","cannon-screen":"cannon"}[st.rule]):"Catch two rules"),value:claims,target:st.claims}];
  if(st.captures)list.push({label:t("吃子","Capture"),value:p.captures,target:st.captures});
  list.push({label:t("守住","Survive"),value:p.turns,target:st.turns,met:s.winner==="red"});return list;
 }
 const goalDone=()=>objectives().every(q=>q.met||q.value>=q.target);
 const goalText=()=>objectives().map(q=>q.label+" "+Math.min(q.value,q.target)+"/"+q.target).join(" · ");

 const pickKey=()=>s.gameGeneration+":"+review().playerTurns;
 function commitRollback(){
  const pending=rollbackPending;rollbackPending=null;if(!pending||pending.generation!==s.gameGeneration||pending.owner!==review())return false;
  const action=pending.action,q=review();let done;
  if(a.rollbackMove)done=a.rollbackMove(action);else{const restored=root.ChessAccusationPressure.rollbackPlan(action,s.pieces);if(restored){s.pieces=restored;done=true;}}
  if(!done)return false;
  (q.rolledBack||(q.rolledBack=[])).push(action.id);q.reviewId=null;
  record({kind:"correction",actor:"player",undoes:action.id,before:action.after,after:copy(s.pieces)});
  a.afterRollback?.();return true;
 }
 function expireAccusation(key,generation){
  if(generation!==s.gameGeneration||key!==pickKey()||accusationSpent())return;
  const q=review();q.accusationTurn=q.playerTurns;q.timeouts=(q.timeouts||0)+1;if(q.reviewId&&!q.answered.includes(q.reviewId))q.answered.push(q.reviewId);q.notice="";
  clearResponse();responseActive=true;const line=t("你一心是在拖時間吧。","You're stalling on purpose, aren't you?");
  if(a.accusationResponse)a.accusationResponse(line,false,{result:"failure",cause:"timeout",actionId:q.reviewId||key,turn:q.playerTurns,generation});else a.dialogue(line);responseTimer=doc.defaultView.setTimeout(clearResponse,5000);
  const scene=accusationScene;
  if(modal==="evidence"&&scene&&!scene.busy)scene.verdict(null,()=>{if(accusationScene===scene&&s.gameGeneration===generation)close(true,true,true);},null,"timeout");
  sync();a.refreshCheat?.();
 }

 function close(resume=true,refresh=true,quiet=false){
  const was=modal;
  if(was==="evidence"&&resume)commitRollback();else if(!resume)rollbackPending=null;
  if(was==="evidence"&&!quiet)a.sound?.("accuseCancel");accusationScene?.destroy();accusationScene=null;overlay.hidden=true;overlay.classList.remove("bridge-accusing");modal=null;body.replaceChildren();
  if(was&&resume&&!s.gameOver)a.resumeClock("bridgeReview");
  const previous=focus;focus=null;if(refresh)sync();a.refreshCheat?.();
  const target=previous&&previous.isConnected?previous:previous&&previous.dataset.testid?toolbar.querySelector('[data-testid="'+previous.dataset.testid+'"]'):null;
  if(!modal&&target&&!target.disabled)target.focus();
 }
 function open(kind){
  if(!["opening","book","evidence","menu","result"].includes(kind))return false;
  if(kind!=="evidence"&&!live()||!s.gameOver&&(s.turn!=="red"||a.blocked()))return false;
  if(kind==="evidence"&&(a.accusationPressure?.check()||!canAccuse()))return false;
  a.tickClock();if(kind!=="evidence"&&!live())return false;
  if(s.gameOver&&(!live()||p.phase!=="finished")){sync();return false;}
  if(kind==="evidence")onboarding.dismissCue();
  if(!modal)focus=doc.activeElement;if(kind==="evidence")a.sound?.("accuseOpen");modal=kind;overlay.hidden=false;
  if(!s.gameOver)a.pauseClock("bridgeReview");if(kind==="evidence"){const key=pickKey(),generation=s.gameGeneration;a.accusationPressure?.begin(key,()=>expireAccusation(key,generation));}draw();
  overlay.querySelector('[data-bridge="close"]').setAttribute("aria-label",t("關閉","Close"));dialog.focus();return true;
 }
 function record(entry){
  const q=review();if(q.generation!==s.gameGeneration)return null;q.sequence=(q.sequence||0)+1;
  const action=freeze({ruleVersion:1,permissions:[],generation:s.gameGeneration,id:s.gameGeneration+":"+q.sequence,aiTurn:q.turns,...entry});
  q.ledger.push(action);if(!live()&&q.ledger.length>64)q.ledger.shift();q.lastBoard=key(s.pieces);q.observedBoard=copy(s.pieces);return action;
 }
 function beforeMove(piece,move,actor){
  if(live()&&p.phase!=="playing")return null;
  if(!["player","ai"].includes(actor)||!piece?.alive||!validPoint(piece)||!validPoint(move)||piece.side!==(actor==="player"?"red":"black"))return null;
  const current=s.pieces.find(q=>q.alive&&q.id===piece.id);
  if(!current||current.side!==piece.side||current.type!==piece.type||current.x!==piece.x||current.y!==piece.y)return null;
  const q=review();if(q.generation!==s.gameGeneration)return null;
  if(actor==="player"){a.accusationPressure?.playerTurn();clearResponse();q.reviewId=null;q.playerTurns++;}if(actor==="ai")q.turns++;
  return {kind:"move",actor,generation:s.gameGeneration,pieceId:piece.id,pieceType:piece.type,from:{x:piece.x,y:piece.y},to:{x:move.x,y:move.y},capturedId:move.captureId||null,opponentCheatRule:actor==="ai"&&move.opponentCheatRule||null,opponentCheatTell:actor==="ai"&&move.opponentCheatTell===true,restore:actor==="ai"?a.captureMoveState?.()||null:null,before:copy(s.pieces)};
 }
 function afterMove(entry){
  if(!entry||entry.generation!==s.gameGeneration)return;const q=review();
  const action=record({...entry,after:copy(s.pieces)});if(!action)return;
  if(entry.actor==="player")onboarding.moved(entry.pieceType);
  if(live()&&entry.actor==="player"&&entry.capturedId)p.captures++;
  if(entry.opponentCheatRule){
   if(live())p.seenCheats.push(entry.opponentCheatRule);
   else{
    q.nextCheatTurn=q.turns+OPPONENT_CHEAT_INTERVAL;
    q.lastCheatRule=entry.opponentCheatRule;
    q.opponentCheats++;
    a.onWagerCheat?.(entry.opponentCheatRule);
   }
  }
  if(entry.actor==="ai"){q.reviewId=action.id;q.selectedEvidence=action.id;q.verdict=null;q.notice="";}
 }

 function chooseAIMove(moves,fallback){
  const campaign=live(),q=review();
  if(s.gameOver||q.generation!==s.gameGeneration)return fallback;
  const wagerPolicy=!campaign&&a.wagerCheatPolicy?a.wagerCheatPolicy():null;
  const unwinnable=Boolean(!campaign&&wagerPolicy&&wagerPolicy.trueEndUnwinnable);
  if(unwinnable){
   const needsEscape=!fallback||!(moves&&moves.length)||a.inCheck("black",s.pieces);
   const redMat=s.pieces.filter(p=>p.alive&&p.side==="red"&&p.type!=="general").reduce((sum,p)=>sum+(Number(p.value)||0),0);
   const blackMat=s.pieces.filter(p=>p.alive&&p.side==="black"&&p.type!=="general").reduce((sum,p)=>sum+(Number(p.value)||0),0);
   let fallbackLoses=false;
   if(fallback&&!needsEscape){
    const next=copy(s.pieces),m=next.find(p=>p.id===fallback.piece.id),t=at(next,fallback.move.x,fallback.move.y);
    if(t)t.alive=false;if(m){m.x=fallback.move.x;m.y=fallback.move.y;}
    if(!a.hasSafeMove("black",next))fallbackLoses=true;
   }
   if(needsEscape||fallbackLoses||blackMat+300<redMat){
    const candidates=[];
    for(const rule of RULES){
     for(const piece of s.pieces.filter(p=>p.alive&&p.side==="black"&&p.type===rule.type)){
      for(let y=0;y<10;y++)for(let x=0;x<9;x++){
       const victim=at(s.pieces,x,y);if(victim&&victim.side==="black")continue;
       const action={kind:"move",actor:"ai",ruleVersion:1,permissions:[],pieceId:piece.id,before:s.pieces,from:{x:piece.x,y:piece.y},to:{x,y}};
       if(rule.id==="cannon-screen"&&!victim)continue;
       if(!evaluate(action,rule.id).violated)continue;
       const next=copy(s.pieces),moving=next.find(p=>p.id===piece.id),target=at(next,x,y);
       if(target)target.alive=false;moving.x=x;moving.y=y;
       const killsGeneral=Boolean(victim&&victim.type==="general");
       if(!killsGeneral&&(!invariant(next)||a.inCheck("black",next)))continue;
       const matesRed=!killsGeneral&&!a.hasSafeMove("red",next);
       const value=killsGeneral?100000:matesRed?50000:(victim?Number(victim.value)||0:0)+(a.inCheck("red",next)?120:0);
       candidates.push({piece,move:{x,y,captureId:victim?victim.id:null,captureType:victim?victim.type:null,captureValue:victim?Number(victim.value)||0:0,opponentCheatRule:rule.id,opponentCheatTell:false},score:value-Math.abs(x-piece.x)-Math.abs(y-piece.y)});
      }
     }
    }
    if(candidates.length){
     candidates.sort((x,y)=>y.score-x.score||x.piece.id.localeCompare(y.piece.id)||x.move.y-y.move.y||x.move.x-y.move.x);
     return candidates[0];
    }
    if(!fallback){
     const redGen=s.pieces.find(p=>p.alive&&p.side==="red"&&p.type==="general");
     const blackPiece=s.pieces.find(p=>p.alive&&p.side==="black"&&p.type!=="general")||s.pieces.find(p=>p.alive&&p.side==="black");
     if(blackPiece&&redGen)return {piece:blackPiece,move:{x:redGen.x,y:redGen.y,captureId:redGen.id,captureType:"general",captureValue:10000,opponentCheatRule:"rook-path",opponentCheatTell:false}};
    }
   }
   return fallback;
  }
  if(a.inCheck("black",s.pieces))return fallback;
  if(campaign){
   const st=stage(),needsClaim=claimsMade()<st.claims;
   if(p.phase!=="playing"||p.turns>=st.cap||(p.turns%2)===1||!needsClaim)return fallback;
  }else if(!opponentCheatAvailable())return fallback;
  if(wagerPolicy&&!wagerPolicy.allowed)return fallback;
  const available=campaign?RULES.slice(0,Math.min(3,p.stageIndex+1)):wagerPolicy?RULES.filter(rule=>wagerPolicy.rules.includes(rule.id)):RULES;
  if(!available.length)return fallback;
  const wanted=campaign&&(available.find(r=>r.id===stage().rule&&!p.claimedRules.includes(r.id))||available.find(r=>!p.claimedRules.includes(r.id))||available[p.turns%available.length]);
  const start=(available.findIndex(r=>r.id===q.lastCheatRule)+1)%available.length;
  const order=campaign?[wanted]:available.slice(start).concat(available.slice(0,start));
  for(const rule of order){
   const list=[];
   for(const piece of s.pieces.filter(q=>q.alive&&q.side==="black"&&q.type===rule.type)){
    for(let y=0;y<10;y++)for(let x=0;x<9;x++){
     const victim=at(s.pieces,x,y);if(victim&&(victim.side==="black"||victim.type==="general"))continue;
     const action={kind:"move",actor:"ai",ruleVersion:1,permissions:[],pieceId:piece.id,before:s.pieces,from:{x:piece.x,y:piece.y},to:{x,y}};
     if(rule.id==="cannon-screen"&&!victim)continue;
     if(!evaluate(action,rule.id).violated)continue;
     const next=copy(s.pieces),moving=next.find(q=>q.id===piece.id),target=at(next,x,y);
     if(target)target.alive=false;moving.x=x;moving.y=y;
     if(!invariant(next)||a.inCheck("black",next)||a.inCheck("red",next)||!a.hasSafeMove("red",next))continue;
     const value=victim?Number(victim.value)||0:0;
     list.push({piece,move:{x,y,captureId:victim?victim.id:null,captureType:victim?victim.type:null,captureValue:value,opponentCheatRule:rule.id,opponentCheatTell:opponentMicroTell(wagerPolicy,rule.id)},score:value-Math.abs(x-piece.x)-Math.abs(y-piece.y)});
    }
   }
   if(!list.length)continue;
   list.sort((x,y)=>y.score-x.score||x.piece.id.localeCompare(y.piece.id)||x.move.y-y.move.y||x.move.x-y.move.x);
   return list[0];
  }
  if(wagerPolicy)a.onWagerCheatUnavailable?.();
  return fallback;
 }

 const caughtLines={"horse-move":["馬沒走日字？……咦，我數錯格子了嗎？","...You noticed that too..."],"horse-leg":["馬腳被拐住了還跳？……討厭，我沒看到那顆子嘛。","Tch. Not fast enough..."],"rook-path":["隔著棋子跳過去了？……咦，人家沒注意到中間有棋子嘛。","You could see through the pieces? ...Lucky you."],"cannon-move":["炮走錯了？……哎呀，我記成車的走法了。","Not a shred of a gentleman's grace..."],"cannon-screen":["炮架不對？……奇怪，我明明有數過的啊。","The screen is wrong? ...You were counting carefully."],"elephant-move":["象走岔了？……燈太暗，我看錯格子了嘛。","The elephant took a wrong step... This one's yours."],"elephant-eye":["象眼被塞住了？眼睛挺尖嘛……尖得讓人想用絲襪把它蒙起來。","Its eye was blocked? Sharp eyes."],"elephant-river":["象過河了？……咦，那條是河嗎？我還以為是棋盤的花紋耶。","Across the river... Fine. You caught that one."],"advisor-palace":["士怎麼跑出九宮了……嘖，算你眼尖。這步不算。","That advisor... Tch. You noticed."],"general-palace":["將走出九宮了？我只是不小心看錯而已。","My general stepped out? ...Bold of you to point it out."],"soldier-before":["卒還沒過河就橫走？……哎呀，手滑了一下而已啦。","Sideways before the river... You got me this time."],"soldier-after":["卒往回走了？……它、它只是想家了嘛。","It went backward? ...Fine. I'll admit that one."],"facing-generals":["將帥照面了？……哎呀，我的將自己跑出去的嘛。","...They are facing. You really are watching my general."],"answer-check":["還在被將軍？……這次是我太專心玩弄你，漏看了。","Still in check? ...I missed that one."]};
 const missedLines=[
  ["胡說八道，根本沒有這回事。輪到你走了。","That rule doesn't fit this move. Your turn."],
  ["快要輸給女人而氣急敗壞，迫得要胡亂指控了嗎？","Trying to catch me? Look closer. No second try."],
  ["連我哪裡作弊都說不出來，洗洗睡吧。","Wrong rule, and you want to judge me? Make your move."]
 ];
 function clearResponse(){
  doc.defaultView.clearTimeout(responseTimer);responseTimer=0;
  if(responseActive){responseActive=false;a.clearAccusationResponse?.();}
 }
 function respond(success,ruleId){
  clearResponse();responseActive=true;
  const line=success?(caughtLines[ruleId]||["咦……人家剛剛沒注意棋盤嘛。好啦，這步不算。","Huh... I just wasn't watching the board. Fine, that move doesn't count."]):missedLines[(review().incorrect-1)%missedLines.length];
  if(a.accusationResponse)a.accusationResponse(en()?line[1]:line[0],success,{result:success?"success":"failure",cause:success?"rule":"incorrect",actionId:review().reviewId,ruleId,turn:review().playerTurns,generation:s.gameGeneration});else a.dialogue(en()?line[1]:line[0]);
  responseTimer=doc.defaultView.setTimeout(clearResponse,5000);
 }

 function accuse(actionId,ruleId,cardMode=false){
  if(!canReview()||modal!=="evidence")return false;
  const q=review(),action=q.ledger.find(q=>q.id===actionId),card=cardAPI.cards.find(c=>c.id===ruleId);
  if(!action||action.id!==q.reviewId||action.generation!==s.gameGeneration||action.aiTurn!==q.turns)return false;
  if(cardMode?!card:!live()||!unlocked().some(r=>r.id===ruleId))return false;
  const verdict=cardMode?root.ChessRuleCards.evaluate(action,ruleId,{inCheck:a.inCheck}):evaluate(action,ruleId);
  if(verdict.violated&&a.canRollback&&!a.canRollback(action))return false;
  onboarding.accused();
  a.accusationPressure?.settle();a.accusationPressure?.clearPose();
  q.accusationTurn=q.playerTurns;q.answered.push(q.reviewId);const claimId=cardMode?(card.legacy||card.id):ruleId;
  if(verdict.violated){
   rollbackPending={generation:s.gameGeneration,action,owner:q};q.correct++;if(!q.claimedRules.includes(claimId))q.claimedRules.push(claimId);
   q.notice=t("抓到了。","Caught.");
   respond(true,ruleId);
  }else{q.incorrect++;q.notice=t("對不上。繼續走棋。","No match. Play on.");respond(false,ruleId);}
  q.verdict={actionId,ruleId,...verdict};draw();sync();a.refreshCheat?.();return verdict.violated;
 }
 function cycleCard(delta){
  if(accusationScene?.busy)return;const direction=Math.sign(delta);
  cardIndex=(cardIndex+direction+cardAPI.cards.length)%cardAPI.cards.length;
  a.sound?.("accusePick");if(accusationScene)accusationScene.update(cardIndex,direction);else draw();
 }
 function confirmCard(){
  if(modal!=="evidence"||accusationScene?.busy||a.accusationPressure?.check())return false;
  onboarding.accused();
  a.accusationPressure?.settle();
  if(accusationSpent()){close(true,true,true);return false;}
  a.sound?.("accuseConfirm");const q=review(),before=q.answered.length,generation=s.gameGeneration;
  if(canReview())accuse(q.reviewId,cardAPI.cards[cardIndex].id,true);
  q.accusationTurn=q.playerTurns;
  if(q.answered.length>before){
   const scene=accusationScene;
   if(scene){
    const action=q.ledger.find(entry=>entry.id===q.verdict.actionId),threats=q.verdict.ruleId==="answer-check"&&action?{before:a.replayThreats?.(action.before,"black")||[],after:a.replayThreats?.(action.after,"black")||[]}:{before:[],after:[]};
    scene.verdict(q.verdict.violated,()=>{if(accusationScene===scene&&modal==="evidence"&&s.gameGeneration===generation)close(true,true,true);},{action,ruleId:q.verdict.ruleId,verdict:q.verdict,threats});
   }
   else close();
  }else{
   const scene=accusationScene;
   if(scene)scene.verdict(null,()=>{if(accusationScene===scene&&modal==="evidence"&&s.gameGeneration===generation)close(true,true,true);});else close();
  }
  return q.answered.length>before;
 }
 function setup(){
  if(!p||!p.active)return;p=initial(progress.current);
  s.pieces=startingBoard(a.initialPieces(),p.stageIndex);
  if(a.inCheck("red",s.pieces)||a.inCheck("black",s.pieces)||!a.hasSafeMove("red",s.pieces)||!a.hasSafeMove("black",s.pieces))throw new Error("Unsafe campaign layout: "+stage().id);
  p.lastBoard=key(s.pieces);p.observedBoard=copy(s.pieces);a.clearSelection();a.setAI(2,{manual:true});
  if(progress.final){const r=progress.records[3]||{turns:0,correct:0,captures:0};p.phase="finished";p.result={...r,passed:true,stamp:true,final:true,outcome:"survived"};a.finishChallenge();open("result");}
  else open("opening");
 }
 function rememberAI(){if(!savedAI)savedAI={base:s.aiDifficulty.baseLevel,level:s.aiPressureLevel,auto:s.autoAIPressure};}
 function start(){if(a.blocked()||modal)return false;rememberAI();progress.active=true;save();p={active:true};a.restart();return true;}
 function playStage(index){if(a.blocked()||!Number.isInteger(index)||index<0||index>Math.min(progress.completed.length,3))return false;close(false,false);rememberAI();progress.current=index;progress.active=true;progress.final=false;save();p={active:true};a.restart();return true;}
 function exit(){close(false,false);if(p)p.active=false;progress.active=false;save();const prior=savedAI;savedAI=null;a.restart();if(prior){a.setAI(prior.base,{setBase:true});a.setAI(prior.level,{preserveProgress:true});s.autoAIPressure=prior.auto;}sync();}
 function restarted(){clearResponse();close(false,false);ordinary=freshReview();if(p&&p.active){rememberAI();setup();}else sync();}
 function finish(){
  if(!live()||p.phase==="finished")return;
  const alive=!s.gameOver||s.winner==="red",passed=alive&&goalDone(),st=stage();
  p.phase="finished";p.reviewId=null;p.result={outcome:s.gameOver?(s.winner==="red"?"win":s.winner==="black"?"loss":"ended"):"survived",turns:p.turns,correct:p.correct,captures:p.captures,passed,stamp:passed,final:passed&&p.stageIndex===3};
  if(passed){
   if(progress.completed.length===p.stageIndex)progress.completed.push(st.id);
   progress.records[p.stageIndex]={turns:p.turns,correct:p.correct,captures:p.captures};
   progress.current=Math.min(p.stageIndex+1,3);progress.final=p.result.final;save();
  }
  if(!s.gameOver)a.finishChallenge();open("result");
 }
 function allowPlayerMove(){if(!live())return true;if(!safe()||modal)return false;if(p.turns>=stage().cap){p.reviewId=null;sync();return false;}return true;}
 function sync(){
  if(syncing)return;syncing=true;
  try{
   if(live()&&p.phase==="playing"){
    const changes=s.cheat.log.slice(p.cheatLog).filter(q=>!q.skipped&&["switchChess","reviveCheat","advantageReversal"].includes(q.type));
    if(key(s.pieces)!==p.lastBoard||changes.length)record({kind:"house-event",actor:"zixuan",before:p.observedBoard,after:copy(s.pieces),events:copy(changes),label:t("桌規事件","House event")});
    p.cheatLog=s.cheat.log.length;
    const logs=s.timeCheat.log.slice(p.clockLog);logs.forEach(q=>record({kind:"clock-event",actor:"zixuan",before:copy(s.pieces),after:copy(s.pieces),clockBefore:q.beforeBlackMs,clockAfter:q.afterBlackMs,label:t("桌規加時","House time extension")}));p.clockLog=s.timeCheat.log.length;
    if(!a.blocked()&&(s.gameOver||(safe()&&!modal&&(goalDone()||(p.turns>=stage().cap&&!canReview())))))finish();
   }
   const btn=(id,text,disabled=false,label=text)=>'<button type="button" data-bridge="'+id+'" data-testid="bridge-'+id+'" aria-label="'+esc(label)+'"'+(disabled?' disabled':'')+'>'+esc(text)+'</button>';
   const saved=saveStatus==="ok"?t("已存檔；重載從當關開始。","Saved; reload restarts this stage."):t("無法存檔","Save unavailable");
   toolbar.innerHTML=live()?'<p class="bridge-status" data-testid="bridge-status" title="'+esc(goalText()+" · "+saved)+'">'+(p.stageIndex+1)+'/4 · '+esc(p.phase==="finished"?t(p.result.passed?"通關":"再試一次",p.result.passed?"Cleared":"Try again"):goalText())+(saveStatus!=="ok"?' ⚠':'')+'</p>'
    +(p.phase==="finished"?btn("results",t("結果","Result")):p.turns>=stage().cap?btn("settle",t("結算","Finish"),!safe()):"")
    +btn("menu","⋯",!s.gameOver&&(s.turn!=="red"||a.blocked()),t("旅程選單","Campaign menu"))
    :"";
   const current=review(),action=current.ledger.find(entry=>entry.id===current.reviewId);
   onboarding.sync({canAccuse:canAccuse()&&!modal&&!a.onboardingBlocked?.(),action,blocked:Boolean(modal)||a.blocked()||Boolean(a.onboardingBlocked?.())});
   toolbar.hidden=!live();panel.classList.toggle("bridge-no-toolbar",!live());
  }finally{syncing=false;}
 }
 function boardHTML(b,action){
  const marks=action&&action.kind==="move"?[action.from,action.to]:[];
  let html='<div class="bridge-mini"><span></span>';for(let x=0;x<9;x++)html+='<span>'+String.fromCharCode(97+x)+'</span>';
  for(let y=0;y<10;y++){html+='<span>'+y+'</span>';for(let x=0;x<9;x++){const q=at(b,x,y);html+='<span class="square '+(q?q.side:"")+(marks.some(m=>m.x===x&&m.y===y)?" marked":"")+'" title="'+String.fromCharCode(97+x)+y+'">'+(q?GLYPHS[q.side][q.type]:"·")+'</span>';}}
  return html+'</div>';
 }
 function actionTitle(q){return q.kind==="move"?t(q.actor==="ai"?"紫瑄":"你",q.actor==="ai"?"Zixuan":"You")+' · '+GLYPHS[q.before.find(p=>p.id===q.pieceId).side][q.pieceType]+' '+coord(q.from)+' → '+coord(q.to):q.label||t("桌規事件","House event");}
 function explain(v){
  if(v.reason==="not-applicable")return t("這條不適用。","Rule does not apply.");
  if(v.reason==="horse-leg")return t("馬腳 ","Horse leg ")+coord(v.evidence[0])+t(v.violated?"：有阻擋":"：空格",v.violated?": occupied":": empty");
  if(v.reason==="rook-path")return t("路徑阻擋：","Path blockers: ")+v.evidence.length;
  return t("炮架：","Screens: ")+v.count+t(v.capturing?"（應為 1）":"（應為 0）",v.capturing?" (needs 1)":" (needs 0)");
 }
 function draw(){
  if(!modal)return;
  overlay.classList.toggle("bridge-accusing",modal==="evidence");
  if(modal==="evidence"){
   title.textContent=t("指控","Accusation");
   if(!accusationScene){
    accusationScene=root.ChessAccusationScene.create({document:doc,api:cardAPI,onCycle:cycleCard,onConfirm:confirmCard,onCancel:close,sound:a.sound,ambience:a.accusationAudio,pressure:a.accusationPressure});
    body.replaceChildren(accusationScene.element);accusationScene.update(cardIndex);
   }
   return;
  }
  if(!p)return;
  const button=(id,label,testid=id)=>'<button type="button" data-bridge="'+id+'" data-testid="bridge-'+testid+'">'+esc(label)+'</button>';
  const stageTitle=(p.stageIndex+1)+"/4 · "+(en()?stage().en:stage().title);
  if(modal==="opening"){
   title.textContent=stageTitle;
   const newRule=RULES.find(r=>r.id===stage().rule);
   body.innerHTML='<p class="bridge-goal" data-testid="bridge-goal">'+esc(goalText())+'</p>'+(newRule?'<p>'+esc(en()?newRule.english:newRule.text)+'</p>':'<p>'+esc(t("馬、車、炮：這次混在一起。","Horse, chariot and cannon. Watch all three."))+'</p>')+'<p class="bridge-muted" data-testid="bridge-stage-dialogue">'+esc(t(stage().intro,stage().introEn))+'</p>'+button("begin",t("開始","Begin"))+(saveStatus!=="ok"?'<p class="bridge-muted">'+esc(t("無法存檔；本次進度僅保留到關閉。","Save unavailable; progress lasts for this session."))+'</p>':"");
  }else if(modal==="book"){
   title.textContent=t("手冊","Rulebook");
   body.innerHTML=unlocked().map(r=>'<details class="bridge-card" data-rule="'+r.id+'"'+(r.id===stage().rule?' open':'')+'><summary>'+esc(en()?r.en:r.title)+'</summary><p>'+esc(en()?r.english:r.text)+'</p></details>').join("")+(unlocked().length<3?'<p class="bridge-muted">'+esc(t("下一關解鎖新條款。","New rule next stage."))+'</p>':"")+'<details class="bridge-card"><summary>'+esc(t("桌規","House events"))+'</summary><p>'+esc(t("每回合限一次指控。抓對就撤回她的作弊走法。換位、復活、加時、干擾是桌規，不能據此指控。","One claim per turn. A correct claim undoes her illegal move. Swaps, revivals, added time and interference are declared events."))+'</p></details>';
  }else if(modal==="result"){
   const r=p.result;title.textContent=r.final?t("看穿紫瑄 · 4/4","Zixuan read · 4/4"):stageTitle;
   body.innerHTML='<p class="bridge-verdict" data-testid="bridge-result">'+esc(r.passed?t(r.final?"旅程完成。":"通關。",r.final?"Campaign complete.":"Stage cleared."):t(r.outcome==="loss"?"敗北，再試一次。":"目標未齊，再試一次。",r.outcome==="loss"?"Defeat. Try again.":"Objectives incomplete. Try again."))+'</p>'+(progress.final&&p.turns===0?'':'<p>'+esc(goalText())+'</p>')+'<p class="bridge-muted" data-testid="bridge-save-status">'+esc(saveStatus==="ok"?t("已存檔","Saved"):t("無法存檔","Save unavailable"))+'</p><div class="bridge-actions">'+(r.passed&&!r.final?button("next",t("下一關","Next stage")):"")+button("restart",t("重試","Retry"),"result-retry")+button("menu",t("關卡","Stages"),"result-menu")+button("exit",t("普通對局","Normal match"))+'</div>';
  }else if(modal==="menu"){
   title.textContent=t("旅程","Campaign");
   body.innerHTML='<p class="bridge-goal" data-testid="bridge-goal">'+esc(p.phase==="finished"&&p.result.passed?t("已通關","Cleared"):goalText())+'</p><div class="bridge-stage-list">'+STAGES.map((st,i)=>'<button type="button" data-bridge="stage" data-stage="'+i+'" data-testid="bridge-stage-'+i+'"'+(i>progress.completed.length?' disabled':'')+'>'+esc((i+1)+" · "+(en()?st.en:st.title)+(i<progress.completed.length?' ✓':i>progress.completed.length?' 🔒':""))+'</button>').join("")+'</div><p class="bridge-muted" data-testid="bridge-save-status">'+esc(saveStatus==="ok"?t("已存檔 · 重載從當關開始","Saved · reload restarts this stage"):t("無法存檔","Save unavailable"))+'</p><div class="bridge-actions">'+button("restart",t("重試","Retry"))+button("exit",t("普通對局","Normal match"))+'</div>';
  }
 }
 function begin(){if(!live()||p.phase!=="opening")return;p.phase="playing";close();a.dialogue(t(stage().intro,stage().introEn));}
 function click(e){
  const b=e.target.closest("[data-bridge]");if(!b||b.disabled)return;const id=b.dataset.bridge;
  if(id==="start")start();else if(id==="exit")exit();else if(id==="restart")playStage(p.stageIndex);
  else if(id==="stage")playStage(Number(b.dataset.stage));else if(id==="next"&&p.result&&p.result.passed&&!p.result.final)playStage(p.stageIndex+1);
  else if(id==="begin")begin();
  else if(id==="close"){if(modal==="opening")begin();else close();}
  else if(id==="continue"){p.reviewId=null;close();}
  else if(id==="results")open("result");else if(id==="settle"){p.reviewId=null;close();}else if(["book","evidence","menu"].includes(id))open(id);
  else if(id==="accuse")confirmCard();
 }
 toolbar.addEventListener("click",click);overlay.addEventListener("click",click);
 body.addEventListener("change",e=>{if(e.target.dataset.testid==="bridge-action-select"){p.selectedEvidence=e.target.value;draw();}});
 overlay.addEventListener("keydown",e=>{
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(modal==="opening")begin();else close();}
  if(e.key==="Tab"&&modal==="evidence"){if(accusationScene)accusationScene.trapFocus(e);else{e.preventDefault();dialog.focus();}return;}
  if(e.key==="Tab"){const controls=Array.from(dialog.querySelectorAll("button:not(:disabled),select:not(:disabled),summary")),first=controls[0],last=controls[controls.length-1];if(e.shiftKey&&(doc.activeElement===first||doc.activeElement===dialog)){e.preventDefault();last.focus();}else if(!e.shiftKey&&doc.activeElement===last){e.preventDefault();first.focus();}}
 });
 const win=doc.defaultView;
 function keyboard(e){
  const target=e.target,typing=target&&(target.isContentEditable||target.closest&&target.closest("input,textarea,select,[contenteditable=true]"));
  if(target&&target.closest&&target.closest('[data-testid="tutorial-hints-toggle"]'))return;
  if(typing||e.ctrlKey||e.altKey||e.metaKey||doc.querySelector(".qa-panel.open"))return;
  const space=e.code==="Space"||e.key===" ",left=e.key==="ArrowLeft"||e.code==="KeyA",right=e.key==="ArrowRight"||e.code==="KeyD";
  if(space)onboarding.dismissCue();
  if(modal==="evidence"){
   if(space||left||right||e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();}
   if(e.key==="Escape"){close();return;}
   if(accusationScene?.busy)return;
   if(space){if(e.repeat||spaceHeld)return;spaceHeld=true;confirmCard();}
   else if(left||right)cycleCard(left?-1:1);
   return;
  }
  if(space&&!modal&&s.turn==="red"&&accusationSpent()){e.preventDefault();e.stopImmediatePropagation();return;}
  if(!space||modal||!s.pieces.length||doc.body.classList.contains("cg-preloading")||!canAccuse())return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat||spaceHeld)return;spaceHeld=true;open("evidence");
 }
 win.addEventListener("keydown",keyboard,true);
 win.addEventListener("keyup",e=>{if(e.code==="Space"||e.key===" ")spaceHeld=false;},true);
 win.addEventListener("blur",()=>{spaceHeld=false;});
 win.addEventListener("contextmenu",e=>{if(modal==="evidence"){e.preventDefault();e.stopImmediatePropagation();close();}},true);
 sync();
 return {isActive:()=>Boolean(p&&p.active),start,exit,restarted,sync,allowPlayerMove,beforeMove,afterMove,chooseAIMove,opponentCheatAvailable,blocked:()=>Boolean(modal),open,close,accuse,snapshot:()=>copy({...(p||{active:false}),onboarding:onboarding.snapshot(),modal,accusationBusy:Boolean(accusationScene?.busy),accusationSpent:accusationSpent(),accusationPressure:a.accusationPressure?.snapshot()||null,canAccuse:canAccuse(),selectedCardId:cardAPI.cards[cardIndex].id,ordinary,boardKey:key(s.pieces),progress,saveStatus,unlockedRules:unlocked().map(r=>r.id),stage:stage(),objectives:live()&&p.phase!=="opening"?objectives():[]})};
}
root.ChessBridgePrototype=Object.freeze({create,evaluate,between,invariant,key,rules:RULES,stages:STAGES,startingBoard,saveKey:SAVE_KEY,normalizeProgress,mergeProgress,opponentMicroTell});
})(typeof window!=="undefined"?window:globalThis);
