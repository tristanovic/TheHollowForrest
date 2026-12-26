function updateWindAudio(){const a=music.ctx;if(!wind.audio){const src=a.createBufferSource(),f=a.createBiquadFilter(),v=a.createGain();src.buffer=fx.noise;src.loop=true;f.type='bandpass';f.Q.value=.45;f.frequency.value=480;v.gain.value=0;src.connect(f).connect(v).connect(fx.bus);src.start();wind.audio={f,v};}wind.audio.v.gain.setTargetAtTime(.018+wind.gust*.105,a.currentTime,.45);wind.audio.f.frequency.setTargetAtTime(330+wind.gust*420,a.currentTime,.5);}
const music={ctx:null,muted:false,next:0,phrase:0,root:38,voices:[],lastGate:false};
function startMusic(){if(music.ctx){if(music.ctx.state==='suspended')music.ctx.resume().catch(()=>{});return;}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{const a=music.ctx=new AC();const master=music.master=a.createGain();master.gain.value=music.muted?0:.48;const comp=a.createDynamicsCompressor();master.connect(comp).connect(a.destination);const dry=music.dry=a.createGain();dry.gain.value=.78;dry.connect(master);const wet=music.wet=a.createConvolver();const len=a.sampleRate*4,ir=a.createBuffer(2,len,a.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)*.65;}wet.buffer=ir;const wg=a.createGain();wg.gain.value=.42;wet.connect(wg).connect(master);const f=music.force=a.createGain();f.gain.value=0;f.connect(dry);f.connect(wet);for(const hz of [55,82.41,110.3]){const o=a.createOscillator();o.type='sine';o.frequency.value=hz;o.connect(f);o.start();}music.next=a.currentTime+.2;a.resume().catch(()=>{});}catch(e){console.warn('Audio unavailable',e);}}
function note(midi,when,duration,volume,type='sine',cut=900){const a=music.ctx;const o=a.createOscillator(),v=a.createGain(),filter=a.createBiquadFilter();o.type=type;o.frequency.value=440*Math.pow(2,(midi-69)/12);filter.type='lowpass';filter.frequency.value=cut;v.gain.setValueAtTime(0,when);v.gain.linearRampToValueAtTime(volume,when+Math.min(1.8,duration*.3));v.gain.setValueAtTime(volume*.72,when+duration*.62);v.gain.exponentialRampToValueAtTime(.0001,when+duration);o.connect(filter).connect(v);v.connect(music.dry);v.connect(music.wet);o.start(when);o.stop(when+duration+.05);o.onended=()=>{o.disconnect();filter.disconnect();v.disconnect();};}
function updateMusic(){const a=music.ctx;if(!a||a.state!=='running')return;const now=a.currentTime;music.force.gain.setTargetAtTime(won?0:effort*.045,now,.18);if(music.next<now-.5)music.next=now+.1;if(music.next<now+.2){const n=music.phrase++,roots=[38,38,34,36,38,41,34,36];const root=roots[n%roots.length];music.root=root;const at=music.next;note(root-12,at,13,.13);note(root,at+.2,12,.085,'triangle',520);note(root+7,at+.5,11,.065);note(root+3,at+.8,10,.038,'sine');const scale=[0,2,3,7,9,10,12];let offset=scale[Math.floor(Math.random()*scale.length)];note(root+24+offset,at+1.1,5.5,.052,'sine');note(root+19,at+3.4,5.8,.038,'triangle',1500);if(Math.random()<.7)note(root+24+scale[Math.floor(Math.random()*scale.length)],at+5.3,5,.035,'sine');music.next+=6.5+Math.random()*1.2;}if(gate>.95&&!music.lastGate){[0,7,12,15].forEach((x,i)=>note(50+x,now+i*.38,6,.035));}music.lastGate=gate>.95;}
function registerMusicInput(){addEventListener('keydown',e=>{startMusic();if(e.code==='KeyM'&&!e.repeat){music.muted=!music.muted;if(music.ctx&&music.master)music.master.gain.setTargetAtTime(music.muted?0:.48,music.ctx.currentTime,.12);document.getElementById('musicStatus').textContent=music.muted?'uit':'aan';}});addEventListener('pointerdown',startMusic);document.addEventListener('visibilitychange',()=>{if(!music.ctx)return;if(document.hidden)music.ctx.suspend().catch(()=>{});else music.ctx.resume().catch(()=>{});});}


