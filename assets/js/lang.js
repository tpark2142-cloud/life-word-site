(function(){
  const STORAGE_KEY='lifeword.siteLang';
  const POSITION_KEY='lifeword.langSwitcherPosition.v2';
  const DRAG_THRESHOLD=6;
  let suppressClicksUntil=0;

  function normalizeLanguage(value){
    return value === 'ko' ? 'ko' : 'en';
  }

  function getSiteLanguage(){
    const runtimeLang = window.__lifewordSiteLang;
    const dataLang = document.documentElement.getAttribute('data-site-lang');
    const htmlLang = document.documentElement.getAttribute('lang');
    if(runtimeLang === 'ko' || runtimeLang === 'en')return normalizeLanguage(runtimeLang);
    if(dataLang === 'ko' || dataLang === 'en')return normalizeLanguage(dataLang);
    try{
      const storedLang = localStorage.getItem(STORAGE_KEY);
      if(storedLang === 'ko' || storedLang === 'en')return normalizeLanguage(storedLang);
    }catch(_error){}
    if(htmlLang === 'ko' || htmlLang === 'en')return normalizeLanguage(htmlLang);
    return 'en';
  }
  function updateButtons(lang){
    document.querySelectorAll('[data-lang-btn]').forEach(button => {
      const active = button.getAttribute('data-lang-btn') === lang;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function applyLanguage(lang, options){
    const settings = options || {};
    const next = normalizeLanguage(lang);
    document.documentElement.lang = next;
    document.documentElement.setAttribute('data-site-lang', next);
    window.__lifewordSiteLang = next;
    updateButtons(next);
    if(typeof window.applyPageLanguage === 'function'){
      window.applyPageLanguage(next);
    }
    if(typeof window.refreshPublicLanguage === 'function'){
      window.refreshPublicLanguage();
    }
    window.dispatchEvent(new CustomEvent('lifeword:languagechange', { detail: { lang: next, fromUser: !!settings.fromUser } }));
  }

  function setSiteLanguage(lang){
    const next = normalizeLanguage(lang);
    try{
      localStorage.setItem(STORAGE_KEY, next);
    }catch(_error){}
    applyLanguage(next, { fromUser: true });
    if(typeof window.updateHomepageVisitLanguage === 'function'){
      window.updateHomepageVisitLanguage(next);
    }
  }

  function bindButtons(){
    document.querySelectorAll('[data-lang-btn]').forEach(button => {
      button.addEventListener('click', () => {
        if(Date.now() < suppressClicksUntil){
          return;
        }
        setSiteLanguage(button.getAttribute('data-lang-btn'));
      });
    });
  }

  function clampPosition(left, top, width, height){
    const vv=window.visualViewport;
    const w=Math.min(window.innerWidth,vv ? vv.width : window.innerWidth);
    const h=Math.min(window.innerHeight,vv ? vv.height : window.innerHeight);
    const maxLeft=Math.max(0,w-width-6), maxTop=Math.max(0,h-height-6);
    // The desktop left navigation is a reserved area, not a floating-button dock.
    const sidebar=document.querySelector('.sidebar');
    const rect=sidebar?.getBoundingClientRect();
    const minLeft=rect && rect.right>0 && rect.width>0 && window.innerWidth>760
      ? Math.min(maxLeft,rect.right+8) : Math.min(6,maxLeft);
    return {left:Math.min(Math.max(minLeft,left),maxLeft),top:Math.min(Math.max(6,top),maxTop)};
  }

  function readSavedPosition(){
    try{
      const raw=localStorage.getItem(POSITION_KEY);
      if(!raw){
        return null;
      }
      const parsed=JSON.parse(raw);
      if(typeof parsed?.left !== 'number' || typeof parsed?.top !== 'number'){
        return null;
      }
      return parsed;
    }catch(_error){
      return null;
    }
  }

  function savePosition(left, top){
    try{
      localStorage.setItem(POSITION_KEY, JSON.stringify({left, top}));
    }catch(_error){}
  }

  function applyFloatingPosition(switcher, left, top){
    const rect=switcher.getBoundingClientRect();
    const next=clampPosition(left, top, rect.width, rect.height);
    switcher.style.left=`${next.left}px`;
    switcher.style.top=`${next.top}px`;
    switcher.style.right='auto';
    switcher.style.bottom='auto';
    return next;
  }

  function initializeFloatingSwitcher(){
    const switcher=document.querySelector('.lang-switcher');
    if(!switcher)return;
    // Keep above navigation/search results, independent of their stacking contexts.
    if(switcher.parentElement!==document.body)document.body.appendChild(switcher);
    Object.assign(switcher.style,{position:'fixed',zIndex:'12000',cursor:'grab',touchAction:'none',userSelect:'none'});
    switcher.querySelectorAll('button,a').forEach(el=>el.style.touchAction='none');
    switcher.title='Drag to move · 끌어서 이동';
    const saved=readSavedPosition(),rect=switcher.getBoundingClientRect();
    applyFloatingPosition(switcher,saved?saved.left:window.innerWidth-rect.width-12,saved?saved.top:8);
    let drag=null;
    // Capture only after movement, allowing normal tap and keyboard activation.
    switcher.addEventListener('pointerdown',event=>{
      if(event.button!==0 || drag!==null)return;
      const r=switcher.getBoundingClientRect();
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:r.left,top:r.top,moved:false};
    });
    window.addEventListener('pointermove',event=>{
      if(!drag || event.pointerId!==drag.id)return;
      const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      if(!drag.moved && Math.hypot(dx,dy)<DRAG_THRESHOLD)return;
      if(!drag.moved){drag.moved=true;try{switcher.setPointerCapture(drag.id)}catch(_){}}
      if(event.cancelable)event.preventDefault();
      switcher.style.cursor='grabbing';
      const next=applyFloatingPosition(switcher,drag.left+dx,drag.top+dy);
      savePosition(next.left,next.top);
    },{capture:true,passive:false});
    function end(event){
      if(!drag || event.pointerId!==drag.id)return;
      if(drag.moved){
        suppressClicksUntil=Date.now()+400;
        if(event.cancelable)event.preventDefault();
        try{switcher.releasePointerCapture(drag.id)}catch(_){}
      }
      drag=null;switcher.style.cursor='grab';
    }
    window.addEventListener('pointerup',end,true);
    window.addEventListener('pointercancel',end,true);
    // Window capture runs before home-page language-navigation capture handlers.
    window.addEventListener('click',event=>{
      if(Date.now()<suppressClicksUntil && switcher.contains(event.target)){
        event.preventDefault();event.stopImmediatePropagation();
      }
    },true);
    function constrain(){
      const r=switcher.getBoundingClientRect();
      const next=applyFloatingPosition(switcher,r.left,r.top);
      savePosition(next.left,next.top);
    }
    window.addEventListener('resize',constrain);
    window.visualViewport?.addEventListener('resize',constrain);
  }

  window.getSiteLanguage = getSiteLanguage;
  window.setSiteLanguage = setSiteLanguage;

  document.addEventListener('DOMContentLoaded', () => {
    bindButtons();
    initializeFloatingSwitcher();
    applyLanguage(getSiteLanguage(), { fromUser: false });
    if(typeof window.recordHomepageVisit === 'function'){
      window.recordHomepageVisit();
    }
  });
})();
