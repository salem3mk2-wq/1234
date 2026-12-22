(function(root,factory){"use strict";const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;if(root)root.ChessOnboarding=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const types=["chariot","horse","elephant","advisor","general","cannon","soldier"];
function normalize(raw){const p=raw&&typeof raw==="object"?raw:{};return {enabled:p.enabled!==false,accused:p.accused===true,cues:Math.min(2,Math.max(0,Math.floor(Number(p.cues)||0))),moves:types.reduce((moves,type)=>{moves[type]=Math.min(2,Math.max(0,Math.floor(Number(p.moves&&p.moves[type])||0)));return moves;},{})};}
const svg=body=>'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>';
const keycap=svg('<path d="M23 13q9-10 18 0-9 10-18 0Z"/><circle cx="32" cy="13" r="2.5"/><rect class="onboarding-key-shadow" x="5" y="34" width="54" height="15" rx="5" fill="#140f1b"/><g class="onboarding-key"><rect x="5" y="30" width="54" height="14" rx="5" fill="#302033"/><path d="M12 40h40"/></g>').replace('viewBox="0 0 64 64"','viewBox="0 0 64 52"');
function pictogram(type){
 const grid='<path opacity=".18" d="M8 8H56M8 20H56M8 32H56M8 44H56M8 56H56M8 8V56M20 8V56M32 8V56M44 8V56M56 8V56"/>';
 const dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="2.5" fill="currentColor" stroke="none"/>';
 const cross=(x,y)=>'<path stroke="#f28ab8" d="M'+(x-3)+' '+(y-3)+'l6 6m-6 0l6-6"/>';
 const river='<path stroke-dasharray="2 3" d="M7 25q4-4 8 0t8 0t8 0t8 0t8 0t10 0"/>';
 const palace='<rect x="20" y="20" width="24" height="24"/><path opacity=".35" d="m20 20 24 24m-24 0 24-24"/>';
 const drawings={
 chariot:'<path d="M32 8v48M8 32h48m-3-3 3 3-3 3M29 11l3-3 3 3"/>'+dot(8,32)+dot(32,56),
 horse:'<path d="M20 44V20h12m-3-3 3 3-3 3"/>'+cross(20,32)+dot(32,20),
 elephant:river+'<path d="m20 56 24-24m-6 0h6v6"/>'+cross(32,44)+dot(44,32),
 advisor:palace+'<path d="m32 32 12-12m-6 0h6v6M32 32 20 44"/>'+dot(20,44),
 general:palace+'<path d="M32 20v24M20 32h24"/>'+dot(32,20)+dot(32,44)+dot(20,32)+dot(44,32),
 cannon:'<path d="M8 44h12m-3-3 3 3-3 3M20 40Q32 6 52 40m-6-1 6 1-1-6"/><circle cx="32" cy="44" r="4"/><circle cx="52" cy="44" r="5"/>'+dot(8,44),
 soldier:river+'<path d="M32 56V32m-3 3 3-3 3 3M32 20V8M20 20h24m-21-3-3 3 3 3m18-6 3 3-3 3"/>'+dot(32,8)
 };
 const origin={horse:[20,44],elephant:[20,56],cannon:[8,44],soldier:[32,44]}[type]||[32,32];
 return svg(grid+(drawings[type]||'')+'<circle cx="'+origin[0]+'" cy="'+origin[1]+'" r="3" fill="#f1b7d5"/>');
}
function create(a){
 const doc=a.document,win=doc.defaultView,s=a.state;let generation=null,seenAction=null,shownAction=null,cueAction=null,cueTimer=null,lastPiece=null,lastContext=null;
 function node(tag,name,html){const n=doc.createElement(tag);n.className='onboarding-'+name;n.dataset.testid='onboarding-'+name;n.hidden=true;n.innerHTML=html;doc.body.appendChild(n);return n;}
 const cue=node('button','cue',keycap+'<span class="onboarding-tooltip">'+svg('<circle cx="22" cy="28" r="7"/><path d="m28 32 16 12h7v-6h-6v-6h-8"/>')+'</span>');
 cue.type='button';cue.title='Space';cue.setAttribute('aria-label','Space');
 const card=node('div','piece','');card.setAttribute('aria-hidden','true');
 const toggle=doc.createElement('button');toggle.type='button';toggle.className='wager-surrender tutorial-hints-toggle';toggle.dataset.testid='tutorial-hints-toggle';
 toggle.innerHTML='<img class="foil-icon" src="content-assets/ui-icons-v1/hint-bulb.png" width="192" height="192" alt="" aria-hidden="true" draggable="false">';
 function serviceLocked(){return Boolean((s.serviceMatch&&s.serviceMatch.active)||(s.trueEndMatch&&s.trueEndMatch.active));}
 function hintsEnabled(){return !serviceLocked()&&a.getProgress().enabled!==false;}
 function syncToggle(){
  const locked=serviceLocked(),enabled=hintsEnabled();
  doc.body.dataset.tutorialHints=enabled?'on':'off';
  const label=s.locale==='en'?'Tutorial hints: '+(enabled?'on':'off'):'教學提示：'+(enabled?'開':'關');
  toggle.setAttribute('aria-label',label);toggle.title=locked?(s.locale==='en'?'Hints are off during the service.':'服務中無法使用提示'):label;toggle.setAttribute('aria-pressed',String(enabled));toggle.setAttribute('aria-disabled',String(locked));
  toggle.querySelector('.foil-icon').src=enabled?'content-assets/ui-icons-v1/hint-bulb.png':'content-assets/ui-icons-v1/hint-bulb-off.png';
  cue.disabled=!enabled;cue.setAttribute('aria-hidden',String(!enabled));
  const surrender=doc.querySelector('[data-testid="wager-surrender"]');
  if(surrender){if(toggle.previousElementSibling!==surrender)surrender.after(toggle);toggle.hidden=false;}
 }
 function setEnabled(enabled){if(serviceLocked())return;const next=enabled!==false;if(next===(a.getProgress().enabled!==false))return;a.getProgress().enabled=next;a.save();if(lastContext)sync(lastContext,next);else syncToggle();}
 toggle.addEventListener('click',()=>setEnabled(a.getProgress().enabled===false));
 syncToggle();
 function dismissCue(){cue.hidden=true;cueAction=null;if(cueTimer)win.clearTimeout(cueTimer);cueTimer=null;}
 cue.addEventListener('click',()=>{dismissCue();a.open();});
 function place(n,x,y){n.style.left=Math.round(x)+'px';n.style.top=Math.round(y)+'px';}
 function intersects(a,b){return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;}
 function rect(x,y,w,h){return {left:x,top:y,right:x+w,bottom:y+h};}
 function box(n){return win.ChessLayout?win.ChessLayout.rect(n):n.getBoundingClientRect();}
 function adjacent(board,cell){
  const b=box(cell),piece=cell.querySelector('.piece'),pb=piece?box(piece):b;
  const cx=b.left+b.width/2,cy=b.top+b.height/2,size=80;
  const dx=pb.width/2+size/2+3,dy=pb.height/2+size/2+3;
  const inward=cx<board.left+board.width/2?1:-1,vertical=cy<board.top+board.height/2?1:-1;
  const dots=Array.from(doc.querySelectorAll('.cell.legal'),n=>{
   const r=box(n),style=win.getComputedStyle(n,'::before'),radius=(parseFloat(style.width)||r.width*.32)/2+3;
   return rect(r.left+r.width/2-radius,r.top+r.height/2-radius,radius*2,radius*2);
  });
  const portrait=doc.querySelector('.host-panel'),pr=portrait&&box(portrait);
  const spots=[];
  for(const side of [inward,-inward])for(const offset of [vertical*.15,0,-vertical*.15,vertical*.85,-vertical*.85])spots.push([side*dx,offset*b.height]);
  for(const side of [vertical,-vertical])for(const offset of [inward*.15,0,-inward*.15,inward*.85,-inward*.85])spots.push([offset*b.width,side*dy]);
  const candidates=spots.map(([x,y],index)=>{
   const r=rect(Math.round(cx+x-size/2),Math.round(cy+y-size/2),size,size);
   return {r,index,hits:dots.filter(d=>intersects(r,d)).length};
  }).filter(({r})=>r.left>=4&&r.top>=4&&r.right<=(win.ChessLayout&&doc.body.dataset.layoutDesktop==="1"?1440:win.innerWidth)-4&&r.bottom<=(win.ChessLayout&&doc.body.dataset.layoutDesktop==="1"?900:win.innerHeight)-4&&!intersects(r,pb)&&(!pr||!intersects(r,pr)));
  candidates.sort((a,b)=>a.hits-b.hits||a.index-b.index);
  const best=candidates[0];
  if(best){place(card,best.r.left,best.r.top);card.style.opacity=best.hits?'0.85':'1';}else card.hidden=true;
 }
 function placeCue(board){
  const width=132,height=104;
  const obstacles=[board,...Array.from(doc.querySelectorAll('.clock-box,.wager-dock,.host-panel'),n=>box(n))];
  const spots=[[board.left-width-8,board.bottom-height],[board.right+8,board.bottom-height],[board.left,board.bottom+8],[board.right-width,board.bottom+8]];
  const best=spots.find(([x,y])=>x>=4&&y>=4&&x+width<=(win.ChessLayout&&doc.body.dataset.layoutDesktop==="1"?1440:win.innerWidth)-4&&y+height<=(win.ChessLayout&&doc.body.dataset.layoutDesktop==="1"?900:win.innerHeight)-4&&!obstacles.some(r=>intersects(rect(x,y,width,height),r)));
  if(best)place(cue,best[0],best[1]);else cue.hidden=true;
 }
 function sync(context,resume=false){
  lastContext=context;syncToggle();
  if(serviceLocked()){card.hidden=true;lastPiece=null;dismissCue();return;}
  const p=a.getProgress();const board=doc.querySelector('[data-testid="board"]');if(!board||!s.pieces.length)return;
  const bounds=box(board);
  if(generation!==s.gameGeneration){generation=s.gameGeneration;seenAction=null;shownAction=null;dismissCue();}
  const action=context.action;
  if(!context.canAccuse||!action||action.id!==cueAction||p.accused)dismissCue();
  if(p.enabled!==false&&context.canAccuse&&action&&action.opponentCheatRule&&(seenAction!==action.id||resume&&cueAction===null)){
   const returning=shownAction===action.id;seenAction=action.id;
   if(!p.accused&&(returning||p.cues<2)){if(!returning){p.cues++;a.save();}shownAction=action.id;cueAction=action.id;cue.hidden=false;cue.style.animation='none';win.requestAnimationFrame(()=>{cue.style.animation='';});placeCue(bounds);a.thought?.(s.locale==='en'?'...Did that piece just move?':'……剛剛那顆棋，是不是動過了？');cueTimer=win.setTimeout(dismissCue,6000);}
  }
  if(!cue.hidden)placeCue(bounds);
  const piece=s.pieces.find(q=>q.id===s.selectedId&&q.alive&&q.side==='red');
  card.hidden=!piece||s.gameOver||context.blocked||s.turn!=='red';
  if(p.enabled===false)return;
  if(!card.hidden){const cell=doc.querySelector('[data-testid="cell-'+piece.x+'-'+piece.y+'"]');if(cell){if(lastPiece!==piece.id){card.innerHTML=pictogram(piece.type);card.dataset.pieceType=piece.type;lastPiece=piece.id;}adjacent(bounds,cell);}}
  else lastPiece=null;
  if(cueAction){cue.hidden=!card.hidden;if(!cue.hidden)placeCue(bounds);}
 }
 win.addEventListener('resize',()=>{if(lastContext)sync(lastContext);});
 win.addEventListener('scroll',()=>{if(lastContext)sync(lastContext);},true);
 const observer=new win.MutationObserver(()=>{if(lastContext)sync(lastContext);});
 observer.observe(doc.body,{attributes:true,attributeFilter:['class']});
 function moved(type){if(!types.includes(type))return;const p=a.getProgress();p.moves[type]=Math.min(2,p.moves[type]+1);a.save();card.hidden=true;}
 function accused(){a.getProgress().accused=true;a.save();dismissCue();}
 return {sync,moved,accused,dismissCue,setEnabled,snapshot:()=>({progress:normalize(a.getProgress()),enabled:hintsEnabled(),cueVisible:hintsEnabled()&&!cue.hidden,pieceVisible:hintsEnabled()&&!card.hidden,pieceType:card.dataset.pieceType||null})};
}
const UNLOCK_INTROS = Object.freeze({
 stroke: [
  {"zh-TW":"看你算是個回頭客了，我來提供點額外服務吧。",en:"You're practically a regular now. Let me offer you a little extra service."},
  {"zh-TW":"如果你一心只是想來爆金幣的話…要不按那個。",en:"If all you came for is to drop your coins... why not press that."},
  {"zh-TW":"是只開放給熟客的自慰輔助服務喲。",en:"It's a masturbation-assist service, only for regulars."},
  {"zh-TW":"當你手忙著這個的時候，棋子我就幫你亂走囉。",en:"While your hand is busy with that, I'll move your pieces for you. Badly."},
  {"zh-TW":"這樣子的話，你就能夠專心墮落、專注噴錢了喔。",en:"That way you can focus on sinking lower, and on spurting money."},
  {"zh-TW":"怎麼樣喔Ｍ男，要考慮一下嗎？",en:"So, little masochist, want to think it over?"}
 ],
 shop: [
  {"zh-TW":"話說啊……這裡不單是普通棋室喔。",en:"By the way... this isn't just an ordinary chess parlor."},
  {"zh-TW":"說是一些別的服務，還是有的喲。",en:"There are some... other services, too."},
  {"zh-TW":"比方說…這些。",en:"For example... these."},
  {"zh-TW":"原味絲襪、內褲、胸罩，都能賣你。",en:"Worn stockings, panties, bra. All for sale."},
  {"zh-TW":"不過規則是，你必須罩著它們下棋。",en:"But the rule is: you have to wear them while you play."},
  {"zh-TW":"想要的話，點那裡吧。",en:"Want them? Click there."}
 ]
});
function unlockLines(){return Object.values(UNLOCK_INTROS).flatMap(beats=>beats.flatMap(beat=>Object.values(beat)));}
// One introduction per wagering visit; persistence belongs to the existing wager envelope.
function dueUnlock(context, used){
 if(context.phase!=="wagering"||context.blocked||used)return null;
 if(context.stroke&&!context.strokeIntroShown)return "stroke";
 if(context.shop&&!context.shopIntroShown)return "shop";
 return null;
}
function createUnlockIntro(a){
 const doc=a.document,win=doc.defaultView;
 let active=null,index=0,pulse=null,pulseAnimation=null,used=false,lastPhase=null,lastMatch="",lastLocale=null,queued=null,frame=0,revealAnimation=null;
 const selectors={stroke:'[data-testid="stroke-mode-toggle"]',shop:'[data-testid="fetish-item-shop-trigger"]'};
 const reveal=doc.createElement('div');reveal.className='unlock-item-reveal';reveal.dataset.testid='unlock-item-reveal';
 reveal.hidden=true;reveal.setAttribute('aria-hidden','true');
 for(const [i,item] of a.items.entries()){
  const card=doc.createElement('span');card.className='fetish-shop-item';
  card.dataset.itemId=item.id;card.dataset.slot=String((i+a.items.length+1)%a.items.length-1);
  const pack=doc.createElement('span');pack.className='fetish-shop-pack';
  const img=doc.createElement('img');img.src=item.buySrc;img.alt='';img.draggable=false;
  pack.appendChild(img);card.appendChild(pack);reveal.appendChild(card);
 }
 a.mount.appendChild(reveal);
 function target(kind){return doc.querySelector(selectors[kind]);}
 function usable(kind){const n=target(kind);if(!n||n.disabled||n.closest('[hidden],[inert]')||n.getAttribute('aria-disabled')==='true')return false;
  const style=win.getComputedStyle(n);return style.visibility!=='hidden'&&style.display!=='none'&&n.getClientRects().length>0;
 }
 function clearPulse(){
  pulseAnimation?.cancel();pulseAnimation=null;
  if(pulse)target(pulse)?.classList.remove('unlock-intro-hint');pulse=null;
 }
 function hint(kind){
  if(pulse===kind)return;clearPulse();pulse=kind;
  const n=target(kind);n.classList.add('unlock-intro-hint');
  if(!a.reduced()){
   const rest=win.getComputedStyle(n).filter;
   const peak='drop-shadow(0 0 5px #ffe2a6) drop-shadow(0 0 12px #e3b45ac2)';
   pulseAnimation=n.animate([{scale:'1','filter':rest},{scale:'1.08','filter':peak},{scale:'1','filter':rest}],{duration:1200,iterations:Infinity,easing:'ease-in-out'});
  }
 }
 function hideItems(){if(!reveal.hidden){revealAnimation?.cancel();revealAnimation=null;reveal.hidden=true;}}
 function end(clearHint=false){
  const wasActive=active;active=null;hideItems();
  if(clearHint)clearPulse();
  if(wasActive)a.clear();
 }
 function show(){
  lastLocale=a.context().locale;
  a.speak(UNLOCK_INTROS[active][index][lastLocale==='en'?'en':'zh-TW']);
  if(index>=(active==='stroke'?1:5))hint(active);
  if(active==='shop'&&index>=3&&reveal.hidden){
   reveal.hidden=false;
   if(!a.reduced())revealAnimation=reveal.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:250,easing:'ease-out'});
  }
 }
 function sync(){
  const c=a.context();
  if(c.phase!==lastPhase){if(c.phase!=="wagering"){used=false;end(true);}lastPhase=c.phase;}
  if(c.match!==lastMatch){lastMatch=c.match;if(c.match){used=false;end(true);}}
  if(c.blocked){end(true);return;}
  if(active){if(lastLocale!==c.locale)show();return;}
  const kind=queued||dueUnlock(c,used);
  if(!kind||c.phase!=="wagering"||!usable(kind))return;
  const replay=queued===kind;
  if(!replay&&!a.markShown(kind).ok)return;
  queued=null;used=true;active=kind;index=0;show();
 }
 function advance(){if(!active)return false;if(index===5)end();else{index++;show();}return true;}
 function schedule(){if(!frame)frame=win.requestAnimationFrame(()=>{frame=0;sync();});}
 const observer=new win.MutationObserver(schedule);
 observer.observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','inert','disabled','data-phase','lang']});
 doc.addEventListener('click',event=>{
  if(pulse&&event.target.closest(selectors[pulse])){end(true);return;}
  if(active&&event.target.closest(selectors[active])){end(true);return;}
  if(!active||event.target.closest('button:not([data-testid="hostess"]),input,select,textarea,a,.qa-panel'))return;
  // Consume only dialogue-surface clicks, leaving all player controls usable.
  if(event.target.closest('.hostess-stage,.dialogue, [data-testid="portrait-callout"]')){
   event.preventDefault();event.stopImmediatePropagation();advance();
  }
 },true);
 win.addEventListener('keydown',event=>{
  if(!active||!['Enter',' ','Escape'].includes(event.key)||event.target.closest('input,select,textarea,.qa-panel'))return;
  if(event.key!=='Escape'&&event.target.closest('button:not([data-testid="hostess"]),a'))return;
  event.preventDefault();event.stopImmediatePropagation();if(event.repeat)return;
  if(event.key==='Escape')end();else advance();
 },true);
 const motion=a.motion;
 motion.addEventListener('change',()=>{if(pulse){const kind=pulse;clearPulse();hint(kind);}if(a.reduced())revealAnimation?.cancel();});
 return {sync,advance,interrupt:()=>end(true),snapshot:()=>({active:active||'',index,pulse:pulse||'',itemsVisible:!reveal.hidden}),
  replay:(kind)=>{if(!UNLOCK_INTROS[kind])return {ok:false};end(true);used=false;queued=kind;schedule();return {ok:true};}};
}

return {normalize,pictogram,create,UNLOCK_INTROS,unlockLines,dueUnlock,createUnlockIntro};
});
