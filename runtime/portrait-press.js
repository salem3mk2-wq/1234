(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.ChessPortraitPress=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  // Native coordinates from the user's calibrated PSD, not the former pose.
  const CONTACT=Object.freeze([807,759]);
  const FINGER_POLYGON=Object.freeze([[772,674],[820,673],[821,713],[819,765],[801,766],[791,757],[778,711]].map(Object.freeze));
  function createController({document:doc,scene}){
    const source=doc.querySelector('[data-testid="hostess-ai-move-press-image"]');if(!source)return null;
    const win=doc.defaultView,host=doc.createElement('div'),canvas=doc.createElement('canvas');
    // Keep press.png as the complete, unchanged pose. Only copy its index finger
    // in front of the separate timer so the case cannot paint over her fingertip.
    host.className='hostess-ai-move-press-layer portrait-original-press-finger';host.dataset.testid='portrait-press-finger';host.setAttribute('aria-hidden','true');host.inert=true;host.hidden=true;
    host.style.cssText='position:absolute;inset:0;z-index:5;pointer-events:none;--art-x:0%;overflow:hidden;';canvas.width=1000;canvas.height=832;canvas.style.cssText='position:absolute;left:0;top:0;width:1000px;height:832px;transform-origin:0 0;pointer-events:none;';host.appendChild(canvas);scene.appendChild(host);
    let enabled=false,ready=false,destroyed=false;
    function fit(){const css=win.getComputedStyle(host),w=parseFloat(css.width),h=parseFloat(css.height);if(!w||!h)return;const scale=Math.max(w/1000,h/832);canvas.style.transform='matrix('+[scale,0,0,scale,(w-1000*scale)/2,(h-832*scale)*.4].join(',')+')';}
    function draw(){if(!source.naturalWidth)return;const ctx=canvas.getContext('2d');ctx.clearRect(0,0,1000,832);ctx.save();ctx.beginPath();FINGER_POLYGON.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.clip();ctx.drawImage(source,0,0,1000,832);ctx.restore();ready=true;}
    function sync(){if(destroyed)return;if(!ready)draw();host.hidden=!enabled||!ready||source.hidden;fit();}
    function loaded(){ready=false;sync();}
    const observer=new win.MutationObserver(sync);observer.observe(source,{attributes:true,attributeFilter:['hidden','src']});source.addEventListener('load',loaded);
    const resize=new win.ResizeObserver(fit);resize.observe(scene);
    return{sync(){enabled=true;sync();},disable(){enabled=false;host.hidden=true;},snapshot:()=>({ready,visible:!host.hidden,renderer:'original-png',asset:'generated-assets/press.png',fingertip:[...CONTACT],poseDeformed:false}),destroy(){destroyed=true;observer.disconnect();resize.disconnect();source.removeEventListener('load',loaded);host.remove();}};
  }
  return Object.freeze({CONTACT,FINGER_POLYGON,createController});
});
