/* LifeMoment: aggregate menu interactions via the existing Supabase project.
   No query contents, form values, personal journal entries or custom user identifiers. */
(function(){
  'use strict';
  if(window.LifeMomentMenuAnalytics)return;
  window.LifeMomentMenuAnalytics=true;
  const PROJECT='https://ytfjmlhfkgvdoifhknxq.supabase.co', PUBLISHABLE='sb_publishable_LBT8442LBjSc0ZOvaUxkFg_MIIBacTw';
  const paths={
    'gallery.html':'gallery','ai-playground.html':'ai_playground','missions.html':'missions',
    'bible-study.html':'bible_study','hymn-library.html':'hymn_library','reading-plans.html':'bible_reading','bible-history.html':'bible_history','bible-learning.html':'bible_learning','mission-center.html':'mission_center',
    'living-word.html':'living_word','devotion.html':'devotion','prayer.html':'prayer','comfort.html':'comfort'
  };
  const topicHashes={'#emotions':'emotions','#situations':'situations','#topics':'topics','#seniors':'twilight_season'};
  function lang(){return /^ko/i.test(document.documentElement.lang)?'ko':'en'}
  function menu(){
    const p=window.location.pathname.replace(/^\/(?:en|ko)(?=\/)/,'').replace(/^\//,'');
    const h=window.location.hash;
    if(!p||p==='index.html'){
      if(h==='#home-start')return 'bible_search';
      if(h==='#english-word')return 'english_and_word';
      return 'home';
    }
    if(p==='topics.html')return topicHashes[h]||'topics_overview';
    return paths[p]||null;
  }
  const endpoint=PROJECT+'/rest/v1/lifemoment_menu_visits';
  const sessionKeyName='lifemoment.menuVisit.tab.v1';
  let sessionKey='';
  function getSessionKey(){
    if(sessionKey)return sessionKey;
    try{sessionKey=sessionStorage.getItem(sessionKeyName)||''}catch(_){}
    if(!/^[0-9a-f-]{36}$/i.test(sessionKey)){
      if(!window.crypto||typeof window.crypto.randomUUID!=='function')return '';
      sessionKey=window.crypto.randomUUID();
      try{sessionStorage.setItem(sessionKeyName,sessionKey)}catch(_){}
    }
    return sessionKey;
  }
  // Store one coarse category only. Never store or transmit the raw user agent, model or screen size.
  function coarseDevice(){
    const ua=String(navigator.userAgent||'');
    if(/iPad|Tablet|Kindle|Silk/i.test(ua)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1))return 'tablet';
    if(/Android/i.test(ua))return /Mobile/i.test(ua)?'mobile':'tablet';
    if(/iPhone|iPod|Windows Phone|Mobile/i.test(ua)||navigator.userAgentData?.mobile===true)return 'mobile';
    if(/Windows|Macintosh|CrOS|Linux/i.test(ua))return 'desktop';
    return 'unknown';
  }
  let deviceSupported=true;
  const post=payload=>fetch(endpoint,{method:'POST',headers:{apikey:PUBLISHABLE,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify(payload),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'});
  function send(name){
    const id=getSessionKey();if(!id||!name)return;
    const payload={menu_key:name,language:lang(),session_key:id};
    if(!deviceSupported){post(payload).catch(()=>{});return;}
    post({...payload,device_category:coarseDevice()}).then(async response=>{
      // Only retry after a definite rejected insert caused by a missing column or privilege.
      // Never retry an ambiguous network failure: that might count the same interaction twice.
      if(response.ok||![400,401,403].includes(response.status))return;
      const error=await response.json().catch(()=>null);
      if(error&&['PGRST204','42703','42501'].includes(error.code)&&
        /device_category|lifemoment_menu_visits/i.test(String(error.message||''))){
        deviceSupported=false;await post(payload);
      }
    }).catch(()=>{});
  }
  let last='',timer;
  function report(){
    const name=menu(),key=name+'|'+lang();
    if(name&&key!==last){last=key;send(name)}
  }
  function schedule(){clearTimeout(timer);timer=setTimeout(report,100)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',schedule,{once:true});else schedule();
  if(document.readyState!=='complete')window.addEventListener('load',schedule,{once:true});
  window.addEventListener('hashchange',schedule);
  window.addEventListener('lifeword:languagechange',schedule);
  window.addEventListener('pageshow',e=>{if(e.persisted){last='';schedule()}});
  // Sanctuary remains analytics-free. Count only entry-link actions on existing tracked pages.
  // The journal deep link is intentionally excluded.
  // Capture entry clicks before the resource viewer's document-level handler can stop propagation.
  window.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button>0||!(e.target instanceof Element))return;
    const a=e.target.closest('a[href]');
    if(a){
      try{
        const u=new URL(a.href,window.location.href);
        if(u.origin===window.location.origin&&/^\/(?:ko\/)?sanctuary\.html$/.test(u.pathname)&&u.hash!=='#journal')send('sanctuary_entry');
        if(u.origin===window.location.origin&&/^\/(?:ko\/)?spiritual-growth\.html$/.test(u.pathname))send('spiritual_growth_entry');
      }catch(_){}
    }
    const button=e.target.closest('#daily-reflection-open,[data-daily-reflection-announcement]');
    if(button){
      const dialog=document.getElementById('daily-reflection-popup');
      if(dialog&&!dialog.open)setTimeout(()=>{if(dialog.open)send('daily_scripture')},0);
    }
  },true);
})();
