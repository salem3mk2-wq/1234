(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.ChessPortraitClock=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 // Restoring the centered board from .8 to 1 moves its right edge 38px.
 const TABLE_PLACEMENT=Object.freeze({x:-197,y:0,scale:.75});
 const PRESS_CALIBRATION_PENDING=false;
 function createController(options={}){
  const doc=options.document,win=doc.defaultView,source=doc.querySelector('[data-testid="hostess-table-layer"]'),scene=doc.querySelector('[data-testid="hostess-scene"]'),portrait=scene.parentElement,model=win.ChessPortraitBoard3D,isEnabled=options.isEnabled||(()=>true),originalVisibility=source.style.visibility;
  // Keep the original PSD timer as its own layer. Its part beyond x=1000 must
  // follow the same portrait camera instead of being cut at the central art edge.
  const clean=doc.createElement('img');clean.className=source.className+' portrait-clean-table';clean.alt='';clean.setAttribute('aria-hidden','true');clean.hidden=true;source.after(clean);
  const art=doc.createElement('img');
  const host=doc.createElement('div');host.className='portrait-clock-projection';host.setAttribute('data-testid','portrait-clock');host.setAttribute('aria-hidden','true');host.inert=true;host.hidden=true;host.style.cssText='position:absolute;inset:0;z-index:4;pointer-events:none;overflow:hidden;';
  const wing=doc.createElement('div');wing.className='portrait-clock-wing';wing.setAttribute('data-testid','portrait-clock-wing');wing.setAttribute('aria-hidden','true');wing.inert=true;wing.hidden=true;wing.style.cssText='position:absolute;top:0;z-index:5;pointer-events:none;overflow:hidden;';
  function makeCanvas(width){const c=doc.createElement('canvas');c.width=width;c.height=832;c.style.cssText='position:absolute;left:0;top:0;width:'+width+'px;height:832px;transform-origin:0 0;pointer-events:none;';return c;}
  const canvas=makeCanvas(1000),extension=makeCanvas(364);host.appendChild(canvas);wing.appendChild(extension);scene.appendChild(host);portrait.appendChild(wing);
  const renderer=model.createClockRenderer({document:doc,artwork:art}),press=win.ChessPortraitPress?.createController({document:doc,scene});
  let loaded=source.naturalWidth>0,cleanReady=false,artReady=false,destroyed=false,key='',last=null,rendered=null,frames=0,fitKey='';
  function fit(){const css=win.getComputedStyle?.(host),w=parseFloat(css?.width)||host.clientWidth,h=parseFloat(css?.height)||host.clientHeight,next=w+':'+h;if(!w||!h||next===fitKey)return;fitKey=next;const scale=Math.max(w/1000,h/832),x=(w-1000*scale)*.5,y=(h-832*scale)*.4;canvas.style.transform='matrix('+[scale,0,0,scale,x,y].join(',')+')';wing.style.left=(x+1000*scale)+'px';wing.style.width=(364*scale)+'px';wing.style.height=h+'px';extension.style.transform='matrix('+[scale,0,0,scale,0,y].join(',')+')';}
  // The calibrated PSD meets this fixed clock beside the full-size board.
  // Cash never moves the clock away from that authored contact.
  function placement(){const pot=doc.querySelector('[data-testid="wager-active-pot"]'),stack=pot?.querySelector?.('.wager-active-pot-notes'),hasWager=Boolean(pot&&!pot.hidden&&Number(pot.dataset?.potAmount)>0),layers=hasWager?Math.max(1,Math.min(12,Number(stack?.dataset?.billCount)||1)):0;return{...TABLE_PLACEMENT,onWager:hasWager,layers};}
  function sync(snapshot){if(destroyed)return;last=snapshot;const enabled=isEnabled()&&loaded&&cleanReady&&artReady;host.hidden=wing.hidden=clean.hidden=!enabled;source.style.visibility=enabled?'hidden':originalVisibility;if(!enabled){press?.disable();return;}if(!snapshot)return;
   const state={...snapshot,placement:placement(),reducedMotion:win.matchMedia('(prefers-reduced-motion: reduce)').matches},next=JSON.stringify([state.redText,state.blackText,state.activeSide,state.pausedReason,state.enabled,state.reducedMotion,state.placement]);if(next!==key){renderer.update(state);rendered=renderer.render(null,canvas);renderer.render({originX:1000},extension);key=next;frames++;}press?.sync();fit();
  }
  function onLoad(){loaded=true;sync(last);}function onError(){loaded=false;sync(last);}
  source.addEventListener('load',onLoad);source.addEventListener('error',onError);
  clean.onload=()=>{cleanReady=true;sync(last);};clean.onerror=()=>{cleanReady=false;sync(last);};art.onload=()=>{artReady=true;sync(last);};art.onerror=()=>{artReady=false;sync(last);};
  clean.src='content-assets/portrait-timer-v2/table-clean.webp';art.src='content-assets/portrait-timer-v6/timer-user.webp';
  const resize=new win.ResizeObserver(fit);resize.observe(host);
  // Watch only wager mutations, not the projection's own canvas/style updates.
  const moneyObserver=win.MutationObserver?new win.MutationObserver(()=>{observeMoney();sync(last);}):null;
  function observeMoney(){if(!moneyObserver)return;const pot=doc.querySelector('[data-testid="wager-active-pot"]');moneyObserver.disconnect();if(pot?.dataset)moneyObserver.observe(pot,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','data-pot-amount','data-bill-count']});else moneyObserver.observe(scene,{childList:true});}observeMoney();
  function snapshot(){return{ready:!destroyed&&loaded&&cleanReady&&artReady&&Boolean(rendered),visible:!destroyed&&!host.hidden,hasExtension:true,pressCalibrationPending:PRESS_CALIBRATION_PENDING,frames,...rendered,press:press?.snapshot()};}
  function destroy(){if(destroyed)return;destroyed=true;resize.disconnect();moneyObserver?.disconnect();press?.destroy();source.removeEventListener('load',onLoad);source.removeEventListener('error',onError);clean.onload=clean.onerror=art.onload=art.onerror=null;renderer.destroy();clean.remove();host.remove();wing.remove();source.style.visibility=originalVisibility;}
  return Object.freeze({sync,snapshot,destroy});
 }
 return Object.freeze({TABLE_PLACEMENT,PRESS_CALIBRATION_PENDING,createController});
});
