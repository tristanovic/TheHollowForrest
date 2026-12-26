const forceRange=350;

function worldForceTarget(){
  if(forceTarget==='swing'&&area)return {x:swing.x,y:swing.y+24,isSwing:true};
  if(forceTarget==='rock')return {x:b.x+32,y:floor-32,isSwing:false};
  return null;
}

function chamberForceTarget(){
  if(selected===5)return {x:bolt,y:lockY,isBolt:true};
  const rock=cr[selected];
  return rock?{x:rock.x,y:rock.y-rock.h/2,rock,isBolt:false}:null;
}

function worldForceInRange(dx){return Math.abs(dx)<forceRange;}
function chamberForceInRange(x,y){return Math.hypot(x-p.x-16,y-p.y-40)<forceRange;}

function force(s){let dx=b.x+32-p.x-16;if(worldForceInRange(dx)){b.vx=Math.sign(dx)*s*12;flash=20;p.dir=Math.sign(dx)||1}}
/* extraction boundary */
const strainDurations=[30,24,18,12,8];let forceStrain=0,liftExhausted=false,strainVisual=0;
function strainTick(request,mass,held){if(!held)liftExhausted=false;const active=request&&!liftExhausted&&forceStrain<1;if(active){forceStrain=Math.min(1,forceStrain+1/(60*strainDurations[mass-1]));if(forceStrain>=1-1e-10){forceStrain=1;liftExhausted=true;return false;}}else{forceStrain=Math.max(0,forceStrain-1/480);}return active;}

/* extraction boundary */
function worldCast(d,swingTarget,hasTarget,dx){let casting=hasTarget&&!grab&&(keys.has("KeyE")!==keys.has("KeyQ"))&&worldForceInRange(dx)&&p.ground&&!d; let direction=keys.has('KeyE')?1:-1;if(casting){if(aimDir!==direction){aimTicks=0;charge=effort=0;}aimDir=direction;aimTicks++;p.dir=Math.sign(dx)||1;}else{aimTicks=aimDir=0;}let applying=casting&&aimTicks>15;charge=applying?Math.min(1,charge+.012):0;effort=applying?charge:0;if(applying){let f=charge*1.35; if(!swingTarget&&f>.53)b.vx+=Math.sign(dx)*(keys.has("KeyE")?1:-1)*(f-.53);if(!swingTarget&&t%3===0)dust.push({x:b.x+32+(Math.random()-.5)*60,y:floor-5,vx:(Math.random()-.5)*2,vy:-Math.random()*2,life:35});}return {casting,applying,direction};}
/* extraction boundary */
function chamberCast(){const target=chamberForceTarget(),r=target?.rock,isBolt=target?.isBolt;let lift=keys.has('KeyW'),h=+(keys.has('KeyE'))- +(keys.has('KeyQ'));let cast=target&&(h||(!isBolt&&lift))&&chamberForceInRange(target.x,target.y);let lifting=strainTick(!!(cast&&r&&lift),r?.m||1,lift);if(lift&&r&&!lifting)cast=false;strainVisual+=(forceStrain-strainVisual)*.12;liftPower=cast?Math.min(1,liftPower+.025):0;effort=liftPower;aimTicks=cast?Math.min(15,aimTicks+1):0;aimDir=h;if(cast){const dx=target.x-p.x-16;p.dir=Math.sign(dx)||1;if(isBolt&&!latched){boltV+=h*Math.sign(dx)*liftPower*.65;}else if(r){if(lifting){const maxRiseSpeed=3.35-(r.m-1)*.52;const liftAccel=.38+(.54-(r.m-1)*.085);r.vy-=liftPower*liftAccel;r.vy=Math.max(-maxRiseSpeed-.38,r.vy);if(r.y<=285)r.vy=Math.max(.0,r.vy);}r.vx+=h*Math.sign(dx)*liftPower*.6/r.m;}}
}
