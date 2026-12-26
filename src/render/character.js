const rig={};
const fullStride=96;
const stancePart=.47;
const blendPose=(a,b,u)=>a+(b-a)*u;
const unitPose=value=>Math.max(0,Math.min(1,value));
const smoothPose=value=>{const u=unitPose(value);return u*u*(3-2*u);};

function resetRig(){
  Object.assign(rig,{
    phase:0,stride:fullStride,gaitDirection:1,walk:0,air:0,rise:0,fall:0,cast:0,aim:0,lift:0,pull:0,
    land:0,landingTicks:0,landingStrength:0,wasGround:p.ground,prevFall:0,
    lean:0,turn:0,dir:p.dir,cloth:[],prevX:p.x,prevY:p.y
  });
}

function bodyPose(hip,angle,gaze,feet,hands){
  const shoulder=[hip[0]+Math.sin(angle)*21,hip[1]-Math.cos(angle)*21];
  const headAngle=angle*.63+gaze;
  const head=[shoulder[0]+1+Math.sin(headAngle)*11,shoulder[1]-Math.cos(headAngle)*11];
  return {hip,shoulder,head,angle,headAngle,feet,hands};
}

function footCycle(phase,stride){
  const progress=phase-Math.floor(phase);
  const reach=stride*stancePart*.5;
  if(progress<stancePart)return [reach-progress*stride,0,0];
  const swing=(progress-stancePart)/(1-stancePart);
  const lift=Math.sin(Math.PI*swing);
  return [blendPose(-reach,reach,smoothPose(swing)),-10*lift*lift,.27*Math.sin(swing*2*Math.PI)*lift];
}

function pose(){
  const r=rig,ground=1-r.air;
  const phase=(r.phase+Math.PI/2)/(2*Math.PI);
  const breath=Math.sin(t*.071)*.60*(1-r.walk);
  const strain=chamber?unitPose((strainVisual-.45)/.55):0;
  const weight=r.walk*(1-r.aim*.35)*ground;
  const hip=[
    r.lean*2.7-r.land*2+r.turn*2,
    -37+breath+r.walk*(1.9-1.6*Math.cos(4*Math.PI*phase))*ground+r.land*7+grip*3+strain*r.aim*4+r.rise*3
  ];
  const angle=r.lean-r.land*.25+r.turn*.18;
  const gaze=-r.lean*.32+Math.sin(t*.037)*.038*(1-r.aim)-r.rise*.10+r.fall*.11;
  const feet=[],hands=[];
  const base=bodyPose(hip,angle,gaze,feet,hands);
  for(const near of [true,false]){
    const offset=near?1:-1;
    const [step,height,tilt]=footCycle(phase+(near?0:.5),r.stride);
    const stance=offset*(4+r.aim*7+grip*3);
    const tuck=near?10:-11;
    const footY=p.ground?height*weight:blendPose(height*weight,-(near?5:12)-r.rise*7+r.fall*4,r.air);
    const footTilt=p.ground&&footY>-.2?0:tilt*weight*r.gaitDirection+offset*r.air*.20-r.fall*.12;
    feet.push([
      blendPose(stance+step*weight*r.gaitDirection,tuck*(.7+r.rise*.35),r.air),
      footY,
      footTilt
    ]);
    const {shoulder}=base;
    const swing=-step*.30*weight*r.gaitDirection;
    let x=shoulder[0]+offset*3+swing+offset*r.air*9+r.land*6;
    let y=shoulder[1]+24-Math.abs(swing)*.24-r.air*(near?9:5)-r.land*7+breath;
    const tremor=Math.sin(t*1.7+offset*.9)*r.cast*(.5+strain*1.4);
    const reach=blendPose(near?26:14,near?16:9,r.pull);
    const castX=shoulder[0]+blendPose(reach,near?19:13,r.lift);
    const castY=shoulder[1]+blendPose((near?5:13)-r.pull*5,(near?-8:-4)+strain*4,r.lift);
    const reachWeight=r.aim*(near?1:blendPose(.60,1,r.lift));
    x=blendPose(x,castX,reachWeight);
    y=blendPose(y,castY+tremor,reachWeight);
    hands.push([blendPose(x,near?23:19,grip),blendPose(y,near?-39:-43,grip),false]);
  }
  return base;
}