const fx={bus:null,phase:0,ground:true,vy:0,rock:980,nextStep:0,muted:false};
function initFX(){const a=music.ctx;if(!a||fx.bus)return;fx.bus=a.createGain();fx.bus.gain.value=fx.muted?0:.82;fx.bus.connect(music.master.context.destination);const comp=a.createDynamicsCompressor();fx.bus.disconnect();fx.bus.connect(comp).connect(a.destination);comp.threshold.value=-16;comp.ratio.value=5;const n=a.sampleRate*3;fx.noise=a.createBuffer(1,n,a.sampleRate);let d=fx.noise.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;fx.space=a.createConvolver();const ir=a.createBuffer(2,a.sampleRate*2,a.sampleRate);for(let c=0;c<2;c++){let d=ir.getChannelData(c),v=0;for(let i=0;i<d.length;i++){v=.65*v+.35*(Math.random()*2-1);d[i]=v*Math.pow(1-i/d.length,3);}}fx.space.buffer=ir;const wet=a.createGain();wet.gain.value=.28;fx.space.connect(wet).connect(fx.bus);fx.field=a.createGain();fx.field.gain.value=0;fx.field.connect(fx.bus);fx.field.connect(fx.space);fx.wind=a.createBiquadFilter();fx.wind.type='bandpass';fx.wind.frequency.value=180;fx.wind.Q.value=.7;const ns=a.createBufferSource();ns.buffer=fx.noise;ns.loop=true;ns.connect(fx.wind).connect(fx.field);ns.start();fx.bass=a.createGain();fx.bass.gain.value=0;fx.bass.connect(fx.bus);fx.bass.connect(fx.space);for(const [hz,level] of [[37,.65],[56,.25],[74.6,.18],[112.2,.09]]){const o=a.createOscillator(),v=a.createGain();o.frequency.value=hz;v.gain.value=level;o.connect(v).connect(fx.bass);o.start();}fx.scrape=a.createGain();fx.scrape.gain.value=0;fx.scrape.connect(fx.bus);const sc=a.createBufferSource(),sf=a.createBiquadFilter();sc.buffer=fx.noise;sc.loop=true;sf.type='bandpass';sf.frequency.value=330;sf.Q.value=.8;sc.connect(sf).connect(fx.scrape);sc.start();}
function grain(dur,vol,hz,q=.8,delay=0,space=0,attack=.006){const a=music.ctx,t=a.currentTime+delay,s=a.createBufferSource(),f=a.createBiquadFilter(),v=a.createGain();s.buffer=fx.noise;f.type='bandpass';f.frequency.value=hz;f.Q.value=q;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+Math.min(attack,dur*.4));v.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(v).connect(fx.bus);if(space){const w=a.createGain();w.gain.value=space;v.connect(w).connect(fx.space);}s.start(t,Math.random());s.stop(t+dur+.01);}
function impact(vol,hz,dur,delay=0,space=0){const a=music.ctx,t=a.currentTime+delay,o=a.createOscillator(),v=a.createGain();o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*.63,t+dur);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(v).connect(fx.bus);if(space)v.connect(fx.space);o.start(t);o.stop(t+dur+.01);}
function footstep(strength=1){const stone=p.y+78<floor-5;const r=.8+Math.random()*.4;impact(.055*strength,stone?125:85,.085);grain(.13,.25*strength,stone?780:360,.8);grain(.09,.12*strength,stone?2400:1300,1.1,.018);for(let i=0;i<3;i++)grain(.035+Math.random()*.04,.045*strength,900+Math.random()*1900,1.5,.025+i*.021);grain(.17,.045*r,650,.6,.025);}

