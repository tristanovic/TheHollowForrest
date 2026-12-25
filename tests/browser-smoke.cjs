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
  for(const label of ['First gate','The Forgotten Ruins','Hall of Pillars','The Broken Passage','The Inner Balance I','The Inner Balance II','The Chamber of Balance','Golden gate (open)']){
   await jump(label);
   const s=await state();
   if(label.includes('Inner Balance'))assert(s.meditation);
   if(label.includes('Chamber'))assert(s.chamber&&s.liftUnlocked&&s.cr.length===5);
   if(label.includes('Golden gate'))assert(s.latched);
  }
  await page.keyboard.press('KeyM');await page.keyboard.press('KeyN');await page.keyboard.press('KeyL');
  assert.deepEqual(errors,[]);
  console.log('Browser smoke tests passed');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