function updateRig(cinematicPose){
  const r=rig;
  const dx=p.x-r.prevX,dy=p.y-r.prevY;
  const jumped=Math.abs(dx)>80||Math.abs(dy)>95;
  const travel=jumped?0:dx-(!chamber&&swing.ride?swing.dx:0);
  const speed=Math.abs(travel);
  if(speed>.15)r.gaitDirection=Math.sign(travel*p.dir);
  if(p.dir!==r.dir)r.turn=1;
  r.turn*=.76;
  r.stride=blendPose(fullStride,63,grip);
  if(p.ground)r.phase+=speed/r.stride*2*Math.PI;
  r.walk=blendPose(r.walk,p.ground?unitPose(speed/blendPose(4.5,1.35,grip)):0,p.ground ? .23 : .35);
  r.air=blendPose(r.air,p.ground?0:1,p.ground ? .43 : .34);
  r.rise=blendPose(r.rise,p.ground?0:unitPose(-p.vy/13),.34);
  r.fall=blendPose(r.fall,p.ground?0:unitPose(p.vy/14),.29);
  r.cast=blendPose(r.cast,effort,.19);
  r.aim=blendPose(r.aim,aimTicks?unitPose(aimTicks/8):0,.31);
  r.pull=blendPose(r.pull,aimDir<0?1:0,.25);
  r.lift=blendPose(r.lift,chamber&&keys.has('KeyW')&&aimTicks?1:0,.25);
  if(p.ground&&!r.wasGround){
    r.landingTicks=12;
    r.landingStrength=unitPose((r.prevFall+4)/17);
  }
  const time=12-r.landingTicks;
  r.land=r.landingStrength*Math.min(time/2,(12-time)/10);
  if(r.landingTicks>0)r.landingTicks--;
  r.wasGround=p.ground;
  r.prevFall=p.vy;
  const velocityLean=travel*p.dir*.054;
  const forceLean=r.aim*blendPose(.26,-.12,r.pull)*(1-r.lift*.62);
  const gripLean=physical>0 ? .46 : physical<0 ? -.32 : 0;
  r.lean=blendPose(r.lean,blendPose(velocityLean,gripLean,grip)+forceLean,.22);
  updateCape(cinematicPose||pose(),jumped,speed);
  r.dir=p.dir;
  r.prevX=p.x;
  r.prevY=p.y;
}

function updateCape(character,jumped,speed){
  const side=p.dir;
  const ax=p.x+16+side*(character.shoulder[0]-5);
  const ay=p.y+78+character.shoulder[1]+3;
  const top=ay-(p.ground?4:9);
  const hem=p.y+73;
  if(!rig.cloth.length||jumped){
    rig.cloth=Array.from({length:8},(_,i)=>{
      const x=ax-side*i*4,y=Math.min(hem,ay+i*5);
      return {x,y,px:x,py:y};
    });
  }
  const nodes=rig.cloth;
  for(let i=1;i<nodes.length;i++){
    const node=nodes[i],vx=(node.x-node.px)*.90,vy=(node.y-node.py)*.90;
    node.px=node.x;
    node.py=node.y;
    const trail=ax-side*(i*2.1+speed*i*.44);
    node.x+=vx+(trail-node.x)*.038+wind.flow*i*.045+Math.sin(t*.08+i*.68)*.12;
    node.y+=vy+.32-rig.cast*.13-speed*i*.010;
  }
  for(let pass=0;pass<6;pass++){
    nodes[0].x=ax;
    nodes[0].y=ay;
    for(let i=1;i<nodes.length;i++){
      const a=nodes[i-1],b=nodes[i],dx=b.x-a.x,dy=b.y-a.y;
      const length=Math.hypot(dx,dy)||1;
      const delta=(length-6.7)/length;
      if(i>1){
        a.x+=dx*delta*.5;
        a.y+=dy*delta*.5;
      }
      b.x-=dx*delta*(i===1?1:.5);
      b.y-=dy*delta*(i===1?1:.5);
      if(b.y<top){
        b.y=top;
        b.py=Math.max(b.py,top);
      }
      if(p.ground)b.y=Math.min(hem,b.y);
    }
  }
}