const mech={epoch:-1,active:false,gate:0,dir:0,next:0,voices:null};
function mechDistance(x){return 1/(1+Math.pow(Math.abs(x-p.x-16)/430,1.5));}
function mechRoute(x){const a=music.ctx,v=a.createGain();v.gain.value=mechDistance(x);if(a.createStereoPanner){const pan=a.createStereoPanner();pan.pan.value=Math.max(-.85,Math.min(.85,(x-p.x-16)/650));v.connect(pan).connect(fx.bus);}else v.connect(fx.bus);return v;}
function mechHit(x,vol,hz,dur,delay=0,noise=false){const a=music.ctx,at=a.currentTime+delay,out=mechRoute(x),v=a.createGain();let src;if(noise){src=a.createBufferSource();src.buffer=fx.noise;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=hz;f.Q.value=.85;src.connect(f).connect(v);}else{src=a.createOscillator();src.frequency.setValueAtTime(hz,at);src.frequency.exponentialRampToValueAtTime(hz*.65,at+dur);src.connect(v);}v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(vol,at+.009);v.gain.exponentialRampToValueAtTime(.0001,at+dur);v.connect(out);src.start(at);src.stop(at+dur+.02);src.onended=()=>{src.disconnect();v.disconnect();out.disconnect();};}
function initMechanism(){const a=music.ctx,out=a.createGain(),pan=a.createStereoPanner?a.createStereoPanner():null;out.gain.value=0;if(pan)out.connect(pan).connect(fx.bus);else out.connect(fx.bus);const wet=a.createGain();wet.gain.value=.18;out.connect(wet).connect(fx.space);const filters=[];for(const [hz,level,q] of [[95,.9,.7],[360,.7,.9],[1050,.16,1.2]]){const src=a.createBufferSource(),f=a.createBiquadFilter(),v=a.createGain();src.buffer=fx.noise;src.loop=true;f.type='bandpass';f.frequency.value=hz;f.Q.value=q;v.gain.value=level;src.connect(f).connect(v).connect(out);src.start(0,Math.random());filters.push(f);}mech.voices={out,pan,filters};}
function updateMechanism(){const a=music.ctx;if(!mech.voices)initMechanism();const now=a.currentTime,{out,pan,filters}=mech.voices;const active=Math.abs(b.x+32-plate)<38;if(mech.epoch!==mechanismEpoch){mech.epoch=mechanismEpoch;mech.active=active;mech.gate=gate;mech.dir=0;out.gain.setTargetAtTime(0,now,.04);return;}const delta=gate-mech.gate,dir=Math.abs(delta)>1e-6?Math.sign(delta):0;if(active!==mech.active){mechHit(plate,.20,active?105:145,.16);mechHit(plate,.45,active?650:1100,.13,0,true);mechHit(plate,.24,active?1800:800,.09,.075,true);}if(dir&&dir!==mech.dir){mechHit(door,.24,dir>0?68:54,.5);mechHit(door,.40,260,.38,0,true);mech.next=now+.12;}if(dir&&now>=mech.next){mechHit(door,.12,dir>0?420:300,.16,0,true);mech.next=now+.13+Math.random()*.14;}if(dir&&((gate===1&&mech.gate<1)||(gate===0&&mech.gate>0))){mechHit(door,.36,dir>0?73:48,.65);mechHit(door,.55,190,.4,0,true);mechHit(door,.23,850,.19,.025,true);}out.gain.setTargetAtTime(dir?Math.min(1,Math.abs(delta)/.035)*.72*mechDistance(door):0,now,.045);if(pan)pan.pan.setTargetAtTime(Math.max(-.85,Math.min(.85,(door-p.x-16)/650)),now,.08);filters[0].frequency.setTargetAtTime(dir<0?75:105,now,.1);filters[1].frequency.setTargetAtTime(dir<0?280:410,now,.1);mech.active=active;mech.gate=gate;mech.dir=dir;}

const forceAudio={loading:false,clips:null,cast:null,outro:null,scene:null,epoch:-1};
const forceAudioCrossfade=.12;

function loadForceAudio(context){
  if(forceAudio.loading)return;
  forceAudio.loading=true;
  Promise.all(['force-loop.wav','force-outro.wav'].map(async name=>{
    const response=await fetch('assets/audio/'+name);
    if(!response.ok)throw new Error(name+' ('+response.status+')');
    return context.decodeAudioData(await response.arrayBuffer());
  })).then(([loop,outro])=>{
    forceAudio.clips={loop,outro};
  }).catch(error=>console.warn('Force audio samples unavailable',error));
}

function forceAudioScene(){
  if(introActive||won||meditation?.done)return null;
  return meditation||(chamber?'chamber':'world');
}

function forceAudioKeyHeld(scene){
  return keys.has('KeyQ')||keys.has('KeyE')||(scene!=='world'&&keys.has('KeyW'));
}

function playForceClip(buffer,loop){
  const context=music.ctx,now=context.currentTime;
  const source=context.createBufferSource(),gain=context.createGain();
  source.buffer=buffer;
  source.loop=loop;
  gain.gain.setValueAtTime(0,now);
  gain.gain.linearRampToValueAtTime(1,now+forceAudioCrossfade);
  source.connect(gain).connect(fx.bus);
  const voice={source,gain,startedAt:now};
  source.onended=()=>{
    source.disconnect();
    gain.disconnect();
    if(forceAudio.outro===voice)forceAudio.outro=null;
  };
  source.start(now);
  return voice;
}

