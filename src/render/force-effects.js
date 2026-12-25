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
