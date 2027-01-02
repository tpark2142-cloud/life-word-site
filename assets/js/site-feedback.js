(function(){
'use strict';
const form=document.getElementById('feedback-form'),send=document.getElementById('feedback-send'),status=document.getElementById('feedback-status');
if(!form||!send||!status)return;
const ko=document.documentElement.lang==='ko',t=(en,kr)=>ko?kr:en;
const endpoint='https://ytfjmlhfkgvdoifhknxq.supabase.co/rest/v1/rpc/lifemoment_submit_feedback',key='sb_publishable_LBT8442LBjSc0ZOvaUxkFg_MIIBacTw';
let pending=null,busy=false;
form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  const fields=new FormData(form),message=String(fields.get('message')||'').trim(),kind=fields.get('kind'),rating=fields.get('rating')?Number(fields.get('rating')):null;
  if((rating===null&&!message)||(kind!=='general'&&!message)){status.textContent=t('Please select a rating or enter a message. Suggestions and error reports need a message.','만족도 또는 의견 내용을 입력해 주세요. 개선 제안과 오류 신고는 내용이 필요합니다.');return}
  if(message.length>600){status.textContent=t('Please limit your message to 600 characters.','의견을 600자 이내로 작성해 주세요.');return}
  if(!navigator.onLine){status.textContent=t('You are offline. Nothing was sent. Reconnect and try again.','인터넷 연결이 필요합니다. 제출되지 않았습니다. 연결 후 다시 시도해 주세요.');return}
  if(!window.crypto?.randomUUID){status.textContent=t('Please open the secure HTTPS website to submit feedback.','보안 HTTPS 홈페이지에서 의견을 제출해 주세요.');return}
  const payload={p_language:ko?'ko':'en',p_rating:rating,p_menu_key:fields.get('menu'),p_kind:kind,p_message:message};
  const signature=JSON.stringify(payload);
  if(!pending||pending.signature!==signature)pending={signature,id:crypto.randomUUID()};
  const request={...payload,p_id:pending.id};
  busy=true;send.disabled=true;const controls=Array.from(form.elements).filter(x=>x!==send);controls.forEach(x=>x.disabled=true);
  status.textContent=t('Sending…','제출 중…');
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch(endpoint,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(request),credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
    if(!response.ok||await response.json()!==true)throw new Error('submission');
    status.textContent=t('Thank you. Your feedback has been submitted privately.','감사합니다. 의견이 비공개로 제출되었습니다.');form.reset();pending=null;
  }catch(_){status.textContent=t('Submission could not be confirmed. Please try again later.','제출을 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.')}
  finally{clearTimeout(timeout);busy=false;send.disabled=false;controls.forEach(x=>x.disabled=false)}
});
})();
