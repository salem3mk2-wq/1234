/* Suspense bed and transport color for the accusation scene. Uses the shared AudioContext. */
(function(root){
"use strict";
const rooms=new WeakMap();
function room(ctx){
 if(rooms.has(ctx))return rooms.get(ctx);
 const buffer=ctx.createBuffer(2,Math.ceil(ctx.sampleRate*1.65),ctx.sampleRate);let seed=7193;
 for(let ch=0;ch<2;ch++){const a=buffer.getChannelData(ch);for(let i=0;i<a.length;i++){seed=(seed*1664525+1013904223)>>>0;a[i]=(seed/4294967296*2-1)*Math.pow(1-i/a.length,3.8);}}
 rooms.set(ctx,buffer);return buffer;
}
function buildBed(ctx,volume=.65,intro=true){
 const sources=new Set(),nodes=new Set(),now=ctx.currentTime+.015;
 const node=n=>{nodes.add(n);return n;},master=node(ctx.createGain()),filter=node(ctx.createBiquadFilter());
 filter.type="lowpass";filter.frequency.value=1150;filter.Q.value=.65;
 const pan=ctx.createStereoPanner?node(ctx.createStereoPanner()):null;
 if(pan){filter.connect(pan);pan.connect(master);}else filter.connect(master);
 master.connect(ctx.destination);master.gain.setValueAtTime(.0001,now);master.gain.exponentialRampToValueAtTime(Math.max(.0001,.15*volume),now+1.0);
 if(ctx.createConvolver){const reverb=node(ctx.createConvolver()),wet=node(ctx.createGain());reverb.buffer=room(ctx);wet.gain.value=.23;filter.connect(reverb);reverb.connect(wet);wet.connect(master);}
 const track=(s,owned=[])=>{sources.add(s);s.onended=()=>{sources.delete(s);nodes.delete(s);try{s.disconnect();}catch{}for(const n of owned){try{n.disconnect();}catch{}nodes.delete(n);}};return s;};
 function oscillator(frequency,weight,type="sine",detune=0){
  const osc=track(node(ctx.createOscillator())),gain=node(ctx.createGain());osc.type=type;osc.frequency.value=frequency;osc.detune.value=detune;gain.gain.value=weight;osc.connect(gain);gain.connect(filter);osc.start(now);return osc;
 }
 oscillator(73.416,.40,"sine",-5);oscillator(110,.16,"sine",7);oscillator(146.832,.065,"triangle",-4);
 if(pan){const lfo=track(node(ctx.createOscillator())),depth=node(ctx.createGain());lfo.frequency.value=.065;depth.gain.value=.25;lfo.connect(depth);depth.connect(pan.pan);lfo.start(now);}
 if(intro){
  const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.85),ctx.sampleRate),a=buffer.getChannelData(0);let seed=471;
  for(let i=0;i<a.length;i++){seed=(seed*1664525+1013904223)>>>0;a[i]=seed/4294967296*2-1;}
  const noise=track(node(ctx.createBufferSource())),band=node(ctx.createBiquadFilter()),envelope=node(ctx.createGain());noise.buffer=buffer;band.type="bandpass";band.Q.value=1.7;band.frequency.setValueAtTime(380,now);band.frequency.exponentialRampToValueAtTime(1350,now+.36);band.frequency.exponentialRampToValueAtTime(280,now+.82);
  envelope.gain.setValueAtTime(.0001,now);envelope.gain.exponentialRampToValueAtTime(.34,now+.34);envelope.gain.exponentialRampToValueAtTime(.0001,now+.84);noise.connect(band);band.connect(envelope);envelope.connect(filter);noise.start(now);noise.stop(now+.85);
 }
 function bell(frequency=293.665,time=ctx.currentTime+.02){
  for(const [ratio,weight]of [[1,.22],[2.013,.05]]){
   const osc=node(ctx.createOscillator()),gain=node(ctx.createGain());track(osc,[gain]);osc.type="sine";osc.frequency.value=frequency*ratio;gain.gain.setValueAtTime(.0001,time);gain.gain.exponentialRampToValueAtTime(weight,time+.012);gain.gain.exponentialRampToValueAtTime(.0001,time+1.45);osc.connect(gain);gain.connect(filter);osc.start(time);osc.stop(time+1.48);
  }
 }
 return {sources,master,bell,phase(name,nextVolume=volume){volume=nextVolume;const t=ctx.currentTime;if(master.gain.cancelAndHoldAtTime)master.gain.cancelAndHoldAtTime(t);else{master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);}const factor=name==="replay"?.60:name==="result"?.16:1;master.gain.setTargetAtTime(Math.max(.0001,.15*volume*factor),ctx.currentTime,.18);},
  stop(seconds=.32){const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(Math.max(.0001,master.gain.value),t);if(seconds)master.gain.exponentialRampToValueAtTime(.0001,t+seconds);else master.gain.setValueAtTime(.0001,t);for(const s of sources){try{s.stop(t+seconds+.01);}catch{}}},
  disconnect(){for(const s of sources){s.onended=null;try{s.stop();}catch{}}sources.clear();for(const n of nodes){try{n.disconnect();}catch{}}nodes.clear();}};
}
// One short "lub-dub" packet; scene timing owns repetition and lifetime.
function buildHeartbeat(ctx,volume=.65,intensity=0){
 const sources=new Set(),nodes=new Set(),t=ctx.currentTime+.008;
 const node=n=>{nodes.add(n);return n;},master=node(ctx.createGain()),filter=node(ctx.createBiquadFilter());
 master.gain.value=Math.max(0,Math.min(1,volume))*(.36+.17*Math.max(0,Math.min(1,intensity)));
 filter.type="lowpass";filter.frequency.value=390;filter.Q.value=.55;filter.connect(master);master.connect(ctx.destination);
 for(const [offset,weight,pitch]of [[0,.55,88],[.155,.40,78]]){
  for(const [ratio,body]of [[1,1],[2.05,.24]]){
   const osc=node(ctx.createOscillator()),gain=node(ctx.createGain()),start=t+offset;sources.add(osc);
   osc.type="sine";osc.frequency.setValueAtTime(pitch*ratio,start);osc.frequency.exponentialRampToValueAtTime(46*ratio,start+.13);
   gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(weight*body,start+.012);gain.gain.exponentialRampToValueAtTime(.0001,start+.145);
   osc.connect(gain);gain.connect(filter);osc.onended=()=>{sources.delete(osc);try{osc.disconnect();gain.disconnect();}catch{}nodes.delete(osc);nodes.delete(gain);};osc.start(start);osc.stop(start+.17);
  }
 }
 return {sources,master,stop(seconds=.018){const now=ctx.currentTime;master.gain.cancelScheduledValues(now);master.gain.setValueAtTime(Math.max(.0001,master.gain.value),now);if(seconds)master.gain.exponentialRampToValueAtTime(.0001,now+seconds);else master.gain.setValueAtTime(0,now);for(const s of sources){try{s.stop(now+seconds);}catch{}}},
  disconnect(){for(const s of sources){s.onended=null;try{s.stop();}catch{}}sources.clear();for(const n of nodes){try{n.disconnect();}catch{}}nodes.clear();}};
}
function create({window:win,context,settings,mix}){
 let active=false,phase="off",bed=null,bellTimer=0,frame=0,contextRef=null,multiplier=1,rate=1,sessions=0,bells=0,disposed=false;
 const tails=new Map();
 let heartbeatCue=null,heartbeatTimer=0,heartbeats=0,heartbeatIntensity=0;
 function stopHeartbeat(immediate=false){
  win.clearTimeout(heartbeatTimer);heartbeatTimer=0;if(!heartbeatCue)return;
  const cue=heartbeatCue;cue.stop(immediate?0:.018);
  if(immediate){heartbeatCue=null;cue.disconnect();}else heartbeatTimer=win.setTimeout(()=>{cue.disconnect();if(heartbeatCue===cue)heartbeatCue=null;heartbeatTimer=0;},28);
 }
 function heartbeat(intensity=0){
  const s=settings();if(disposed||!active||phase!=="picking"||!s.enabled||!s.visible||s.volume<=0)return false;
  stopHeartbeat(true);try{
   const ctx=context();if(!ctx||ctx.state==="closed")return false;contextRef=ctx;
   heartbeatCue=buildHeartbeat(ctx,s.volume,intensity);heartbeats++;heartbeatIntensity=Math.max(0,Math.min(1,intensity));
   const cue=heartbeatCue;heartbeatTimer=win.setTimeout(()=>{cue.disconnect();if(heartbeatCue===cue)heartbeatCue=null;heartbeatTimer=0;},370);return true;
  }catch{stopHeartbeat(true);return false;}
 }

 function clearBell(){win.clearTimeout(bellTimer);bellTimer=0;}
 function clearTails(){for(const [g,timer]of tails){win.clearTimeout(timer);g.stop(0);g.disconnect();}tails.clear();}
 function stopBed(immediate=false){
  clearBell();if(!bed){if(immediate)clearTails();return;}
  const g=bed;bed=null;g.stop(immediate?0:.32);
  if(immediate){g.disconnect();clearTails();}else{const t=win.setTimeout(()=>{g.disconnect();tails.delete(g);},380);tails.set(g,t);}
 }
 function rampMix(target,targetRate,duration=450){
  win.cancelAnimationFrame(frame);frame=0;
  const from=multiplier,fromRate=rate;
  if(duration===0||Math.abs(from-target)+Math.abs(fromRate-targetRate)<.0002){multiplier=target;rate=targetRate;mix(multiplier,rate);return;}
  const start=win.performance.now();
  function step(t){const p=Math.min(1,Math.max(0,(t-start)/duration)),e=p*p*(3-2*p);multiplier=from+(target-from)*e;rate=fromRate+(targetRate-fromRate)*e;mix(multiplier,rate);if(p<1)frame=win.requestAnimationFrame(step);else frame=0;}
  frame=win.requestAnimationFrame(step);
 }
 function scheduleBell(delay=1350){
  if(bellTimer||!bed||phase!=="picking")return;
  bellTimer=win.setTimeout(()=>{bellTimer=0;const s=settings();if(!active||!bed||phase!=="picking"||!s.enabled||!s.music||!s.visible)return;bed.bell([293.665,440,311.127,293.665][bells%4]);bells++;scheduleBell(3400+(bells%3)*260);},delay);
 }
 function refresh({intro=false}={}){
  if(disposed)return;const s=settings(),audible=active&&s.enabled&&s.music&&s.visible&&s.volume>0;
  if(!active||phase!=="picking"||!s.enabled||!s.visible||s.volume<=0)stopHeartbeat(true);
  rampMix(audible?.34:1,audible?.90:1,!s.visible||!s.enabled?0:active?450:600);
  if(!audible){stopBed(true);return;}
  if(!bed){
   clearTails();let ctx;try{ctx=context();if(!ctx||ctx.state==="closed")return;contextRef=ctx;bed=buildBed(ctx,s.volume,intro);sessions++;}catch{stopBed(true);return;}
  }
  bed.phase(phase,s.volume);if(phase==="picking")scheduleBell();else clearBell();
 }
 return {enter(){if(disposed)return;active=true;phase="picking";clearTails();refresh({intro:true});},phase(name){if(disposed||!active)return;phase=name;if(phase!=="picking")stopHeartbeat();const s=settings();if(bed)bed.phase(phase,s.volume);if(phase==="picking")scheduleBell();else clearBell();},
  leave({immediate=false}={}){active=false;phase="off";stopHeartbeat(immediate||!settings().visible);stopBed(immediate||!settings().visible);rampMix(1,1,immediate||!settings().visible?0:600);},
  refresh,heartbeat,stopHeartbeat,snapshot(){return {active,phase,heartbeatActive:Boolean(heartbeatCue),heartbeatSources:heartbeatCue?.sources.size||0,heartbeats,heartbeatIntensity,bedActive:Boolean(bed),bedGain:bed?.master.gain.value||0,liveSources:(bed?.sources.size||0)+[...tails.keys()].reduce((n,g)=>n+g.sources.size,0),tailCount:tails.size,bellScheduled:Boolean(bellTimer),sessions,bells,multiplier,rate,contextState:contextRef?.state||"not-created"};},
  destroy(){if(disposed)return;active=false;phase="off";stopHeartbeat(true);stopBed(true);clearTails();win.cancelAnimationFrame(frame);frame=0;multiplier=1;rate=1;mix(1,1);disposed=true;}};
}
root.ChessAccusationAudio=Object.freeze({create,buildBed,buildHeartbeat});
})(typeof window!=="undefined"?window:globalThis);
