const musicCues={
  awakening:{file:'awakening.flac.js',next:'forest'},
  forest:{file:'forest.flac.js',loopStart:2,next:'ruins'},
  ruins:{file:'ruins.flac.js',loopStart:2,next:'balance'},
  balance:{file:'balance.flac.js',loopStart:2}
};
const musicLevel=.50;
const musicCrossfade=2.5;
const music={
  ctx:null,master:null,duck:null,muted:false,
  tracks:new Map(),voices:new Map(),requested:null,current:null,lastGate:false,
  duckTarget:1,effectTarget:1,effectUntil:0
};

function startMusic(){
  if(music.ctx){
    if(music.ctx.state==='suspended')music.ctx.resume().catch(()=>{});
    return;
  }
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  try{
    const context=music.ctx=new Audio();
    music.master=context.createGain();
    music.master.gain.value=music.muted?0:musicLevel;
    music.master.connect(context.destination);
    music.duck=context.createGain();
    music.duck.connect(music.master);
    context.resume().catch(()=>{});
  }catch(error){
    console.warn('Audio unavailable',error);
  }
}

function musicCueForScene(){
  if(introActive)return 'awakening';
  if(meditation||chamber)return 'balance';
  return area?'ruins':'forest';
}

function loadMusicCue(cue){
  if(!cue||music.tracks.has(cue))return;
  const track={buffer:null,failed:false};
  music.tracks.set(cue,track);
  loadAudioBuffer(music.ctx,'assets/audio/music/'+musicCues[cue].file).then(buffer=>{
    track.buffer=buffer;
  }).catch(error=>{
    track.failed=true;
    console.warn('Music cue unavailable',error);
  });
}

function playMusicCue(cue,buffer,now){
  const source=music.ctx.createBufferSource(),gain=music.ctx.createGain();
  const {loopStart}=musicCues[cue];
  source.buffer=buffer;
  if(loopStart!==undefined){
    source.loop=true;
    source.loopStart=loopStart;
    source.loopEnd=buffer.duration;
  }
  gain.gain.value=0;
  source.connect(gain).connect(music.duck);
  const voice={source,gain,fade:{start:now,end:now,from:0,to:0}};
  music.voices.set(cue,voice);
  source.onended=()=>{
    source.disconnect();
    gain.disconnect();
    if(music.voices.get(cue)===voice)music.voices.delete(cue);
  };
  source.start(now);
  return voice;
}

function fadeMusicVoice(voice,target,now){
  const {start,end,from,to}=voice.fade;
  const progress=now>=end?1:(now-start)/(end-start);
  const level=from+(to-from)*progress;
  const param=voice.gain.gain;
  param.cancelScheduledValues(now);
  param.setValueAtTime(level,now);
  param.linearRampToValueAtTime(target,now+musicCrossfade);
  voice.fade={start:now,end:now+musicCrossfade,from:level,to:target};
}

function updateMusicMix(now){
  let target=1;
  if(!fx.muted){
    const peak=effectPeak();
    const transient=1-.38*Math.max(0,Math.min(1,(peak-.08)/.16));
    if(transient<music.effectTarget||now>=music.effectUntil){
      music.effectTarget=transient;
      music.effectUntil=transient<1?now+.15:0;
    }
    target=(forceAudio.cast||forceAudio.outro||now<forceAudio.releaseUntil) ? .38 : music.effectTarget;
  }else{
    music.effectTarget=1;
    music.effectUntil=0;
  }
  if(target===music.duckTarget)return;
  music.duck.gain.setTargetAtTime(target,now,target<music.duckTarget ? .035 : .45);
  music.duckTarget=target;
}

function updateGateMusic(now){
  const open=gate>.95;
  if(open&&!music.lastGate){
    [0,7,12,15].forEach((interval,index)=>{
      const start=now+index*.38;
      const tone=music.ctx.createOscillator(),gain=music.ctx.createGain();
      tone.frequency.value=440*2**((50+interval-69)/12);
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(.035,start+1.8);
      gain.gain.setValueAtTime(.0252,start+3.72);
      gain.gain.exponentialRampToValueAtTime(.0001,start+6);
      tone.connect(gain).connect(music.master);
      tone.start(start);
      tone.stop(start+6.05);
      tone.onended=()=>{tone.disconnect();gain.disconnect();};
    });
  }
  music.lastGate=open;
}

function updateMusic(){
  if(music.ctx?.state!=='running')return;
  const now=music.ctx.currentTime;
  for(const [cue,voice] of music.voices){
    if(voice.fade.to===0&&now>=voice.fade.end){
      music.voices.delete(cue);
      voice.source.stop(now);
    }
  }
  const cue=musicCueForScene();
  if(cue!==music.requested){
    music.requested=cue;
    loadMusicCue(cue);
    loadMusicCue(musicCues[cue].next);
  }
  const track=music.tracks.get(cue);
  if(cue!==music.current&&(track.buffer||track.failed)){
    if(track.buffer&&!music.voices.has(cue))playMusicCue(cue,track.buffer,now);
    for(const [name,voice] of music.voices)fadeMusicVoice(voice,name===cue?1:0,now);
    music.current=cue;
  }
  updateMusicMix(now);
  updateGateMusic(now);
}

function registerMusicInput(){
  addEventListener('keydown',event=>{
    startMusic();
    if(event.code==='KeyM'&&!event.repeat){
      music.muted=!music.muted;
      if(music.master)music.master.gain.setTargetAtTime(music.muted?0:musicLevel,music.ctx.currentTime,.12);
      document.getElementById('musicStatus').textContent=music.muted?'uit':'aan';
    }
  });
  addEventListener('pointerdown',startMusic);
  document.addEventListener('visibilitychange',()=>{
    if(!music.ctx)return;
    if(document.hidden)music.ctx.suspend().catch(()=>{});
    else music.ctx.resume().catch(()=>{});
  });
}
