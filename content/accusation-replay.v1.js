/* Historical accusation replay. This view never writes to the live position. */
(function(root){
"use strict";
const DURATION=2200,GLYPHS={red:{general:"帥",advisor:"仕",elephant:"相",horse:"傌",chariot:"俥",cannon:"炮",soldier:"兵"},black:{general:"將",advisor:"士",elephant:"象",horse:"馬",chariot:"車",cannon:"砲",soldier:"卒"}};
const copy=b=>b.map(p=>({...p})),at=(b,p)=>b.find(q=>q.alive&&q.x===p.x&&q.y===p.y),point=p=>({x:p.x,y:p.y});
const valid=p=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<9&&p.y>=0&&p.y<10;
function validBoard(board){
 if(!Array.isArray(board)||board.some(p=>!p||typeof p!=="object"||typeof p.id!=="string"||!p.id||typeof p.alive!=="boolean"||typeof p.side!=="string"||typeof p.type!=="string"))return false;
 const live=board.filter(p=>p.alive);
 return new Set(board.map(p=>p.id)).size===board.length&&live.every(valid)&&new Set(live.map(p=>p.x+","+p.y)).size===live.length;
}
function between(board,f,t){
 if(f.x!==t.x&&f.y!==t.y||f.x===t.x&&f.y===t.y)return [];
 const dx=Math.sign(t.x-f.x),dy=Math.sign(t.y-f.y),out=[];
 for(let x=f.x+dx,y=f.y+dy;x!==t.x||y!==t.y;x+=dx,y+=dy){const p=at(board,{x,y});if(p)out.push(p);}return out;
}
function routeFor(piece,f,t,hop=false){
 const dx=t.x-f.x,dy=t.y-f.y,ax=Math.abs(dx),ay=Math.abs(dy);
 if(piece.type==="horse"&&(ax===2&&ay===1||ax===1&&ay===2))return [point(f),{x:f.x+(ax===2?Math.sign(dx):0),y:f.y+(ay===2?Math.sign(dy):0)},point(t)];
 if(piece.type==="cannon"&&hop&&(dx===0||dy===0)){
  const mid={x:(f.x+t.x)/2,y:(f.y+t.y)/2};
  if(dx===0)mid.x+=mid.x>4?-.62:.62;else mid.y+=mid.y>4.5?-.62:.62;
  return [point(f),mid,point(t)];
 }
 return [point(f),point(t)];
}
function plan(action,ruleId,verdict,api,threats={before:[],after:[]}){
 if(!verdict||typeof verdict.violated!=="boolean"||!action||action.kind!=="move"||action.actor!=="ai"||action.ruleVersion!==1||!valid(action.from)||!valid(action.to)||!validBoard(action.before)||action.from.x===action.to.x&&action.from.y===action.to.y||!Array.isArray(api?.cards))return null;
 const card=api.cards.find(c=>c&&c.id===ruleId),moving=action.before.find(p=>p.alive&&p.id===action.pieceId);
 if(!card||!moving||moving.side!=="black"||moving.x!==action.from.x||moving.y!==action.from.y||!GLYPHS[moving.side]?.[moving.type])return null;
 const before=copy(action.before),f=point(action.from),t=point(action.to),capture=at(before,t);
 if(capture?.side===moving.side)return null;
 const after=before.map(p=>p.id===moving.id?{...p,...t}:p.alive&&p.x===t.x&&p.y===t.y?{...p,alive:false}:{...p});
 const applicable=verdict.reason!=="not-applicable",tone=applicable?(verdict.violated?"bad":"clear"):"neutral",blocks=between(before,f,t);
 const out={actionId:action.id||null,ruleId,before,after,moving:{...moving},from:f,to:t,capturedId:capture?.id||null,mode:applicable?"rule":"mismatch",tone,points:[],guides:[],zones:[],rays:[],route:routeFor(moving,f,t,moving.type==="cannon"&&Boolean(capture||blocks.length)),hop:moving.type==="cannon"&&Boolean(capture||blocks.length)};
 const mark=(p,role="evidence",color=tone,phase="proof")=>{if(p)out.points.push({...point(p),pieceId:p.id||null,role,tone:color,phase});};
 const ray=(from,to,color=tone,phase="proof",type="chariot")=>out.rays.push({from:point(from),to:point(to),tone:color,phase,route:routeFor({type},from,to,type==="cannon")});
 const guides=deltas=>out.guides=deltas.map(([dx,dy])=>({x:f.x+dx,y:f.y+dy})).filter(valid);
 if(!applicable){mark(t,"actual","neutral");if(ruleId==="cannon-screen"&&!capture)mark(t,"empty","clear");return out;}
 if(ruleId==="horse-move")guides([[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]]);
 if(ruleId==="horse-leg"){const dx=t.x-f.x,dy=t.y-f.y,leg={x:f.x+(Math.abs(dx)===2?Math.sign(dx):0),y:f.y+(Math.abs(dy)===2?Math.sign(dy):0)};mark(at(before,leg)||leg,at(before,leg)?"blocker":"empty");}
 if(ruleId==="rook-path"||ruleId==="cannon-move"){blocks.forEach(p=>mark(p,"blocker"));if(!blocks.length)mark({x:(f.x+t.x)/2,y:(f.y+t.y)/2},"empty");}
 if(ruleId==="cannon-screen"){blocks.forEach(p=>mark(p,"screen"));if(!blocks.length)mark({x:(f.x+t.x)/2,y:(f.y+t.y)/2},"empty");if(capture)mark(capture,"capture",tone,"before");}
 if(ruleId==="elephant-move")guides([[2,2],[2,-2],[-2,2],[-2,-2]]);
 if(ruleId==="elephant-eye"){const eye={x:(f.x+t.x)/2,y:(f.y+t.y)/2};mark(at(before,eye)||eye,at(before,eye)?"blocker":"empty");}
 if(ruleId==="elephant-river"||ruleId==="soldier-before"||ruleId==="soldier-after")out.zones.push({kind:"river",x:.5,y:4.5,w:8,h:1,tone});
 if(ruleId==="advisor-palace"||ruleId==="general-palace"){
  const flying=moving.type==="general"&&capture?.type==="general"&&f.x===t.x&&!blocks.length&&!verdict.violated;
  if(!flying){out.zones.push({kind:"palace",x:3.5,y:.5,w:2,h:2,tone});guides(ruleId==="advisor-palace"?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[1,0],[-1,0],[0,1],[0,-1]]);out.guides=out.guides.filter(p=>p.x>=3&&p.x<=5&&p.y<=2);}
 }
 if(ruleId==="soldier-before")guides([[0,1]]);
 if(ruleId==="soldier-after")guides([[0,1],[1,0],[-1,0]]);
 if(ruleId==="facing-generals"){
  const black=after.find(p=>p.alive&&p.side==="black"&&p.type==="general"),red=after.find(p=>p.alive&&p.side==="red"&&p.type==="general");
  if(black&&red){
   mark(black,"king");mark(red,"king");
   if(black.x===red.x){const screens=between(after,black,red);if(!screens.length){ray(black,red);mark(f,"vacated");}else{screens.forEach(p=>mark(p,"blocker","clear"));ray(black,screens[0],"clear");ray(red,screens[screens.length-1],"clear");}}
   else{ray(black,{x:black.x,y:red.y},"clear");ray(red,{x:red.x,y:black.y},"clear");}
  }
 }
 if(ruleId==="answer-check"){
  const king=after.find(p=>p.alive&&p.side==="black"&&p.type==="general");if(king)mark(king,"king");
  for(const hit of Array.isArray(threats?.before)?threats.before:[]){if(!valid(hit?.from)||!valid(hit?.to))continue;ray(hit.from,hit.to,"bad","before",hit.type);mark(at(before,hit.from)||{...hit.from,id:hit.pieceId},"attacker","bad","before");}
  for(const hit of Array.isArray(threats?.after)?threats.after:[]){if(!valid(hit?.from)||!valid(hit?.to))continue;ray(hit.from,hit.to,tone,"proof",hit.type);mark(at(after,hit.from)||{...hit.from,id:hit.pieceId},"attacker");}
 }
 mark(t,"destination");return out;
}
const CSS=String.raw`
.accusation-replay{position:absolute;left:var(--replay-left);top:var(--replay-top);width:var(--replay-width);height:var(--replay-height);pointer-events:none;isolation:isolate;border:3px solid var(--board-border);border-radius:4px;background:var(--board-bg);box-shadow:inset 0 0 0 5px var(--board-inset),inset 0 0 35px var(--board-glow),0 0 36px #ff5ba733;overflow:hidden;animation:accusationReplayEnter .23s ease both;--proof:#f0d489}
.accusation-replay[data-tone=bad]{--proof:var(--rose)}
.accusation-replay[data-tone=neutral]{--proof:#c6b5d3}
.accusation-replay svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.accusation-replay-grid{z-index:0}.accusation-replay-grid path{fill:none;stroke:var(--board-line);stroke-width:1.5px;vector-effect:non-scaling-stroke;opacity:.85}
.accusation-replay-proof{z-index:5}
.accusation-replay-cell{position:absolute;width:11.111111%;height:10%;container-type:size;display:grid;place-items:center;translate:-50% -50%}
.accusation-replay-cell .piece-label{animation:none!important;opacity:1!important;text-shadow:none!important}
.accusation-replay-cell:not(.replay-mover){opacity:.46;transition:opacity .3s}
.accusation-replay-cell.is-evidence{opacity:1}
.accusation-replay-cell.is-evidence .piece{animation:accusationReplayBlink .65s .7s 3}
.accusation-replay .replay-mover{z-index:7;translate:0 0;transform:translate(-50%,-50%)}
.accusation-replay .replay-mover .piece{box-shadow:0 0 20px #f0d48988;animation:accusationReplayBlink .65s 3}
.accusation-replay[data-phase=after] .replay-captured,.accusation-replay[data-phase=result] .replay-captured{opacity:0}
.accusation-replay-proof .replay-route{fill:none;stroke:var(--proof);stroke-width:3px;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke;stroke-dasharray:1;stroke-dashoffset:1;animation:accusationReplayDraw 1.05s .42s ease both}
.accusation-replay-proof .replay-guide{fill:none;stroke:#f0d48988;stroke-width:1.2px;vector-effect:non-scaling-stroke}
.accusation-replay-proof .replay-origin{fill:none;stroke:#e6b9d9;stroke-width:1.6px;stroke-dasharray:4 4;vector-effect:non-scaling-stroke;opacity:.7}
.accusation-replay-proof .replay-zone{fill:var(--proof);fill-opacity:.07;stroke:var(--proof);stroke-width:2px;stroke-dasharray:6 4;vector-effect:non-scaling-stroke}
.accusation-replay-proof .replay-ray{fill:none;stroke:var(--point-color,var(--proof));stroke-width:2.5px;stroke-dasharray:7 5;vector-effect:non-scaling-stroke}
.accusation-replay-proof .replay-point{--point-color:var(--proof);opacity:0;animation:accusationReplayEvidence .65s .75s 3 forwards}
.accusation-replay-proof .replay-point.clear,.accusation-replay-proof .replay-ray.clear{--point-color:#f0d489}
.accusation-replay-proof .replay-point.bad,.accusation-replay-proof .replay-ray.bad{--point-color:var(--rose)}
.accusation-replay-proof .replay-point.neutral{--point-color:#c6b5d3}
.accusation-replay-proof .replay-point circle{fill:var(--point-color);fill-opacity:.09;stroke:var(--point-color);stroke-width:2.2px;vector-effect:non-scaling-stroke}
.accusation-replay-proof .replay-point path{fill:none;stroke:var(--point-color);stroke-width:2.3px;stroke-linecap:round;vector-effect:non-scaling-stroke}
.accusation-replay-proof [data-proof-phase=proof]{transition:opacity .3s}
.accusation-replay[data-phase=before] .replay-point[data-evidence-role=king],.accusation-replay[data-phase=moving] .replay-point[data-evidence-role=king]{opacity:0!important}
.accusation-replay[data-phase=before] .replay-ray[data-proof-phase=proof],.accusation-replay[data-phase=moving] .replay-ray[data-proof-phase=proof]{opacity:0}
.accusation-replay[data-phase=after] [data-proof-phase=before],.accusation-replay[data-phase=result] [data-proof-phase=before]{opacity:.1;animation:none}
.accusation-scene.is-replaying .accusation-anchor{opacity:0;pointer-events:none;transition:opacity .18s}
.accusation-scene.is-replaying .accusation-board-focus{opacity:.35}
.accusation-replay[data-phase=result]{opacity:.68;transition:opacity .3s}
@keyframes accusationReplayEnter{from{opacity:0}to{opacity:1}}
@keyframes accusationReplayBlink{0%,100%{opacity:1}50%{opacity:.32}}
@keyframes accusationReplayDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes accusationReplayEvidence{0%,100%{opacity:1}50%{opacity:.24}}
@media(prefers-reduced-motion:reduce){.accusation-replay,.accusation-replay *{animation:none!important;transition:none!important}.accusation-replay-proof .replay-point{opacity:1}.accusation-replay-proof .replay-route{stroke-dashoffset:0}}
`;
const svgPoint=p=>(p.x+.5)+" "+(p.y+.5),percent=(p,axis)=>(p[axis]+.5)/(axis==="x"?9:10)*100;
function pathFor(route,hop=false){return hop&&route.length===3?"M"+svgPoint(route[0])+"Q"+(2*route[1].x-(route[0].x+route[2].x)/2+.5)+" "+(2*route[1].y-(route[0].y+route[2].y)/2+.5)+" "+svgPoint(route[2]):"M"+route.map(svgPoint).join("L");}
function boardGrid(){
 let s="";for(let y=0;y<10;y++)s+="M.5 "+(y+.5)+"H8.5";
 s+="M.5 .5V9.5M8.5 .5V9.5";for(let x=1;x<8;x++)s+="M"+(x+.5)+" .5V4.5M"+(x+.5)+" 5.5V9.5";
 return '<svg class="accusation-replay-grid" viewBox="0 0 9 10" preserveAspectRatio="none"><path d="'+s+'M3.5 .5L5.5 2.5M5.5 .5L3.5 2.5M3.5 7.5L5.5 9.5M5.5 7.5L3.5 9.5"/></svg>';
}
function pieceHTML(p,extra=""){
 return '<span class="accusation-replay-cell '+extra+'" data-replay-piece="'+p.id+'" style="left:'+percent(p,"x")+'%;top:'+percent(p,"y")+'%"><span class="piece '+p.side+' '+p.type+'"><span class="piece-label">'+GLYPHS[p.side]?.[p.type]+'</span></span></span>';
}
function proofHTML(p){
 let s='<svg class="accusation-replay-proof" viewBox="0 0 9 10" preserveAspectRatio="none">';
 for(const z of p.zones)s+='<rect class="replay-zone" data-zone="'+z.kind+'" x="'+z.x+'" y="'+z.y+'" width="'+z.w+'" height="'+z.h+'"/>';
 for(const g of p.guides)s+='<circle class="replay-guide" cx="'+(g.x+.5)+'" cy="'+(g.y+.5)+'" r=".17"/>';
 s+='<circle class="replay-origin" cx="'+(p.from.x+.5)+'" cy="'+(p.from.y+.5)+'" r=".46"/><path class="replay-route" pathLength="1" d="'+pathFor(p.route,p.hop)+'"/>';
 for(const r of p.rays)s+='<path class="replay-ray '+r.tone+'" data-proof-phase="'+r.phase+'" d="'+pathFor(r.route,r.route.length===3&&r.route[1].x!==r.from.x&&r.route[1].y!==r.from.y)+'"/>';
 for(const m of p.points){
  const x=m.x+.5,y=m.y+.5,wrong=m.tone==="bad"&&["blocker","screen","empty","vacated","destination"].includes(m.role),r=m.role==="empty"?.23:.46;
  s+='<g class="replay-point '+m.tone+'" data-evidence-role="'+m.role+'" data-proof-phase="'+m.phase+'"><circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'+(wrong?'<path d="M'+(x+.28)+' '+(y-.4)+'l.22 .22m0-.22l-.22 .22"/>':"")+'</g>';
 }
 return s+"</svg>";
}
function create({document:doc,api,action,ruleId,verdict,threats,sound=()=>{}}){
 const p=plan(action,ruleId,verdict,api,threats);if(!p)return null;
 if(!doc.querySelector("[data-accusation-replay-style]")){const style=doc.createElement("style");style.dataset.accusationReplayStyle="";style.textContent=CSS;doc.head.appendChild(style);}
 const win=doc.defaultView,media=win.matchMedia("(prefers-reduced-motion: reduce)"),element=doc.createElement("div");
 element.className="accusation-replay";element.dataset.testid="accusation-replay";element.dataset.tone=p.tone;element.dataset.mode=p.mode;element.dataset.phase="before";element.dataset.actionId=p.actionId||"";element.dataset.ruleId=ruleId;element.setAttribute("aria-hidden","true");
 const evidence=new Set(p.points.map(q=>q.pieceId).filter(Boolean));
 element.innerHTML=boardGrid()+p.before.filter(q=>q.alive&&q.id!==p.moving.id).map(q=>pieceHTML(q,(evidence.has(q.id)?"is-evidence ":"")+(q.id===p.capturedId?"replay-captured":""))).join("")+pieceHTML(p.moving,"replay-mover")+proofHTML(p);
 const mover=element.querySelector(".replay-mover"),timers=[],animations=[];let disposed=false;
 const later=(fn,time)=>timers.push(win.setTimeout(()=>{if(!disposed)fn();},time));
 const transform=q=>"translate("+(-50+(q.x-p.from.x)*100)+"%,"+(-50+(q.y-p.from.y)*100)+"%)";
 let motion=p.route;
 if(p.hop){const a=p.route[0],m=p.route[1],b=p.route[2],c={x:2*m.x-(a.x+b.x)/2,y:2*m.y-(a.y+b.y)/2};motion=[0,.25,.5,.75,1].map(t=>({x:(1-t)*(1-t)*a.x+2*(1-t)*t*c.x+t*t*b.x,y:(1-t)*(1-t)*a.y+2*(1-t)*t*c.y+t*t*b.y}));}
 if(!media.matches&&mover.animate)animations.push(mover.animate(motion.map(q=>({transform:transform(q)})),{duration:1050,delay:420,fill:"forwards",easing:"ease-in-out"}));
 else later(()=>mover.style.transform=transform(p.to),1000);
 later(()=>element.dataset.phase="moving",420);later(()=>{element.dataset.phase="after";sound("aiMove");},1470);
 return {element,plan:p,duration:DURATION,layout(rect){for(const [key,value]of Object.entries({"--replay-left":rect.left,"--replay-top":rect.top,"--replay-width":rect.width,"--replay-height":rect.height}))element.style.setProperty(key,value+"px");},result(){element.dataset.phase="result";},destroy(){if(disposed)return;disposed=true;timers.forEach(t=>win.clearTimeout(t));animations.forEach(a=>a.cancel());element.remove();}};
}
root.ChessAccusationReplay=Object.freeze({create,plan,duration:DURATION});
})(typeof window!=="undefined"?window:globalThis);
