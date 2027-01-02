/* LifeMoment resource navigator: retain the original page; respect third-party frame policies. */
(() => {
  'use strict';
  if (window.LifeMomentExternal) return;
  const localHosts = new Set(['lifemoment.site','www.lifemoment.site']);
  const allowed = new Set([
    'www.biblegateway.com','biblegateway.com','www.bible.com','bible.com','biblehub.com','www.biblehub.com',
    'www.blueletterbible.org','blueletterbible.org','www.edmontonpolice.ca','edmontonpolice.ca',
    'www.majestic-media.com','majestic-media.com','ideogram.ai','www.adobe.com','podcast.adobe.com','kling.ai'
  ]);
  const restricted = new Set([
    'bibleproject.com','www.bibleproject.com','www.oikoumene.org','oikoumene.org','www.edmonton.ca','edmonton.ca',
    'www.alberta.ca','alberta.ca','meadowlandsbaptist.com','www.meadowlandsbaptist.com','www.openstreetmap.org','openstreetmap.org',
    'chatgpt.com','www.chatgpt.com','chat.openai.com','gemini.google.com','grok.com','www.grok.com','claude.ai',
    'copilot.microsoft.com','www.perplexity.ai','perplexity.ai','www.genspark.ai','genspark.ai','felo.ai','muse.ai',
    'notebooklm.google','notebooklm.google.com','notebooklm.link.google','notebook.google.com','aistudio.google.com',
    'search.brave.com','clova.ai','suno.com','www.canva.com','canva.com','elevenlabs.io','runwayml.com',
    'www.deepl.com','translate.google.com','wrtn.ai','manus.im','www.udio.com','www.mureka.ai','soundraw.io',
    'www.capcut.com','gamma.app','music.youtube.com','open.spotify.com','music.apple.com','www.google.com','maps.google.com',
    '1drv.ms','onedrive.live.com','hymnary.org','www.hymnary.org','goodtvbible.goodtv.co.kr','bibleapple.goodtv.co.kr','www.hymnsite.com','hymnsite.com','sarah-bereza.com','www.sarah-bereza.com','www.cts.tv','cts.tv','www.publicdomainaudiobibles.com','www.capitolhillbaptist.org','kcm.kr','www.kcm.kr','musescore.com','www.musescore.com','www.hymntime.com','hymntime.com'
  ]);
  const labels = {
    en:{recording:'Listen to the hymn on its original video page.',listenOriginal:'Open original hymn video',title:'External resource',inside:'Viewing inside LifeMoment',blocked:'This website does not reliably allow an embedded window.',unknown:'This website’s embedded access has not been confirmed.',privacy:'For account sign-in, use the official website directly.',external:'Open official website in a new tab',return:'Back to this page',home:'LifeMoment home',copy:'Copy address',copied:'Address copied.',copyFail:'Select and copy the address.',try:'Try inside LifeMoment',loading:'If the page is blank, refuses to connect, or requires sign-in, use the official website button. This page stays open.',returnHelp:'Your LifeMoment page stays open in this tab. When finished, close the external tab or switch back here and select Back to this page or LifeMoment home.',address:'Original website address',frame:'External website preview',opened:'The external link opens separately. Return to this LifeMoment tab when finished.',newTab:'Opens in a separate tab',close:'Close resource'},
    ko:{recording:'찬송가는 원본 영상 페이지에서 들으실 수 있습니다.',listenOriginal:'원본 찬송가 영상 열기',title:'외부 자료 보기',inside:'라이프모먼트 안에서 보기',blocked:'이 사이트는 외부 프레임 표시를 제한하거나 지원하지 않습니다.',unknown:'이 사이트가 프레임 안에서 열리는지는 아직 확인되지 않았습니다.',privacy:'로그인이 필요한 경우 공식 사이트를 직접 열어 주세요.',external:'공식 사이트 새 탭에서 열기',return:'이전 화면으로 돌아가기',home:'홈페이지로 돌아가기',copy:'주소 복사',copied:'주소를 복사했습니다.',copyFail:'주소를 선택하여 복사해 주세요.',try:'홈페이지 안에서 열어 보기',loading:'화면이 비어 있거나 연결을 거부하거나 로그인이 필요한 경우 공식 사이트 버튼을 이용하세요. 현재 홈페이지는 그대로 유지됩니다.',returnHelp:'라이프모먼트는 이 탭에 그대로 열려 있습니다. 이용을 마치면 외부 탭을 닫거나 이 탭으로 돌아와 이전 화면 또는 홈페이지 버튼을 누르세요.',address:'원본 사이트 주소',frame:'외부 사이트 미리보기',opened:'외부 사이트는 별도 탭에서 열립니다. 이용 후 이 라이프모먼트 탭으로 돌아오세요.',newTab:'별도 탭에서 열림',close:'자료 닫기'}
  };
  const lang = () => /^ko/i.test(document.documentElement.lang || '') ? 'ko' : 'en';
  const text = () => labels[lang()];
  const isLocal = u => u.origin === location.origin || localHosts.has(u.hostname);
  function safe(raw) {
    try { const u = new URL(raw,location.href);
      if(u.origin===location.origin && ['/new-year-card-en.html','/new-year-card-ko.html'].includes(u.pathname) && !u.search && !u.hash)return u;
      if(u.origin===location.origin && ['/feedback.html','/ko/feedback.html'].includes(u.pathname) && !u.search && !u.hash)return u;
      if(u.origin===location.origin && (u.pathname==='/hymn-library.html'||u.pathname==='/reading-plans.html') && /^\?lang=(en|ko)$/.test(u.search) && !u.hash)return u;
      if(u.origin===location.origin && (u.pathname==='/bible-study.html'||u.pathname==='/ko/bible-study.html') && u.hash==='#reference-search' && u.searchParams.get('frame')==='study' && [...u.searchParams.keys()].length===2 && /^[A-Za-z0-9 :–-]{1,100}$/.test(u.searchParams.get('ref')||''))return u;
      if(u.origin===location.origin && u.pathname==='/mission-center.html' && /^\?lang=(en|ko)(&tab=(gospel|prepare|talk|follow|training|report|resources))?$/.test(u.search) && !u.hash)return u;
      if(u.origin===location.origin && u.pathname==='/missions-outreach-map.html' && /^\?lang=(en|ko)$/.test(u.search) && !u.hash)return u;
      if(u.origin===location.origin && u.pathname==='/spiritual-growth.html' && /^\?lang=(en|ko)(&tab=(overview|prayers|gratitude|favorites|calendar|weekly|goals))?$/.test(u.search) && !u.hash)return u;
      if(u.origin===location.origin && u.pathname==='/bible-learning.html' && /^\?lang=(en|ko)(&tab=(quiz|memory|lessons|groups))?$/.test(u.search) && !u.hash)return u;
      if(u.origin===location.origin && u.pathname==='/bible-history.html' && /^\?lang=(en|ko)(&tab=(timeline|map|people|books))?$/.test(u.search) && !u.hash)return u;
      if(u.origin===location.origin && /^\/paul-missionary-journeys-(en|ko)\.html$/.test(u.pathname) && !u.search && !u.hash)return u;
      return u.protocol==='https:' && !u.username && !u.password && !isLocal(u) ? u : null; }
    catch (_) { return null; }
  }
  function route(raw,recording=false) {
    const u=safe(raw);
    if (!u) return null;
    if(recording)return {url:u.href,mode:'external',recording:true};
    const host=u.hostname;
    if(u.origin===location.origin&&['/new-year-card-en.html','/new-year-card-ko.html'].includes(u.pathname))return {url:u.href,src:u.href,mode:'frame',localLibrary:true,greetingCard:true};
    if(u.origin===location.origin&&['/feedback.html','/ko/feedback.html'].includes(u.pathname))return {url:u.href,src:u.href,mode:'frame',localLibrary:true};
    if(u.origin===location.origin&&(u.pathname==='/hymn-library.html'||u.pathname==='/reading-plans.html'))return {url:u.href,src:u.href,mode:'frame',localLibrary:true};
    if(u.origin===location.origin&&u.pathname==='/mission-center.html')return {url:u.href,src:u.href,mode:'frame',localLibrary:true,mission:true};
    if(u.origin===location.origin&&u.pathname==='/missions-outreach-map.html')return {url:u.href,src:u.href,mode:'frame',localLibrary:true,outreachMap:true};
    if(u.origin===location.origin&&u.pathname==='/spiritual-growth.html')return {url:u.href,src:u.href,mode:'frame',localLibrary:true,growth:true};
    if(u.origin===location.origin&&u.pathname==='/bible-learning.html')return {url:u.href,src:u.href,mode:'frame',localLibrary:true,learning:true};
    if(u.origin===location.origin&&(u.pathname==='/bible-history.html'||/^\/paul-missionary-journeys-(en|ko)\.html$/.test(u.pathname)))return {url:u.href,src:u.href,mode:'frame',localLibrary:true};
    if(u.origin===location.origin&&u.searchParams.get('frame')==='study'&&(u.pathname==='/bible-study.html'||u.pathname==='/ko/bible-study.html'))return {url:u.href,src:u.href,mode:'frame',localLibrary:true};
    // Initial pages were checked as text catalogs, no media players in their HTML.
    // No scripting, popup permissions or media privileges for these views.
    if((host==='hymn.ridecop.co.kr'&& (u.pathname==='/'||/^\/hymn\/(?:[1-9][0-9]{0,2})\/$/.test(u.pathname))) ||
       (host==='worshipchordbook.com'&&u.pathname==='/hymns')||(host==='openhymnal.org'&&u.pathname==='/'))return {url:u.href,src:u.href,mode:'frame',catalog:true};
    // Convert existing learning-video links to the provider's official privacy-enhanced player.
    if (host==='youtu.be'||host==='www.youtube.com'||host==='youtube.com'||host==='m.youtube.com'||host==='www.youtube-nocookie.com') {
      let id=host==='youtu.be'?u.pathname.split('/')[1]:u.searchParams.get('v');
      if (!id && /^\/(?:embed|shorts)\//.test(u.pathname)) id=u.pathname.split('/')[2];
      if (/^[A-Za-z0-9_-]{11}$/.test(id||'')) return {url:u.href,src:'https://www.youtube-nocookie.com/embed/'+id+'?rel=0',mode:'frame',video:true};
      return {url:u.href,mode:'external'};
    }
    // Owner-provided New Year share links only. Try the viewer; the official-link fallback stays available.
    if(["https://muse.ai/s/new-year-greeting-card-x0xm7nrqdxqnxyxd/WyB5wdL4w_It5HSYjbkvwzc9fkkE2i8MAz_qnWJDPH8", "https://muse.ai/s/sinnyeon-insa-yeonhajang-ixo7mxtxfx0xrymxe/yNuD_maYVqPYpZGYsWNBJnf94ihnbc-hdYX0UyT_Voc"].includes(u.href))return {url:u.href,src:u.href,mode:'frame'};
    if (restricted.has(host)) return {url:u.href,mode:'external'};
    if (allowed.has(host)) return {url:u.href,src:u.href,mode:'frame'};
    return {url:u.href,src:u.href,mode:'unknown'};
  }
  let dialog, frame, panel, title, badge, note, reason, external, home, previous, copy, input, attempt, status, stack=[], priorFocus, overflow;
  function make() {
    if (dialog) return;
    dialog=document.createElement('dialog');
    dialog.id='lm-external-viewer';
    dialog.setAttribute('aria-labelledby','lm-external-title');
    dialog.innerHTML='<div class="lm-ex-header"><div class="lm-ex-heading"><span id="lm-ex-badge"></span><h2 id="lm-external-title"></h2></div><div class="lm-ex-nav"><button type="button" id="lm-ex-previous"></button><a id="lm-ex-home" target="_top"></a></div></div><div class="lm-ex-toolbar"><a id="lm-ex-official" data-lm-external-bypass target="_blank" rel="noopener noreferrer"></a><button type="button" id="lm-ex-copy"></button><p id="lm-ex-status" role="status" aria-live="polite"></p></div><div class="lm-ex-viewport"><iframe id="lm-ex-frame" sandbox="allow-scripts allow-same-origin allow-forms allow-presentation" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" hidden></iframe><div id="lm-ex-panel" class="lm-ex-panel" hidden><h3 id="lm-ex-reason"></h3><p id="lm-ex-help"></p><input id="lm-ex-address" readonly type="url"><button type="button" id="lm-ex-attempt" hidden></button></div></div><p id="lm-ex-note"></p>';
    document.body.append(dialog);
    const get=id=>dialog.querySelector('#'+id);
    frame=get('lm-ex-frame'); panel=get('lm-ex-panel'); title=get('lm-external-title');badge=get('lm-ex-badge');note=get('lm-ex-note');reason=get('lm-ex-reason');
    external=get('lm-ex-official');home=get('lm-ex-home');previous=get('lm-ex-previous');copy=get('lm-ex-copy');input=get('lm-ex-address');attempt=get('lm-ex-attempt');status=get('lm-ex-status');
    previous.addEventListener('click',()=>{if(stack.length>1){stack.pop();render(stack[stack.length-1]);}else close();});
    home.addEventListener('click',()=>{close();});
    external.addEventListener('click',()=>{status.textContent=text().opened;});
    attempt.addEventListener('click',()=>{const item=stack[stack.length-1];if(item&&item.mode==='unknown'){item.mode='frame';render(item);}});
    copy.addEventListener('click',async()=>{
      const item=stack[stack.length-1];if(!item)return;
      try{await navigator.clipboard.writeText(item.url);status.textContent=text().copied;}
      catch(_){
        const field=document.createElement('textarea');field.value=item.url;field.className='lm-ex-copy-field';field.readOnly=true;dialog.append(field);field.select();
        let ok=false;try{ok=document.execCommand('copy');}catch(_){}
        if(ok){field.remove();status.textContent=text().copied;copy.focus();}
        else {field.classList.add('lm-ex-copy-visible');status.textContent=text().copyFail;field.addEventListener('blur',()=>field.remove(),{once:true});}
      }
    });
    dialog.addEventListener('close',cleanup);
    dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  }
  // Highlight only the left marker of the matching resource while its viewer is open.
  function syncSidebarEntry(item){
    const path=item?new URL(item.url,location.href).pathname:'';
    document.querySelectorAll('.sidebar .lm-hymn-entry-wrap > a.lm-hymn-entry').forEach(a=>{
      const selected=!!item && item.localLibrary && new URL(item.url,location.href).origin===location.origin && new URL(a.href,location.href).pathname===path;
      a.toggleAttribute('data-lm-entry-active',selected);
    });
  }
  function cleanup(){
    if (!dialog) return;
    syncSidebarEntry(null);
    frame.src='about:blank';stack=[];
    document.body.style.overflow=overflow||'';
    if(priorFocus&&priorFocus.isConnected){try{priorFocus.focus({preventScroll:true});}catch(_){}}
    priorFocus=null;overflow=null;
  }
  function close(){if(!dialog?.open)return;if(typeof dialog.close==='function')dialog.close();else {dialog.removeAttribute('open');cleanup();}}
  function render(item){
    syncSidebarEntry(item);
    const t=text(), inFrame=item.mode==='frame';
    title.textContent=item.title||t.title;
    badge.textContent=inFrame?t.inside:t.title;
    previous.textContent=t.return;home.textContent=t.home;home.href=lang()==='ko'?'/ko/':'/';
    external.textContent=item.recording?t.listenOriginal:t.external;external.href=item.url;external.setAttribute('aria-label',external.textContent+' — '+new URL(item.url).hostname);
    copy.textContent=t.copy;input.value=item.url;input.setAttribute('aria-label',t.address);
    status.textContent='';note.textContent=item.localLibrary?(lang()==='ko'?'위의 이전 화면 또는 홈페이지 버튼을 사용하세요.':'Use the Back or LifeMoment home button above.'):inFrame?t.loading:t.returnHelp;
    frame.title=item.title||t.frame;
    frame.hidden=!inFrame;panel.hidden=inFrame;
    reason.textContent=item.recording?t.recording:item.mode==='external'?t.blocked:t.unknown;
    dialog.querySelector('#lm-ex-help').textContent=t.returnHelp+' '+t.privacy;
    attempt.textContent=t.try;attempt.hidden=item.mode!=='unknown'||!item.src;
    frame.setAttribute('sandbox',item.greetingCard?'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation':item.catalog?'allow-same-origin':item.outreachMap?'allow-scripts allow-same-origin allow-forms allow-presentation allow-modals allow-downloads allow-top-navigation-by-user-activation':(item.learning||item.growth||item.mission)?'allow-scripts allow-same-origin allow-forms allow-presentation allow-modals allow-top-navigation-by-user-activation':item.localLibrary?'allow-scripts allow-same-origin allow-forms allow-presentation allow-top-navigation-by-user-activation':'allow-scripts allow-same-origin allow-forms allow-presentation');
    frame.setAttribute('allow',item.greetingCard?"autoplay; encrypted-media; fullscreen; picture-in-picture":item.catalog?"autoplay 'none'; encrypted-media 'none'; camera 'none'; microphone 'none'":"fullscreen; encrypted-media; picture-in-picture");
    external.hidden=!!item.localLibrary;
    frame.src=inFrame?item.src:'about:blank';
  }
  function openHere(raw,label,recording=false) {
    const item=route(raw,recording);
    if(!item)return false;
    make();
    if(!dialog.open){
      priorFocus=document.activeElement;overflow=document.body.style.overflow;stack=[];
      if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
      document.body.style.overflow='hidden';
    }
    item.title=String(label||new URL(item.url).hostname).trim().replace(/\s*↗\s*$/,'').slice(0,150);
    if(stack.at(-1)?.url===item.url){render(stack.at(-1));return true;}
    stack.push(item);render(item);previous.focus();return true;
  }
  function open(raw,label,recording=false) {
    if(!route(raw,recording))return false;
    // Same-origin local PDF/map/help frames delegate to the full-page viewer.
    // Never access or message an unrelated cross-origin frame.
    try{if(window.top!==window && window.top.location.origin===location.origin && window.top.LifeMomentExternal){return window.top.LifeMomentExternal.openHere(raw,label,recording);}}catch(_){}
    return openHere(raw,label,recording);
  }
  function handle(e) {
    if(e.defaultPrevented||e.type==='auxclick'&&e.button!==1||e.type==='click'&&e.button!==0)return;
    const a=e.target?.closest?.('a[href]');
    if(!a||a.hasAttribute('download')||a.hasAttribute('data-lm-external-bypass')||a.closest('#lm-external-viewer'))return;
    // Existing inline music playlist player is already on the page; retain its behavior.
    if(a.dataset.src && /loadMusicPlaylist/.test(a.getAttribute('onclick')||''))return;
    if(a.hasAttribute('data-lm-mission-center')){
      e.preventDefault();e.stopImmediatePropagation();
      const choice=lang();try{if(typeof window.closeSidebar==='function')window.closeSidebar();}catch(_){}
      open('/mission-center.html?lang='+choice,choice==='ko'?'선교 및 전도 센터':'Mission & Outreach Center');return;
    }
    if(a.hasAttribute('data-lm-spiritual-growth')){
      e.preventDefault();e.stopImmediatePropagation();
      const choice=lang();try{if(typeof window.closeSidebar==='function')window.closeSidebar();}catch(_){}
      open('/spiritual-growth.html?lang='+choice,choice==='ko'?'개인 신앙 성장 센터':'Personal Spiritual Growth');return;
    }
    if(a.hasAttribute('data-lm-bible-learning')){
      e.preventDefault();e.stopImmediatePropagation();
      const choice=lang();try{if(typeof window.closeSidebar==='function')window.closeSidebar();}catch(_){}
      open('/bible-learning.html?lang='+choice,choice==='ko'?'성경 교육과 퀴즈':'Bible Learning & Quiz');return;
    }
    if(a.hasAttribute('data-lm-bible-history')){
      e.preventDefault();e.stopImmediatePropagation();
      const choice=lang(),part=['timeline','map','people','books'].includes(a.dataset.historyTab)?'&tab='+a.dataset.historyTab:'';try{if(typeof window.closeSidebar==='function')window.closeSidebar();}catch(_){}
      open('/bible-history.html?lang='+choice+part,choice==='ko'?'성경 역사와 지리·인물 연구':'Bible History & Study Atlas');return;
    }
    if(a.hasAttribute('data-lm-reading-plans')){
      e.preventDefault();e.stopImmediatePropagation();
      const choice=lang();try{if(typeof window.closeSidebar==='function')window.closeSidebar();}catch(_){}
      open('/reading-plans.html?lang='+choice,choice==='ko'?'성경 읽기와 신앙 성장':'Bible Reading & Spiritual Growth');return;
    }
    if(a.hasAttribute('data-lm-hymn-library')){
      e.preventDefault();e.stopImmediatePropagation();
      const choice=lang();try{if(typeof window.closeSidebar==='function')window.closeSidebar();}catch(_){}
      open('/hymn-library.html?lang='+choice,choice==='ko'?'찬송가 자료실':'Hymn Library');return;
    }
    const u=safe(a.href);if(!u)return;
    const label=a.getAttribute('aria-label')||a.dataset.title||a.textContent.trim()||u.hostname;
    if(a.hasAttribute('data-lm-hymn-recording')){
      // User-initiated original video link; retain the LifeMoment page and its return controls.
      // No embedded recording, network media request, or automatic playback is initiated here.
      e.stopImmediatePropagation();open(u.href,label,true);return;
    }
    e.preventDefault();e.stopImmediatePropagation();open(u.href,label);
  }
  document.addEventListener('click',handle,true);
  document.addEventListener('auxclick',handle,true);
  document.addEventListener('lifeword:languagechange',()=>{if(dialog?.open&&stack.length)render(stack[stack.length-1]);});
  function updateFeedbackLink(){const ko=lang()==='ko';document.querySelectorAll('[data-lm-feedback-entry]').forEach(a=>{a.href=ko?'/ko/feedback.html':'/feedback.html';a.textContent=ko?'의견 보내기':'Feedback';});}
  window.addEventListener('lifeword:languagechange',updateFeedbackLink);
  updateFeedbackLink();
  window.LifeMomentExternal={open,openHere};
})();
