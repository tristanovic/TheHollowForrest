

const c=document.querySelector('canvas'),g=c.getContext('2d'),keys=new Set(),images={};for(const n of ['rig_hood','rig_torso','rig_upperarm','rig_forearm','rig_hand','rig_thigh','rig_shin','rig_boot','rig_cape','rock','ground','root','ledge','vine','fern','ruin','treeart','vista','tree0','tree1','tree2',...['idle','walk','jump','push'].flatMap((m,i)=>Array.from({length:[4,8,3,4][i]},(_,j)=>m+j))]){let a=new Image();a.src=embeddedAssets[n+(n==='vista'?'.jpg':'.png')];images[n]=a}images.meditate=new Image();images.meditate.src=meditationAsset;let lighting=true;let p,b,cam,gate,won,flash,t=0,charge=0,effort=0,aimTicks=0,aimDir=0,roll=0,grab=0,grip=0,physical=0,dust=[];let mechanismEpoch=0;let area=0,plate=1260,door=1510,firstRock=1228,firstGate=0,seal=false,sealGate=0;const swing={a:0,v:0,x:4840,y:520,dx:0,dy:0,ride:false};const floor=590,platforms=[{x:260,y:485,w:180},{x:690,y:470,w:155},{x:1700,y:465,w:210},{x:2800,y:480,w:180},{x:3300,y:465,w:175},{x:3760,y:465,w:180}];function reset(){Object.assign(swing,{a:0,v:0,x:4840,y:520,dx:0,dy:0,ride:false});area=0;plate=1260;door=1510;firstRock=1228;firstGate=0;seal=false;sealGate=0;p={x:100,y:512,vy:0,dir:1,ground:true,vx:0};b={x:980,vx:0,mass:65};cam=gate=flash=charge=effort=aimTicks=aimDir=roll=0;grab=grip=physical=0;dust=[];won=false;mechanismEpoch++}reset();function force(s){let dx=b.x+32-p.x-16;if(Math.abs(dx)<350){b.vx=Math.sign(dx)*s*12;flash=20;p.dir=Math.sign(dx)||1}}registerGameplayInput();function step(){t++;if(meditation){medStep();return;}updateWind();updateMotes();if(introActive){updateRig();return;}if(won)return;if(chamber){chamberStep();return;}worldStep();}
/* scene: swing */
function movePillar(value,on,x){let next=Math.max(0,Math.min(1,value+(on?.035:-.02)));if(next<value&&t%5===0)dust.push({x:x+Math.random()*35,y:590-next*240,vx:(Math.random()-.5)*2,vy:Math.random()*1.5,life:35});return next;}function rockCollision(from,to){for(const [x,open] of (area?[[3500,sealGate],[door,gate]]:[[door,gate]])){if(floor-open*240<=floor-55)continue;const left=x-64,right=x+35;if(from<=left&&to>left)to=left;else if(from>=right&&to<right)to=right;else if(from>left&&from<right){to=from+32<x+17.5?Math.min(to,left):Math.max(to,right);}}return to;}function blockPillar(x,open,previousX){let bottom=floor-open*240;if(p.y<bottom&&p.y+78>bottom-240&&p.x+32>x&&p.x<x+35){p.x=previousX+16<x+17.5?x-32:x+35;p.vx=0;}}/* render: primitives inline */
// Continuous articulated character, separate simulated cloth mesh.
/* render: wind */
/* audio: wind */
/* render: character */

resetRig();
/* render: lighting */initMotes();
/* render: stone */
/* scene: world render */
/* audio: main */
registerMusicInput();
registerFXInput();


/* scene: awakening */

/* scene: intro */registerIntroInput();/* scene: chamber state */
/* scene: chamber logic */
/* scene: temple atmosphere */

/* scene: chamber render */
let forceTarget=null;
/* render: force-effects */
registerSelectionInput();


/* inner balance: extracted */
registerMeditationInput();


initDevTools();

let last=0,acc=0;function loop(now){acc+=Math.min(100,now-last||16);last=now;while(acc>=1000/60){step();updateFX();acc-=1000/60}if(awakening>=0){awakening=Math.max(0,Math.min(1,(now-awakeStart)/awakeDuration));if(awakening>=1)finishAwake();}cinematicDraw();updateMusic();requestAnimationFrame(loop)}requestAnimationFrame(loop);window.testState=()=>({meditation,liftUnlocked,forceStrain,liftExhausted,chamber,bolt,latched,gateRise,aligned,lifts,cr,selected,p:{...p},b:{...b},gate,won,charge,effort,aimTicks,grab,grip,physical,rig:{lean:rig.lean,aim:rig.aim,walk:rig.walk,air:rig.air,cast:rig.cast,cloth:rig.cloth.map(n=>({...n}))}});