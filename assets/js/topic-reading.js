/* Accessible single-open reading accordion; works with the existing topic renderer. */
(() => {
  'use strict';
  function init(){
    const topics=document.getElementById('topics');if(!topics)return;
    const entries=()=>Array.from(topics.querySelectorAll('.topic-btn'));
    function sync(){
      entries().forEach((btn,index)=>{
        const panel=btn.nextElementSibling;
        if(!panel||!panel.classList.contains('topic-panel'))return;
        if(!panel.id)panel.id='topic-reading-panel-'+(index+1);
        btn.setAttribute('aria-controls',panel.id);
        const opened=panel.classList.contains('open');
        if(btn.getAttribute('aria-expanded')!==String(opened))btn.setAttribute('aria-expanded',String(opened));
        // Closed panels are not focusable, and their audio cannot be started accidentally.
        if(panel.getAttribute('aria-hidden')!==String(!opened))panel.setAttribute('aria-hidden',String(!opened));
        if(panel.inert!==!opened)panel.inert=!opened;
      });
    }
    // Reset on leaving a section via the navigation, including same-document hashes
    // and browser back/forward cache. Explicit study deep links still open on initial load.
    function collapseAll(){
      entries().forEach(btn=>{
        btn.classList.remove('open');
        const panel=btn.nextElementSibling;
        if(!panel||!panel.classList.contains('topic-panel'))return;
        panel.classList.remove('open');
        panel.querySelectorAll('details[open]').forEach(detail=>{detail.open=false;});
        panel.querySelectorAll('audio').forEach(audio=>{try{audio.pause();}catch(_){}});
      });
      sync();
    }
    // The internal resource viewer can stop propagation at document capture.
    window.addEventListener('click',event=>{
      const a=event.target.closest?.('a[href]');
      if(!a||topics.contains(a)||a.closest('.lang-switcher,.scripture-language-float'))return;
      if(a.closest('.sidebar,.site-sidebar,nav,.nav-inner,.footer-nav')||a.matches('.section-return-btn'))collapseAll();
    },true);
    function outsideTopicHash(){
      let id='';try{id=decodeURIComponent(location.hash.slice(1));}catch(_){}
      const dest=id&&document.getElementById(id);
      return !dest||!(dest===topics||topics.contains(dest));
    }
    window.addEventListener('hashchange',()=>{if(outsideTopicHash())collapseAll();});
    window.addEventListener('pagehide',collapseAll);
    window.addEventListener('pageshow',event=>{if(event.persisted)collapseAll();});
    // Existing app.js opens the selected topic; close other columns so its text can widen.
    topics.addEventListener('click',event=>{
      const btn=event.target.closest('.topic-btn');
      if(!btn||!topics.contains(btn)||btn.classList.contains('open'))return;
      for(const other of entries()){
        if(other===btn)continue;
        if(other.classList.contains('open')){
          other.classList.remove('open');
          other.nextElementSibling?.classList.remove('open');
        }
      }
    },true);
    sync();
    const observer=new MutationObserver(records=>{
      if(records.some(r=>r.target.classList?.contains('topic-panel')||r.target.classList?.contains('topic-btn')))sync();
    });
    observer.observe(topics,{subtree:true,attributes:true,attributeFilter:['class']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
