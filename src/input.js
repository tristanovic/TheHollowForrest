function registerGameplayInput(){
  addEventListener('keydown',e=>{
    if(['Space','ArrowLeft','ArrowRight','ArrowUp'].includes(e.code))e.preventDefault();
    const fresh=!keys.has(e.code);
    if(fresh){
      if(e.code==='KeyL')lighting=!lighting;
      if(['Space','ArrowUp'].includes(e.code)&&p.ground&&!grab&&!keys.has('KeyF')){
        p.vy=-15;
        p.ground=false;
      }
    }
    keys.add(e.code);
    if(fresh&&['KeyQ','KeyE','KeyW'].includes(e.code))updateForceHint();
  });
  addEventListener('keyup',e=>{
    if(keys.delete(e.code)&&['KeyQ','KeyE','KeyW'].includes(e.code)){
      releaseForceAudio();
      updateForceHint();
    }
  });
  addEventListener('blur',()=>{
    keys.clear();
    cancelForceAudio();
    clearForceHint();
  });
}
function registerIntroInput(){document.getElementById('begin').addEventListener('click',beginGame);document.getElementById('skipIntro').addEventListener('click',()=>{intro.classList.add('fast');});addEventListener('keydown',e=>{if(!introActive||e.code==='F2')return;if(e.code==='Enter'){e.preventDefault();beginGame();}else if(e.code==='Escape'){if(awakening>=0)finishAwake();else intro.classList.add('fast');}else if(!['KeyM','KeyN'].includes(e.code)){e.preventDefault();}if(!['KeyM','KeyN'].includes(e.code))e.stopImmediatePropagation();},true);}
function registerSelectionInput(){c.addEventListener('pointerdown',e=>{if(meditation||introActive||e.button!==0)return;const bounds=c.getBoundingClientRect(),x=(e.clientX-bounds.left)*1280/bounds.width+(chamber?0:cam),y=(e.clientY-bounds.top)*720/bounds.height;const hit=(a,b,w,h)=>x>=a-7&&x<=a+w+7&&y>=b-7&&y<=b+h+7;if(chamber){selected=cr.findIndex(q=>hit(q.x-q.w/2,q.y-q.h,q.w,q.h));if(selected<0&&hit(65,lockY-12,bolt-65,24))selected=5;liftPower=0;}else{forceTarget=area&&hit(swing.x-55,swing.y,110,48)?'swing':hit(b.x,floor-64,64,64)?'rock':null;charge=effort=aimTicks=0;}});}
function registerMeditationInput(){c.addEventListener('pointerdown',e=>{if(!meditation||meditation.done||e.button!==0)return;let m=meditation;medInit(m);let [x,y]=medPointer(e),xx=x,yy=y;let i=m.rocks.findIndex(r=>Math.abs(r.x-xx)<30+r.m*9&&Math.abs(yy-r.y+15)<35+r.m*6);if(i>=0)m.drag=i;});}
