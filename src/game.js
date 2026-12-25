

const c=document.querySelector('canvas'),g=c.getContext('2d'),keys=new Set(),images={};for(const n of ['rig_hood','rig_torso','rig_upperarm','rig_forearm','rig_hand','rig_thigh','rig_shin','rig_boot','rig_cape','rock','ground','root','ledge','vine','fern','ruin','treeart','vista','tree0','tree1','tree2',...['idle','walk','jump','push'].flatMap((m,i)=>Array.from({length:[4,8,3,4][i]},(_,j)=>m+j))]){let a=new Image();a.src=embeddedAssets[n+(n==='vista'?'.jpg':'.png')];images[n]=a}images.meditate=new Image();images.meditate.src=meditationAsset;let lighting=true;let p,b,cam,gate,won,flash,t=0,charge=0,effort=0,aimTicks=0,aimDir=0,roll=0,grab=0,grip=0,physical=0,dust=[];let mechanismEpoch=0;let area=0,plate=1260,door=1510,firstRock=1228,firstGate=0,seal=false,sealGate=0;const swing={a:0,v:0,x:4840,y:520,dx:0,dy:0,ride:false};const floor=590,platforms=[{x:260,y:485,w:180},{x:690,y:470,w:155},{x:1700,y:465,w:210},{x:2800,y:480,w:180},{x:3300,y:465,w:175},{x:3760,y:465,w:180}];function reset(){Object.assign(swing,{a:0,v:0,x:4840,y:520,dx:0,dy:0,ride:false});area=0;plate=1260;door=1510;firstRock=1228;firstGate=0;seal=false;sealGate=0;p={x:100,y:512,vy:0,dir:1,ground:true,vx:0};b={x:980,vx:0,mass:65};cam=gate=flash=charge=effort=aimTicks=aimDir=roll=0;grab=grip=physical=0;dust=[];won=false;mechanismEpoch++}reset();function force(s){let dx=b.x+32-p.x-16;if(Math.abs(dx)<350){b.vx=Math.sign(dx)*s*12;flash=20;p.dir=Math.sign(dx)||1}}registerGameplayInput();function step(){t++;if(meditation){medStep();return;}updateWind();updateMotes();if(introActive){updateRig();return;}if(won)return;if(chamber){chamberStep();return;}worldStep();}
/* scene: swing */
function movePillar(value,on,x){let next=Math.max(0,Math.min(1,value+(on?.035:-.02)));if(next<value&&t%5===0)dust.push({x:x+Math.random()*35,y:590-next*240,vx:(Math.random()-.5)*2,vy:Math.random()*1.5,life:35});return next;}function rockCollision(from,to){for(const [x,open] of (area?[[3500,sealGate],[door,gate]]:[[door,gate]])){if(floor-open*240<=floor-55)continue;const left=x-64,right=x+35;if(from<=left&&to>left)to=left;else if(from>=right&&to<right)to=right;else if(from>left&&from<right){to=from+32<x+17.5?Math.min(to,left):Math.max(to,right);}}return to;}function blockPillar(x,open,previousX){let bottom=floor-open*240;if(p.y<bottom&&p.y+78>bottom-240&&p.x+32>x&&p.x<x+35){p.x=previousX+16<x+17.5?x-32:x+35;p.vx=0;}}function img(n,x,y,w,h){let a=images[n];if(a.complete&&a.naturalWidth)g.drawImage(a,x,y,w,h)}function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
// Continuous articulated character, separate simulated cloth mesh.
const wind={flow:-.5,travel:0,gust:.2,lines:[],audio:null};
function updateWind(){const target=-Math.max(.25,.55+1.25*Math.pow(.5+.5*Math.sin(t*.009),3)+.35*Math.sin(t*.0031));wind.flow+=(target-wind.flow)*.025;wind.travel+=wind.flow;wind.gust=Math.max(0,Math.min(1,(-wind.flow-.25)/1.8));
if(t%10===0&&Math.random()<.42+wind.gust*.5&&wind.lines.length<24){const x=cam+180+Math.random()*1240,y=95+Math.random()*455;wind.lines.push({age:0,life:100+Math.random()*100,seed:Math.random(),head:{x,y},points:[],spin:Math.random()<.5?-1:1,phase:Math.random()*6.28});}
for(const l of wind.lines){l.age++;const u=l.age/l.life, h=l.head, speed=2.2-wind.flow*2.9, a=l.phase+l.age*.11;const curl=Math.pow(Math.max(0,Math.sin(Math.PI*u)),2);const vx=-speed+Math.cos(a)*speed*1.35*curl,vy=Math.sin(a)*speed*1.55*curl*l.spin+Math.sin(h.x*.012+t*.035)*.7;h.x+=vx;h.y+=vy;
if(u<.82)l.points.push({x:h.x,y:h.y,born:l.age});for(const q of l.points){const age=l.age-q.born; q.x-=speed*(.23+.003*age)+Math.sin(q.y*.025+t*.04)*.55;q.y+=Math.sin(q.x*.019+t*.055+l.phase)*(.45+age*.012)+Math.cos(q.y*.035-t*.025)*.35;}l.points=l.points.filter(q=>l.age-q.born<65);}
wind.lines=wind.lines.filter(l=>l.age<l.life&& (l.age<5||l.points.length));}
function drawWind(){g.save();g.lineCap='round';g.lineJoin='round';g.strokeStyle='#dedede';for(const l of wind.lines){const u=l.age/l.life,fade=Math.pow(Math.sin(Math.PI*u),.8),pts=l.points;if(pts.length<3)continue;for(let j=1;j<pts.length-1;j++){const a=pts[j-1],b=pts[j],d=pts[j+1],age=l.age-b.born;const taper=Math.sin(Math.PI*j/(pts.length-1));g.globalAlpha=fade*Math.pow(Math.max(0,1-age/65),.65)*(.13+wind.gust*.24)*Math.pow(taper,.55);g.lineWidth=(.65+l.seed*.8)*(.45+.55*taper);g.beginPath();g.moveTo((a.x+b.x)*.5-cam,(a.y+b.y)*.5);g.quadraticCurveTo(b.x-cam,b.y,(b.x+d.x)*.5-cam,(b.y+d.y)*.5);g.stroke();}}g.restore();}
/* audio: wind */
const rig={phase:0,walk:0,air:0,cast:0,aim:0,land:0,wasGround:true,dir:1,lean:0,cloth:[],prevX:0,prevY:0};
function resetRig(){Object.assign(rig,{phase:0,walk:0,air:0,cast:0,aim:0,land:0,wasGround:true,dir:p.dir,lean:0,cloth:[],prevX:p.x,prevY:p.y});}
function pose(){let w=rig.walk,a=rig.air,s=rig.cast,k=rig.phase, bob=(Math.cos(k*2)*1.8-1)*w+Math.sin(t*.065)*.65*(1-w), crouch=rig.land*7+grip*3+(chamber?Math.max(0,strainVisual-.5)*8:0);return {hip:[rig.lean*.20,-38+bob+crouch],shoulder:[rig.lean,-59+bob+crouch],head:[rig.lean*1.35+1,-70+bob+crouch],w,a,s,k};}
function updateRig(){let r=rig;r.walk+=(Math.min(1,Math.abs(p.vx)/(grab?1.55:4.6))*(p.ground?1:0)-r.walk)*.15;r.air+=((p.ground?0:1)-r.air)*.19;r.cast+=(effort-r.cast)*.16;let u=Math.min(1,aimTicks/9);r.aim=aimTicks?1-Math.pow(1-u,3):Math.max(0,r.aim-.09);r.phase+=Math.abs(p.vx)*.061;if(p.ground&&!r.wasGround)r.land=1;r.land*=.81;r.wasGround=p.ground;r.lean+=((grab?(physical>0?13:physical<0?-11:0):Math.abs(p.vx)*1.05)+r.cast*4-r.lean)*.15;let q=pose(), ax=p.x+16+p.dir*(q.shoulder[0]-5),ay=p.y+78+q.shoulder[1]+3; if(!r.cloth.length||r.dir!==p.dir||Math.abs(p.x-r.prevX)>80){r.cloth=Array.from({length:8},(_,i)=>({x:ax-p.dir*i*3,y:ay+i*6,px:ax-p.dir*i*3,py:ay+i*6}));}r.dir=p.dir;r.prevX=p.x;r.prevY=p.y;let nodes=r.cloth;for(let i=1;i<nodes.length;i++){let n=nodes[i],vx=(n.x-n.px)*.93,vy=(n.y-n.py)*.93;n.px=n.x;n.py=n.y;n.x+=vx-p.dir*(.07+Math.abs(p.vx)*.11)+Math.sin(t*.09+i*.65)*.13+wind.flow*.32*(i/7);n.y+=vy+.27-r.cast*.08-Math.abs(wind.flow)*.045*i;}for(let j=0;j<7;j++){nodes[0].x=ax;nodes[0].y=ay;for(let i=1;i<nodes.length;i++){let a=nodes[i-1],b=nodes[i],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,err=(len-6.7)/len;if(i>1){a.x+=dx*err*.5;a.y+=dy*err*.5;}b.x-=dx*err*(i===1?1:.5);b.y-=dy*err*(i===1?1:.5);let back=(b.x-ax)*p.dir;b.x-=p.dir*Math.max(0,back+i*.65-Math.max(0,wind.flow*p.dir)*i*.7);if(p.ground)b.y=Math.min(b.y,p.y+75);}}}
function shape(points,fill,stroke){g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=.65;g.stroke();}}
function limb(a,b,c,width,far=false){g.lineCap='round';g.lineJoin='round';g.strokeStyle=far?'#111':'#101010';g.lineWidth=width+2;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.stroke();g.strokeStyle=far?'#282828':'#3b3b3b';g.lineWidth=width;g.stroke();g.strokeStyle=far?'#353535':'#626262';g.lineWidth=.8;g.beginPath();g.moveTo(a[0]-width*.34,a[1]);g.lineTo(b[0]-width*.34,b[1]);g.lineTo(c[0]-width*.34,c[1]);g.stroke();}
function drawCloth(){let n=rig.cloth;if(n.length<2)return;g.save();let grad=g.createLinearGradient(n[0].x,n[0].y,n[n.length-1].x,n[n.length-1].y);grad.addColorStop(0,'#444');grad.addColorStop(.25,'#232323');grad.addColorStop(1,'#090909');let edge=n.map((v,i)=>[v.x-p.dir*(3+i*1.35),v.y-1]),inner=n.map((v,i)=>[v.x+p.dir*(3+i*.3),v.y+1]);shape([...edge,[edge[7][0]+p.dir*2,edge[7][1]+5],[inner[7][0]-p.dir*4,inner[7][1]-3],inner[7],...inner.slice(0,7).reverse()],grad,'#454545');let tex=images.rig_cape;if(tex.complete&&tex.naturalWidth){g.save();g.beginPath();g.moveTo(...edge[0]);for(let v of edge.slice(1))g.lineTo(...v);for(let v of inner.slice().reverse())g.lineTo(...v);g.closePath();g.clip();for(let i=0;i<7;i++){let u=edge[i],v=inner[i],z=edge[i+1];g.save();g.transform(v[0]-u[0],v[1]-u[1],z[0]-u[0],z[1]-u[1],u[0],u[1]);g.globalAlpha=.8;g.drawImage(tex,0,i*tex.height/7,tex.width,tex.height/7,0,0,1,1.08);g.restore();}g.restore();}g.strokeStyle='#777';g.globalAlpha=.35;g.lineWidth=.7;g.beginPath();g.moveTo(...edge[0]);for(let v of edge.slice(1))g.lineTo(...v);g.stroke();g.restore();}
function bone(name,a,b,width,far=false,over=2){let dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);g.save();g.translate(a[0],a[1]);g.rotate(Math.atan2(dy,dx)-Math.PI/2);if(far)g.filter='brightness(0.65)';img('rig_'+name,-width/2,-over,width,len+over*2);g.restore();}
function drawArm(shoulder,w,a,s,k,far){
let swing=Math.sin(k+(far?Math.PI:0))*0.85*w, cast=rig.aim*(far?(chamber&&keys.has("KeyW")? .45+.55*Math.max(0,Math.min(1,(strainVisual-.65)/.25)):.45):1), land=rig.land;
let sh=[shoulder[0]+(far?-3:5),shoulder[1]+4];
let upper=swing+a*(far?-.65:.85)+land*.65;
let lower=upper+.22+w*.38+a*.45;
upper=upper*(1-cast)+1.40*cast; lower=lower*(1-cast)+1.68*cast;
let elbow=[sh[0]+Math.sin(upper)*12,sh[1]+Math.cos(upper)*12];
let wrist=[elbow[0]+Math.sin(lower)*12,elbow[1]+Math.cos(lower)*12+Math.sin(t*2.2)*s*(.9+(chamber?Math.max(0,strainVisual-.45)*5:0))];
if(grip>.01){let target=[16+(far?-.5:1),-44+(far?-5:2)];let ex=(sh[0]+target[0])*.5-2,ey=(sh[1]+target[1])*.5+7;elbow=[elbow[0]*(1-grip)+ex*grip,elbow[1]*(1-grip)+ey*grip];wrist=[wrist[0]*(1-grip)+target[0]*grip,wrist[1]*(1-grip)+target[1]*grip];lower=Math.atan2(wrist[0]-elbow[0],wrist[1]-elbow[1]);}g.save();if(!far){g.filter='brightness(1.35)';g.shadowColor='#ddd8';g.shadowBlur=1.3;}
bone('upperarm',sh,elbow,9,far);bone('forearm',elbow,wrist,7,far,1);
g.save();g.translate(wrist[0],wrist[1]);g.rotate(-lower);if(far)g.filter='brightness(.7)';img('rig_hand',-3.5,-1,7,8);g.restore();g.restore();}
function drawCharacter(){if(awakening>=0){drawAwakening();return;}drawCloth();let {hip,shoulder,head,w,a,s,k}=pose();g.save();g.translate(p.x+16+Math.sin(t*1.8)*s*(.85+(chamber?Math.max(0,strainVisual-.5)*4:0)),p.y+78);g.scale(p.dir,1);if(lighting){const lit=illumination(p.x+16,p.y+35);g.shadowColor=`rgba(255,255,255,${.12+lit*.65})`;g.shadowBlur=1.5+lit*5;g.shadowOffsetY=-1;}for(let i of [1,0]){let ph=k+i*Math.PI,stride=Math.sin(ph)*13*w,lift=Math.max(0,Math.cos(ph))*9*w;let foot=[stride+(i?-3:3)+a*(i?-9:9)-s*(i?8:-5),-2-lift-a*(i?12:5)-rig.land];let knee=[(hip[0]+foot[0])*.5+4+a*5,(hip[1]+foot[1])*.5];bone('thigh',[hip[0]+(i?-3:3),hip[1]-3],knee,10,i===1);bone('shin',knee,[foot[0],foot[1]-5],7,i===1);g.save();if(i)g.filter='brightness(.65)';img('rig_boot',foot[0]-5,foot[1]-10,13,12);g.restore();}drawArm(shoulder,w,a,s,k,true);g.save();g.translate(...shoulder);g.rotate(Math.atan2(shoulder[0]-hip[0],hip[1]-shoulder[1]));img('rig_torso',-10,-4,21,34);g.restore();g.save();g.translate(...head);g.rotate(Math.atan2(shoulder[0]-hip[0],hip[1]-shoulder[1])*.65);img('rig_hood',-12,-12,25,30);g.restore();drawArm(shoulder,w,a,s,k,false);g.restore();}

