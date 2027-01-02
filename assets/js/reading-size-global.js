/* One device-only preference shared by all public pages and same-origin frames. */
(() => {
'use strict';
const key='lifemoment.readingSize.v1',valid=['standard','large','extra'];
const root=document.documentElement;
let size='standard';try{const stored=localStorage.getItem(key);if(valid.includes(stored))size=stored}catch(_){}
function reflect(s){
  size=valid.includes(s)?s:'standard';
  if(root.dataset.readingSize!==size)root.dataset.readingSize=size;
  document.querySelectorAll('[data-reading-choice],[data-lm-size]').forEach(b=>{
    const pressed=String((b.dataset.readingChoice||b.dataset.lmSize)===size);
    if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
  });
}
reflect(size);
function set(s){reflect(s);try{localStorage.setItem(key,size)}catch(_){}}
const bars=[],legacy=[];
function korean(){return /^ko/i.test(root.lang)}
function relabel(){
  const ko=korean();
  for(const {bar,label,buttons} of bars){
    label.textContent=ko?'말씀 글자 크기':'Reading text size';
    bar.setAttribute('aria-label',label.textContent);
    buttons.forEach((b,i)=>b.setAttribute('aria-label',(ko?['기본','크게','아주 크게']:['Standard','Large','Extra large'])[i]));
  }
  for(const {close} of legacy){const label=ko?'팝업 닫기':'Close dialog';close.setAttribute('aria-label',label);close.title=label}
}
function makeBar(popup=false){
  const bar=document.createElement('div');bar.className='lm-global-reading'+(popup?' lm-popup-reading':'');bar.setAttribute('role','group');
  const label=document.createElement('span');bar.append(label);
  const buttons=valid.map((s,i)=>{
    const b=document.createElement('button');b.type='button';b.dataset.lmSize=s;b.textContent=['A','A+','A++'][i];
    b.addEventListener('click',()=>set(s));bar.append(b);return b;
  });
  bars.push({bar,label,buttons});return bar;
}
function focus(el){if(!el)return;try{el.focus({preventScroll:true})}catch(_){el.focus()}}
function nativeOpen(){return !!document.querySelector('dialog[open]')}
function setupLegacyDialogs(){
  for(const [overlayId,boxSelector,closeSelector,titleId] of [
    ['modal-overlay','#modal-box','.modal-close','m-title'],
    ['page-memory-overlay','.page-memory-box','.page-memory-close','page-memory-title']
  ]){
    const overlay=document.getElementById(overlayId),box=overlay?.querySelector(boxSelector),close=box?.querySelector(closeSelector);
    if(!overlay||!box||!close)continue;
    box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
    if(document.getElementById(titleId))box.setAttribute('aria-labelledby',titleId);
    box.tabIndex=-1;
    const state={overlay,box,close,open:false,previous:null};legacy.push(state);
    function sync(){
      const open=overlay.classList.contains('show');
      overlay.setAttribute('aria-hidden',String(!open));overlay.inert=!open;
      if(open&&!state.open){
        state.previous=document.activeElement;
        if(!nativeOpen()&&!box.contains(document.activeElement))focus(close);
      }else if(!open&&state.open){
        const previous=state.previous;state.previous=null;
        if(!nativeOpen()&&previous?.isConnected&&!overlay.contains(previous)&&!legacy.some(x=>x!==state&&x.open))focus(previous);
      }
      state.open=open;
    }
    new MutationObserver(sync).observe(overlay,{attributes:true,attributeFilter:['class']});sync();
  }
  if(!legacy.length)return;
  document.addEventListener('keydown',e=>{
    if(nativeOpen())return;
    const state=legacy.filter(x=>x.open).at(-1);if(!state)return;
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();state.close.click();return}
    if(e.key!=='Tab')return;
    const items=[...state.box.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]')].filter(el=>{
      if(el.disabled||el.tabIndex<0||!el.getClientRects().length||el.closest('[inert],[hidden],[aria-hidden="true"]'))return false;
      const folded=el.closest('details:not([open])');return !folded||folded.querySelector(':scope > summary')===el;
    });
    const first=items[0],last=items.at(-1),active=document.activeElement;
    if(!first){e.preventDefault();focus(state.box)}
    else if(!items.includes(active)||(e.shiftKey&&active===first)||(!e.shiftKey&&active===last)){
      e.preventDefault();focus(e.shiftKey?last:first);
    }
  },true);
}
function init(){
  // Existing sidebar controls remain exactly where the owner placed them.
  if(!document.querySelector('[data-reading-choice],#study-reading-size,.sb-reading-size')){
    const container=document.querySelector('.rp-main,main,.lm-library-main,.main-content,#ai-summary');
    if(container){
      const bar=makeBar();
      const head=container.querySelector(':scope > header,:scope > h1');if(head)head.after(bar);else container.prepend(bar);
    }
  }
  document.querySelectorAll('#daily-reflection-popup .drp-head,#modal-box .modal-head,.page-memory-box .page-memory-head').forEach(head=>{
    if(!head.parentElement.querySelector('.lm-popup-reading'))head.after(makeBar(true));
  });
  setupLegacyDialogs();relabel();
  reflect(valid.includes(root.dataset.readingSize)?root.dataset.readingSize:size);
  new MutationObserver(records=>{
    if(records.some(r=>r.attributeName==='lang'))relabel();
    if(records.some(r=>r.attributeName==='data-reading-size'))reflect(root.dataset.readingSize);
  }).observe(root,{attributes:true,attributeFilter:['lang','data-reading-size']});
}
window.addEventListener('storage',e=>{if(e.key===key||e.key===null){let v=e.newValue;try{if(e.key===null)v=localStorage.getItem(key)}catch(_){}reflect(v)}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
