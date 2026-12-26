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

const forceHintDuration=108;
const forceHint={scene:null,epoch:-1,shown:new Set(),cue:null};
const reducedForceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const forceHintText={missing:'Kies een Force-doel',range:'Buiten bereik'};

function clearForceHint(){
  forceHint.shown.clear();
  forceHint.cue=null;
}

function updateForceHint(){
  const scene=introActive||meditation||won?null:chamber?'chamber':'world';
  if(scene!==forceHint.scene||mechanismEpoch!==forceHint.epoch){
    clearForceHint();
    forceHint.scene=scene;
    forceHint.epoch=mechanismEpoch;
  }
  if(!scene)return;

  const pull=keys.has('KeyQ'),push=keys.has('KeyE'),lift=chamber&&keys.has('KeyW');
  const target=chamber?chamberForceTarget():worldForceTarget();
  const inRange=target&&(chamber?chamberForceInRange(target.x,target.y):worldForceInRange(target.x-p.x-16));
  const reason=!target?'missing':inRange?null:'range';
  if(forceHint.cue&&(forceHint.cue.reason!==reason||t-forceHint.cue.start>=forceHintDuration)){
    forceHint.cue=null;
  }
  if(!(pull||push||lift))forceHint.shown.clear();

  const horizontal=pull!==push;
  if(!(horizontal||(lift&&!target?.isBolt))||!reason||forceHint.shown.has(reason))return;
  const angle=target?Math.atan2(target.y-p.y-40,target.x-p.x-16):
    !horizontal&&lift?-Math.PI/2:p.dir<0?Math.PI:0;
  forceHint.shown.add(reason);
  forceHint.cue={reason,start:t,angle};
}

function drawForceHint(){
  const cue=forceHint.cue;
  if(!cue)return;
  const age=t-cue.start;
  const alpha=Math.max(0,Math.min(1,(age+2)/8,(forceHintDuration-age)/24));
  const x=p.x+16-(chamber?0:cam),y=p.y+40;
  const reduced=reducedForceMotion.matches;
  g.save();
  g.setTransform(1,0,0,1,0,0);

  // The field dissipates by the hand. It never draws a line to the object.
  g.save();
  g.translate(x,y);
  g.rotate(cue.angle);
  const folds=cue.reason==='range'?2:1;
  for(let i=0;i<folds;i++){
    const ticks=age-i*5;
    if(ticks<0||ticks>32)continue;
    const u=reduced ? .38 : ticks/32;
    const glow=Math.min(1,(ticks+2)/6)*(1-ticks/32);
    g.globalAlpha=glow*.84;
    g.strokeStyle='#e7bd72';
    g.shadowColor='#dca95e';
    g.shadowBlur=7;
    g.lineWidth=1.35;
    g.lineCap='round';
    g.beginPath();
    const offset=17+u*19+i*4,rx=3.8+u*2,ry=8+Math.sin(u*Math.PI)*8;
    g.ellipse(offset,0,rx,ry,0,-1.34,1.34);
    if(cue.reason==='missing'){
      g.moveTo(offset+Math.cos(2.1)*rx,Math.sin(2.1)*ry);
      g.ellipse(offset,0,rx,ry,0,2.1,4.2);
    }
    g.stroke();
  }
  g.restore();

  const label=forceHintText[cue.reason];
  g.globalAlpha=alpha;
  g.font='500 16px system-ui,sans-serif';
  g.textAlign='center';
  const width=g.measureText(label).width;
  const labelX=Math.max(width/2+13,Math.min(c.width-width/2-13,x));
  const labelY=Math.max(101,y-58-(reduced?0:Math.min(1,age/22)*4));
  g.strokeStyle='rgba(12,10,7,.90)';
  g.lineJoin='round';
  g.lineWidth=4;
  g.strokeText(label,labelX,labelY);
  g.fillStyle='#f0dab0';
  g.fillText(label,labelX,labelY);
  const underline=g.createLinearGradient(labelX-21,0,labelX+21,0);
  underline.addColorStop(0,'#e7bd7200');
  underline.addColorStop(.5,'#e7bd72');
  underline.addColorStop(1,'#e7bd7200');
  g.fillStyle=underline;
  g.fillRect(labelX-21,labelY+6,42,1);
  g.restore();
}
