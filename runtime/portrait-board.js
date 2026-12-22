(function attachPortraitBoard(root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessPortraitBoard = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  // A projective transform keeps all four corners on the illustrated table.
  function homography(from, to) {
    if (![from, to].every(points => Array.isArray(points) && points.length === 4 && points.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)))) throw new TypeError("Four finite point pairs are required");
    const rows = [];
    from.forEach(([x, y], i) => {
      const [u, v] = to[i];
      rows.push([x,y,1,0,0,0,-u*x,-u*y,u], [0,0,0,x,y,1,-v*x,-v*y,v]);
    });
    for (let col = 0; col < 8; col++) {
      let pivot = col;
      for (let row = col + 1; row < 8; row++) if (Math.abs(rows[row][col]) > Math.abs(rows[pivot][col])) pivot = row;
      if (Math.abs(rows[pivot][col]) < 1e-10) throw new RangeError("Degenerate projection");
      [rows[col], rows[pivot]] = [rows[pivot], rows[col]];
      const divisor = rows[col][col];
      for (let i = col; i <= 8; i++) rows[col][i] /= divisor;
      for (let row = 0; row < 8; row++) if (row !== col) {
        const factor = rows[row][col];
        for (let i = col; i <= 8; i++) rows[row][i] -= factor * rows[col][i];
      }
    }
    return rows.map(row => row[8]).concat(1);
  }
  function projectPoint(h, [x, y]) {
    const w = h[6]*x+h[7]*y+h[8];
    if (!Number.isFinite(w) || Math.abs(w) < 1e-10) throw new RangeError("Point lies on projection horizon");
    return [(h[0]*x+h[1]*y+h[2])/w, (h[3]*x+h[4]*y+h[5])/w];
  }
  function matrix3d(h) { return `matrix3d(${[h[0],h[3],0,h[6],h[1],h[4],0,h[7],0,0,1,0,h[2],h[5],0,h[8]].join(",")})`; }
  // Every normal scene layer uses the authored 1000x832 canvas and x=500 axis.
  // Keep the board and its counters at their authored size on the tabletop.
  const CENTERED_BOARD=Object.freeze([[310,728],[690,728],[815,1060],[185,1060]].map(Object.freeze));
  const NORMAL=CENTERED_BOARD;
  const SCENE_LAYOUT=Object.freeze({width:1000,height:832,centerX:500,boardTop:728,normalBoardScale:1,normalBoardCorners:NORMAL});
  const SURFACES = [
    { id:"hostess-board-layer", corners:NORMAL },
    { id:"hostess-boob-board-image", corners:[[120,646],[880,646],[1110,1286],[-110,1286]] },
    { id:"advantage-reversal-board", corners:CENTERED_BOARD }
  ];
  function createController(options = {}) {
    const doc=options.document,win=doc?.defaultView,source=options.board;
    const model=options.model||win?.ChessPortraitBoard3D;
    if(!doc||!win||!source||!model)throw new TypeError("Portrait board requires document, source board and 3D models");
    const isEnabled=()=>doc.body.dataset.fetishStockings === "1" || options.isEnabled?.() !== false,renderer=model.createRenderer({document:doc}),surfaces=[];
    let destroyed=false,loaded=false,revision=null,lastRevision=null,visualKey="",capturedKey="",capturedPieces=[],builds=0,background="",lastPieces=[],generation=null,lastSignals=[],motion={tracks:[],ghosts:[]},frame=null,lastFrameTime=0;
    const starts=new WeakMap(),reduced=win.matchMedia("(prefers-reduced-motion: reduce)");
    function activeSurface(){const reversal=doc.querySelector('[data-testid="advantage-reversal-scene"]');if(reversal&&!reversal.hidden&&["placing","dropping","waiting"].includes(reversal.dataset.phase))return "advantage-reversal-board";if(doc.querySelector('[data-testid="hostess"]')?.classList.contains("portrait-chest-reaction-active"))return "hostess-boob-board-image";return "hostess-board-layer";}
    function draw(all=false){const now=Date.now(),active=activeSurface();for(const surface of surfaces)if(all||surface.spec.id===active)surface.rendered=renderer.render(surface.spec.corners,surface.canvas,now,reduced.matches);}
    function hasMotion(){return motion.tracks.some(t=>Date.now()<t.startedAt+t.duration);}
    function hasStockingsInkMotion(){return doc.body.dataset.fetishStockings==="1";}
    function shouldAnimate(){return !reduced.matches&&(hasMotion()||hasStockingsInkMotion());}
    function animate(timestamp){frame=null;if(destroyed||!isEnabled()||doc.visibilityState==="hidden")return;const interval=hasMotion()?30:80;if(timestamp-lastFrameTime>=interval){lastFrameTime=timestamp;draw();}if(shouldAnimate())frame=win.requestAnimationFrame(animate);else draw(true);}
    function schedule(){if(frame===null&&doc.visibilityState!=="hidden"&&shouldAnimate())frame=win.requestAnimationFrame(animate);}
    function visibility(){if(doc.visibilityState==="hidden"){if(frame!==null)win.cancelAnimationFrame(frame);frame=null;}else if(loaded){draw(true);schedule();}}
    doc.addEventListener("visibilitychange",visibility);
    reduced.addEventListener?.("change", visibility);
    function fit(surface){
      const css=win.getComputedStyle?.(surface.host),w=parseFloat(css?.width)||surface.host.clientWidth,h=parseFloat(css?.height)||surface.host.clientHeight;if(!w||!h)return;
      const key=w+":"+h;if(surface.fitKey===key)return;surface.fitKey=key;
      const scale=Math.max(w/1000,h/832);
      surface.canvas.style.transform=`matrix(${scale},0,0,${scale},${(w-1000*scale)*.5},${(h-832*scale)*.4})`;
    }
    for(const spec of SURFACES){
      const image=doc.querySelector(`[data-testid="${spec.id}"]`);if(!image)continue;
      const host=doc.createElement("div");host.className=image.className+" portrait-board-surface";host.dataset.projectionFor=spec.id;host.dataset.model="solid-3d";
      host.setAttribute("aria-hidden","true");host.inert=true;host.hidden=true;
      // Isolation keeps the display out of gameplay selectors and hit-testing.
      const shadow=host.attachShadow({mode:"closed"}),style=doc.createElement("style");
      style.textContent=":host{pointer-events:none!important;overflow:hidden!important}canvas{position:absolute;left:0;top:0;width:1000px;height:832px;transform-origin:0 0;pointer-events:none;translate:0 calc(0px - var(--portrait-camera-vertical-offset,0px))}";
      const canvas=doc.createElement("canvas");canvas.width=1000;canvas.height=832;shadow.append(style,canvas);image.after(host);
      surfaces.push({spec,image,host,shadow,canvas,rendered:null,fitKey:""});
    }
    function reveal(surface){
      const ready=!destroyed&&isEnabled()&&loaded&&Boolean(surface.rendered);
      if(surface.image.hasAttribute("data-live-board")!==ready)surface.image.toggleAttribute("data-live-board",ready);
      if(surface.host.hidden===ready){surface.host.hidden=!ready;if(ready)fit(surface);}
    }
    const resize=typeof win.ResizeObserver==="function"?new win.ResizeObserver(()=>surfaces.forEach(fit)):null;
    surfaces.forEach(s=>resize?.observe(s.host));
    function sync(nextRevision){
      if(destroyed)return;lastRevision=nextRevision;
      const key=["boardSkin","visionDebuff","wagerColorblind","fetishStockings"].map(name=>doc.body.dataset[name]||"").join(":");
      const captured=options.getCapturedPieces?options.getCapturedPieces():[],nextCapturedKey=JSON.stringify(captured);
      if(loaded&&isEnabled()&&(revision!==nextRevision||visualKey!==key||capturedKey!==nextCapturedKey||!surfaces[0]?.rendered)){
        const style=win.getComputedStyle(source),pieces=[...source.querySelectorAll(".cell .piece[data-piece-id]")].map(piece=>{
          const label=piece.querySelector(".piece-label"),cell=piece.closest(".cell"),look=win.getComputedStyle(label||piece);
          return {
            id: piece.dataset.pieceId,
            x: Number(cell.dataset.x),
            y: Number(cell.dataset.y),
            label: label?.textContent || "",
            normalGlyph: piece.dataset.counterNormalGlyph,
            color: look.color,
            font: look.fontFamily,
            side: piece.classList.contains("red") ? "red" : "black",
            corrupted: piece.classList.contains("name-corrupted")
          };
        });
        background=style.backgroundImage;
        const signals=options.getMotion?options.getMotion():{};if(signals.generation!==generation){generation=signals.generation;lastPieces=[];lastSignals=[];capturedPieces=[];}const signatures=[signals.move,signals.switch,signals.revive,signals.reversal];if(signatures.some((value,i)=>value!==lastSignals[i])){const normalized={...signals};for(const key of ["move","switch","revive","reversal"])if(signals[key]){if(!starts.has(signals[key]))starts.set(signals[key],Date.now());normalized[key]={...signals[key],startedAt:Number(signals[key].startedAt)||starts.get(signals[key])};}motion=model.createMotionPlan(lastPieces,pieces,normalized,Date.now());lastSignals=signatures;}
        lastPieces=pieces.map(p=>({...p}));
        capturedPieces=model.layoutCapturedPieces(captured.map(p=>({...p,font:style.fontFamily,color:style.getPropertyValue(p.side==="red"?"--piece-red-text":"--piece-black-text").trim()||(p.side==="red"?"#b1312c":"#dfc797")})),capturedPieces);
        renderer.update(pieces, {
          skin: doc.body.dataset.boardSkin || "classic",
          colorblind: doc.body.dataset.wagerColorblind === "1",
          stockings: doc.body.dataset.fetishStockings === "1",
          line: style.getPropertyValue("--board-line").trim() || "#d9a3a3a8",
          river: style.getPropertyValue("--board-river").trim() || "#d69ab2a1",
          border: style.getPropertyValue("--board-border").trim() || "#a7689d"
        }, motion, capturedPieces);
        draw(true);schedule();
        revision=nextRevision;visualKey=key;capturedKey=nextCapturedKey;builds++;
      }
      surfaces.forEach(reveal);
    }
    renderer.ready.then(()=>{if(destroyed)return;loaded=true;sync(lastRevision);});
    function snapshot(){return{enabled:!destroyed&&isEnabled(),builds,animating:frame!==null,motion:motion.tracks.map(t=>({...t})),surfaces:surfaces.map(s=>({
      id:s.spec.id,ready:loaded&&Boolean(s.rendered),shown:!s.host.hidden&&s.host.clientWidth>0&&s.host.clientHeight>0&&Number(win.getComputedStyle(s.host).opacity)>0,
      width:s.host.clientWidth,height:s.host.clientHeight,transform:s.canvas.style.transform,controls:s.shadow.querySelectorAll("button,input,a").length,
      pieces:s.rendered?.pieces||[],capturedPieces:s.rendered?.capturedPieces||[],visualPieces:s.rendered?.visualPieces||[],animating:Boolean(s.rendered?.animating),stockingsInkAnimating:Boolean(s.rendered?.stockingsInkAnimating),background,model:s.rendered?{renderer:s.rendered.renderer,centerX:s.rendered.camera.cx,objects:s.rendered.objects,triangles:s.rendered.triangles,boardThickness:s.rendered.boardThickness,counterHeight:s.rendered.counterHeight,counterRadius:s.rendered.counterRadius,boardEdgePixels:s.rendered.boardEdgePixels,counterEdgePixels:s.rendered.counterEdgePixels}:null
    }))};}
    function destroy(){if(destroyed)return;destroyed=true;if(frame!==null)win.cancelAnimationFrame(frame);frame=null;doc.removeEventListener("visibilitychange",visibility);reduced.removeEventListener?.("change",visibility);resize?.disconnect();renderer.destroy();surfaces.forEach(s=>{s.host.remove();s.image.removeAttribute("data-live-board");});}
    return Object.freeze({sync,snapshot,destroy});
  }
  return Object.freeze({homography,projectPoint,matrix3d,SCENE_LAYOUT,createController});
});
