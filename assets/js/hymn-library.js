(() => {
  'use strict';
  const ko=document.documentElement.lang==='ko';
  const $=id=>document.getElementById(id);
  const tabs=[...document.querySelectorAll('[data-tab]')],cards=[...document.querySelectorAll('.lm-library-hymn')];
  const input=$('listen-search'),dirInput=$('directory-search'),dirList=$('directory-list');
  const items=JSON.parse($('korean-hymn-data').textContent);
  const pageSize=30;let page=0, tab='listen';
  const norm=x=>String(x).normalize('NFKC').toLocaleLowerCase().replace(/[\s\p{P}]/gu,'');
  const stateKey='lm-hymn-library-'+(ko?'ko':'en');
  let state={};try{state=JSON.parse(sessionStorage.getItem(stateKey)||'{}')||{};}catch(_){}
  function save(){try{sessionStorage.setItem(stateKey,JSON.stringify({tab,listen:input.value,dir:dirInput.value,page}));}catch(_){}}
  function changeTab(next){tab=next==='directory'?'directory':'listen';tabs.forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===tab)));$('listen-panel').hidden=tab!=='listen';$('directory-panel').hidden=tab!=='directory';if(tab==='directory'){document.querySelectorAll('audio').forEach(a=>a.pause());}save();}
  function searchListen(){
    const q=norm(input.value);let count=0;
    cards.forEach(c=>{const visible=!q||norm(c.dataset[ko?'titleKo':'titleEn']).includes(q);c.hidden=!visible;if(visible)count++;else c.querySelectorAll('audio').forEach(a=>a.pause());});
    $('listen-count').textContent=ko?count+'곡':count+' hymn'+(count===1?'':'s');save();
  }
  function searchDirectory(){
    const q=norm(dirInput.value);const num=q.match(/^(\d+)(?:장)?$/);const results=items.filter(r=>!q||(num?r.n===Number(num[1]):norm(r.title).includes(q)));
    const last=Math.max(0,Math.ceil(results.length/pageSize)-1);page=Math.max(0,Math.min(last,page));dirList.replaceChildren();
    for(const r of results.slice(page*pageSize,(page+1)*pageSize)){
      const li=document.createElement('li'),n=document.createElement('span'),a=document.createElement('a');
      n.className='lm-directory-num';n.textContent=r.n+'장';a.textContent=r.title;a.href='https://hymn.ridecop.co.kr/hymn/'+r.n+'/';a.setAttribute('aria-label',r.n+'장 '+r.title+' · 곡별 안내');
      const listen=document.createElement('a');listen.className='lm-directory-listen';listen.textContent='CTS 듣기';listen.href='https://www.cts.tv/hymn/view/'+r.n+'?chapter='+Math.ceil(r.n/100)*100;listen.target='_blank';listen.rel='noopener noreferrer';listen.setAttribute('aria-label',r.n+'장 CTS 원본 듣기 (외부 안내)');
      li.append(n,a,listen);dirList.append(li);
    }
    $('directory-count').textContent=results.length+'곡 · 전체 645장';$('page-number').textContent=(page+1)+' / '+(last+1);
    $('prev-page').disabled=page===0;$('next-page').disabled=page===last;save();
  }
  input.placeholder=ko?'예: 은혜, 구주, 사랑':'e.g. grace, peace, Jesus';
  input.value=state.listen||'';dirInput.value=state.dir||'';page=Number.isInteger(state.page)?state.page:0;
  tabs.forEach(b=>b.addEventListener('click',()=>changeTab(b.dataset.tab)));
  input.addEventListener('input',searchListen);dirInput.addEventListener('input',()=>{page=0;searchDirectory();});
  $('prev-page').addEventListener('click',()=>{page--;searchDirectory();});$('next-page').addEventListener('click',()=>{page++;searchDirectory();});
  searchListen();searchDirectory();changeTab(state.tab || (ko?'directory':'listen'));
})();
