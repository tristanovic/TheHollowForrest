const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.goto('http://127.0.0.1:8000/index.html');
  await page.waitForFunction(()=>typeof window.testState==='function');
  const state=()=>page.evaluate(()=>window.testState());
  const jump=async label=>{await page.keyboard.press('F2');await page.getByRole('button',{name:label,exact:true}).click();await page.waitForTimeout(250);};
  await page.locator('#begin').click();
  await jump('The Hollow Forest');
  const x=(await state()).p.x;
  await page.keyboard.down('KeyD');await page.waitForTimeout(400);await page.keyboard.up('KeyD');
  assert((await state()).p.x>x,'movement');
  await page.keyboard.press('Space');await page.waitForTimeout(100);
  assert((await state()).p.y<512,'jump');
  // Run deterministic mechanics checks synchronously, without animation-frame interference.
  await jump('First gate');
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
  const worldOutro=await page.evaluateHandle(()=>forceAudio.outro);
  await page.keyboard.up('KeyE');
  assert(await page.evaluate(voice=>forceAudio.outro===voice,worldOutro),
    'duplicate key-up does not start a second outro');
  await page.keyboard.down('KeyQ');
  await page.waitForFunction(()=>forceAudio.cast?.voice?.source.loop&&!forceAudio.outro);
  await page.evaluate(()=>dispatchEvent(new Event('blur')));
  assert(await page.evaluate(()=>!forceAudio.cast&&!forceAudio.outro),
    'loss of focus cancels the loop without an outro');
  await page.keyboard.up('KeyQ');
  for(const label of ['First gate','The Forgotten Ruins','Hall of Pillars','The Broken Passage','The Inner Balance I','The Inner Balance II','The Chamber of Balance','Golden gate (open)']){
   await jump(label);
   const s=await state();
   if(label.includes('Inner Balance'))assert(s.meditation);
   if(label.includes('Chamber'))assert(s.chamber&&s.liftUnlocked&&s.cr.length===5);
   if(label.includes('Golden gate'))assert(s.latched);
  }
  await jump('The Chamber of Balance');
  await page.evaluate(()=>{p.x=100; selected=0;});
  await page.keyboard.down('KeyW');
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
  await page.keyboard.press('KeyM');await page.keyboard.press('KeyN');await page.keyboard.press('KeyL');
  assert.deepEqual(errors,[]);
  console.log('Browser smoke tests passed');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
