/* LifeMoment standalone Scripture page language switch. No language override on load. */
(() => {
  'use strict';
  const key='lifeword.langSwitcherPosition.v2';
  const switcher=document.querySelector('body > .scripture-language-float');
  if(!switcher)return;
  const embedded=new URLSearchParams(location.search).get('embed')==='1';
  const links=Array.from(switcher.querySelectorAll('a[hreflang]'));
  // In an embedded reader, switching language must remain inside the reader.
  if(embedded)for(const link of links){
    const url=new URL(link.href,location.href);url.searchParams.set('embed','1');link.href=url.href;
  }
  let drag=null, suppressUntil=0;
  const threshold=6;
  const viewport=()=>({w:document.documentElement.clientWidth || window.innerWidth,h:window.innerHeight});
  const defaultPosition=()=>{
    const r=switcher.getBoundingClientRect(),v=viewport();
    return {left:Math.max(6,v.w-r.width-12),top:8};
  };
  function limits(){
    const r=switcher.getBoundingClientRect(),v=viewport();
    const maxLeft=Math.max(0,v.w-r.width-6),maxTop=Math.max(0,v.h-r.height-6);
    const sidebar=document.querySelector('.site-sidebar');
    const sr=sidebar?.getBoundingClientRect();
    // Narrow pages have a full-width top navigation. Desktop sidebar stays reserved.
    const minLeft=!embedded&&v.w>820&&sr&&sr.width>0&&sr.right>0
      ? Math.min(maxLeft,sr.right+8):Math.min(6,maxLeft);
    return {minLeft,maxLeft,maxTop};
  }
  function position(left,top){
    const {minLeft,maxLeft,maxTop}=limits();
    const p={left:Math.min(Math.max(minLeft,left),maxLeft),top:Math.min(Math.max(6,top),maxTop)};
    Object.assign(switcher.style,{position:'fixed',left:p.left+'px',top:p.top+'px',right:'auto',bottom:'auto',zIndex:'12000'});
    return p;
  }
  function save(p){if(!embedded)try{localStorage.setItem(key,JSON.stringify(p))}catch(_){}}
  function saved(){
    if(embedded)return null;
    try{const p=JSON.parse(localStorage.getItem(key));return Number.isFinite(p?.left)&&Number.isFinite(p?.top)?p:null}catch(_){return null}
  }
  // The first visit (or an obsolete position within the sidebar) starts top-right.
  let initial=saved(), fallback=defaultPosition();
  if(!initial||initial.left<limits().minLeft||initial.left>limits().maxLeft)initial=fallback;
  position(initial.left,initial.top);
  switcher.title='Drag to move · 끌어서 이동';
  switcher.addEventListener('dragstart',event=>event.preventDefault());
  switcher.addEventListener('pointerdown',event=>{
    if(event.button!==0||drag)return;
    const r=switcher.getBoundingClientRect();
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:r.left,top:r.top,moved:false};
  });
  window.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.id)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<threshold)return;
    if(!drag.moved){drag.moved=true;try{switcher.setPointerCapture(drag.id)}catch(_){}}
    if(event.cancelable)event.preventDefault();
    switcher.style.cursor='grabbing';save(position(drag.left+dx,drag.top+dy));
  },{capture:true,passive:false});
  function end(event){
    if(!drag||drag.id!==event.pointerId)return;
    if(drag.moved){
      suppressUntil=Date.now()+400;
      if(event.cancelable)event.preventDefault();
      try{switcher.releasePointerCapture(drag.id)}catch(_){}
    }
    drag=null;switcher.style.cursor='grab';
  }
  window.addEventListener('pointerup',end,true);
  window.addEventListener('pointercancel',end,true);
  window.addEventListener('click',event=>{
    if(!switcher.contains(event.target))return;
    if(Date.now()<suppressUntil){event.preventDefault();event.stopImmediatePropagation();return;}
    const link=event.target.closest('a[hreflang]');
    if(link&&!embedded)try{localStorage.setItem('lifeword.siteLang',link.getAttribute('hreflang'));}catch(_){}
  },true);
  function constrain(){
    const r=switcher.getBoundingClientRect(),lim=limits();
    const p=r.left<lim.minLeft||r.left>lim.maxLeft?defaultPosition():{left:r.left,top:r.top};
    position(p.left,p.top);
  }
  window.addEventListener('resize',constrain);
  window.visualViewport?.addEventListener('resize',constrain);
  window.addEventListener('pageshow',constrain);
})();
