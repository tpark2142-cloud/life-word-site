/* Explicitly public-domain / free-share hymn recordings. Native on-page audio;
   no external tab is opened, and no media is requested until a deliberate click. */
(() => {
  'use strict';
  let active = null;
  const lang = () => document.documentElement.lang.toLowerCase().startsWith('ko')?'ko':'en';
  const msg = {
    en:{stop:'Stop',volume:'Volume',loading:'Loading hymn…',playing:'Playing hymn',paused:'Paused',finished:'Finished',error:'Unable to play this recording. Try the original video link below.',name:'Hymn audio player'},
    ko:{stop:'정지',volume:'음량',loading:'찬송가 준비 중…',playing:'찬송가 재생 중',paused:'일시 정지',finished:'재생 완료',error:'음원을 재생할 수 없습니다. 아래 원본 영상 링크를 이용해 주세요.',name:'찬송가 오디오 재생기'}
  };
  function safe(raw) {
    try {
      const u = new URL(raw);
      if (u.protocol!=='https:' || u.username || u.password || u.search || u.hash) return null;
      if (u.hostname==='www.publicdomainaudiobibles.com' && u.pathname.startsWith('/content/mp3/Hymns/') && /\.mp3$/i.test(u.pathname)) return u.href;
      if (u.hostname==='account-media.s3.amazonaws.com' && u.pathname.startsWith('/13123/uploaded/') && /\.mp3$/i.test(u.pathname)) return u.href;
      if (u.hostname==='s3.amazonaws.com' && u.pathname.startsWith('/account-media/13123/uploaded/') && /\.mp3$/i.test(u.pathname)) return u.href;
      if (u.hostname==='upload.wikimedia.org' && u.pathname.includes('Amazing_Grace_') && /\.(ogg|mp3)$/i.test(u.pathname)) return u.href;
    } catch (_) {}
    return null;
  }
  function reset() {
    if (!active) return;
    const old=active; active=null;
    old.audio.pause();old.audio.removeAttribute('src');old.audio.load();
    old.panel.replaceChildren();old.panel.hidden=true;
    old.button.setAttribute('aria-expanded','false');
  }
  function make(tag,cls,text) {
    const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;
  }
  function open(button) {
    const url=safe(button.dataset.lmhPlay);
    const root=button.closest('.lmh-inline-player');
    if (!url||!root)return;
    if(active?.button===button){
      if(active.audio.paused)active.audio.play().catch(()=>{if(active?.button===button)active.status.textContent=msg[lang()].error;});
      else active.audio.pause();
      return;
    }
    reset();
    const t=msg[lang()],panel=root.querySelector('.lmh-controls');
    const audio=make('audio','lmh-audio');audio.controls=true;audio.preload='none';audio.setAttribute('aria-label',t.name+' — '+button.dataset.lmhTrack);
    const line=make('div','lmh-audio-actions');
    const stop=make('button','lmh-stop',t.stop);stop.type='button';
    const volumeLabel=make('label','lmh-volume-label',t.volume);
    const volume=make('input','lmh-volume');volume.type='range';volume.min='0';volume.max='1';volume.step='0.05';volume.value='1';volume.setAttribute('aria-label',t.volume);volumeLabel.append(volume);
    line.append(stop,volumeLabel);
    const status=make('p','lmh-status',t.loading);status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    panel.replaceChildren(audio,line,status);panel.hidden=false;button.setAttribute('aria-expanded','true');
    active={button,panel,audio,status};
    stop.addEventListener('click',()=>{if(active?.audio===audio)reset();});
    volume.addEventListener('input',()=>{audio.volume=Number(volume.value);});
    const say=(s)=>{if(active?.audio===audio)status.textContent=s;};
    audio.addEventListener('playing',()=>say(t.playing));
    audio.addEventListener('pause',()=>say(t.paused));
    audio.addEventListener('ended',()=>say(t.finished));
    audio.addEventListener('error',()=>say(t.error));
    audio.src=url;audio.play().catch(()=>say(t.error));
  }
  document.addEventListener('click',(e)=>{
    const button=e.target.closest?.('button[data-lmh-play]');
    if(button){e.preventDefault();open(button);}
  });
  window.addEventListener('lifeword:languagechange',reset);
  document.addEventListener('lifeword:languagechange',reset);
  window.addEventListener('pagehide',reset);
  new MutationObserver(reset).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.querySelectorAll('button[data-lmh-play]').forEach(b=>b.setAttribute('aria-expanded','false'));
})();
