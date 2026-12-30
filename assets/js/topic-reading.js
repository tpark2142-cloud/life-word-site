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
        btn.setAttribute('aria-expanded',String(opened));
        // Closed panels are not focusable, and their audio cannot be started accidentally.
        panel.setAttribute('aria-hidden',String(!opened));
      });
    }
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
