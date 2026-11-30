// Default-on music; browsers may require the first user gesture to start audio.
(()=>{
  const music=new Audio('assets/moonlit-garden.wav');
  music.loop=true;
  music.preload='auto';
  music.volume=.3;
  const toggle=document.querySelector('#music-toggle');
  let enabled=true;
  try{enabled=localStorage.getItem('spirit-guardian-music')!=='off'}catch{}
  function sync(){
    toggle.textContent='♫';
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.dataset.playing=String(!music.paused);
    const label=enabled?'关闭背景音乐':'开启背景音乐';
    toggle.setAttribute('aria-label',label);
    toggle.title=label;
  }
  async function play(explicit=false){
    if(!enabled||document.hidden)return;
    try{
      await music.play();
      if(!enabled||document.hidden)music.pause();
    }catch(error){
      if(explicit&&error.name!=='NotAllowedError')toast('音乐暂时无法播放，请稍后重试。');
    }finally{sync()}
  }
  toggle.onclick=async()=>{
    enabled=!enabled;
    try{localStorage.setItem('spirit-guardian-music',enabled?'on':'off')}catch{}
    if(enabled)play(true);else music.pause();
    sync();
  };
  music.addEventListener('play',()=>{if(!enabled||document.hidden)music.pause();sync()});
  music.addEventListener('pause',sync);
  music.addEventListener('error',()=>{sync();toast('音乐未能加载，可稍后重试；测试仍可正常完成。')});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)music.pause();else play();
  });
  // Keep retrying on gestures until playback succeeds, without overriding mute.
  const onGesture=e=>{
    if(e.target.closest?.('#music-toggle'))return;
    if(enabled&&music.paused)play();
  };
  document.addEventListener('pointerdown',onGesture,{capture:true});
  document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')onGesture(e)},{capture:true});
  window.addEventListener('pagehide',()=>music.pause());
  window.addEventListener('pageshow',()=>play());
  sync();
  play();
})();
