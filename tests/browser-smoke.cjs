const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.goto(process.env.GAME_TEST_URL||'http://127.0.0.1:8000/index.html');
  await page.waitForFunction(()=>typeof window.testState==='function');
  const state=()=>page.evaluate(()=>window.testState());
  const jump=async label=>{await page.keyboard.press('F2');await page.getByRole('button',{name:label,exact:true}).click();await page.waitForTimeout(250);};
  await page.locator('#begin').click();
  await jump('Awakening');
  await page.waitForFunction(()=>music.current==='awakening'&&music.voices.has('awakening'));
  assert(await page.evaluate(()=>!music.voices.get('awakening').source.loop),'Awakening plays once');
  const choreography=await page.evaluate(()=>{
   const first=awakeningPose(.20),brace=awakeningPose(.34),crouch=awakeningPose(.55),finish=awakeningPose(1);
   const position=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
   const standing=pose();
   return {
    plantedHand:position(first.hands[0],brace.hands[0])<.001,
    plantedFoot:position(first.feet[0],crouch.feet[0])<.001,
    weightShift:crouch.hip[0]>brace.hip[0]&&crouch.hip[1]<brace.hip[1],
    handoff:position(finish.hip,standing.hip)<.001&&position(finish.head,standing.head)<.001,
    walkContact:Math.abs(footCycle(.15,fullStride)[0]-footCycle(.10,fullStride)[0]+.05*fullStride)<.001
      &&footCycle(.15,fullStride)[1]===0&&footCycle(.73,fullStride)[1]<-5
   };
  });
  for(const [name,passed] of Object.entries(choreography))assert(passed,name);
  await jump('The Hollow Forest');
  await page.waitForFunction(()=>music.current==='forest');
  assert(await page.evaluate(()=>{
   const incoming=music.voices.get('forest'),outgoing=music.voices.get('awakening');
   return incoming.source.loop&&incoming.source.loopStart===2&&incoming.fade.to===1&&outgoing?.fade.to===0;
  }),'Awakening crossfades into the looping forest theme');
  const musicMeter=await page.evaluateHandle(async()=>{
   const meter=music.ctx.createAnalyser();
   music.master.connect(meter);
   return meter;
  });
  try{
   await page.waitForFunction(meter=>{
    const samples=new Float32Array(meter.fftSize);
    meter.getFloatTimeDomainData(samples);
    return samples.some(sample=>Math.abs(sample)>.001);
   },musicMeter,{timeout:5000});
  }finally{
   await page.evaluate(meter=>music.master.disconnect(meter),musicMeter);
   await musicMeter.dispose();
  }
  const x=(await state()).p.x;
  await page.keyboard.down('KeyD');await page.waitForTimeout(400);await page.keyboard.up('KeyD');
  assert((await state()).p.x>x,'movement');
  const cape=await page.evaluateHandle(()=>rig.cloth);
  await page.keyboard.down('KeyA');
  await page.waitForFunction(()=>p.dir===-1&&rig.dir===-1);
  assert(await page.evaluate(nodes=>nodes===rig.cloth,cape),'the cape keeps its momentum on turns');
  await page.keyboard.up('KeyA');
  await page.keyboard.press('Space');await page.waitForTimeout(100);
  assert((await state()).p.y<512,'jump');
  await page.waitForFunction(()=>p.ground&&rig.land>.1);
  // Run deterministic mechanics checks synchronously, without animation-frame interference.
  await jump('First gate');
  await page.keyboard.down('KeyQ');
  await page.waitForFunction(()=>forceHint.cue?.reason==='missing'&&effort===0);
  await page.waitForFunction(()=>!forceHint.cue);
  await page.waitForTimeout(100);
  assert(await page.evaluate(()=>!forceHint.cue&&forceHint.shown.has('missing')),
    'holding a failed attempt does not repeat the hint');
  await page.keyboard.up('KeyQ');
  await page.keyboard.press('KeyQ');
  assert(await page.evaluate(()=>forceHint.cue?.reason==='missing'),
    'a new attempt after release can show the hint again');
  await page.evaluate(()=>{p.x=646; b.x=980; forceTarget='rock';});
  await page.keyboard.down('KeyE');
  await page.waitForFunction(()=>forceHint.cue?.reason==='range'&&effort===0);
  assert(await page.evaluate(()=>b.x+32-p.x-16===350),
    'exact limit matches the world cast check');
  await page.evaluate(()=>{p.x=647;});
  await page.waitForFunction(()=>!forceHint.cue&&effort>0);
  await page.keyboard.up('KeyE');
  const mechanics=await page.evaluate(()=>{
   const results={};
   p.x=800; b.x=980; b.vx=0; p.ground=true; grab=0; forceTarget='rock';
   keys.clear(); keys.add('KeyE'); aimTicks=0; aimDir=0; charge=0;
   for(let i=0;i<100;i++)worldCast(0,false,true,b.x+32-p.x-16);
   results.push=b.vx>0;
   b.vx=0; keys.clear();keys.add('KeyQ');
   for(let i=0;i<100;i++)worldCast(0,false,true,b.x+32-p.x-16);
   results.pull=b.vx<0;
   keys.clear();
   results.closedPillar=rockCollision(door-100,door+50)===door-64;
   gate=1;
   results.openPillar=rockCollision(door-100,door+50)===door+50;
   forceStrain=0;liftExhausted=false;
   for(let i=0;i<480;i++)strainTick(true,5,true);
   results.heavyExhaustion=liftExhausted&&forceStrain===1;
   strainTick(false,5,false);
   results.recovery=!liftExhausted&&forceStrain<1;
   forceStrain=0;liftExhausted=false;
   for(let i=0;i<480;i++)strainTick(true,1,true);
   results.lightEndurance=!liftExhausted&&forceStrain<1;
   return results;
  });
  for(const [name,passed] of Object.entries(mechanics))assert(passed,name);
  await page.waitForFunction(()=>forceAudio.clips?.loop.duration===20&&forceAudio.clips.outro.duration>0);
  await page.evaluate(()=>{
   p.x=800; b.x=980; b.vx=0; forceTarget='rock'; aimTicks=aimDir=charge=effort=0;
  });
  await page.keyboard.down('KeyQ');
  await page.waitForFunction(()=>forceAudio.cast?.voice?.source.loop);
  await page.waitForFunction(()=>music.duckTarget===.38&&music.duck.gain.value<.6);
  await page.waitForFunction(()=>music.ctx.currentTime-forceAudio.cast.voice.startedAt>.14);
  assert(Math.abs(await page.evaluate(()=>forceAudio.cast.voice.gain.gain.value)-.5)<.001,
    'Force loop plays at half gain after its fade-in');
  await page.keyboard.press('KeyN');
  await page.waitForFunction(()=>fx.muted&&music.duckTarget===1&&!music.muted);
  await page.keyboard.press('KeyN');
  await page.waitForFunction(()=>!fx.muted&&music.duckTarget===.38);
  const worldLoop=await page.evaluateHandle(()=>forceAudio.cast.voice);
  await page.keyboard.down('KeyE');
  await page.waitForFunction(()=>effort===0);
  assert(await page.evaluate(voice=>forceAudio.cast?.voice===voice&&!forceAudio.outro,worldLoop),
    'opposing Force controls keep the same loop even when physics pauses');
  await page.keyboard.up('KeyQ');
  assert(await page.evaluate(voice=>forceAudio.cast?.voice===voice&&!forceAudio.outro,worldLoop),
    'releasing Q while E is held does not play an outro');
  await page.keyboard.up('KeyE');
  assert(await page.evaluate(()=>!forceAudio.cast&&forceAudio.outro?.source.loop===false),
    'releasing the last Force key plays a one-shot outro');
  assert(await page.evaluate(()=>music.duckTarget===.38),'music stays lowered through the Force outro');
  const worldOutro=await page.evaluateHandle(()=>forceAudio.outro);
  await page.waitForFunction(voice=>music.ctx.currentTime-voice.startedAt>.14,worldOutro);
  assert(Math.abs(await page.evaluate(voice=>voice.gain.gain.value,worldOutro)-.5)<.001,
    'Force outro plays at the same half gain');
  await page.keyboard.up('KeyE');
  assert(await page.evaluate(voice=>forceAudio.outro===voice,worldOutro),
    'duplicate key-up does not start a second outro');
  await page.keyboard.down('KeyQ');
  await page.waitForFunction(()=>forceAudio.cast?.voice?.source.loop&&!forceAudio.outro);
  await page.evaluate(()=>dispatchEvent(new Event('blur')));
  assert(await page.evaluate(()=>!forceAudio.cast&&!forceAudio.outro),
    'loss of focus cancels the loop without an outro');
  await page.keyboard.up('KeyQ');
  await page.waitForFunction(()=>music.duckTarget===1);
  await page.evaluate(()=>mechHit(p.x+16,.8,100,.4));
  await page.waitForFunction(()=>music.duckTarget<1&&!forceAudio.cast&&!forceAudio.outro);
  await page.waitForFunction(()=>music.duckTarget===1);
  await page.evaluate(()=>{p.x=2371;});
  await page.waitForFunction(()=>area===1&&music.current==='ruins');
  assert(await page.evaluate(()=>{
   const ruins=music.voices.get('ruins'),forest=music.voices.get('forest');
   return ruins.source.loop&&ruins.fade.to===1&&forest?.fade.to===0;
  }),'crossing into the ruins crossfades the previous region');
  let ruinsVoice,balanceVoice;
  for(const label of ['First gate','The Forgotten Ruins','Hall of Pillars','The Broken Passage','The Inner Balance I','The Inner Balance II','The Chamber of Balance','Golden gate (open)']){
   await jump(label);
   const s=await state();
   const cue=label==='First gate'?'forest':s.meditation||s.chamber?'balance':'ruins';
   await page.waitForFunction(cue=>music.current===cue&&music.voices.get(cue)?.source.loop,cue);
   if(cue==='ruins'){
    if(!ruinsVoice)ruinsVoice=await page.evaluateHandle(()=>music.voices.get('ruins'));
    assert(await page.evaluate(voice=>music.voices.get('ruins')===voice,ruinsVoice),
      'halls in the ruins share one uninterrupted loop');
   }
   if(cue==='balance'){
    if(!balanceVoice)balanceVoice=await page.evaluateHandle(()=>music.voices.get('balance'));
    assert(await page.evaluate(voice=>music.voices.get('balance')===voice,balanceVoice),
      'meditation stages and Chamber share one uninterrupted loop');
   }
   if(label.includes('Inner Balance'))assert(s.meditation);
   if(label.includes('Chamber'))assert(s.chamber&&s.liftUnlocked&&s.cr.length===5);
   if(label.includes('Golden gate'))assert(s.latched);
  }
  await jump('The Chamber of Balance');
  await page.evaluate(()=>{p.x=100; selected=-1;});
  await page.keyboard.down('KeyW');
  await page.waitForFunction(()=>forceHint.cue?.reason==='missing');
  await page.evaluate(()=>{selected=4;});
  await page.waitForFunction(()=>forceHint.cue?.reason==='range'&&effort===0);
  await page.evaluate(()=>{selected=0;});
  await page.waitForFunction(()=>!forceHint.cue&&effort>0);
  await page.waitForFunction(()=>forceAudio.cast?.voice?.source.loop);
  const liftLoop=await page.evaluateHandle(()=>forceAudio.cast.voice);
  await page.keyboard.down('KeyE');
  await page.keyboard.up('KeyW');
  assert(await page.evaluate(voice=>forceAudio.cast?.voice===voice&&!forceAudio.outro,liftLoop),
    'releasing Lift while Push is held leaves the loop running');
  await page.keyboard.up('KeyE');
  assert(await page.evaluate(()=>!forceAudio.cast&&forceAudio.outro?.source.loop===false),
    'releasing Push after Lift plays the outro');
  await jump('The Inner Balance I');
  const drift=await page.evaluate(()=>{
   const m=meditation; m.balanceTime=0;
   const start=medTarget(m);m.balanceTime=2;
   const shifted=medTarget(m);
   m.rocks[0].x=shifted/m.rocks[0].m;
   const compensated=Math.abs(medError(m))<1e-8;
   m.rocks[0].x=0;
   return {moves:Math.abs(shifted-start)>medTolerance(m),compensated,staticFails:Math.abs(medError(m))>medTolerance(m)};
  });
  for(const [name,passed] of Object.entries(drift))assert(passed,name);
  await page.keyboard.press('KeyM');
  await page.waitForFunction(()=>music.muted&&music.master.gain.value<.05&&!fx.muted);
  await page.keyboard.press('KeyM');
  await page.waitForFunction(()=>!music.muted&&music.master.gain.value>.45&&!fx.muted);
  await page.keyboard.press('KeyN');await page.keyboard.press('KeyL');
  assert.deepEqual(errors,[]);
  console.log('Browser smoke tests passed');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