function fadeForceClip(voice,duration){
  if(!voice)return;
  const now=music.ctx.currentTime,param=voice.gain.gain;
  const level=Math.min(1,(now-voice.startedAt)/forceAudioCrossfade);
  param.cancelScheduledValues(now);
  param.setValueAtTime(level,now);
  param.linearRampToValueAtTime(0,now+duration);
  voice.source.stop(now+duration);
}

function cancelForceAudio(){
  fadeForceClip(forceAudio.cast?.voice,.03);
  fadeForceClip(forceAudio.outro,.03);
  forceAudio.cast=forceAudio.outro=null;
}

function releaseForceAudio(){
  const scene=forceAudioScene();
  if(!scene||scene!==forceAudio.scene||mechanismEpoch!==forceAudio.epoch||forceAudioKeyHeld(scene))return;
  const cast=forceAudio.cast;
  if(!cast||music.ctx.state!=='running')return;
  forceAudio.cast=null;
  if(cast.voice){
    fadeForceClip(cast.voice,forceAudioCrossfade);
    forceAudio.outro=playForceClip(forceAudio.clips.outro,false);
  }else{
    grain(.65,.24,420,.65,0,1,.025);
    impact(.15,55,.48,0,1);
  }
}

function updateForceAudio(now){
  const scene=forceAudioScene();
  if(scene!==forceAudio.scene||mechanismEpoch!==forceAudio.epoch){
    cancelForceAudio();
    forceAudio.scene=scene;
    forceAudio.epoch=mechanismEpoch;
  }
  const held=scene&&forceAudioKeyHeld(scene);
  // An opposing press can zero the simulation's effort while the cast still has held controls.
  const medCasting=keys.has('KeyW')||keys.has('KeyQ')!==keys.has('KeyE');
  const strength=held?(meditation?(medCasting ? .65 : 0):effort):0;
  if(!held&&forceAudio.cast)cancelForceAudio();
  if(strength>0&&!forceAudio.cast){
    fadeForceClip(forceAudio.outro,.04);
    forceAudio.outro=null;
    const voice=forceAudio.clips?playForceClip(forceAudio.clips.loop,true):null;
    forceAudio.cast={voice,strength};
    if(!voice){
      impact(.30,64,.85,0,1);
      grain(1.05,.48,250,.65,0,1,.20);
      grain(.8,.17,1000,.7,.08,1,.18);
    }
  }
  if(strength>0&&forceAudio.cast)forceAudio.cast.strength=strength;
  const procedural=forceAudio.cast?.voice?0:forceAudio.cast?.strength??0;
  fx.field.gain.setTargetAtTime(procedural*(.7+(.09+(chamber?strainVisual*.18:0))*Math.sin(now*12)),now,.08);
  fx.wind.frequency.setTargetAtTime(170+procedural*540,now,.1);
  fx.bass.gain.setTargetAtTime(procedural*(.38+.045*Math.sin(now*9)),now,.1);
}

function updateFX(){const a=music.ctx;if(!a||a.state!=='running')return;initFX();loadForceAudio(a);updateWindAudio();updateMechanism();const now=a.currentTime,phase=Math.floor((rig.phase+Math.PI/2)/Math.PI);const moving=p.ground&&Math.abs(p.vx)>.55;if(moving&&phase!==fx.phase&&now>=fx.nextStep){footstep(grab?.8:1);fx.nextStep=now+.16;}if(!p.ground&&fx.ground&&p.vy<0){grain(.19,.13,530,.7);grain(.24,.065,1400,.7,.02);impact(.05,100,.10);}if(p.ground&&!fx.ground){const k=Math.min(1,Math.max(.25,fx.vy/15));impact(.17*k,82,.18);grain(.22,.35*k,420,.65);grain(.15,.16*k,1700,.8,.025);}
const movement=Math.abs(b.x-fx.rock);fx.scrape.gain.setTargetAtTime(movement<30?Math.min(.48,movement*.15):0,now,.065);updateForceAudio(now);fx.phase=phase;fx.ground=p.ground;fx.vy=p.vy;fx.rock=b.x;}
function registerFXInput(){addEventListener('keydown',e=>{if(e.code==='KeyN'&&!e.repeat){fx.muted=!fx.muted;if(fx.bus)fx.bus.gain.setTargetAtTime(fx.muted?0:.82,music.ctx.currentTime,.08);document.getElementById('fxStatus').textContent=fx.muted?'uit':'aan';}});}