function drawCloth(){
  const nodes=rig.cloth;
  if(nodes.length<2)return;
  g.save();
  const tip=nodes[nodes.length-1],root=nodes[0];
  const grad=g.createLinearGradient(root.x,root.y,tip.x,tip.y);
  grad.addColorStop(0,'#444');
  grad.addColorStop(.33,'#232323');
  grad.addColorStop(1,'#090909');
  const edge=nodes.map((v,i)=>[v.x-3-i*1.0,v.y-1]);
  const inner=nodes.map((v,i)=>[v.x+3+i*.55,v.y+1]);
  const tipIndex=nodes.length-1;
  const hem=p.ground?Math.min(p.y+78,tip.y+5):tip.y+5;
  g.beginPath();
  g.moveTo(...edge[0]);
  for(const point of edge.slice(1))g.lineTo(...point);
  g.lineTo(tip.x-2,hem);
  g.lineTo(...inner[tipIndex]);
  for(let i=tipIndex-1;i>=0;i--)g.lineTo(...inner[i]);
  g.closePath();
  g.fillStyle=grad;
  g.fill();
  g.strokeStyle='#494949';
  g.lineWidth=.65;
  g.stroke();
  const texture=images.rig_cape;
  if(texture.complete&&texture.naturalWidth){
    g.clip();
    for(let i=0;i<tipIndex;i++){
      const left=edge[i],right=inner[i],next=edge[i+1];
      g.save();
      g.transform(right[0]-left[0],right[1]-left[1],next[0]-left[0],next[1]-left[1],left[0],left[1]);
      g.globalAlpha=.72;
      g.drawImage(texture,0,i*texture.height/tipIndex,texture.width,texture.height/tipIndex,0,0,1,1.08);
      g.restore();
    }
  }
  g.restore();
}

function bendJoint(origin,end,upper,lower,bend){
  const dx=end[0]-origin[0],dy=end[1]-origin[1];
  const length=Math.hypot(dx,dy)||.001;
  const reach=Math.max(Math.abs(upper-lower)+.01,Math.min(length,upper+lower));
  const along=(upper*upper-lower*lower+reach*reach)/(2*reach);
  const height=Math.sqrt(Math.max(0,upper*upper-along*along))*bend;
  const fraction=along/reach;
  return [origin[0]+dx*fraction+dy/length*height,origin[1]+dy*fraction-dx/length*height];
}

function bone(name,a,b,width,far=false,over=2){
  const dx=b[0]-a[0],dy=b[1]-a[1];
  g.save();
  g.translate(...a);
  g.rotate(Math.atan2(dy,dx)-Math.PI/2);
  if(far)g.filter='brightness(.65)';
  img('rig_'+name,-width/2,-over,width,Math.hypot(dx,dy)+over*2);
  g.restore();
}

function drawCharacterLeg(hip,foot,far){
  const [x,y,tilt]=foot;
  const root=[hip[0]+(far?-3:3),hip[1]+1];
  const ankle=[x+Math.sin(tilt)*6,y-Math.cos(tilt)*6];
  const knee=bendJoint(root,ankle,19,18,1);
  bone('thigh',root,knee,10,far);
  bone('shin',knee,ankle,7,far);
  g.save();
  g.translate(x,y);
  g.rotate(tilt);
  if(far)g.filter='brightness(.65)';
  img('rig_boot',-5,-12,13,12);
  g.restore();
}

function drawCharacterArm(shoulder,hand,far){
  const root=[shoulder[0]+(far?-3:4),shoulder[1]+4];
  const wrist=[hand[0],hand[1]];
  const elbow=bendJoint(root,wrist,13,12,far?-.88:-1);
  const angle=Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0])-Math.PI/2;
  bone('upperarm',root,elbow,9,far);
  bone('forearm',elbow,wrist,7,far,1);
  g.save();
  g.translate(...wrist);
  g.rotate(blendPose(angle,-Math.PI/2,Number(hand[2])));
  if(far)g.filter='brightness(.65)';
  img('rig_hand',-3.5,-1,7,8);
  g.restore();
}

function drawPlayerPose(character,keyLight=0){
  const {hip,shoulder,head,angle,headAngle,feet,hands}=character;
  drawCloth();
  g.save();
  g.translate(p.x+16,p.y+78);
  g.scale(p.dir,1);
  if(lighting){
    const lit=Math.max(keyLight,illumination(p.x+16,p.y+78+shoulder[1]));
    g.shadowColor=`rgba(255,255,255,${.12+lit*.65})`;
    g.shadowBlur=1.5+lit*5;
    g.shadowOffsetY=-1;
  }
  drawCharacterLeg(hip,feet[1],true);
  drawCharacterArm(shoulder,hands[1],true);
  drawCharacterLeg(hip,feet[0],false);
  g.save();
  g.translate(...shoulder);
  g.rotate(angle);
  img('rig_torso',-10,-4,21,34);
  g.restore();
  g.save();
  g.translate(...head);
  g.rotate(headAngle);
  img('rig_hood',-12,-12,25,30);
  g.restore();
  drawCharacterArm(shoulder,hands[0],false);
  g.restore();
}

function drawCharacter(){
  if(awakening>=0){
    drawAwakening();
  }else{
    drawPlayerPose(pose());
  }
}
