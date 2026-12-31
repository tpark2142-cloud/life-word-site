(() => {
  'use strict';
  const ko=()=>/^ko/i.test(document.documentElement.lang);
  const search=document.getElementById('lm-study-search');
  const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,'');
  if(search){
    const items=[...document.querySelectorAll('[data-study-index-item]')],out=document.getElementById('lm-study-results');
    const filter=()=>{const q=norm(search.value);let count=0;items.forEach(el=>{const match=norm(el.textContent).includes(q);el.hidden=!match;if(match)count++;});out.textContent=ko()?count+'개 주제':count+' topics';};
    search.addEventListener('input',filter);filter();
    // Keep the selected language when navigating from the separate Study Center.
    items.forEach(el=>el.querySelector('a')?.addEventListener('click',()=>{try{localStorage.setItem('lifeword.siteLang',ko()?'ko':'en');}catch(_){}}));
  }
  const q=new URLSearchParams(location.search),slug=q.get('study');
  if(!slug||!/^[-a-z0-9]{1,80}$/.test(slug))return;
  const panel=document.getElementById('study-'+slug);
  if(!panel||!panel.classList.contains('lm-topic-study'))return;
  const lang=q.get('studyLang');
  if(lang==='en'||lang==='ko'){
    try{localStorage.setItem('lifeword.siteLang',lang);}catch(_){}
    if(document.documentElement.lang!==lang && typeof window.setSiteLanguage==='function')window.setSiteLanguage(lang);
    else if(document.documentElement.lang!==lang && typeof window.applyPageLanguage==='function')window.applyPageLanguage(lang);
  }
  const item=panel.closest('.topic-item'),button=item?.querySelector('.topic-btn');
  if(button&&!button.classList.contains('open')){
    if(typeof window.tgl==='function')window.tgl(button);
    else{button.classList.add('open');button.nextElementSibling?.classList.add('open');}
  }
  panel.open=true;
  setTimeout(()=>{panel.scrollIntoView({behavior:'smooth',block:'center'});},170);
})();
