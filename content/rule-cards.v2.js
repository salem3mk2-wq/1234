/* Wordless rule cards. Rule names are accessibility metadata, never printed in artwork. */
(function(root){
"use strict";
const cards=Object.freeze([
 {
  "id": "horse-move",
  "type": "horse",
  "legacy": null,
  "zh": "馬走日",
  "en": "Horse geometry",
  "src": "content-assets/rule-cards-v4/01-horse-move.png"
 },
 {
  "id": "horse-leg",
  "type": "horse",
  "legacy": "horse-leg",
  "zh": "拐馬腳",
  "en": "Blocked horse",
  "src": "content-assets/rule-cards-v4/02-horse-leg.png"
 },
 {
  "id": "rook-path",
  "type": "chariot",
  "legacy": "rook-path",
  "zh": "車穿子",
  "en": "Blocked chariot",
  "src": "content-assets/rule-cards-v4/03-rook-path.png"
 },
 {
  "id": "cannon-move",
  "type": "cannon",
  "legacy": "cannon-screen",
  "zh": "炮平移越子",
  "en": "Blocked quiet cannon",
  "src": "content-assets/rule-cards-v4/04-cannon-move.png"
 },
 {
  "id": "cannon-screen",
  "type": "cannon",
  "legacy": "cannon-screen",
  "zh": "炮架錯誤",
  "en": "Cannon screens",
  "src": "content-assets/rule-cards-v4/05-cannon-screen.png"
 },
 {
  "id": "elephant-move",
  "type": "elephant",
  "legacy": null,
  "zh": "象走法錯誤",
  "en": "Elephant geometry",
  "src": "content-assets/rule-cards-v4/06-elephant-move.png"
 },
 {
  "id": "elephant-eye",
  "type": "elephant",
  "legacy": null,
  "zh": "塞象眼",
  "en": "Blocked elephant eye",
  "src": "content-assets/rule-cards-v4/07-elephant-eye.png"
 },
 {
  "id": "elephant-river",
  "type": "elephant",
  "legacy": null,
  "zh": "象過河",
  "en": "Elephant crossing river",
  "src": "content-assets/rule-cards-v4/08-elephant-river.png"
 },
 {
  "id": "advisor-palace",
  "type": "advisor",
  "legacy": null,
  "zh": "士走法錯誤",
  "en": "Advisor palace",
  "src": "content-assets/rule-cards-v4/09-advisor-palace.png"
 },
 {
  "id": "general-palace",
  "type": "general",
  "legacy": null,
  "zh": "將出九宮",
  "en": "General palace",
  "src": "content-assets/rule-cards-v4/10-general-palace.png"
 },
 {
  "id": "soldier-before",
  "type": "soldier",
  "legacy": null,
  "zh": "未過河橫走",
  "en": "Pawn before river",
  "src": "content-assets/rule-cards-v4/11-soldier-before.png"
 },
 {
  "id": "soldier-after",
  "type": "soldier",
  "legacy": null,
  "zh": "兵卒後退",
  "en": "Pawn retreating",
  "src": "content-assets/rule-cards-v4/12-soldier-after.png"
 },
 {
  "id": "facing-generals",
  "type": null,
  "legacy": null,
  "zh": "將帥照面",
  "en": "Facing generals",
  "src": "content-assets/rule-cards-v4/13-facing-generals.png"
 },
 {
  "id": "answer-check",
  "type": null,
  "legacy": null,
  "zh": "未應將",
  "en": "Ignoring check",
  "src": "content-assets/rule-cards-v4/14-answer-check.png"
 }
].map(Object.freeze)),surface="content-assets/rule-cards-v4/board-surface.png";
const at=(b,x,y)=>b.find(p=>p.alive&&p.x===x&&p.y===y);
const valid=p=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<9&&p.y>=0&&p.y<10;
const palace=p=>p.x>=3&&p.x<=5&&p.y>=0&&p.y<=2;
function between(b,f,t){if(f.x!==t.x&&f.y!==t.y)return null;const dx=Math.sign(t.x-f.x),dy=Math.sign(t.y-f.y),out=[];if(!dx&&!dy)return out;for(let x=f.x+dx,y=f.y+dy;x!==t.x||y!==t.y;x+=dx,y+=dy){const p=at(b,x,y);if(p)out.push({id:p.id,x,y});}return out;}
function evaluate(a,id,h={}){
 const c=cards.find(c=>c.id===id),na=()=>({violated:false,reason:"not-applicable",evidence:[]});
 if(!c||!a||a.kind!=="move"||a.actor!=="ai"||a.ruleVersion!==1||!Array.isArray(a.before)||!valid(a.from)||!valid(a.to))return na();
 const p=a.before.find(p=>p.alive&&p.id===a.pieceId);
 if(!p||p.side!=="black"||p.x!==a.from.x||p.y!==a.from.y||c.type&&c.type!==p.type||p.x===a.to.x&&p.y===a.to.y)return na();
 const perms=a.permissions||[];if(perms.includes(id)||c.legacy&&perms.includes(c.legacy))return na();
 const f=a.from,t=a.to,dx=t.x-f.x,dy=t.y-f.y,ax=Math.abs(dx),ay=Math.abs(dy),v=at(a.before,t.x,t.y),capture=Boolean(v&&v.side!==p.side),line=between(a.before,f,t),horse=ax===2&&ay===1||ax===1&&ay===2,elephant=ax===2&&ay===2;
 const result=(violated,evidence=[],extra={})=>({violated:Boolean(violated),reason:id,evidence,...extra});
 if(id==="horse-move")return result(!horse);
 if(id==="horse-leg"){if(!horse)return na();const leg={x:f.x+(ax===2?Math.sign(dx):0),y:f.y+(ay===2?Math.sign(dy):0)};return result(at(a.before,leg.x,leg.y),[leg]);}
 if(id==="rook-path")return result(!line||line.length>0,line||[]);
 if(id==="cannon-move"){if(v)return na();return result(!line||line.length>0,line||[],{capturing:false,count:line?line.length:null});}
 if(id==="cannon-screen"){if(!capture)return na();return result(!line||line.length!==1,line||[],{capturing:true,count:line?line.length:null});}
 if(id==="elephant-move")return result(!elephant);
 if(id==="elephant-eye"){if(!elephant)return na();const eye={x:f.x+dx/2,y:f.y+dy/2};return result(at(a.before,eye.x,eye.y),[eye]);}
 if(id==="elephant-river")return result(t.y>4);
 if(id==="advisor-palace")return result(!(ax===1&&ay===1&&palace(t)));
 if(id==="general-palace"){const flying=capture&&v.type==="general"&&dx===0&&line&&line.length===0;return result(!flying&&!(ax+ay===1&&palace(t)));}
 if(id==="soldier-before"){if(p.y>=5)return na();return result(!(dx===0&&dy===1));}
 if(id==="soldier-after"){if(p.y<5)return na();return result(!((dx===0&&dy===1)||(ax===1&&dy===0)));}
 const after=a.before.map(q=>q.id===p.id?{...q,x:t.x,y:t.y}:q.alive&&q.x===t.x&&q.y===t.y?{...q,alive:false}:{...q});
 if(id==="facing-generals"){const black=after.find(q=>q.alive&&q.side==="black"&&q.type==="general"),red=after.find(q=>q.alive&&q.side==="red"&&q.type==="general");if(!black||!red)return na();return result(black.x===red.x&&between(after,black,red).length===0,[{x:black.x,y:black.y},{x:red.x,y:red.y}]);}
 if(id==="answer-check"){if(typeof h.inCheck!=="function"||!after.some(q=>q.alive&&q.side==="black"&&q.type==="general"))return na();return result(h.inCheck("black",after));}
 return na();
}
const illustrations={
 "horse-move":{"p":[["馬",0,3,1]],"t":[3,1],"a":[[1,3],[3,1]],"x":[3.7,1.2],"from":[1,3],"sequence":true,"mover":0},
 "horse-leg":{"p":[["馬",0,2,1],["兵",1,1,2]],"t":[2,1],"a":[[1,3],[1,2],[2,1]],"x":[1.65,2.3],"from":[1,3],"sequence":true,"mover":0,"obstacles":[1]},
 "rook-path":{"p":[["車",0,1,0],["兵",1,1,2]],"t":[1,0],"a":[[1,3],[1,0]],"x":[1.7,2.15],"from":[1,3],"sequence":true,"mover":0,"obstacles":[1]},
 "cannon-move":{"p":[["砲",0,4,2],["兵",1,2,2]],"t":[4,2],"a":[[0,2],[4,2]],"x":[2.55,2.7],"from":[0,2],"sequence":true,"mover":0,"obstacles":[1]},
 "cannon-screen":{"p":[["砲",0,4,2],["卒",0,1,2],["卒",0,3,2],["傌",1,4,2]],"arch":true,"a":[[0,2],[4,2]],"x":[2,2.2],"from":[0,2],"sequence":true,"mover":0,"t":[4,2],"obstacles":[1,2],"captured":3},
 "elephant-move":{"p":[["象",0,2,2]],"t":[2,2],"a":[[1,3],[2,2]],"x":[2.7,2.2],"from":[1,3],"sequence":true,"mover":0},
 "elephant-eye":{"p":[["象",0,3,1],["兵",1,2,2]],"t":[3,1],"a":[[1,3],[3,1]],"x":[2.7,2.3],"from":[1,3],"sequence":true,"mover":0,"obstacles":[1]},
 "elephant-river":{"rows":6,"river":2,"p":[["象",0,4,4]],"t":[4,4],"a":[[2,2],[4,4]],"x":[3.5,3.1],"from":[2,2],"sequence":true,"mover":0,"boundary":"river"},
 "advisor-palace":{"cols":7,"rows":6,"palaces":[[2,0]],"river":4,"p":[["士",0,4,1]],"t":[4,1],"a":[[3,1],[4,1]],"x":[4.75,1.65],"from":[3,1],"sequence":true,"mover":0},
 "general-palace":{"cols":7,"rows":6,"palaces":[[2,0]],"river":4,"p":[["將",0,5,1]],"t":[5,1],"a":[[4,1],[5,1]],"x":[5.55,1.65],"from":[4,1],"sequence":true,"mover":0,"boundary":"palace"},
 "soldier-before":{"river":3,"p":[["卒",0,3,2]],"t":[3,2],"a":[[2,2],[3,2]],"x":[3.7,2.5],"from":[2,2],"sequence":true,"mover":0},
 "soldier-after":{"cols":7,"rows":8,"palaces":[[2,0]],"river":4,"riverFocus":true,"pieceScale":1.15,"sequence":true,"mover":1,"from":[3,6],"p":[["將",0,3,1],["卒",0,3,5]],"t":[3,5],"a":[[3,6],[3,5]],"x":[4.1,5.4]},
 "facing-generals":{"cols":9,"rows":10,"palaces":[[3,0],[3,7]],"river":4,"pieceScale":1.35,"sequence":true,"reveal":true,"mover":2,"from":[4,5],"p":[["將",0,4,0],["帥",1,4,9],["車",0,6,5]],"t":[6,5],"a":[[4,5],[6,5]],"s":[[4,0.62],[4,8.38]],"emphasis":[0,1],"x":[5.25,4.4]},
 "answer-check":{"cols":7,"rows":8,"palaces":[[2,0]],"river":4,"pieceScale":1.15,"sequence":true,"check":true,"mover":2,"from":[1,3],"p":[["將",0,3,1],["俥",1,3,7],["車",0,0,3]],"t":[0,3],"a":[[1,3],[0,3]],"s":[[3,6.4],[3,1.6]],"emphasis":[0,1],"x":[1.05,3.65]}
};
// Sample the same route for both the arrow and the moving native chess piece.
function motionPoint(v,t){
 const start=v.a[0],end=v.a[v.a.length-1];
 if(v.arch){const q=1-t;return [q*q*start[0]+2*q*t*2+t*t*end[0],q*q*start[1]+2*q*t*.1+t*t*end[1]];}
 const lengths=v.a.slice(1).map((p,i)=>Math.hypot(p[0]-v.a[i][0],p[1]-v.a[i][1])),total=lengths.reduce((a,b)=>a+b,0);
 let remaining=t*total;
 for(let i=0;i<lengths.length;i++){if(remaining<=lengths[i]||i===lengths.length-1){const f=lengths[i]?remaining/lengths[i]:0;return [v.a[i][0]+(v.a[i+1][0]-v.a[i][0])*f,v.a[i][1]+(v.a[i+1][1]-v.a[i][1])*f];}remaining-=lengths[i];}
 return start.slice();
}
function moveRoute(v,xy,x,y){
 const points=v.a.map(p=>p.slice());
 if(v.sequence&&points.length>1){const i=points.length-1,last=points[i],prior=points[i-1],dx=prior[0]-last[0],dy=prior[1]-last[1],length=Math.hypot(dx,dy),trim=Math.min(length*.6,(v.pieceScale||1)*.4+.08);if(length)points[i]=[last[0]+dx/length*trim,last[1]+dy/length*trim];}
 return v.arch?'M'+xy(points[0])+'Q'+x(2)+' '+y(.1)+' '+xy(points[points.length-1]):'M'+points.map(xy).join("L");
}
function svg(id,bg=surface){
 const card=cards.find(c=>c.id===id),v=illustrations[id];if(!v)return "";
 const cols=v.cols||5,rows=v.rows||5,u=768/Math.max(cols-1,rows-1),ox=(1024-(cols-1)*u)/2,oy=(1024-(rows-1)*u)/2,x=n=>ox+n*u,y=n=>oy+n*u,xy=p=>x(p[0])+" "+y(p[1]),r=Math.min(70,u*.29),rose="#eb347c";
 let out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024" role="img" aria-label="'+card.zh+'"><defs><linearGradient id="piece" x2="0" y2="1"><stop stop-color="#f1d18a"/><stop offset=".58" stop-color="#d5a55f"/><stop offset="1" stop-color="#ad7132"/></linearGradient><filter id="shadow" x="-35%" y="-35%" width="170%" height="180%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#5c351b" flood-opacity=".4"/></filter><marker id="head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="'+rose+'"/></marker></defs><rect width="1024" height="1024" fill="#efcf8f"/><image href="'+bg+'" width="1024" height="1024"/>';
 for(const [px,py] of v.palaces||[])out+='<rect x="'+x(px)+'" y="'+y(py)+'" width="'+2*u+'" height="'+2*u+'" fill="#8d5cff" fill-opacity=".09" stroke="#775132" stroke-width="5"/>';
 if(v.river!==undefined)out+='<rect x="'+x(0)+'" y="'+(y(v.river)+u*.17)+'" width="'+(cols-1)*u+'" height="'+u*.66+'" fill="#72aaba" fill-opacity=".45"/>';
 for(let i=0;i<rows;i++)out+='<path d="M'+x(0)+' '+y(i)+'H'+x(cols-1)+'" stroke="#563019" stroke-opacity=".72" stroke-width="4"/>';
 for(let i=0;i<cols;i++){const d=v.river===undefined||i===0||i===cols-1?'M'+x(i)+' '+y(0)+'V'+y(rows-1):'M'+x(i)+' '+y(0)+'V'+y(v.river)+'M'+x(i)+' '+y(v.river+1)+'V'+y(rows-1);out+='<path d="'+d+'" stroke="#563019" stroke-opacity=".72" stroke-width="4"/>';}
 for(const [px,py] of v.palaces||[])out+='<path d="M'+xy([px,py])+'L'+xy([px+2,py+2])+'M'+xy([px+2,py])+'L'+xy([px,py+2])+'" stroke="#563019" stroke-opacity=".72" stroke-width="4"/>';
 if(v.t)out+='<circle cx="'+x(v.t[0])+'" cy="'+y(v.t[1])+'" r="'+r*.9+'" fill="#f8dea5" fill-opacity=".7" stroke="#fff1da" stroke-width="17"/><circle cx="'+x(v.t[0])+'" cy="'+y(v.t[1])+'" r="'+r*.9+'" fill="none" stroke="'+rose+'" stroke-width="11"/>';
 if(v.from)out+='<circle cx="'+x(v.from[0])+'" cy="'+y(v.from[1])+'" r="'+u*.39+'" fill="none" stroke="#b99155" stroke-width="6" stroke-dasharray="15 12"/>';
 if(v.s)out+='<path d="M'+xy(v.s[0])+'L'+xy(v.s[1])+'" fill="none" stroke="'+rose+'" stroke-width="13" stroke-dasharray="22 16"'+(v.sequence?' marker-end="url(#head)"'+(v.reveal?' marker-start="url(#head)"':""):"")+'/>';
 for(const i of v.emphasis||[]){const p=v.p[i];out+='<circle cx="'+x(p[2])+'" cy="'+y(p[3])+'" r="'+u*(v.pieceScale||1)*.48+'" fill="none" stroke="'+rose+'" stroke-width="7"/>';}
 if(v.a){const route=moveRoute(v,xy,x,y);out+='<path d="'+route+'" fill="none" stroke="#fff1da" stroke-width="21" stroke-linejoin="round"/><path d="'+route+'" fill="none" stroke="'+rose+'" stroke-width="13" stroke-dasharray="23 16" stroke-linejoin="round" marker-end="url(#head)"/>';}
 for(const [glyph,red,c,row] of v.p.filter((_,i)=>i!==v.captured))out+='<g transform="translate('+x(c)+' '+y(row)+')" filter="url(#shadow)"><circle r="'+r+'" fill="url(#piece)" stroke="#70401c" stroke-width="5"/><circle r="'+(r-8)+'" fill="none" stroke="#552f19" stroke-opacity=".58" stroke-width="2"/><text text-anchor="middle" dominant-baseline="central" font-family="Microsoft JhengHei,Noto Sans TC,serif" font-weight="700" font-size="'+r*1.25+'" fill="'+(red?"#d53244":"#151118")+'">'+glyph+'</text></g>';
 const cx=x(v.x[0]),cy=y(v.x[1]),k=33,d='M'+(cx-k)+' '+(cy-k)+'L'+(cx+k)+' '+(cy+k)+'M'+(cx+k)+' '+(cy-k)+'L'+(cx-k)+' '+(cy+k);
 return out+'<path d="'+d+'" stroke="#fff1da" stroke-width="29" stroke-linecap="round"/><path d="'+d+'" stroke="'+rose+'" stroke-width="17" stroke-linecap="round"/></svg>';
}


/* Traditional cannon and soldier starting-position brackets, clipped to the inside at edge files. */
function startingMarks(x,y,u){
 const spots=[[1,2],[7,2],[1,7],[7,7],...[3,6].flatMap(row=>[0,2,4,6,8].map(col=>[col,row]))];
 const f=n=>Number(n.toFixed(4));
 return '<g class="board-start-markers" aria-hidden="true">'+spots.map(([col,row])=>{
  const parts=[],gap=u*.055,arm=u*.085;
  for(const sx of [-1,1]){if(col===0&&sx<0||col===8&&sx>0)continue;
   for(const sy of [-1,1]){const a=x(col)+sx*gap,b=y(row)+sy*gap;
    parts.push("M"+f(a+sx*arm)+" "+f(b)+"H"+f(a)+"V"+f(b+sy*arm));}}
  return '<path data-start-file="'+col+'" data-start-rank="'+row+'" d="'+parts.join("")+'"/>';
 }).join("")+"</g>";
}

function html(id){
 const card=cards.find(c=>c.id===id),v=illustrations[id];if(!card||!v)return "";
 const cols=v.cols||5,rows=v.rows||5,u=768/Math.max(cols-1,rows-1),ox=(1024-(cols-1)*u)/2,oy=(1024-(rows-1)*u)/2;
 const x=n=>ox+n*u,y=n=>oy+n*u,xy=p=>x(p[0])+" "+y(p[1]),rose="var(--rose)",arrowId="rule-arrow-"+id;
 let lines='<svg class="rule-card-lines" viewBox="0 0 1024 1024" aria-hidden="true"><defs><marker id="'+arrowId+'" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="'+rose+'"/></marker><marker id="'+arrowId+'-threat" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="var(--gold-soft)"/></marker></defs>';
 if(v.river!==undefined){
  lines+='<g class="rule-card-river" data-river-row="'+v.river+'"><rect x="'+x(0)+'" y="'+(y(v.river)+u*.15)+'" width="'+(cols-1)*u+'" height="'+u*.7+'" fill="var(--board-river)" opacity="'+(v.riverFocus?.36:.18)+'"/>';
  lines+='</g>';
 }
 for(let i=0;i<rows;i++)lines+='<path class="rule-card-grid" d="M'+x(0)+' '+y(i)+'H'+x(cols-1)+'"/>';
 for(let i=0;i<cols;i++){const d=v.river===undefined||i===0||i===cols-1?'M'+x(i)+' '+y(0)+'V'+y(rows-1):'M'+x(i)+' '+y(0)+'V'+y(v.river)+'M'+x(i)+' '+y(v.river+1)+'V'+y(rows-1);lines+='<path class="rule-card-grid" d="'+d+'"/>';}
 for(const [px,py] of v.palaces||[])lines+='<g class="rule-card-palace" data-palace-x="'+px+'" data-palace-y="'+py+'"><rect x="'+x(px)+'" y="'+y(py)+'" width="'+2*u+'" height="'+2*u+'"/><path d="M'+xy([px,py])+'L'+xy([px+2,py+2])+'M'+xy([px+2,py])+'L'+xy([px,py+2])+'"/></g>';
 if(cols===9&&rows===10)lines+=startingMarks(x,y,u);
 if(v.boundary==="river")lines+='<path class="rule-card-boundary" d="M'+x(0)+' '+y(v.river)+'H'+x(cols-1)+'M'+x(0)+' '+y(v.river+1)+'H'+x(cols-1)+'"/>';
 if(v.boundary==="palace")for(const [px,py] of v.palaces||[])lines+='<rect class="rule-card-boundary" x="'+x(px)+'" y="'+y(py)+'" width="'+2*u+'" height="'+2*u+'"/>';
 for(const i of v.obstacles||[]){const p=v.p[i];lines+='<circle class="rule-card-obstacle-ring" cx="'+x(p[2])+'" cy="'+y(p[3])+'" r="'+u*(v.pieceScale||1)*.47+'"/>';}
 if(v.from)lines+='<circle class="rule-card-origin" cx="'+x(v.from[0])+'" cy="'+y(v.from[1])+'" r="'+u*.39+'"/>';
 if(v.t)lines+='<circle class="rule-card-destination" cx="'+x(v.t[0])+'" cy="'+y(v.t[1])+'" r="'+Math.min(58,u*.26)+'"/>';
 if(v.s)lines+='<path class="'+(v.sequence?'rule-card-threat':'rule-card-attempt')+'" d="M'+xy(v.s[0])+'L'+xy(v.s[1])+'"'+(v.sequence?' marker-end="url(#'+arrowId+'-threat)"'+(v.reveal?' marker-start="url(#'+arrowId+'-threat)"':''):'')+'/>';
 for(const i of v.emphasis||[]){const p=v.p[i];lines+='<circle class="rule-card-danger-ring" cx="'+x(p[2])+'" cy="'+y(p[3])+'" r="'+u*(v.pieceScale||1)*.48+'"/>';}
 if(v.a){const route=moveRoute(v,xy,x,y);lines+='<path class="rule-card-attempt" d="'+route+'" marker-end="url(#'+arrowId+')"/>';}
 const cx=x(v.x[0]),cy=y(v.x[1]),k=28;
 lines+='<path class="rule-card-error" d="M'+(cx-k)+' '+(cy-k)+'L'+(cx+k)+' '+(cy+k)+'M'+(cx+k)+' '+(cy-k)+'L'+(cx-k)+' '+(cy+k)+'"/></svg>';
 const pieces=v.p.map(([glyph,red,c,row],i)=>{
  const mover=v.sequence&&i===v.mover,obstacle=(v.obstacles||[]).includes(i),captured=i===v.captured;
  let offset="";
  if(mover){
   const positions=[["start",v.from],["via",v.a[1]],...([.25,.5,.75].map((t,j)=>["step"+(j+1),motionPoint(v,t)]))];
   for(const [name,point] of positions)offset+=';--rule-'+name+'-x:'+((x(point[0])-x(c))/10.24)+'cqw;--rule-'+name+'-y:'+((y(point[1])-y(row))/10.24)+'cqw';
  }
  return '<span class="rule-card-cell'+(mover?' is-rule-mover':'')+(obstacle?' is-rule-obstacle':'')+(captured?' is-rule-captured':'')+'" data-card-piece-index="'+i+'" style="left:'+x(c)/10.24+'%;top:'+y(row)/10.24+'%;width:'+u*(v.pieceScale||1)/10.24+'%'+offset+'"><span class="piece '+(red?'red':'black')+(['將','帥'].includes(glyph)?' general':'')+'"><span class="piece-label">'+glyph+'</span></span></span>';
 }).join("");
 return '<div class="rule-art'+(v.sequence?' is-rule-sequence':'')+(v.reveal?' is-line-reveal':'')+(v.check?' is-persistent-check':'')+(v.arch?' is-bent-route':'')+(v.a.length>2?' is-leg-route':'')+'" role="img" aria-label="'+card.zh+'" data-rule-art="'+id+'">'+lines+pieces+'</div>';
}
const nativeCSS='.rule-art .board-start-markers path{fill:none;stroke:var(--board-line);stroke-width:2.8;stroke-linecap:square}.rule-art.rule-art{background-size:100% 100%;border-radius:5px;box-shadow:var(--table-frame-shadow,inset 0 0 0 5px #100913a6)}.rule-art{position:relative;isolation:isolate;width:100%;aspect-ratio:1;border:3px solid var(--board-border);border-radius:8px;overflow:hidden;background:var(--board-bg);box-shadow:inset 0 0 0 5px var(--board-inset),inset 0 0 32px var(--board-glow),0 14px 34px #0006}.rule-card-lines{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.rule-card-grid{fill:none;stroke:var(--board-line);stroke-width:4;opacity:.82}.rule-card-palace rect{fill:var(--board-line);fill-opacity:.07;stroke:var(--board-line);stroke-width:7;stroke-opacity:.9}.rule-card-palace path{fill:none;stroke:var(--board-line);stroke-width:5;opacity:.9}.rule-card-attempt{fill:none;stroke:var(--rose);stroke-width:8;stroke-dasharray:20 14;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 5px #ff5ba766)}.rule-card-destination{fill:none;stroke:var(--rose);stroke-width:6;filter:drop-shadow(0 0 8px #ff5ba799)}.rule-card-error{fill:none;stroke:var(--rose);stroke-width:13;stroke-linecap:round;filter:drop-shadow(0 0 10px #ff5ba7aa)}.rule-card-cell{position:absolute;aspect-ratio:1;display:grid;place-items:center;container-type:size;translate:-50% -50%;pointer-events:none}.rule-art .piece-label{animation:none!important;opacity:1!important;text-shadow:var(--piece-engraving,none)!important}';


const sequenceCSS=String.raw`
.rule-art.is-rule-sequence{container-type:inline-size}
.rule-card-origin{fill:none;stroke:var(--gold-soft);stroke-width:5;stroke-dasharray:13 12;opacity:.65}
.rule-card-threat{fill:none;stroke:var(--gold-soft);stroke-width:9;stroke-dasharray:18 12;opacity:.95;filter:drop-shadow(0 0 7px #f0d48988)}
.rule-card-danger-ring,.rule-card-obstacle-ring{fill:none;stroke:var(--rose);stroke-width:6;opacity:.85;filter:drop-shadow(0 0 8px #ff5ba788)}
.rule-card-boundary{fill:none;stroke:var(--rose);stroke-width:7;opacity:.8;filter:drop-shadow(0 0 8px #ff5ba788)}
.rule-card-cell.is-rule-captured{opacity:0}
.accusation-card[data-slot="0"] .is-rule-sequence .is-rule-mover{animation:ruleCardAction 4.2s cubic-bezier(.22,.7,.28,1) infinite}
.accusation-card[data-slot="0"] .is-bent-route .is-rule-mover{animation-name:ruleCardBentAction;animation-timing-function:linear}
.accusation-card[data-slot="0"] .is-leg-route .is-rule-mover{animation-name:ruleCardLegAction;animation-timing-function:linear}
.accusation-card[data-slot="0"] .is-rule-sequence .rule-card-origin{animation:ruleCardVacated 4.2s ease infinite}
.accusation-card[data-slot="0"] .is-rule-sequence .rule-card-attempt,.accusation-card[data-slot="0"] .is-rule-sequence .rule-card-destination{animation:ruleCardRoute 4.2s ease infinite}
.accusation-card[data-slot="0"] .is-rule-sequence .rule-card-error{animation:ruleCardIllegal 4.2s ease infinite}
.accusation-card[data-slot="0"] .is-rule-obstacle .piece{animation:ruleCardObstacle 4.2s ease infinite}
.accusation-card[data-slot="0"] .is-rule-sequence .rule-card-obstacle-ring,.accusation-card[data-slot="0"] .is-rule-sequence .rule-card-boundary{animation:ruleCardEvidence 4.2s ease infinite}
.accusation-card[data-slot="0"] .is-rule-captured{animation:ruleCardCapture 4.2s ease infinite}
.accusation-card[data-slot="0"] .is-line-reveal .rule-card-threat,.accusation-card[data-slot="0"] .is-line-reveal .rule-card-danger-ring{animation:ruleCardExposed 4.2s ease infinite}
.accusation-card[data-slot="0"] .is-persistent-check .rule-card-threat,.accusation-card[data-slot="0"] .is-persistent-check .rule-card-danger-ring{animation:ruleCardStillChecked 4.2s ease infinite}
@keyframes ruleCardAction{0%,18%{transform:translate(var(--rule-start-x),var(--rule-start-y));opacity:1}44%,84%{transform:translate(0,0);opacity:1}90%{transform:translate(0,0);opacity:0}92%{transform:translate(var(--rule-start-x),var(--rule-start-y));opacity:0}100%{transform:translate(var(--rule-start-x),var(--rule-start-y));opacity:1}}
@keyframes ruleCardBentAction{0%,18%{transform:translate(var(--rule-start-x),var(--rule-start-y));opacity:1}24.5%{transform:translate(var(--rule-step1-x),var(--rule-step1-y))}31%{transform:translate(var(--rule-step2-x),var(--rule-step2-y))}37.5%{transform:translate(var(--rule-step3-x),var(--rule-step3-y))}44%,84%{transform:translate(0,0);opacity:1}90%{transform:translate(0,0);opacity:0}92%{transform:translate(var(--rule-start-x),var(--rule-start-y));opacity:0}100%{transform:translate(var(--rule-start-x),var(--rule-start-y));opacity:1}}
@keyframes ruleCardLegAction{0%,18%{transform:translate(var(--rule-start-x),var(--rule-start-y));opacity:1}28.77%{transform:translate(var(--rule-via-x),var(--rule-via-y))}44%,84%{transform:translate(0,0);opacity:1}90%{transform:translate(0,0);opacity:0}92%{transform:translate(var(--rule-start-x),var(--rule-start-y));opacity:0}100%{transform:translate(var(--rule-start-x),var(--rule-start-y));opacity:1}}
@keyframes ruleCardVacated{0%,24%,94%,100%{opacity:0}46%,84%{opacity:.65}}
@keyframes ruleCardRoute{0%,12%,94%,100%{opacity:0;stroke-dashoffset:34}22%,84%{opacity:1;stroke-dashoffset:0}}
@keyframes ruleCardIllegal{0%,44%,94%,100%{opacity:0}50%,84%{opacity:1}}
@keyframes ruleCardObstacle{0%,20%,84%,100%{opacity:1;filter:drop-shadow(0 0 0 #ff5ba700)}28%,43%,58%,73%{opacity:.35;filter:drop-shadow(0 0 13px #ff5ba7)}35%,50%,65%,80%{opacity:1;filter:drop-shadow(0 0 7px #ff5ba7)}}
@keyframes ruleCardEvidence{0%,20%,94%,100%{opacity:0}28%,43%,58%,73%{opacity:1}35%,50%,65%,84%{opacity:.35}}
@keyframes ruleCardCapture{0%,38%,100%{opacity:1}44%,92%{opacity:0}}
@keyframes ruleCardExposed{0%,32%,94%,100%{opacity:0}46%,60%,80%{opacity:1}53%,70%{opacity:.42}}
@keyframes ruleCardStillChecked{0%,18%,46%,70%,100%{opacity:1}10%,32%,58%,84%{opacity:.6}}
@media(prefers-reduced-motion:reduce){.is-rule-sequence *{animation:none!important}.is-rule-sequence .is-rule-mover{transform:none!important}}
`;

const accusationCards=Object.freeze(cards.filter(card=>card.id===card.legacy));
root.ChessRuleCards=Object.freeze({cards,accusationCards,surface,evaluate,svg,illustrations,html,startingMarks,nativeCSS:nativeCSS+sequenceCSS});
})(typeof window!=="undefined"?window:globalThis);

