let awakening=-1,awakeStart=0;const awakeDuration=7500;
const easeAw=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
// Joint coordinates in world units, relative to the feet: x, height, depth.
// Staged ground-contact choreography; coordinates are relative to the final feet.
const awakePoses=[
[0,[-24,9],[-46,12],[-59,15],[-7,12],[12,2],[-12,8],[6,2],[-38,4],[-25,3],[-38,7],[-28,3]],
[.13,[-24,9],[-45,14],[-56,22],[-7,12],[12,2],[-12,8],[6,2],[-37,5],[-25,3],[-39,8],[-29,3]],
[.27,[-22,11],[-40,24],[-48,35],[-5,15],[12,2],[-13,9],[5,2],[-30,13],[-25,3],[-36,12],[-29,3]],
[.43,[-15,18],[-24,38],[-25,50],[2,25],[12,2],[-20,4],[-35,2],[-17,21],[-12,16],[-15,25],[-3,24]],
[.57,[-8,24],[-1,44],[3,56],[9,20],[12,2],[-17,9],[-27,2],[-7,29],[-1,20],[10,32],[9,23]],
[.72,[1,35],[8,55],[12,66],[10,19],[12,2],[-5,17],[-12,2],[13,42],[19,30],[1,40],[-3,29]],
[.85,[0,38],[1,59],[2,70],[5,20],[3,2],[0,20],[-3,2],[4,46],[5,34],[-3,46],[-4,34]],
[1,[0,38],[0,59],[1,70],[4,20],[3,2],[1,20],[-3,2],[2,46],[3,34],[-2,46],[-3,34]]];
function drawAwakening(){const u=awakening;let i=0;while(i<awakePoses.length-2&&u>awakePoses[i+1][0])i++;const a=awakePoses[i],b=awakePoses[i+1],f=easeAw((u-a[0])/(b[0]-a[0]));const yaw=.32*(1-easeAw((u-.35)/.55)),pitch=.12*(1-easeAw((u-.35)/.55));const j=(n,z=0)=>{let x=a[n][0]+(b[n][0]-a[n][0])*f,y=a[n][1]+(b[n][1]-a[n][1])*f; if(n===2||n===3)y+=Math.sin(u*48)*.55*(1-easeAw(u/.3));return [x*Math.cos(yaw)+z*Math.sin(yaw),-y*Math.cos(pitch)+z*Math.sin(pitch)];};
const hip=j(1),sh=j(2),head=j(3),angle=Math.atan2(sh[0]-hip[0],hip[1]-sh[1]);g.save();g.translate(p.x+16,floor);contact(hip[0],0,36,.65);const lit=illumination(p.x+16,floor-35);g.shadowColor=`rgba(255,255,255,${.12+lit*.45})`;g.shadowBlur=2+lit*3;
// Cape follows the shoulder, trails behind the rising torso and never penetrates the floor.
const end=[hip[0]-22+Math.sin(t*.09)*2+wind.flow*4,Math.min(-2,hip[1]+13)];g.save();g.translate(...sh);g.rotate(Math.atan2(end[1]-sh[1],end[0]-sh[0])-Math.PI/2);img('rig_cape',-10,0,25,Math.hypot(end[0]-sh[0],end[1]-sh[1])+3);g.restore();
function leg(k,f,z,far){const h=j(1,z),kn=j(k,z),ft=j(f,z);bone('thigh',h,kn,10,far);bone('shin',kn,[ft[0],ft[1]-5],7,far);g.save();if(far)g.filter='brightness(.65)';img('rig_boot',ft[0]-5,ft[1]-10,13,12);g.restore();}
function arm(e,h,z,far){const ss=j(2,z),target=j(h,z); // Right-facing anatomical two-bone IK.
const L1=13,L2=13,dx=target[0]-ss[0],dy=target[1]-ss[1],raw=Math.hypot(dx,dy),d=Math.max(.5,Math.min(L1+L2-.05,raw)),ux=raw>1e-6?dx/raw:0,uy=raw>1e-6?dy/raw:1;
const ha=[ss[0]+ux*d,ss[1]+uy*d],along=(L1*L1-L2*L2+d*d)/(2*d),bend=Math.sqrt(Math.max(0,L1*L1-along*along));
const el=[ss[0]+ux*along-uy*bend,ss[1]+uy*along+ux*bend];bone('upperarm',ss,el,9,far);bone('forearm',el,ha,7,far);g.save();g.translate(...ha);g.rotate(Math.atan2(ha[1]-el[1],ha[0]-el[0])-Math.PI/2);if(far)g.filter='brightness(.65)';img('rig_hand',-3.5,-1,7,8);g.restore();}
leg(6,7,-4,true);leg(4,5,4,false);arm(10,11,-5,true);g.save();g.translate(...sh);g.rotate(angle);img('rig_torso',-10,-4,21,34);g.restore();g.save();g.translate(...head);g.rotate(angle*.65-.10*Math.sin(u*12)*(1-easeAw(u/.8)));img('rig_hood',-12,-12,25,30);g.restore();arm(8,9,5,false);g.restore();}
function cinematicDraw(){if(meditation){medDraw();return;}if(awakening<0){draw();return;}const u=awakening,wide=easeAw((u-.48)/.52),zoom=3.1-2.1*wide,focusX=Math.max(640/zoom,(p.x+16)*(1-wide)+640*wide),focusY=(floor-28)*(1-wide)+360*wide;g.save();g.fillStyle='#080808';g.fillRect(0,0,1280,720);g.translate(640,360);g.scale(zoom,zoom);g.translate(-focusX,-focusY);draw();g.restore();const fade=1-easeAw(u/.12);if(fade>0){g.fillStyle=`rgba(0,0,0,${fade})`;g.fillRect(0,0,1280,720);}const bars=36*(1-wide);g.fillStyle='#000000';g.fillRect(0,0,1280,bars);g.fillRect(0,720-bars,1280,bars);g.font='13px system-ui';g.fillStyle='#ddd';g.textAlign='right';g.fillText('ESC · overslaan',1250,690);g.textAlign='left';}
function finishAwake(){awakening=-1;introActive=false;keys.clear();resetRig();}
let introActive=true;const intro=document.getElementById('intro');function beginGame(){if(!introActive)return;if(awakening>=0)return;keys.clear();startMusic();intro.classList.add('leaving');awakeStart=performance.now()+1200;awakening=0;setTimeout(()=>intro.remove(),1450);if(matchMedia('(prefers-reduced-motion: reduce)').matches)finishAwake();}
