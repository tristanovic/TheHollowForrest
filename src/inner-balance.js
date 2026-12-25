let meditation=null,liftUnlocked=false,medNotice=0;
function medSetup(m,stage,phase=0){m.stage=stage;m.phase=phase;m.hold=0;m.phaseAge=0;m.balanceTime=0;m.angle=0;m.av=0;m.drag=0;m.rocks=stage?[{m:1,x:-270},{m:2,x:190},{m:3,x:-145},{m:4,x:270}]:phase?[{m:1,x:-170},{m:3,x:155}]:[{m:1,x:0}];medInit(m);}
function beginMeditation(){keys.clear();meditation={age:0,stage:0,hold:0,angle:0,av:0,drag:0,done:0,phase:0,rocks:[]};medSetup(meditation,0);}
function medHeight(m,r){return -90-r.m*12+(m.stage?Math.sin(m.balanceTime*.85+r.m*1.7)*7:0);}
function medTarget(m){const t=m.balanceTime,amp=m.stage?185:m.phase?105:65;return amp*(.72*Math.sin(t*(m.stage?1.05:.75))+.28*Math.sin(t*1.71));}
function medError(m){return m.rocks.reduce((s,r)=>s+r.m*r.x,0)-medTarget(m);}
function medTolerance(m){return m.stage?42:m.phase?36:24;}
function medInit(m){for(let r of m.rocks){if(r.y===undefined){r.y=-20;r.vy=0;r.v=0;r.power=0;}}if(m.drag<0)m.drag=0;}
function medStep(){const m=meditation;m.age++;m.phaseAge++;medInit(m);if(m.done){if(++m.done>150){liftUnlocked=true;meditation=null;enterChamber();medNotice=240;keys.clear();}return;}
for(let i=0;i<m.rocks.length;i++){let r=m.rocks[i],active=i===m.drag,up=active&&keys.has('KeyW'),q=active&&keys.has('KeyQ'),e=active&&keys.has('KeyE');let target=medHeight(m,r),gravity=.065+r.m*.018;r.power=Math.max(0,Math.min(1,r.power+(up?.023:-.0035)));let lift=r.power*(gravity*2.15);let near=Math.abs(r.y-target)<15&&Math.abs(r.vy)<.65;if(near&&!up&&r.power>.28&&r.power<.68){r.vy+=(target-r.y)*.012;r.vy*=.86;r.power+=(1/2.15-r.power)*.045;}else{r.vy+=(gravity-lift);r.vy*=.97;}r.y+=r.vy;if(r.y>-18){r.y=-18;r.vy=0;}if(r.y< -205){r.y=-205;r.vy=Math.max(0,r.vy);r.power*=.96;}let dir=Math.sign(r.x)||Math.sign(medTarget(m))||1;r.v=(r.v+(e?dir*.11:0)-(q?dir*.11:0)/(1+r.m*.15))*.91;r.x+=r.v;if(Math.abs(r.x)>320){r.x=Math.sign(r.x)*320;r.v=0;}}
const ready=m.rocks.every(r=>Math.abs(r.y-medHeight(m,r))<19&&Math.abs(r.vy)<.9);if(ready||m.balanceTime>0)m.balanceTime+=(1+Math.min(1,m.hold/240)*.55)/60;
const torque=medError(m),target=Math.max(-.30,Math.min(.30,torque/1800));m.av=(m.av+(target-m.angle)*.025)*.85;m.angle+=m.av;
const separated=m.rocks.every((r,i)=>m.rocks.every((q,j)=>i===j||Math.hypot(r.x-q.x,r.y-q.y)>=(44+r.m*17+44+q.m*17)*.43));const stable=Math.abs(torque)<medTolerance(m)&&separated&&m.rocks.every(r=>Math.abs(r.y-medHeight(m,r))<15&&Math.abs(r.vy)<.65&&Math.abs(r.v)<.4);m.hold=stable?m.hold+1:Math.max(0,m.hold-(Math.abs(torque)>medTolerance(m)*2.5?1:0));if(m.hold>=240){if(!m.stage&&!m.phase)medSetup(m,0,1);else if(!m.stage)medSetup(m,1);else m.done=1;}}
function medPointer(e){let b=c.getBoundingClientRect();return [(e.clientX-b.left)*1280/b.width-640,(e.clientY-b.top)*720/b.height-320];}
