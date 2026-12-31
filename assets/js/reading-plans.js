(() => {
'use strict';
const {books,plans}=window.LifeMomentReadingData;
const ko=document.documentElement.lang==='ko', t=(e,k)=>ko?k:e;
const key='lifemoment.readingProgress.v1', $=id=>document.getElementById(id);
const fresh=()=>({chapters:{},plans:{},book:0,plan:'peace',tab:'chapters'});
function cleanList(a,max){return Array.isArray(a)?[...new Set(a.filter(n=>Number.isInteger(n)&&n>=1&&n<=max))].sort((a,b)=>a-b):[]}
function normalize(raw){
 const s=fresh();if(!raw||typeof raw!=='object')return s;
 for(const [name,,max] of books){const a=cleanList(raw.chapters?.[name],max);if(a.length)s.chapters[name]=a}
 for(const p of plans){const a=cleanList(raw.plans?.[p.id],p.days.length);if(a.length)s.plans[p.id]=a}
 if(Number.isInteger(raw.book)&&raw.book>=0&&raw.book<books.length)s.book=raw.book;
 if(plans.some(p=>p.id===raw.plan))s.plan=raw.plan;
 if(raw.tab==='plans')s.tab='plans';return s;
}
let storageOK=true;
function load(){try{return normalize(JSON.parse(localStorage.getItem(key)||'null'))}catch(_){storageOK=false;return fresh()}}
let state=load();
function save(){try{localStorage.setItem(key,JSON.stringify(state));storageOK=true}catch(_){storageOK=false}showStorage()}
function showStorage(){const n=$('rp-status');if(n)n.textContent=storageOK?'':t('Browser storage is unavailable; progress may be lost when leaving this page.','브라우저 저장 공간을 사용할 수 없어 페이지를 떠나면 기록이 사라질 수 있습니다.')}
function setItem(group,id,n,checked){const a=new Set(state[group][id]||[]);checked?a.add(n):a.delete(n);if(a.size)state[group][id]=[...a].sort((a,b)=>a-b);else delete state[group][id];save()}
function totals(start=0,end=books.length){return books.slice(start,end).reduce((r,b)=>[r[0]+(state.chapters[b[0]]||[]).length,r[1]+b[2]],[0,0])}
function nextChapter(){for(let i=0;i<books.length;i++){const a=new Set(state.chapters[books[i][0]]||[]);for(let n=1;n<=books[i][2];n++)if(!a.has(n))return [i,n]}return null}
function node(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el}
function meter(label,n,max){const d=node('div',undefined,'rp-meter'),p=node('progress');p.max=max;p.value=n;p.setAttribute('aria-label',label);d.append(node('strong',label),node('span',n+' / '+max+' · '+Math.floor(n/max*100)+'%'),p);return d}
function refLink(ref,label){const a=node('a',label);a.href=(ko?'/ko/bible-study.html':'/bible-study.html')+'?ref='+encodeURIComponent(ref)+'&frame=study#reference-search';return a}
function refLabel(ref){const m=ref.match(/^(.+?) (\d+)(?::(\d+)(?:-(\d+))?)?$/);if(!ko||!m)return ref;const b=books.find(b=>b[0]===m[1]);return (b?b[1]:m[1])+' '+m[2]+'장'+(m[3]?' '+m[3]+(m[4]?'–'+m[4]:'')+'절':'')}
const plan=()=>plans.find(p=>p.id===state.plan);
function renderMeters(){const all=totals(),ot=totals(0,39),nt=totals(39,66),b=books[state.book];
 $('rp-overview').replaceChildren(meter(t('Entire Bible','성경 전체'),...all),meter(t('Old Testament','구약'),...ot),meter(t('New Testament','신약'),...nt));
 $('rp-book-progress').replaceChildren(meter(b[ko?1:0],(state.chapters[b[0]]||[]).length,b[2]));
 $('rp-next-chapter').disabled=!nextChapter();
}
function renderChapters(){const b=books[state.book],list=$('rp-chapter-list');$('rp-book').value=String(state.book);list.replaceChildren();
 for(let n=1;n<=b[2];n++){const d=node('div',undefined,'rp-chapter'),input=node('input');input.type='checkbox';input.id='rp-ch-'+n;input.checked=(state.chapters[b[0]]||[]).includes(n);input.setAttribute('aria-label',t('Mark '+b[0]+' chapter '+n+' read',b[1]+' '+n+'장 읽음 표시'));d.classList.toggle('done',input.checked);
 input.addEventListener('change',()=>{setItem('chapters',b[0],n,input.checked);d.classList.toggle('done',input.checked);renderMeters()});
 d.append(input,refLink(b[0]+' '+n,t('Chapter '+n,n+'장')));list.append(d)}renderMeters();
}
function renderPlanMeter(){const p=plan(),n=(state.plans[p.id]||[]).length;$('rp-plan-head').replaceChildren(meter(p[ko?'ko':'en'],n,p.days.length));$('rp-next-day').disabled=n===p.days.length;
 for(const b of $('rp-plan-options').children){const q=plans.find(x=>x.id===b.dataset.plan);b.textContent=q[ko?'ko':'en']+' · '+(state.plans[q.id]||[]).length+'/'+q.days.length;b.setAttribute('aria-pressed',String(q.id===p.id))}
}
function renderPlan(){const p=plan(),list=$('rp-day-list'),done=new Set(state.plans[p.id]||[]);list.replaceChildren();const next=p.days.findIndex((_,i)=>!done.has(i+1))+1;
 p.days.forEach((r,i)=>{const n=i+1,d=node('details',undefined,'rp-day'),head=node('summary',t('Day '+n,n+'일차')+' · '+r[ko?2:1]),body=node('div'),reading=node('p'),reflect=node('p'),action=node('details',undefined,'rp-action-fold'),label=node('label'),input=node('input');
 const heading=t('Day '+n,n+'일차')+' · '+r[ko?2:1];
 d.id='rp-day-'+n;d.open=n===next;d.classList.toggle('done',done.has(n));head.textContent=heading+(done.has(n)?t(' · ✓ Complete',' · ✓ 완료'):'');reading.append(node('strong',t('Read: ','말씀: ')),refLink(r[0],refLabel(r[0])));reflect.append(node('strong',t('Reflect: ','묵상: ')),document.createTextNode(r[ko?4:3]));action.append(node('summary',t('One Action to Take Today','오늘의 한 가지 실천')),node('p',r[ko?6:5],'rp-action-text'));action.open=false;d.addEventListener('toggle',e=>{if(e.target===d&&!d.open)action.open=false});
 input.type='checkbox';input.checked=done.has(n);label.append(input,document.createTextNode(t('Mark day complete','오늘의 과정 완료')));input.addEventListener('change',()=>{setItem('plans',p.id,n,input.checked);d.classList.toggle('done',input.checked);head.textContent=heading+(input.checked?t(' · ✓ Complete',' · ✓ 완료'):'');renderPlanMeter()});
 body.append(reading,reflect,action,label);d.append(head,body);list.append(d);
 });renderPlanMeter();
}
function tab(name,persist=true){if(name!=='plans')for(const action of $('rp-day-list').querySelectorAll('.rp-action-fold[open]'))action.open=false;state.tab=name;if(persist)save();$('rp-chapters').hidden=name!=='chapters';$('rp-plans').hidden=name!=='plans';$('rp-tab-chapters').setAttribute('aria-pressed',String(name==='chapters'));$('rp-tab-plans').setAttribute('aria-pressed',String(name==='plans'))}
function init(){
 document.title=t('Bible Reading & Spiritual Growth · LifeMoment','성경 읽기와 신앙 성장 · LifeMoment');
 const labels={
 'rp-title':['Bible Reading & Spiritual Growth','성경 읽기와 신앙 성장'],
 'rp-home':['Home','홈페이지'],'rp-intro':['Read at your own pace, reflect on Scripture and put faith into practice.','나만의 속도로 성경을 읽고 말씀을 묵상하며 믿음을 실천하세요.'],
 'rp-privacy':['Private, device-only progress: no account or server upload. English and Korean share progress in the same browser. Clearing browser data erases it.','개인 기록은 이 브라우저에만 저장됩니다. 로그인이나 서버 전송이 없으며 같은 브라우저의 영어·한글 페이지에서 공유합니다. 브라우저 데이터를 지우면 기록도 삭제됩니다.'],
 'rp-tab-chapters':['Bible reading tracker','성경 읽기 진행표'],'rp-tab-plans':['Spiritual growth plans','신앙 성장 프로그램'],
 'rp-tracker-title':['My Bible reading progress','나의 성경 읽기 진행률'],'rp-book-label':['Bible book','성경 책 선택'],'rp-next-chapter':['Next unread chapter','다음 읽을 장'],
 'rp-chapter-help':['Select a chapter to open the Bible study viewer. Passages not stored on LifeMoment have a link to the Bible provider. Check a chapter after reading it in full.','장을 선택하면 성경 연구 화면이 열립니다. 홈페이지에 본문이 없는 경우 성경 제공 사이트의 읽기 링크가 표시됩니다. 한 장을 모두 읽은 후 체크하세요.'],
 'rp-reset-chapters':['Reset all chapter progress','전체 성경 읽기 기록 초기화'],'rp-program-title':['7, 14 & 30-day guided programs','7일·14일·30일 신앙 성장 프로그램'],
 'rp-program-help':['Read, reflect and practice one action each day. Program completions are separate from whole-chapter progress.','매일 말씀을 읽고 묵상하며 한 가지를 실천하세요. 프로그램 완료 기록은 성경 전체 장별 읽기 기록과 별도로 집계합니다.'],
 'rp-next-day':['Continue next incomplete day','다음 미완료 과정으로 이동'],'rp-reset-plan':['Reset this program','이 프로그램 기록 초기화']};
 for(const [id,v] of Object.entries(labels))$(id).textContent=t(...v);
 $('rp-home').href=ko?'/ko/':'/';const select=$('rp-book');
 for(const [i,b] of books.entries()){const opt=node('option',b[ko?1:0]);opt.value=String(i);select.append(opt)}
 select.addEventListener('change',()=>{state.book=Number(select.value);save();renderChapters()});
 $('rp-next-chapter').addEventListener('click',()=>{const next=nextChapter();if(!next)return;state.book=next[0];save();renderChapters();$('rp-ch-'+next[1]).focus()});
 for(const p of plans){const b=node('button');b.type='button';b.dataset.plan=p.id;b.addEventListener('click',()=>{state.plan=p.id;save();renderPlan()});$('rp-plan-options').append(b)}
 $('rp-next-day').addEventListener('click',()=>{const p=plan(),n=p.days.findIndex((_,i)=>!(state.plans[p.id]||[]).includes(i+1))+1;if(n){const d=$('rp-day-'+n);d.open=true;d.scrollIntoView({block:'nearest'});d.querySelector('summary').focus()}});
 $('rp-reset-chapters').addEventListener('click',()=>{if(confirm(t('Erase all chapter reading progress on this browser?','이 브라우저에 저장된 모든 장별 읽기 기록을 지울까요?'))){state.chapters={};save();renderChapters()}});
 $('rp-reset-plan').addEventListener('click',()=>{if(confirm(t('Erase progress for this program only?','이 프로그램의 기록만 지울까요?'))){delete state.plans[state.plan];save();renderPlan()}});
 $('rp-tab-chapters').addEventListener('click',()=>tab('chapters'));$('rp-tab-plans').addEventListener('click',()=>tab('plans'));
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){state=load();renderChapters();renderPlan();tab(state.tab,false);showStorage()}});
 renderChapters();renderPlan();tab(state.tab,false);showStorage();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
