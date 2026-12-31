(() => {
'use strict';
const ko=document.documentElement.lang==='ko',t=(en,kr)=>ko?kr:en,$=id=>document.getElementById(id);
const K={growth:'lifemoment.spiritualGrowth.v1',gratitude:'lifemoment.sanctuary.gratitude.v1',favorites:'lifemoment.favoriteReferences.v1',reading:'lifemoment.readingProgress.v1',learning:'lifemoment.bibleLearning.v1'};
const acts=[['reading','Bible reading','성경 읽기'],['meditation','Meditation','말씀 묵상'],['memory','Scripture memory','말씀 암송'],['prayer','Prayer','기도']];
const tabs={overview:['My growth','나의 신앙 성장'],prayers:['Prayer list','기도 목록'],gratitude:['Gratitude','감사 일기'],favorites:['Favorite verses','말씀 즐겨찾기'],calendar:['Calendar','신앙 성장 달력'],weekly:['Weekly review','주간 신앙 점검'],goals:['Goals','신앙 목표']};
const books=window.LifeMomentReadingData?.books||[], plans=window.LifeMomentReadingData?.plans||[], learningData=window.LifeMomentLearningData;
const entries=window.LifeMomentSanctuaryDaily?.entries||[];
const fresh=()=>({days:{},prayers:[],goals:{reading:5,meditation:5,memory:3,prayer:7},reviews:{}});
const map=x=>x&&typeof x==='object'&&!Array.isArray(x);
const dateKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>dateKey(new Date());
function dateOf(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;const d=new Date(s+'T12:00:00');return !Number.isNaN(+d)&&dateKey(d)===s?d:null}
const validDate=s=>!!dateOf(s);
function shift(s,n){const d=dateOf(s);d.setDate(d.getDate()+n);return dateKey(d)}
function monday(s){const d=dateOf(s);return shift(s,-((d.getDay()+6)%7))}
function dateLabel(s){return dateOf(s).toLocaleDateString(ko?'ko-KR':'en-CA',{year:'numeric',month:'short',day:'numeric'})}
const weekLabel=s=>dateLabel(s)+' – '+dateLabel(shift(s,6));
const string=x=>typeof x==='string';
function normalize(s){if(!map(s)||!map(s.days)||!Array.isArray(s.prayers)||!map(s.goals)||!map(s.reviews))throw Error('invalid growth data');
 const n=fresh();
 for(const [d,v] of Object.entries(s.days)){if(!validDate(d)||!Array.isArray(v))throw Error('invalid day');n.days[d]=[...new Set(v.filter(a=>acts.some(r=>r[0]===a)))];}
 for(const r of s.prayers){if(!map(r)||!string(r.id)||!string(r.title)||!string(r.detail)||!validDate(r.created)||!string(r.answer)||!(r.answered===null||validDate(r.answered)))throw Error('invalid prayer');n.prayers.push({...r})}
 for(const [id] of acts){const v=s.goals[id];if(Number.isInteger(v)&&v>=0&&v<=7)n.goals[id]=v;}
 for(const [d,r] of Object.entries(s.reviews)){if(!validDate(d)||!map(r)||!string(r.gratitude)||!string(r.challenge)||!string(r.next))throw Error('invalid review');n.reviews[d]={...r};}
 return n;
}
function read(key,fallback,validate){const raw=localStorage.getItem(key);const x=raw===null?fallback:JSON.parse(raw);if(!validate(x))throw Error('unreadable');return x}
function growth(){return normalize(read(K.growth,fresh(),map))}
function thanks(){return read(K.gratitude,{},x=>map(x)&&Object.entries(x).every(([d,v])=>validDate(d)&&string(v)))}
function favorites(){return read(K.favorites,[],x=>Array.isArray(x)&&x.every(string))}
let state=fresh(),readable=true,tab=new URLSearchParams(location.search).get('tab')||'overview';
if(!Object.hasOwn(tabs,tab))tab='overview';
let selected=today(),month=selected.slice(0,7),gratDate=today(),week=monday(today()),prayerEdit=null,dirty=false,utterance=null;
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const panel=()=>el('div',undefined,'sg-card');
const status=s=>$('sg-status').textContent=s||'';
const fail=()=>status(t('Private storage is unavailable or could not be read. Existing records were not overwritten.','개인 저장 공간을 읽거나 저장할 수 없습니다. 기존 기록은 덮어쓰지 않았습니다.'));
function refresh(){try{state=growth();readable=true;return true}catch(_){readable=false;fail();return false}}
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch(_){fail();return false}}
function change(mut){try{const next=growth();mut(next);if(!write(K.growth,next))return false;state=next;readable=true;return true}catch(_){fail();return false}}
function btn(label,fn,cls=''){const n=el('button',label,cls);n.type='button';n.addEventListener('click',fn);return n}
function link(label,href){const a=el('a',label,'sg-link');a.href=href;return a}
function box(title,desc){const o=$('sg-content');o.replaceChildren(el('h2',title));if(desc)o.append(el('p',desc));return o}
function field(label,tag,value='',max=2000,type='text'){const l=el('label',label,'sg-label'),n=el(tag);if(tag==='input')n.type=type;n.value=value;n.maxLength=max;if(type!=='date')n.addEventListener('input',()=>{dirty=true});l.append(n);return [l,n]}
function canLeave(){if(!dirty)return true;return confirm(t('Discard unsaved changes?','저장하지 않은 변경 내용을 버릴까요?'))}
function saved(){dirty=false;status(t('Saved in this browser.','이 브라우저에 저장했습니다.'))}
function refParts(x){if(typeof x!=='string')return null;const m=x.match(/^(.+?) (\d+)(?::(\d+)(?:[-–](\d+))?)?$/);if(!m)return null;const b=books.find(b=>b[0]===m[1]);const c=Number(m[2]);if(!b||c<1||c>b[2]||m[3]&&(+m[3]<1||m[4]&&+m[4]<+m[3]))return null;return {b,c,v:m[3],end:m[4]}}
function refLabel(ref){const r=refParts(ref);if(!r||!ko)return ref;return r.b[1]+' '+r.c+'장'+(r.v?' '+r.v+(r.end?'–'+r.end:'')+'절':'')}
function sino(n){n=Number(n);if(!Number.isInteger(n)||n<1||n>999)return String(n);const a=['','일','이','삼','사','오','육','칠','팔','구'];let out='';for(const [v,u] of [[100,'백'],[10,'십'],[1,'']]){const q=Math.floor(n/v);if(q)out+=(q===1&&v>1?'':a[q])+u;n%=v}return out}
function refSpeech(ref){const r=refParts(ref);if(!r)return ref;return ko?r.b[1]+' '+sino(r.c)+'장'+(r.v?' '+sino(r.v)+(r.end?'절부터 '+sino(r.end):'')+'절':''):r.b[0].replace(/^1 /,'First ').replace(/^2 /,'Second ').replace(/^3 /,'Third ')+', chapter '+r.c+(r.v?', verse '+r.v+(r.end?' to '+r.end:''):'')}

const bibleLink=ref=>(ko?'/ko/bible-study.html':'/bible-study.html')+'?ref='+encodeURIComponent(ref)+'&frame=study#reference-search';
const canonical=ref=>{const r=refParts(ref);return r?r.b[0]+' '+r.c+(r.v?':'+r.v+(r.end?'-'+r.end:''):''):ref};
const localRow=ref=>entries.find(r=>canonical(r[0])===canonical(ref));
const studyLink=(path,part='')=>path+'?lang='+(ko?'ko':'en')+part;
function controls(...nodes){const n=el('div',undefined,'sg-controls');n.append(...nodes);return n}
function markDay(d,id,on){return change(s=>{const a=new Set(s.days[d]||[]);on?a.add(id):a.delete(id);if(a.size)s.days[d]=[...a];else delete s.days[d]})}
function dayCard(d,rerender){const p=panel();p.append(el('h3',dateLabel(d)),el('p',t('Mark completed activities yourself. Uncheck to correct a record.','완료한 활동을 직접 표시하세요. 다시 선택하면 취소됩니다.'),'sg-small'));
 for(const [id,en,kr] of acts){const l=el('label',undefined,'sg-check'),c=el('input');c.type='checkbox';c.checked=(state.days[d]||[]).includes(id);c.addEventListener('change',()=>{const prev=!c.checked;if(markDay(d,id,c.checked)){rerender();saved()}else c.checked=prev});l.append(c,document.createTextNode(t(en,kr)));p.append(l)}return p}
function countWeek(start,id){let n=0;for(let i=0;i<7;i++)if((state.days[shift(start,i)]||[]).includes(id))n++;return n}
function bar(label,n,max,caption){const b=el('div'),head=el('div',undefined,'sg-bar-label'),track=el('div',undefined,'sg-bar-track'),fill=el('div',undefined,'sg-bar-fill');head.append(el('span',label),el('span',caption||n+' / '+max));fill.style.width=(max?Math.min(100,100*n/max):0)+'%';track.setAttribute('role','progressbar');track.setAttribute('aria-label',label);track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax',String(max||1));track.setAttribute('aria-valuenow',String(Math.min(n,max||1)));track.append(fill);b.append(head,track);return b}
function weeklyBars(start){const b=el('div',undefined,'sg-bars');for(const [id,en,kr] of acts){const n=countWeek(start,id);b.append(bar(t(en,kr),n,7,n+' / 7'+t(' days','일')))}return b}
function metric(label,n,max){const d=el('div',undefined,'rp-meter'),p=el('progress');p.max=max||1;p.value=n;p.setAttribute('aria-label',label);d.append(el('strong',label),el('span',n+' / '+max),p);return d}
function uniqueNumbers(a,max,min=1){return Array.isArray(a)?new Set(a.filter(n=>Number.isInteger(n)&&n>=min&&n<=max)).size:0}
function existingProgress(o){
 const p=panel(),g=el('div',undefined,'sg-grid');p.append(el('h3',t('Your existing Bible study progress','기존 성경 학습 진도')));
 try{const r=read(K.reading,{},map),l=read(K.learning,{},map);const max=books.reduce((n,b)=>n+b[2],0),done=books.reduce((n,b)=>n+uniqueNumbers(r.chapters?.[b[0]],b[2]),0);if(max)g.append(metric(t('Bible chapters','성경 읽은 장'),done,max));
 if(plans.length){const a=plans.reduce((n,p)=>n+uniqueNumbers(r.plans?.[p.id],p.days.length),0),m=plans.reduce((n,p)=>n+p.days.length,0);g.append(metric(t('Reading plan days','읽기 계획 일차'),a,m))}
 if(learningData){g.append(metric(t('Memory selections','암송한 말씀'),uniqueNumbers(l.memory,learningData.memory.length-1,0),learningData.memory.length),metric(t('Lessons completed','완료한 학습'),uniqueNumbers(l.lessons,learningData.lessons.length-1,0),learningData.lessons.length))}
 p.append(g);const score=Array.isArray(l.scores)?l.scores.find(x=>x&&Number.isInteger(x.score)&&Number.isInteger(x.total)&&x.score>=0&&x.score<=x.total&&x.total>0&&validDate(x.date)):null;if(score)p.append(el('p',t('Latest quiz: ','최근 퀴즈: ')+score.score+' / '+score.total+' · '+score.date,'sg-small'));
 }catch(_){p.append(el('p',t('Existing study records could not be read.','기존 학습 기록을 불러올 수 없습니다.'),'sg-small'))}
 p.append(controls(link(t('Bible reading','성경 읽기'),studyLink('/reading-plans.html')),link(t('Bible learning','성경 교육'),studyLink('/bible-learning.html'))));o.append(p)
}
function renderOverview(){const o=box(t(...tabs.overview),t('A private record of your habits, not a measure of faith.','신앙의 깊이를 평가하는 점수가 아니라 개인의 실천 기록입니다.'));const start=monday(today()),p=panel();p.append(el('h3',t('This week','이번 주')+' · '+weekLabel(start)),weeklyBars(start));o.append(p,dayCard(today(),renderOverview));existingProgress(o)}
function renderPrayers(){const o=box(t(...tabs.prayers),t('Keep prayer requests and answered prayers here. Your entries are not sent to the website server.','기도 제목과 응답받은 기도를 기록하세요. 입력한 내용은 홈페이지 서버로 전송하지 않습니다.'));const current=state.prayers.find(r=>r.id===prayerEdit),p=panel();p.append(el('h3',current?t('Edit prayer','기도 수정'):t('Add a prayer','기도 제목 추가')));
 const [tl,title]=field(t('Prayer title','기도 제목'),'input',current?.title||'',120),[dl,detail]=field(t('Prayer details (optional)','기도 내용 (선택)'),'textarea',current?.detail||'',2000);
 p.append(tl,dl);
 if(current?.answered)p.append(el('p',t('Answered on ','응답 날짜: ')+dateLabel(current.answered),'sg-small'));
 const [al,answer]=field(t('Answer / testimony (optional)','응답 / 간증 (선택)'),'textarea',current?.answer||'',2000);
 if(current?.answered)p.append(al);
 p.append(controls(btn(t('Save prayer','기도 저장'),()=>{const name=title.value.trim();if(!name){status(t('Enter a prayer title.','기도 제목을 입력하세요.'));title.focus();return}if(change(s=>{if(current){const r=s.prayers.find(r=>r.id===current.id);if(!r)throw Error();r.title=name;r.detail=detail.value.trim();if(r.answered)r.answer=answer.value.trim()}else{if(s.prayers.length>=500)throw Error('limit');s.prayers.unshift({id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),title:name,detail:detail.value.trim(),created:today(),answered:null,answer:''})}})){prayerEdit=null;dirty=false;renderPrayers();saved()}},'sg-primary'),...(current?[btn(t('Cancel','취소'),()=>{if(canLeave()){prayerEdit=null;dirty=false;renderPrayers()}})]:[])));
 o.append(p);for(const answered of [false,true]){const group=state.prayers.filter(r=>!!r.answered===answered);o.append(el('h3',(answered?t('Answered prayers','응답받은 기도'):t('Prayer requests','기도 제목'))+' · '+group.length));if(!group.length)o.append(el('p',t('No entries yet.','아직 기록이 없습니다.'),'sg-small'));
 for(const r of group){const card=panel();if(answered)card.classList.add('sg-done');card.append(el('strong',r.title),el('p',dateLabel(r.created)+(answered?' · '+t('Answered ','응답 ')+dateLabel(r.answered):''),'sg-small'));if(r.detail)card.append(el('p',r.detail));if(answered&&r.answer)card.append(el('p',r.answer));
 const edit=btn(t('Edit','수정'),()=>{if(!canLeave())return;dirty=false;prayerEdit=r.id;renderPrayers();$('sg-content').scrollIntoView?.({block:'start'})});
 const toggle=btn(answered?t('Return to prayer list','기도 목록으로 돌리기'):t('Mark answered','응답 표시'),()=>{if(!canLeave())return;if(answered&&!confirm(t('Return to active prayers? The testimony will be kept.','기도 목록으로 돌릴까요? 간증은 유지됩니다.')))return;if(change(s=>{const item=s.prayers.find(x=>x.id===r.id);if(!item)throw Error();item.answered=answered?null:today()})){dirty=false;prayerEdit=answered?null:r.id;renderPrayers();saved()}});
 const prayed=btn(t('Prayed today','오늘 기도했어요'),()=>{if(markDay(today(),'prayer',true))status(t('Today’s prayer activity recorded.','오늘의 기도 활동을 기록했습니다.'))});
 const del=btn(t('Delete','삭제'),()=>{if(!canLeave()||!confirm(t('Delete this prayer and its testimony?','이 기도 제목과 간증을 삭제할까요?')))return;if(change(s=>{s.prayers=s.prayers.filter(x=>x.id!==r.id)})){dirty=false;prayerEdit=null;renderPrayers();saved()}},'sg-danger');
 card.append(controls(edit,toggle,prayed,del));o.append(card)}}
}
function renderGratitude(){const o=box(t(...tabs.gratitude),t('This uses the same gratitude journal as Spiritual Sanctuary. Reflection entries remain unchanged.','영혼의 안식처와 동일한 감사 일기를 사용합니다. 기존 묵상 일기는 변경하지 않습니다.'));let data;try{data=thanks()}catch(_){fail();return}
 const p=panel(),[ld,dt]=field(t('Date','날짜'),'input',gratDate,10,'date');dt.max=today();dt.addEventListener('change',()=>{const next=dt.value;if(!validDate(next)||next>today()){dt.value=gratDate;return}if(next===gratDate)return;if(dirty&&!confirm(t('Discard unsaved changes?','저장하지 않은 변경 내용을 버릴까요?'))){dt.value=gratDate;return}dirty=false;gratDate=next;renderGratitude()});
 const [lt,entry]=field(t('What are you thankful for today?','오늘 감사한 일은 무엇인가요?'),'textarea',data[gratDate]||'',5000);
 p.append(ld,lt,controls(btn(t('Save gratitude','감사 일기 저장'),()=>{const value=entry.value.trim();if(!value){status(t('Write something you are thankful for.','감사한 일을 입력하세요.'));return}try{const latest=thanks();latest[gratDate]=value;if(write(K.gratitude,latest)){dirty=false;renderGratitude();saved()}}catch(_){fail()}},'sg-primary'),btn(t('Delete this gratitude entry','이 날짜 감사 일기 삭제'),()=>{if(!confirm(t('Delete only this date’s gratitude entry?','이 날짜의 감사 일기만 삭제할까요?')))return;try{const latest=thanks();delete latest[gratDate];if(write(K.gratitude,latest)){dirty=false;renderGratitude();saved()}}catch(_){fail()}},'sg-danger')));o.append(p);
 o.append(el('h3',t('Previous entries','지난 감사 일기')));for(const d of Object.keys(data).sort().reverse()){const b=btn(dateLabel(d),()=>{if(!canLeave())return;dirty=false;gratDate=d;renderGratitude()});o.append(controls(b))}
}
function stop(){try{if(utterance)window.speechSynthesis.cancel()}catch(_){}utterance=null}
function listen(ref,text){stop();try{const synth=window.speechSynthesis;if(!synth||!window.SpeechSynthesisUtterance)throw Error();const voices=synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith(ko?'ko':'en'));let preferred='';try{if(ko)preferred=localStorage.getItem('lifemoment.koreanSpeechVoice.v1')||''}catch(_){}const voice=voices.find(v=>preferred&&v.voiceURI===preferred)||voices.find(v=>v.localService)||voices[0];if(!voice)throw Error();utterance=new SpeechSynthesisUtterance(text+'. '+refSpeech(ref));utterance.lang=ko?'ko-KR':'en-US';utterance.voice=voice;utterance.rate=ko?.9:1;utterance.onerror=()=>status(t('Audio unavailable on this device.','이 기기에서 음성을 재생할 수 없습니다.'));synth.speak(utterance)}catch(_){status(t('A matching browser voice is unavailable.','적합한 브라우저 음성을 찾을 수 없습니다.'))}}
function dailyRow(){const d=new Date();return entries[d.getMonth()===1&&d.getDate()===29?365:Math.round((Date.UTC(2001,d.getMonth(),d.getDate())-Date.UTC(2001,0,1))/86400000)]}
function renderFavorites(){const o=box(t(...tabs.favorites),t('These are the same favorite references as in the Bible Study Center. Listen to available local excerpts; open the reference for the full passage.','성경 연구 센터의 즐겨찾는 말씀과 동일합니다. 저장된 발췌 말씀은 들을 수 있으며 전체 본문은 성경 참조를 여세요.'));let a;try{a=favorites()}catch(_){fail();return}
 const row=dailyRow();if(row&&refParts(row[0])){const p=panel(),ref=canonical(row[0]);p.append(el('h3',t('Today’s Scripture','오늘의 말씀')),el('p',row[ko?4:3]),el('p',refLabel(ref),'sg-ref'));const add=btn(a.includes(ref)?t('Already saved','이미 저장됨'):t('Save today’s verse','오늘 말씀 저장'),()=>{try{const v=favorites();if(!v.includes(ref)&&write(K.favorites,[ref,...v])){renderFavorites();saved()}}catch(_){fail()}},'sg-primary');add.disabled=a.includes(ref);p.append(controls(add,btn(t('Listen','말씀 듣기'),()=>listen(ref,row[ko?4:3])),btn(t('Stop','정지'),stop),link(t('Read passage','본문 보기'),bibleLink(ref))));o.append(p)}
 // Additional references are added through the existing verified Phase 1 search.
 const p=panel();p.append(el('h3',t('Saved verses','저장한 말씀')+' · '+a.length),link(t('Search & save another verse','다른 말씀 검색 및 저장'),bibleLink(row&&refParts(row[0])?canonical(row[0]):'John 3:16')));o.append(p);
 for(const ref of [...new Set(a)]){if(!refParts(ref))continue;const p=panel();p.append(el('h3',refLabel(ref)));const row=localRow(ref);if(row)p.append(el('p',row[ko?4:3]));const actions=[link(t('Open Scripture','성경 말씀 열기'),bibleLink(ref))];if(row)actions.push(btn(t('Listen','말씀 듣기'),()=>listen(ref,row[ko?4:3])),btn(t('Stop','정지'),stop));actions.push(btn(t('Remove favorite','즐겨찾기 삭제'),()=>{try{if(write(K.favorites,favorites().filter(x=>x!==ref))){stop();renderFavorites();saved()}}catch(_){fail()}},'sg-danger'));p.append(controls(...actions));o.append(p)}
}
function renderCalendar(){const o=box(t(...tabs.calendar),t('Select a date to record activities. Numbers indicate how many of the four activities were checked.','날짜를 선택하여 실천을 기록하세요. 숫자는 네 가지 활동 중 완료 표시한 수입니다.'));const d=dateOf(month+'-01'),p=panel();
 function move(n){const next=new Date(d.getFullYear(),d.getMonth()+n,1,12);const s=dateKey(next);if(s.slice(0,7)>today().slice(0,7))return;month=s.slice(0,7);selected=month===today().slice(0,7)?today():s;renderCalendar()}
 p.append(controls(btn(t('Previous month','이전 달'),()=>move(-1)),el('strong',d.toLocaleDateString(ko?'ko-KR':'en-CA',{month:'long',year:'numeric'})),btn(t('Next month','다음 달'),()=>move(1)),btn(t('Today','오늘'),()=>{selected=today();month=selected.slice(0,7);renderCalendar()})));
 const grid=el('div',undefined,'sg-calendar');for(let i=0;i<7;i++)grid.append(el('span',t(['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],['월','화','수','목','금','토','일'][i])));
 for(let i=0;i<(d.getDay()+6)%7;i++)grid.append(el('span',''));
 const days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
 for(let i=1;i<=days;i++){const s=month+'-'+String(i).padStart(2,'0'),n=(state.days[s]||[]).length,b=btn('',()=>{selected=s;renderCalendar()});b.append(el('span',String(i)),el('small',n?n+'/4':'—'));b.disabled=s>today();b.setAttribute('aria-pressed',String(s===selected));b.setAttribute('aria-label',dateLabel(s)+' · '+n+'/4');if(n)b.classList.add('sg-active');grid.append(b)}
 p.append(grid);o.append(p,dayCard(selected,renderCalendar))
}
function renderWeekly(){const o=box(t(...tabs.weekly),t('Review the week and write a small next step. These notes are private and saved only when you choose Save.','한 주를 돌아보고 다음 주 작은 실천을 정하세요. 저장을 누를 때만 개인 기록으로 저장됩니다.'));const p=panel(),r=state.reviews[week]||{};
 function move(n){const next=shift(week,n*7);if(next>monday(today())||!canLeave())return;dirty=false;week=next;renderWeekly()}
 p.append(controls(btn(t('Previous week','이전 주'),()=>move(-1)),el('strong',weekLabel(week)),btn(t('Next week','다음 주'),()=>move(1))),weeklyBars(week));o.append(p);
 const q=panel(),[a,x]=field(t('What are you thankful for this week?','이번 주 감사한 일은 무엇인가요?'),'textarea',r.gratitude||''),[b,y]=field(t('What was difficult or what did you learn?','어떤 어려움이 있었고 무엇을 배웠나요?'),'textarea',r.challenge||''),[c,z]=field(t('One small action for next week','다음 주 한 가지 실천'),'textarea',r.next||'');q.append(a,b,c,controls(btn(t('Save weekly reflection','주간 묵상 저장'),()=>{const rec={gratitude:x.value.trim(),challenge:y.value.trim(),next:z.value.trim()};if(!Object.values(rec).some(Boolean)){status(t('Write a reflection first.','묵상 내용을 입력하세요.'));return}if(change(s=>{s.reviews[week]=rec})){dirty=false;renderWeekly();saved()}},'sg-primary'),btn(t('Delete this review','이 주간 기록 삭제'),()=>{if(!confirm(t('Delete this week’s review only?','이 주의 점검 기록만 삭제할까요?')))return;if(change(s=>{delete s.reviews[week]})){dirty=false;renderWeekly();saved()}},'sg-danger')));o.append(q)
}
function renderGoals(){const o=box(t(...tabs.goals),t('Choose a realistic number of days per week (0–7). Zero means no goal. You can change goals at any time; they apply to the current week.','일주일 중 실천할 현실적인 일수(0~7)를 정하세요. 0은 목표 없음입니다. 목표 변경은 현재 주에 적용됩니다.'));const p=panel(),inputs={},bars=el('div',undefined,'sg-bars');for(const [id,en,kr] of acts){const [l,n]=field(t(en,kr)+t(' · days per week',' · 주당 일수'),'input',String(state.goals[id]),1,'number');n.min='0';n.max='7';n.step='1';inputs[id]=n;p.append(l);const count=countWeek(monday(today()),id),goal=state.goals[id];if(goal)bars.append(bar(t(en,kr),count,goal,count+' / '+goal+t(' days','일')));else bars.append(el('p',t(en,kr)+' · '+count+t(' days, no goal','일 · 목표 없음'),'sg-small'))}p.append(btn(t('Save goals','목표 저장'),()=>{const values={};for(const [id] of acts){const v=inputs[id].value;if(!/^[0-7]$/.test(v)){status(t('Enter a whole number from 0 to 7.','0~7 사이의 정수를 입력하세요.'));inputs[id].focus();return}values[id]=Number(v)}if(change(s=>{s.goals=values})){dirty=false;renderGoals();saved()}},'sg-primary'));o.append(p);const progress=panel();progress.append(el('h3',t('This week’s goal progress','이번 주 목표 진행률')),bars);o.append(progress)}
const renders={overview:renderOverview,prayers:renderPrayers,gratitude:renderGratitude,favorites:renderFavorites,calendar:renderCalendar,weekly:renderWeekly,goals:renderGoals};
function render(){stop();status('');refresh();for(const b of $('sg-tabs').children)b.setAttribute('aria-pressed',String(b.dataset.tab===tab));if(!readable&&tab!=='gratitude'&&tab!=='favorites'){box(t(...tabs[tab]),t('Local records cannot be read. No records were changed.','개인 기록을 읽을 수 없습니다. 기록은 변경하지 않았습니다.'));return}renders[tab]()}
function init(){$('sg-title').textContent=t('Personal Spiritual Growth','개인 신앙 성장 센터');document.title=$('sg-title').textContent+' · LifeMoment';$('sg-home').textContent=t('Home','홈페이지');$('sg-home').href=ko?'/ko/':'/';$('sg-privacy').textContent=t('Your entries stay in this browser and are not submitted to the server or admin dashboard. English and Korean share the same records. Records are not encrypted or synced; anyone with access to this browser profile may see them. Clearing site data removes records.','입력한 기록은 이 브라우저에만 저장되며 서버나 관리자 화면으로 전송하지 않습니다. 영어와 한글에서 동일한 기록을 사용합니다. 암호화 및 기기 간 동기화는 없으며 이 브라우저 프로필에 접근하는 사람은 볼 수 있습니다. 사이트 데이터를 삭제하면 기록도 사라집니다.');
 for(const [id,l] of Object.entries(tabs)){const b=btn(t(...l),()=>{if(id===tab)return;if(!canLeave())return;dirty=false;prayerEdit=null;tab=id;render()});b.dataset.tab=id;$('sg-tabs').append(b)}
 $('sg-reset').textContent=t('Reset only Phase 6 records','Phase 6 기록만 초기화');$('sg-reset').addEventListener('click',()=>{if(!canLeave()||!confirm(t('Delete Phase 6 activity, prayers, goals and weekly reviews? Existing gratitude, favorites and Bible learning records will remain.','Phase 6 실천·기도·목표·주간 기록을 삭제할까요? 기존 감사 일기, 즐겨찾기, 성경 학습 기록은 유지됩니다.')))return;if(write(K.growth,fresh())){dirty=false;prayerEdit=null;render();saved()}});
 window.addEventListener('pagehide',stop);window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});window.addEventListener('storage',e=>{if((e.key===null||Object.values(K).includes(e.key))&&!dirty)render()});render()
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
