/* One device-only preference shared by all public pages and same-origin frames. */
(() => {
'use strict';
const key='lifemoment.readingSize.v1',valid=['standard','large','extra'];
const root=document.documentElement;
let size='standard';try{const stored=localStorage.getItem(key);if(valid.includes(stored))size=stored}catch(_){}
function reflect(s){size=valid.includes(s)?s:'standard';root.dataset.readingSize=size;document.querySelectorAll('[data-reading-choice],[data-lm-size]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.readingChoice||b.dataset.lmSize)===size)))}
reflect(size);
function set(s){reflect(s);try{localStorage.setItem(key,size)}catch(_){}}
function init(){
 // Existing sidebar controls remain exactly where the owner placed them.
 if(!document.querySelector('[data-reading-choice],#study-reading-size,.sb-reading-size')){
   const container=document.querySelector('.rp-main,main,.lm-library-main,.main-content,#ai-summary');
   if(container){
     const bar=document.createElement('div');bar.className='lm-global-reading';bar.setAttribute('role','group');
     const label=document.createElement('span');bar.append(label);
     const buttons=valid.map((s,i)=>{const b=document.createElement('button');b.type='button';b.dataset.lmSize=s;b.textContent=['A','A+','A++'][i];b.addEventListener('click',()=>set(s));bar.append(b);return b});
     function language(){const ko=/^ko/i.test(root.lang);label.textContent=ko?'말씀 글자 크기':'Reading text size';bar.setAttribute('aria-label',label.textContent);buttons.forEach((b,i)=>b.setAttribute('aria-label',(ko?['기본','크게','아주 크게']:['Standard','Large','Extra large'])[i]))}
     const head=container.querySelector(':scope > header,:scope > h1');if(head)head.after(bar);else container.prepend(bar);language();
     new MutationObserver(language).observe(root,{attributes:true,attributeFilter:['lang']});
   }
 }
 reflect(valid.includes(root.dataset.readingSize)?root.dataset.readingSize:size);
}
window.addEventListener('storage',e=>{if(e.key===key||e.key===null){let v=e.newValue;try{if(e.key===null)v=localStorage.getItem(key)}catch(_){}reflect(v)}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
