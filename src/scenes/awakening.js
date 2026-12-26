let awakening=-1,awakeStart=0;
const awakeDuration=7500;

// Time, pelvis, torso pitch, gaze, near/far soles, near/far wrists.
// A planted wrist keeps its position while the chest lifts away from it.
const awakeningKeys=[
  [0,[-24,-10],-1.40,.20,[14,0,0],[6,0,0],[-37,-3,1],[-44,-4,1]],
  [.10,[-24,-10],-1.36,.40,[14,0,0],[6,0,0],[-37,-3,1],[-44,-4,1]],
  [.20,[-22,-11],-.99,.37,[14,0,0],[6,0,0],[-27,-2,1],[-36,-3,1]],
  [.29,[-19,-13],-.70,.26,[14,0,0],[-4,-3,-.13],[-27,-2,1],[-36,-3,1]],
  [.34,[-18,-14],-.53,.28,[14,0,0],[-13,-2,-.08],[-27,-2,1],[-34,-7,.70]],
  [.38,[-17,-15],-.38,.29,[14,0,0],[-18,0,0],[-25,-8,.70],[-32,-11,.40]],
  [.46,[-10,-18],.27,.20,[14,0,0],[-18,0,0],[-15,-13,.25],[-14,-16,0]],
  [.55,[-3,-23],.63,.02,[14,0,0],[-18,0,0],[15,-21,0],[3,-22,0]],
  [.67,[2,-32],.37,-.10,[14,0,0],[-18,0,0],[17,-27,0],[5,-29,0]],
  [.75,[2,-38],.06,-.12,[14,0,0],[-12,-5,-.10],[11,-34,0],[-5,-38,0]],
  [.82,[1,-37],-.06,.03,[14,0,0],[-4,0,0],[7,-35,0],[-7,-37,0]],
  [.90,[0,-36],.05,.10,[8,-4,.14],[-4,0,0],[6,-34,0],[-4,-36,0]],
  [.96,[0,-37],.02,.04,[4,0,0],[-4,0,0],[4,-34,0],[-3,-34,0]],
  [1,[0,-37],0,0,[4,0,0],[-4,0,0],[3,-34,0],[-3,-34,0]]
];

function awakeningPose(progress){
  let index=0;
  while(index<awakeningKeys.length-2&&progress>awakeningKeys[index+1][0])index++;
  const left=awakeningKeys[index],right=awakeningKeys[index+1];
  const before=awakeningKeys[index-1],after=awakeningKeys[index+2];
  const span=right[0]-left[0],u=unitPose((progress-left[0])/span);
  const u2=u*u,u3=u2*u;
  // Monotone cubic motion preserves the authored contact holds without easing every joint to a stop.
  const tangent=(a,b)=>a*b>0?2*a*b/(a+b):0;
  const sample=(field,axis)=>{
    const get=frame=>axis===undefined?frame[field]:frame[field][axis];
    const a=get(left),b=get(right),slope=(b-a)/span;
    const inSpeed=before?tangent((a-get(before))/(left[0]-before[0]),slope):0;
    const outSpeed=after?tangent(slope,(get(after)-b)/(after[0]-right[0])):0;
    return (2*u3-3*u2+1)*a+(u3-2*u2+u)*span*inSpeed+(-2*u3+3*u2)*b+(u3-u2)*span*outSpeed;
  };
  const rest=pose(),settle=smoothPose((progress-.94)/.06);
  const vector=(field,target)=>target.map((value,axis)=>blendPose(sample(field,axis),value,settle));
  const hip=vector(1,rest.hip);
  const angle=blendPose(sample(2),rest.angle,settle);
  const gaze=blendPose(sample(3),rest.headAngle-rest.angle*.63,settle);
  return bodyPose(
    hip,angle,gaze,
    [vector(4,rest.feet[0]),vector(5,rest.feet[1])],
    [vector(6,rest.hands[0]),vector(7,rest.hands[1])]
  );
}

function drawAwakening(){
  const character=awakeningPose(awakening);
  const keyLight=.46*(1-smoothPose((awakening-.63)/.37));
  if(lighting&&keyLight>0){
    const x=p.x+16+character.shoulder[0],y=p.y+78+character.shoulder[1]-12;
    g.save();
    g.globalCompositeOperation='screen';
    const falloff=g.createRadialGradient(x,y,4,x,y,58);
    falloff.addColorStop(0,`rgba(205,205,205,${keyLight*.38})`);
    falloff.addColorStop(1,'#ccc0');
    g.fillStyle=falloff;
    g.fillRect(x-58,y-58,116,116);
    g.restore();
  }
  contact(p.x+16+character.hip[0],p.y+78,33,.52);
  drawPlayerPose(character,keyLight);
}

function cinematicDraw(){
  if(meditation){
    medDraw();
    return;
  }
  if(awakening<0){
    draw();
    return;
  }
  const u=awakening,wide=smoothPose((u-.56)/.44);
  const close=blendPose(3.55,3.15,smoothPose(u/.61));
  const zoom=blendPose(close,1,wide);
  const focusX=Math.max(640/zoom,blendPose(p.x+55,640,wide));
  const focusY=blendPose(p.y+78+blendPose(-13,-36,smoothPose((u-.18)/.56)),360,wide);
  g.save();
  g.fillStyle='#080808';
  g.fillRect(0,0,1280,720);
  g.translate(640,360);
  g.scale(zoom,zoom);
  g.translate(-focusX,-focusY);
  draw();
  g.restore();

  const fade=1-smoothPose(u/.085);
  if(fade>0){
    g.fillStyle=`rgba(0,0,0,${fade})`;
    g.fillRect(0,0,1280,720);
  }
  const bars=35*(1-wide);
  g.fillStyle='#000';
  g.fillRect(0,0,1280,bars);
  g.fillRect(0,720-bars,1280,bars);
  g.save();
  g.globalAlpha=1-wide;
  g.font='13px system-ui';
  g.fillStyle='#ddd';
  g.textAlign='right';
  g.fillText('ESC · overslaan',1250,690);
  g.restore();
}

function finishAwake(){
  const completed=awakening>=1;
  awakening=-1;
  introActive=false;
  keys.clear();
  if(!completed)resetRig();
}

let introActive=true;
const intro=document.getElementById('intro');
function beginGame(){
  if(!introActive||awakening>=0)return;
  keys.clear();
  startMusic();
  intro.classList.add('leaving');
  awakeStart=performance.now()+1200;
  awakening=0;
  rig.cloth.length=0;
  setTimeout(()=>intro.remove(),1450);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)finishAwake();
}
