/* LifeMoment: explicitly requested, on-device/browser Scripture reading. */
(() => {
  'use strict';
  const synth = window.speechSynthesis;
  const supported = !!(synth && window.SpeechSynthesisUtterance);
  const groups = new Map();
  let active = null, generation = 0, pending = false;
  const language = () => /^ko/i.test(document.documentElement.lang || '') ? 'ko' : 'en';
  const labels = {
    en: {listen:'Listen', pause:'Pause', resume:'Resume', stop:'Stop', speed:'Speed', playing:'Reading…', paused:'Paused', ready:'Starting…', ended:'Finished', error:'Audio unavailable. Check your device’s text-to-speech voices and try again.', unsupported:'Audio reading is not supported by this browser.', empty:'No visible Scripture to read.', group:'Scripture audio'},
    ko: {listen:'말씀 듣기', pause:'일시 정지', resume:'계속 듣기', stop:'정지', speed:'읽기 속도', playing:'낭독 중…', paused:'일시 정지됨', ready:'음성 준비 중…', ended:'낭독 완료', error:'음성을 재생할 수 없습니다. 기기의 텍스트 음성 변환 설정을 확인해 주세요.', unsupported:'이 브라우저는 음성 읽기를 지원하지 않습니다.', empty:'읽을 수 있는 말씀이 없습니다.', group:'말씀 오디오'}
  };
  const visible = el => !!(el && el.isConnected && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden], [aria-hidden="true"]') && !el.closest('details:not([open])'));
  function isCurrent(el){
    const localized=el.closest('[data-faith-lang]');
    if(el.matches('cite') && el.querySelector('[data-faith-lang]'))return false;
    if(localized && localized.getAttribute('data-faith-lang')!==language())return false;
    const pane=el.closest('.dv-content');
    if(pane && pane.parentElement.querySelector(':scope > .dv-content.active, :scope > .dv-content.on') && !pane.matches('.active,.on'))return false;
    return true;
  }
  const clean = text => text.replace(/\s+/g,' ').trim();
  function readNodes(root, selector) {
    return Array.from(root.querySelectorAll(selector)).filter(el => visible(el)&&isCurrent(el)).map(el => {
      // Never read input values, editable text, or the other language's hidden content.
      if (el.closest('textarea,input,[contenteditable="true"]')) return '';
      return clean(el.innerText || el.textContent || '');
    }).filter(Boolean);
  }
  const definitions = [
    ['#daily-reflection-popup .drp-body', '#drp-verse, #drp-reference, #drp-note, #drp-prayer'],
    ['.votd-inner', '.votd-q, .votd-ref, .votd-note'],
    ['.promise-inner','.promise-q,.promise-ref'],
    ['#m-verses .dual-verse, #m-verses .modal-v, #results-section .dual-verse, #results-section .res-verse', '.dv-content p, .dv-content blockquote, .dv-content cite, :scope > p, :scope > blockquote, :scope > cite'],
    ['.faith-reading-body', '.faith-reading-verse p, .faith-reading-verse cite span'],
    ['.page-memory-verse', '#page-memory-verse, #page-memory-ref'],
    ['.senior-verse-box', ':scope > p, :scope > cite'],
    ['.senior-memory-box', '.s-memory-verse, .s-memory-ref'],
    ['.sc', '.sc-verse, .sc-ref'],
    ['.ec', '.ec-hint, .ec-refs'],
    ['.psalm23-box', ':scope > p, :scope > cite'],
    ['.card.verse', 'blockquote, .ref'],
    ['.sb-footer', '.sb-footer-verse,.sb-footer-ref'],
    ['.sidebar-verse', '__self'],
    ['.sanc-scripture-note', '__self'],
    ['.prayer-banner > p:not([class]), .lords-prayer > p:not([class])','__self'],
    ['#day-verse', '__day'],
    ['#reading-body', '__reading'],
    ['#verse', '__sanctuary']
  ];
  function verseText(group) {
    const {root, selector} = group;
    if (!visible(root)) return '';
    if (selector === '__self') return clean(root.innerText || root.textContent || '');
    if (selector === '__day') return readNodes(document, '#day-verse, #day-ref, #day-note').join('\n');
    if (selector === '__reading') return readNodes(document, '#reading-ref, #reading-body').join('\n');
    if (selector === '__sanctuary') return readNodes(document, '#verse, #reference, #reflection-note, #reflection, #daily-prayer').join('\n');
    return readNodes(root, selector).join('\n');
  }
  function references(group){
    const {root,selector}=group;
    if(selector==='__day')return readNodes(document,'#day-ref');
    if(selector==='__reading')return readNodes(document,'#reading-ref');
    if(selector==='__sanctuary')return readNodes(document,'#reference');
    if(selector==='__self')return (root.innerText||root.textContent||'').split(/\n|[—–]/).map(clean);
    return readNodes(root,'cite [data-faith-lang], cite, .ref, .sc-ref, .s-memory-ref, .promise-ref, .votd-ref, .sb-footer-ref, .ec-refs, #drp-reference, #page-memory-ref').flatMap(s=>s.split('·').map(clean));
  }
  function themeFor(g){
    if(g.selector==='__sanctuary')return document.getElementById('daily-theme')?.textContent||'';
    if(g.root.matches('.drp-body,.votd-inner'))return document.getElementById('drp-theme')?.textContent||'';
    if(g.root.matches('.ec'))return g.root.querySelector('h3')?.textContent||'';
    const topic=g.root.closest('.topic-item')?.querySelector('.topic-btn');
    if(topic?.dataset.scriptureTheme)return topic.dataset.scriptureTheme;
    if(g.root.closest('.prayer-banner,.lords-prayer'))return 'Prayer';
    if(g.root.matches('.sb-footer,.sidebar-verse'))return 'Obedience & Surrender';
    if(g.root.matches('.promise-inner'))return 'Faith & Trust';
    if(g.root.matches('.sanc-scripture-note'))return "God's Presence";

    return '';
  }
  function updateFavorite(g){
    if(g.favorite && window.LifeMomentStudy) window.LifeMomentStudy.favorite(g.favorite,references(g));
  }
  function updateAction(g){
    const verse=verseText(g);
    if(!verse || !window.LifeMomentScriptureAction){g.action.hidden=true;return;}
    const ko=language()==='ko';
    const message=window.LifeMomentScriptureAction.action(references(g),themeFor(g),ko);
    const title=ko?'오늘의 한 가지 실천':'One Action to Take Today';
    if(g.actionTitle.textContent!==title)g.actionTitle.textContent=title;
    if(g.actionText.textContent!==message)g.actionText.textContent=message;
    g.action.hidden=false;
  }
  function textFor(g){
    const verse=verseText(g);
    return verse && g.action && !g.action.hidden ? verse+'\n'+g.actionTitle.textContent+'. '+g.actionText.textContent : verse;
  }
  function pieces(text) {
    // Short utterances avoid the common browser cutoff on long text.
    return text.split(/\n+/).flatMap(line => {
      const sentences = line.match(/[^.!?。！？]+[.!?。！？]*|[.!?。！？]+/g) || [line];
      return sentences.flatMap(sentence => {
        const words = sentence.trim().split(/\s+/);
        const chunks = []; let chunk = '';
        for (const word of words) {
          if (chunk && chunk.length + word.length > 180) { chunks.push(chunk); chunk = ''; }
          chunk += (chunk ? ' ' : '') + word;
        }
        if (chunk) chunks.push(chunk);
        return chunks;
      });
    }).filter(Boolean);
  }
  function paint(g, status = '') {
    const t = labels[language()], playing = active && active.group === g, paused = playing && active.paused;
    g.bar.setAttribute('aria-label',t.group);
    g.listen.textContent = '🔊 ' + (paused ? t.resume : t.listen);
    g.pause.textContent = t.pause; g.stop.textContent = t.stop;
    g.speed.setAttribute('aria-label',t.speed);
    g.speed.title = t.speed; g.listen.disabled = !supported || (!!playing && !paused);
    g.pause.disabled = !playing || paused; g.stop.disabled = !playing;
    if (status) g.status.textContent = t[status] || '';
    else if (!supported) g.status.textContent = t.unsupported;
    else if (!playing) g.status.textContent = '';
  }
  function stop(status = '') {
    const old = active;
    active = null; generation++;
    if (old && synth) synth.cancel();
    if (old) { clearTimeout(old.timer); paint(old.group,status); }
  }
  function speak() {
    const a = active;
    if (!a || a.paused) return;
    if (a.index >= a.chunks.length) { stop('ended'); return; }
    const token = ++generation;
    const value = a.chunks[a.index];
    const utterance = new SpeechSynthesisUtterance(value);
    // Some Korean passages intentionally contain untranslated English.
    const hasKorean = /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(value);
    const hasEnglish = /[A-Za-z]{2,}/.test(value);
    utterance.lang = hasKorean ? 'ko-KR' : hasEnglish ? 'en-US' : (a.lang === 'ko' ? 'ko-KR' : 'en-US');
    utterance.rate = Number(a.group.speed.value) || 1;
    const voices = synth.getVoices().filter(v => v.lang.toLowerCase().startsWith(utterance.lang.slice(0,2)));
    const voice = voices.find(v => v.localService && v.lang.toLowerCase() === utterance.lang.toLowerCase()) || voices.find(v => v.localService) || voices[0];
    if (voice) utterance.voice = voice;
    a.utterance = utterance;
    clearTimeout(a.timer);
    a.timer = setTimeout(() => { if (active === a && token === generation) stop('error'); }, 25000);
    utterance.onstart = () => { if (active === a && token === generation) { clearTimeout(a.timer); paint(a.group,'playing'); } };
    utterance.onend = () => { if (active === a && token === generation && !a.paused) { clearTimeout(a.timer); a.index++; speak(); } };
    utterance.onerror = () => { if (active === a && token === generation) stop('error'); };
    try { synth.speak(utterance); } catch (_) { stop('error'); }
  }
  function listen(g) {
    if (!supported) return;
    if (active && active.group === g && active.paused && active.text === textFor(g)) {
      active.paused = false; paint(g,'ready'); speak(); return;
    }
    stop();
    updateAction(g);
    const text = textFor(g);
    const chunks = pieces(text);
    if (!chunks.length) { paint(g,'empty'); return; }
    active = {group:g,text,chunks,index:0,paused:false,lang:language()};
    paint(g,'ready'); speak();
  }
  function pause(g) {
    if (!active || active.group !== g || active.paused) return;
    // Android engines do not consistently implement native pause/resume:
    // resume from the beginning of the current short spoken segment.
    active.paused = true; generation++; clearTimeout(active.timer); synth.cancel(); paint(g,'paused');
  }
  function add(root, selector) {
    if (groups.has(root)) return;
    if (!selector.startsWith('__') && !root.querySelector(selector)) return;
    if (root.closest('button,a,input,textarea,[contenteditable=true]')) return;
    const bar = document.createElement('div'); bar.className = 'scripture-audio'; bar.setAttribute('role','group');
    const button = () => { const b=document.createElement('button');b.type='button';return b; };
    const listenButton=button(), pauseButton=button(), stopButton=button();
    listenButton.className='scripture-listen';
    const speed=document.createElement('select');
    for (const rate of [0.8,1,1.2]) { const option=document.createElement('option');option.value=rate;option.textContent=rate+'×';speed.append(option); }
    speed.value='1';
    const status=document.createElement('span');status.className='scripture-audio-status';status.setAttribute('role','status');
    const action=document.createElement('div');action.className='scripture-action';action.hidden=true;
    const actionTitle=document.createElement('strong'),actionText=document.createElement('span');
    action.append(actionTitle,actionText);
    const favorite=button();favorite.className="phase1-save";favorite.hidden=true;
    bar.append(action,listenButton,pauseButton,stopButton,speed,favorite,status);
    if(root.matches('.ec,.sb-footer,.sidebar-verse'))bar.classList.add('scripture-audio-compact');
    // Cards open a modal when clicked; audio controls should not trigger that handler.
    bar.addEventListener('click',event=>event.stopPropagation());
    const g={root,selector,bar,listen:listenButton,pause:pauseButton,stop:stopButton,speed,status,action,actionTitle,actionText,favorite};
    groups.set(root,g);
    listenButton.addEventListener('click',()=>listen(g));pauseButton.addEventListener('click',()=>pause(g));stopButton.addEventListener('click',()=>stop());
    // Place the controls below verses, not inside a quote or a search form.
    if (selector==='__day') (document.querySelector('#day-note') || root).after(bar);
    else if (selector==='__reading' || selector==='__self') root.after(bar);
    else if (selector==='__sanctuary') (document.querySelector('#daily-prayer') || root).after(bar);
    else if (root.matches('.drp-body')) { const actions=root.querySelector('.drp-actions'); if(actions) actions.before(bar); else root.append(bar); }
    else root.append(bar);
    updateAction(g);updateFavorite(g);paint(g);
  }
  let lastLanguage = language();
  function scan() {
    pending=false;
    const lang=language();
    if (active && (lang!==lastLanguage || !visible(active.group.root))) stop();
    for (const [root,g] of groups) {
      if (!root.isConnected || !g.bar.isConnected) { if(active && active.group===g) stop(); groups.delete(root); }
      else {updateAction(g);updateFavorite(g);if(lang!==lastLanguage)paint(g);}
    }
    if(active && active.text!==textFor(active.group))stop();
    lastLanguage=lang;
    for (const [selector,content] of definitions) {
      document.querySelectorAll(selector).forEach(root => {
        add(root,content);
      });
    }
    // Older topic pages use an unclassed wrapper around translation tabs.
    document.querySelectorAll('.dv-tabs').forEach(tabs => {
      const root = tabs.parentElement;
      if (root && root.querySelector(':scope > .dv-content')) {
        add(root,'.dv-content p, .dv-content blockquote, .dv-content cite');
      }
    });
  }
  function schedule(){ if(!pending){ pending=true; requestAnimationFrame(scan); } }
  function init() {
    scan();
    const observer = new MutationObserver(records => {
      // Our own status/button changes must not start another scan.
      if(records.some(r => !(r.target.nodeType===1 ? r.target : r.target.parentElement)?.closest('.scripture-audio,.lang-switcher'))) schedule();
    });
    observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['lang','class','style','hidden','open','aria-hidden']});
    window.addEventListener('lifeword:languagechange',()=>{ stop(); schedule(); });
    window.addEventListener('lifemoment:favoriteschange',schedule);
    window.addEventListener('storage',schedule);
    document.addEventListener('close',schedule,true);
    document.addEventListener('click',schedule,true);
    window.addEventListener('pagehide',()=>stop());
    document.addEventListener('visibilitychange',()=>{ if(document.hidden) stop(); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
