/* Internal mission resource viewer. Third-party framing restrictions are respected. */
(function(){
  'use strict';
  var root=document.getElementById('missions')||document.querySelector('[data-mission-frame-root]');
  if(!root)return;
  var embedded=window.parent!==window, missionPage=!!document.getElementById('missions');
  var lang=function(){return /^ko/i.test(document.documentElement.lang)?'ko':'en'};
  var t={
    en:{title:'Mission resource',back:'Back',close:'Close',copy:'Copy link',copied:'Link copied',copyFail:'Select the address to copy it.',note:'If the external page is blank or refuses to display, it does not allow this viewer. Copy its address if needed. No new window will open.',blockedTitle:'This source restricts embedded viewing',blocked:'The source website does not permit display in another website’s frame. Its original address is provided below. The Missions page will stay open.',address:'Resource address',local:'Resource opens inside the Missions page. Close this viewer to return.'},
    ko:{title:'전도 자료 보기',back:'뒤로',close:'닫기',copy:'주소 복사',copied:'주소를 복사했습니다.',copyFail:'주소를 선택하여 복사하세요.',note:'외부 자료가 비어 있거나 표시를 거부하면 해당 사이트의 프레임 제한일 수 있습니다. 필요시 주소를 복사하세요. 새 창은 열리지 않습니다.',blockedTitle:'이 자료는 외부 프레임 표시가 제한됩니다',blocked:'원본 사이트가 다른 홈페이지 안에서 자료를 표시하는 것을 허용하지 않습니다. 아래에 원본 주소를 제공하며 Missions 페이지는 그대로 유지됩니다.',address:'자료 주소',local:'Missions 페이지 안에서 자료를 보고, 닫기를 눌러 돌아갈 수 있습니다.'}
  };
  // Explicit frame-ancestors or X-Frame-Options restrictions observed for these hosts.
  var blockedHosts=new Set(['www.oikoumene.org','oikoumene.org','www.edmonton.ca','edmonton.ca','www.alberta.ca','alberta.ca']);
  function safe(raw){
    try{var u=new URL(raw,location.href);return u.protocol==='https:'||u.protocol==='http:'&&u.origin===location.origin?u:null}catch(e){return null}
  }
  function info(anchor){
    var u=safe(anchor.getAttribute('href'));
    if(!u||u.hash&&u.origin===location.origin&&u.pathname===location.pathname&&u.search===location.search)return null;
    return {url:u.href,title:(anchor.textContent||anchor.getAttribute('aria-label')||u.hostname).trim().replace(/\s*↗\s*$/,'').slice(0,160)};
  }
  var dialog=null,frame=null,status=null,notice=null,blocked=null,urlField=null,backBtn=null,closeBtn=null,copyBtn=null,titleNode=null,blockedTitle=null,blockedCopy=null,stack=[],lastFocus=null,previousOverflow='';
  function create(){
    if(dialog)return;
    dialog=document.createElement('dialog');dialog.id='mission-frame-dialog';dialog.setAttribute('aria-labelledby','mission-frame-title');
    dialog.innerHTML='<div class="mf-header"><h2 id="mission-frame-title" class="mf-title"></h2><div class="mf-controls"><button type="button" id="mf-back"></button><button type="button" id="mf-close"></button></div></div><div class="mf-notice"><p id="mf-note"></p><button type="button" id="mf-copy"></button><span id="mf-status" class="mf-copy-status" role="status"></span></div><div class="mf-main"><iframe class="mf-frame" id="mission-resource-frame" name="mission-resource-frame" title="Mission resource" sandbox="allow-scripts allow-same-origin allow-forms allow-downloads" referrerpolicy="strict-origin-when-cross-origin"></iframe><div class="mf-blocked" id="mf-blocked" hidden><h3 id="mf-blocked-title"></h3><p id="mf-blocked-copy"></p><input class="mf-url" id="mf-url" type="text" readonly></div></div>';
    document.body.appendChild(dialog);
    var find=function(id){return document.getElementById(id)};
    frame=find('mission-resource-frame');status=find('mf-status');notice=find('mf-note');blocked=find('mf-blocked');urlField=find('mf-url');backBtn=find('mf-back');closeBtn=find('mf-close');copyBtn=find('mf-copy');titleNode=find('mission-frame-title');blockedTitle=find('mf-blocked-title');blockedCopy=find('mf-blocked-copy');
    closeBtn.onclick=function(){dialog.close()};
    backBtn.onclick=function(){if(stack.length>1){stack.pop();render(stack[stack.length-1])}};
    copyBtn.onclick=async function(){
      var current=stack[stack.length-1];if(!current)return;
      var s=t[lang()];try{await navigator.clipboard.writeText(current.url);status.textContent=s.copied;}catch(e){
        var input=document.createElement('textarea');input.value=current.url;input.style.cssText='position:absolute;left:0;top:0;width:1px;height:1px;opacity:0';dialog.appendChild(input);input.focus();input.select();
        var ok=false;try{ok=document.execCommand('copy')}catch(_e){}
        if(ok){input.remove();copyBtn.focus();status.textContent=s.copied;}else{input.style.cssText='display:block;width:100%;min-height:65px;font-size:16px';status.textContent=s.copyFail;input.addEventListener('blur',function(){input.remove()},{once:true})}
      }
    };
    dialog.addEventListener('close',function(){frame.src='about:blank';stack=[];document.body.style.overflow=previousOverflow;if(lastFocus&&lastFocus.isConnected)lastFocus.focus();lastFocus=null});
  }
  function render(item){
    var u=safe(item.url);if(!u)return;
    var s=t[lang()],foreign=u.origin!==location.origin,restricted=blockedHosts.has(u.hostname);
    titleNode.textContent=item.title||s.title;frame.title=item.title||s.title;
    backBtn.textContent=s.back;backBtn.disabled=stack.length<2;closeBtn.textContent=s.close;copyBtn.textContent=s.copy;status.textContent='';
    notice.textContent=foreign?s.note:s.local;copyBtn.hidden=!foreign;
    blockedTitle.textContent=s.blockedTitle;blockedCopy.textContent=s.blocked;urlField.setAttribute('aria-label',s.address);urlField.value=u.href;
    blocked.hidden=!restricted;frame.hidden=restricted;
    frame.src=restricted?'about:blank':u.href;
  }
  function open(item){
    var u=safe(item.url);if(!u)return;
    if(embedded&&!missionPage){
      // Same-origin parent receives resource links from the map or a PDF page.
      window.parent.postMessage({type:'lifemoment-mission-resource',url:u.href,title:item.title},location.origin);return;
    }
    create();
    if(!dialog.open){lastFocus=document.activeElement;previousOverflow=document.body.style.overflow;stack=[];dialog.showModal();document.body.style.overflow='hidden';}
    if(stack.length&&stack[stack.length-1].url===u.href)return;
    stack.push({url:u.href,title:String(item.title||'').slice(0,160)});render(stack[stack.length-1]);closeBtn.focus();
  }
  function handle(event){
    var a=event.target.closest&&event.target.closest('a[href]');
    if(!a||!root.contains(a))return;
    if(event.type==='auxclick'&&event.button!==1)return;
    var item=info(a);if(!item)return;
    event.preventDefault();event.stopImmediatePropagation();open(item);
  }
  root.addEventListener('click',handle,true);
  root.addEventListener('auxclick',handle,true);
  if(missionPage){
    // Accept messages only from our direct, same-origin embedded tool frames.
    window.addEventListener('message',function(event){
      if(event.origin!==location.origin||!event.data)return;
      var candidate=frame&&event.source===frame.contentWindow;
      if(!candidate){candidate=Array.from(root.querySelectorAll('iframe.mr-map-frame')).some(function(el){return event.source===el.contentWindow})}
      if(!candidate)return;
      if(event.data.type==='lifemoment-mission-resource'){open({url:event.data.url,title:event.data.title});}
      if(event.data.type==='lifemoment-mission-close'&&dialog&&dialog.open)dialog.close();
    });
  }
})();