resetRig();
const lamps=[{x:590,y:-100,w:220},{x:1330,y:-130,w:170},{x:2160,y:-100,w:250},{x:2780,y:-100,w:80},{x:3410,y:-100,w:65},{x:4110,y:-100,w:70},{x:4750,y:-100,w:65}];
function lightAt(x){return lamps.reduce((best,l)=>Math.abs(l.x-x)<Math.abs(best.x-x)?l:best,lamps[0]);}
function contact(x,y,w,alpha=.55){g.save();g.translate(x,y);g.scale(1,.17);let r=g.createRadialGradient(0,0,0,0,0,w);r.addColorStop(0,`rgba(0,0,0,${alpha})`);r.addColorStop(1,'#0000');g.fillStyle=r;g.fillRect(-w,-w,w*2,w*2);g.restore();}
function castShadow(x,y,w,h){let l=lightAt(x),dx=Math.max(-120,Math.min(120,(x-l.x)*.24));g.save();g.filter='blur(3px)';let r=g.createLinearGradient(x,y,x+dx,y+20);r.addColorStop(0,'#0009');r.addColorStop(1,'#0000');g.fillStyle=r;g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x+w/2,y);g.lineTo(x+dx+w*.35,y+18);g.lineTo(x+dx-w*.35,y+18);g.closePath();g.fill();g.restore();contact(x,y,w*.8);}
const shafts=lamps.flatMap((l,j)=>Array.from({length:5},(_,k)=>({x:l.x+(k-2)*31, slope:-.25-j*.035+(k-2)*.025, width:12+(k*17+j*11)%38, power:[.24,.11,.32,.16,.09][k], phase:j*2+k*1.7})));
const motes=Array.from({length:795},(_,i)=>({x:Math.random()*5600,y:35+Math.random()*550,r:.45+Math.random()*1.65,z:Math.random(),phase:Math.random()*6.28}));
function shaftState(s,y){return {x:s.x+s.slope*y+Math.sin(t*.012+s.phase)*9*y/600,w:s.width*(.48+y/620),a:s.power*(.82+.18*Math.sin(t*.018+s.phase))};}
function illumination(x,y){let v=0;for(const s of shafts){const a=shaftState(s,y),d=(x-a.x)/a.w;if(Math.abs(d)<2)v+=a.a*Math.exp(-d*d*1.6)*Math.max(0,1-y/850);}return Math.min(1,v*3.1);}
function updateMotes(){for(const m of motes){m.x+=wind.flow*(.28+m.z*.65)+Math.sin(t*.017+m.phase)*.24;m.y+=Math.sin(t*.013+m.phase)*.22-.045;if(m.x< -80)m.x+=5680;if(m.x>5600)m.x-=5680;if(m.y<25)m.y=585;if(m.y>590)m.y=30;}}
function beams(front=false){g.save();g.globalCompositeOperation='screen';for(const s of shafts){const a=shaftState(s,0),b=shaftState(s,620);if(Math.max(a.x,b.x)-cam< -150||Math.min(a.x,b.x)-cam>1430)continue;const x=a.x-cam,y=b.x-cam;for(const [spread,weight] of [[2.3,.19],[1.35,.35],[.72,.46]]){const r=g.createLinearGradient(x,0,y,620);const power=a.a*weight*(front?.38:1.55);r.addColorStop(0,`rgba(255,255,255,${power})`);r.addColorStop(.38,`rgba(255,255,255,${power*.85})`);r.addColorStop(.82,`rgba(255,255,255,${power*.38})`);r.addColorStop(1,'#fff0');g.fillStyle=r;g.filter=spread>2?'blur(13px)':spread>1?'blur(5px)':'blur(1.5px)';g.beginPath();g.moveTo(x-a.w*spread,-15);g.lineTo(x+a.w*spread,-15);g.lineTo(y+b.w*spread,620);g.lineTo(y-b.w*spread,620);g.closePath();g.fill();}}g.filter='none';if(!front)for(const l of lamps){const x=l.x-cam;const r=g.createRadialGradient(x,5,0,x,5,190);r.addColorStop(0,'#ffffff60');r.addColorStop(.35,'#ffffff20');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(x-190,0,380,195);}g.restore();}
function drawMotes(front){g.save();g.globalCompositeOperation='screen';for(const m of motes){if((m.z>.62)!==front)continue;const x=m.x-cam;if(x< -8||x>1288)continue;const light=illumination(m.x,m.y),a=(.018+light*.83)*(.65+.35*Math.sin(t*.035+m.phase)**2);if(a<.035)continue;g.globalAlpha=a;g.fillStyle='#fff';if(light>.32){g.shadowColor='#fff';g.shadowBlur=3+m.r*2;}else g.shadowBlur=0;g.beginPath();g.ellipse(x,m.y,m.r*(.75+m.z*.5),m.r*.65,0,0,Math.PI*2);g.fill();}g.restore();}
function lightPools(){g.save();g.globalCompositeOperation='screen';for(const s of shafts){const a=shaftState(s,floor);g.save();g.translate(a.x,floor);g.scale(1,.12);const r=g.createRadialGradient(0,0,0,0,0,a.w*2.7);r.addColorStop(0,`rgba(255,255,255,${a.a*.8})`);r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(-a.w*3,-a.w*3,a.w*6,a.w*6);g.restore();}g.restore();}
function forceLight(){if(effort<.04)return;g.save();g.globalCompositeOperation='screen';for(const [x,y,r] of [[p.x+16+p.dir*22,p.y+35,95],[b.x+32,floor-28,78]]){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,`rgba(255,255,255,${effort*(.12+.025*Math.sin(t*.5))})`);a.addColorStop(1,'#fff0');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);}g.restore();}
function stone(x,y,w,h,tone){rect(x,y,w,h,`rgb(${tone},${tone},${tone})`);g.strokeStyle='#111';g.lineWidth=2;g.strokeRect(x,y,w,h);g.strokeStyle='#ffffff18';g.beginPath();g.moveTo(x+2,y+h-2);g.lineTo(x+2,y+2);g.lineTo(x+w-2,y+2);g.stroke();for(let j=0;j<5;j++){let u=((Math.sin(x*13+y*7+j*19)*43758)%1+1)%1;rect(x+u*w,y+((j*23+Math.abs(x))%Math.max(1,h-3)),Math.min(18,w*(1-u)),1,'#0003');}}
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
const resonanceBuffer=document.createElement('canvas'), resonanceMask=document.createElement('canvas');
function targetOutline(x,y,w,h,inRange,isSwing=false){
 const power=inRange?Math.min(1,Math.max(0,effort)):0, s=inRange?.46+power*.54:.10;
 const cx=x+w/2,cy=y+h/2,rx=w/2+22,ry=h/2+22, tr=g.getTransform(),sx=cx+tr.e,sy=cy+tr.f;
 if(sx+rx<0||sx-rx>c.width||sy+ry<0||sy-ry>c.height)return;
 // Capture the current scene and refract only the surrounding annulus.
 const pad=12,bw=Math.ceil(rx*2+pad*2),bh=Math.ceil(ry*2+pad*2),bx=Math.floor(sx-bw/2),by=Math.floor(sy-bh/2);
 if(resonanceBuffer.width!==bw||resonanceBuffer.height!==bh){resonanceBuffer.width=bw;resonanceBuffer.height=bh;}
 const rg=resonanceBuffer.getContext('2d');rg.clearRect(0,0,bw,bh);rg.drawImage(c,-bx,-by);
 g.save();g.setTransform(1,0,0,1,0,0);
 for(let j=0;j<20;j++){const a=j*Math.PI/10,px=sx+Math.cos(a)*rx*.84,py=sy+Math.sin(a)*ry*.84;
 g.save();g.beginPath();g.ellipse(px,py,12,10,a,0,Math.PI*2);g.clip();g.globalAlpha=s*.30;
 const shift=(1.5+power*4)*Math.sin(t*.075+j*.7);g.drawImage(resonanceBuffer,bx+Math.cos(a)*shift,by+Math.sin(a)*shift);g.restore();}
 g.restore();
 // Alpha-derived rim, rather than a rectangular selection border.
 g.save();const mw=Math.ceil(w+24),mh=Math.ceil(h+24);if(resonanceMask.width!==mw||resonanceMask.height!==mh){resonanceMask.width=mw;resonanceMask.height=mh;}
 const mg=resonanceMask.getContext('2d');mg.clearRect(0,0,mw,mh);mg.globalCompositeOperation='source-over';
 if(!isSwing&&images.rock.complete&&images.rock.naturalWidth){mg.drawImage(images.rock,12,12,w,h);}else{mg.fillStyle='#fff';mg.beginPath();mg.moveTo(12,13);mg.lineTo(w+12,13);mg.lineTo(w+6,h+3);mg.lineTo(18,h+3);mg.closePath();mg.fill();}
 mg.globalCompositeOperation='source-in';mg.fillStyle='#fff';mg.fillRect(0,0,mw,mh);mg.globalCompositeOperation='source-over';
 g.globalAlpha=s*(.25+.08*Math.sin(t*.08));g.filter='blur(5px)';g.drawImage(resonanceMask,x-12,y-12);g.filter='none';
 // Draw only the outer rim using a hollowed silhouette on a separate canvas.
 const edge=resonanceEdge;edge.width=mw;edge.height=mh;const eg=edge.getContext('2d');for(let k=0;k<8;k++){let a=k*Math.PI/4;eg.drawImage(resonanceMask,Math.cos(a)*1.5,Math.sin(a)*1.5);}eg.globalCompositeOperation='destination-out';eg.drawImage(resonanceMask,0,0);g.globalAlpha=s*.85;g.drawImage(edge,x-12,y-12);
 // Persistent deterministic motes spiral inward and circulate with varying depth.
 for(let i=0;i<32;i++){const a=i*2.39996+t*(.009+power*.022)*(i%2?1:-1),phase=(t*.003+i*.137)%1,rad=1.35-phase*.55;
 const px=cx+Math.cos(a)*rx*rad,py=cy+Math.sin(a)*ry*rad;const fade=Math.sin(phase*Math.PI);g.globalAlpha=s*fade*(.35+.55*(.5+.5*Math.sin(a)));g.fillStyle='#fff';g.beginPath();g.arc(px,py,.55+(i%4)*.26,0,Math.PI*2);g.fill();}
 g.restore();
}
const resonanceEdge=document.createElement('canvas');
registerSelectionInput();


/* inner balance: extracted */
registerMeditationInput();


initDevTools();

let last=0,acc=0;function loop(now){acc+=Math.min(100,now-last||16);last=now;while(acc>=1000/60){step();updateFX();acc-=1000/60}if(awakening>=0){awakening=Math.max(0,Math.min(1,(now-awakeStart)/awakeDuration));if(awakening>=1)finishAwake();}cinematicDraw();updateMusic();requestAnimationFrame(loop)}requestAnimationFrame(loop);window.testState=()=>({meditation,liftUnlocked,forceStrain,liftExhausted,chamber,bolt,latched,gateRise,aligned,lifts,cr,selected,p:{...p},b:{...b},gate,won,charge,effort,aimTicks,grab,grip,physical,rig:{lean:rig.lean,aim:rig.aim,walk:rig.walk,air:rig.air,cast:rig.cast,cloth:rig.cloth.map(n=>({...n}))}});