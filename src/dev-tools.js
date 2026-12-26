function initDevTools(){
const devMenu=document.createElement('aside');devMenu.style.cssText='position:fixed;top:10px;right:10px;z-index:10000;background:#161616f5;color:#eee;border:1px solid #756442;border-radius:8px;padding:12px;font:14px system-ui;max-width:260px;box-shadow:0 6px 24px #0009';
const devScenes=[['awakening','Awakening'],['forest','The Hollow Forest'],['first','First gate'],['ruins','The Forgotten Ruins'],['seal','Hall of Pillars'],['swing','The Broken Passage'],['med1','The Inner Balance I'],['med2','The Inner Balance II'],['chamber','The Chamber of Balance'],['open','Golden gate (open)']];
const devToggle=document.createElement('button');devToggle.textContent='DEV · F2';devToggle.style.cssText='background:#292929;color:#e5c779;border:1px solid #756442;padding:7px 12px;border-radius:4px;cursor:pointer';devMenu.append(devToggle);const devList=document.createElement('div');devList.style.cssText='display:none;gap:5px;margin-top:8px';devMenu.append(devList);document.body.append(devMenu);
function devShow(){devList.style.display=devList.style.display==='none'?'grid':'none';keys.clear();clearForceHint();}devToggle.onclick=devShow;
function devJump(id){keys.clear();intro.remove();introActive=false;awakening=-1;meditation=null;chamber=false;liftUnlocked=false;medNotice=0;forceStrain=0;liftExhausted=false;strainVisual=0;selected=-1;forceTarget=null;reset();
if(id==='awakening'){introActive=true;awakening=0;awakeStart=performance.now();}
if(id==='first')p.x=800;
if(['ruins','seal','swing','med1','med2','chamber','open'].includes(id)){area=1;firstRock=1228;firstGate=1;plate=4050;door=4400;b={x:3040,vx:0,mass:78};p.x=2400;if(id==='seal')p.x=3200;if(id==='swing'){p.x=4450;b.x=4018;gate=1;sealGate=1;}}
if(id==='med1'||id==='med2'){p.x=5410;beginMeditation();if(id==='med2'){medSetup(meditation,1);}}
if(id==='chamber'||id==='open'){liftUnlocked=true;enterChamber();if(id==='open'){cr[0].x=1050;cr[0].y=490;cr[1].x=745;cr[1].y=490;cr[2].x=785;cr[2].y=490;cr[3].x=475;cr[3].y=490;cr[4].x=1090;cr[4].y=490;for(const a of lifts){a.y=490;a.load=a.target;}bolt=boltEnd;latched=true;gateRise=1;p.x=1080;}}
if(!chamber)cam=Math.max(0,Math.min(4320,p.x-420));resetRig();devList.style.display='none';startMusic();}
for(const [id,label] of devScenes){const btn=document.createElement('button');btn.textContent=label;btn.style.cssText='text-align:left;background:#242424;color:#eee;border:1px solid #444;border-radius:4px;padding:8px;cursor:pointer';btn.onclick=()=>devJump(id);devList.append(btn);}addEventListener('keydown',e=>{if(e.code==='F2'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)devShow();}},true);
}
