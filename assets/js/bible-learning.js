(() => {
'use strict';
const data=window.LifeMomentLearningData,ko=document.documentElement.lang==='ko',t=(e,k)=>ko?k:e,$=id=>document.getElementById(id);
const key='lifemoment.bibleLearning.v1',lang=ko?'ko':'en';
const labels={quiz:['Bible Quiz','성경 퀴즈'],memory:['Scripture Memory','말씀 암송'],lessons:['Bible Learning','단계별 성경 교육'],groups:['Small Group Study','소그룹 성경 공부']};
const levels=[['all','All levels','모든 단계'],['beginner','Beginner','초급'],['intermediate','Intermediate','중급'],['advanced','Advanced','고급']];
const cats=[['all','All categories','모든 분야'],['ot','Old Testament','구약'],['nt','New Testament','신약'],['people','People','인물'],['history','History','역사']];
const fresh=()=>({scores:[],memory:[],lessons:[]});
function normalize(raw){const s=fresh();if(!raw||typeof raw!=='object')return s;
 s.scores=Array.isArray(raw.scores)?raw.scores.filter(r=>r&&Number.isInteger(r.score)&&Number.isInteger(r.total)&&r.total>0&&r.total<=10&&r.score>=0&&r.score<=r.total&&levels.some(l=>l[0]===r.level)&&cats.some(l=>l[0]===r.category)&&typeof r.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)).slice(0,12):[];
 for(const [k,max] of [['memory',data.memory.length],['lessons',data.lessons.length]])s[k]=Array.isArray(raw[k])?[...new Set(raw[k].filter(x=>Number.isInteger(x)&&x>=0&&x<max))]:[];
 return s;
}
let storageOK=true;
function load(){try{return normalize(JSON.parse(localStorage.getItem(key)||'null'))}catch(_){storageOK=false;return fresh()}}
let state=load(),tab=new URLSearchParams(location.search).get('tab')||'quiz';
if(!Object.hasOwn(labels,tab))tab='quiz';
let quiz=null,level='all',category='all',lessonLevel='beginner',groupIndex=0,memoryIndex,utterance=null;
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
function sayStatus(text){$('bl-status').textContent=text||(!storageOK?t('Browser storage unavailable; progress will not be saved.','브라우저 저장 공간을 사용할 수 없어 기록이 저장되지 않습니다.'):'')}
function save(){try{localStorage.setItem(key,JSON.stringify(state));storageOK=true}catch(_){storageOK=false}sayStatus('')}
function localDate(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function todayIndex(){const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%data.memory.length}
memoryIndex=todayIndex();
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function btn(txt,fn,cls=''){const b=el('button',txt,cls);b.type='button';b.addEventListener('click',fn);return b}
function refLabel(ref){if(!ko)return ref;const m=ref.match(/^(.+?) (\d+)(?::(\d+)(?:-(\d+))?)?$/);if(!m)return ref;const b=window.LifeMomentReadingData?.books.find(b=>b[0]===m[1]);return (b?b[1]:m[1])+' '+m[2]+'장'+(m[3]?' '+m[3]+(m[4]?'–'+m[4]:'')+'절':'')}
function refLink(ref){const a=el('a',refLabel(ref),'bl-ref');a.href=(ko?'/ko/bible-study.html':'/bible-study.html')+'?ref='+encodeURIComponent(ref)+'&frame=study#reference-search';return a}
function out(title,desc){const o=$('bl-content');o.replaceChildren(el('h2',title));if(desc)o.append(el('p',desc));return o}
function selectLabel(label,options,value,onChange){const l=el('label',label),s=el('select');for(const [id,en,kr] of options){const opt=el('option',t(en,kr));opt.value=id;s.append(opt)}s.value=value;s.addEventListener('change',()=>onChange(s.value));l.append(s);return l}
function action(text){const d=el('details',undefined,'rp-action-fold');d.open=false;d.append(el('summary',t('One Action to Take Today','오늘의 한 가지 실천')),el('p',text,'rp-action-text'));return d}
function saveMark(k,i,checked){const set=new Set(state[k]);checked?set.add(i):set.delete(i);state[k]=[...set];save()}
function mark(k,i,onChange){const l=el('label',undefined,'bl-complete'),c=el('input');c.type='checkbox';c.checked=state[k].includes(i);c.addEventListener('change',()=>{saveMark(k,i,c.checked);onChange?.(c.checked)});l.append(c,document.createTextNode(t('Mark complete','완료 표시')));return l}
function history(o){const a=el('div',undefined,'bl-card');a.append(el('h3',t('Recent quiz results','최근 퀴즈 결과')));
 if(!state.scores.length)a.append(el('p',t('No completed quizzes yet.','완료한 퀴즈가 아직 없습니다.'),'bl-small'));
 else for(const r of state.scores.slice(0,5)){const le=levels.find(x=>x[0]===r.level),ca=cats.find(x=>x[0]===r.category);a.append(el('p',r.date+' · '+t(le[1],le[2])+' / '+t(ca[1],ca[2])+' · '+r.score+'/'+r.total))}
 o.append(a)
}
function renderQuiz(){
 const o=out(t('Bible Quiz','성경 퀴즈'),t('Choose a difficulty and category. A session uses up to 10 randomly selected questions.','난이도와 분야를 고르세요. 한 번에 최대 10문제를 무작위로 출제합니다.'));
 if(!quiz){const filters=el('div',undefined,'bl-controls');filters.append(selectLabel(t('Difficulty','난이도'),levels,level,v=>{level=v}),selectLabel(t('Category','분야'),cats,category,v=>{category=v}));o.append(filters,btn(t('Start quiz','퀴즈 시작'),()=>{const pool=data.quiz.filter(r=>(level==='all'||r[0]===level)&&(category==='all'||r[1]===category));quiz={items:shuffle(pool).slice(0,10).map(r=>({r,options:shuffle([0,1,2,3])})),i:0,score:0,answered:false,level,category};renderQuiz()},'bl-primary'));history(o);return}
 if(quiz.i>=quiz.items.length){o.append(el('p',t('Score: ','점수: ')+quiz.score+' / '+quiz.items.length,'bl-score'),btn(t('Start another quiz','다른 퀴즈 시작'),()=>{quiz=null;renderQuiz()},'bl-primary'));history(o);return}
 const item=quiz.items[quiz.i],r=item.r,card=el('div',undefined,'bl-card'),progress=el('progress');progress.max=quiz.items.length;progress.value=quiz.i+1;progress.setAttribute('aria-label',t('Question progress','문제 진행률'));card.append(el('p',t('Question ','문제 ')+(quiz.i+1)+' / '+quiz.items.length,'bl-small'),progress,el('h3',r[ko?4:3]));
 const list=el('div',undefined,'bl-options'),feedback=el('div',undefined,'bl-feedback');feedback.hidden=true;
 for(const index of item.options){const b=btn(r[5+2*index+(ko?1:0)],()=>answer(index));b.dataset.option=String(index);list.append(b)}card.append(list,feedback);
 function answer(index){if(quiz.answered)return;quiz.answered=true;item.answer=index;if(index===0)quiz.score++;
  showAnswer();
 }
 function showAnswer(){const index=item.answer;for(const b of list.children){b.disabled=true;if(b.dataset.option==='0')b.className='correct';else if(b.dataset.option===String(index))b.className='incorrect'}
  feedback.hidden=false;feedback.replaceChildren(el('strong',index===0?t('Correct!','정답입니다!'):t('Review the correct answer','정답을 확인하세요')),el('p',r[ko?14:13]),refLink(r[2]));
  feedback.append(btn(quiz.i+1===quiz.items.length?t('See result','결과 보기'):t('Next question','다음 문제'),()=>{quiz.i++;quiz.answered=false;if(quiz.i===quiz.items.length){state.scores.unshift({date:localDate(),score:quiz.score,total:quiz.items.length,level:quiz.level,category:quiz.category});state.scores=state.scores.slice(0,12);save()}renderQuiz()},'bl-primary'))
 }
 if(quiz.answered)showAnswer();o.append(card,btn(t('End quiz','퀴즈 종료'),()=>{quiz=null;renderQuiz()}))
}
function refParts(ref){const m=ref.match(/^(.+?) (\d+)(?::(\d+)(?:[-–](\d+))?)?$/);if(!m)return null;const b=window.LifeMomentReadingData?.books.find(b=>b[0]===m[1]);return b?{b,c:Number(m[2]),v:m[3],end:m[4]}:null}
function sino(n){n=Number(n);if(!Number.isInteger(n)||n<1||n>999)return String(n);const a=['','일','이','삼','사','오','육','칠','팔','구'];let out='';for(const [v,u] of [[100,'백'],[10,'십'],[1,'']]){const q=Math.floor(n/v);if(q)out+=(q===1&&v>1?'':a[q])+u;n%=v}return out}
function refSpeech(ref){const r=refParts(ref);if(!r)return ref;return ko?r.b[1]+' '+sino(r.c)+'장'+(r.v?' '+sino(r.v)+(r.end?'절부터 '+sino(r.end):'')+'절':''):r.b[0].replace(/^1 /,'First ').replace(/^2 /,'Second ').replace(/^3 /,'Third ')+', chapter '+r.c+(r.v?', verse '+r.v+(r.end?' to '+r.end:''):'')}

function stopAudio(){try{if(utterance)window.speechSynthesis.cancel()}catch(_){}utterance=null}
function listen(text){stopAudio();try{const synth=window.speechSynthesis;if(!synth||!window.SpeechSynthesisUtterance)throw Error();const voices=synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith(lang));let preferred='';try{if(ko)preferred=localStorage.getItem('lifemoment.koreanSpeechVoice.v1')||''}catch(_){}const voice=voices.find(v=>preferred&&v.voiceURI===preferred)||voices.find(v=>v.localService)||voices[0];if(!voice)throw Error();utterance=new SpeechSynthesisUtterance(text);utterance.lang=ko?'ko-KR':'en-US';utterance.voice=voice;utterance.rate=ko?.9:1;utterance.onerror=()=>sayStatus(t('Audio unavailable on this device.','이 기기에서 음성을 재생할 수 없습니다.'));synth.speak(utterance)}catch(_){sayStatus(t('A suitable browser voice is unavailable.','이 브라우저에서 적합한 음성을 찾을 수 없습니다.'))}}
function cleanAnswer(s){return String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')}
function memoryExercise(text){const words=text.split(/\s+/);const candidates=words.map((w,i)=>({w,i})).filter(({w,i})=>i>0&&i<words.length-1&&cleanAnswer(w).length>=2);const pick=candidates.sort((a,b)=>cleanAnswer(b.w).length-cleanAnswer(a.w).length)[0]||{w:words[0],i:0};const masked=words.map((w,i)=>i===pick.i?'________':w).join(' ');return {masked,answer:pick.w}}
function renderMemory(){
 const o=out(t('Scripture Memory','말씀 암송'),t('Practice one of 31 selections from the existing LifeMoment Scripture library. Wording may be a selected excerpt.','LifeMoment 기존 말씀 자료 중 31개를 암송합니다. 일부는 구절의 발췌문일 수 있습니다.'));
 const row=(window.LifeMomentSanctuaryDaily?.entries||[]).find(r=>r[0]===data.memory[memoryIndex]);if(!row){o.append(el('p',t('Scripture library unavailable.','말씀 자료를 불러올 수 없습니다.')));return}
 const text=row[ko?4:3],ex=memoryExercise(text),card=el('div',undefined,'bl-card'),v=el('p',text,'bl-verse'),controls=el('div',undefined,'bl-controls');
 card.append(el('p',t('Selection ','말씀 ')+(memoryIndex+1)+' / '+data.memory.length+' · '+state.memory.length+'/'+data.memory.length+t(' completed',' 완료'),'bl-small'),refLink(row[0]),v);
 let hidden=false;const toggle=btn(t('Hide text','본문 숨기기'),()=>{hidden=!hidden;exercise.hidden=hidden;v.textContent=hidden?t('Try to recite the passage from memory.','기억을 떠올려 말씀을 암송해 보세요.'):text;toggle.textContent=hidden?t('Show text','본문 보기'):t('Hide text','본문 숨기기')});
 controls.append(toggle,btn(t('Listen','말씀 듣기'),()=>listen(text+'\n'+refSpeech(row[0]))),btn(t('Stop','정지'),stopAudio));card.append(controls);
 const exercise=el('div',undefined,'bl-card'),input=el('input');input.className='bl-answer';input.type='text';input.autocomplete='off';input.placeholder=t('Type the missing word','빈칸에 들어갈 단어 입력');input.setAttribute('aria-label',input.placeholder);
 const message=el('p',undefined,'bl-small');message.setAttribute('role','status');function check(){message.textContent=cleanAnswer(input.value)===cleanAnswer(ex.answer)?t('Correct!','정답입니다!'):t('Try again. You may reveal the answer.','다시 시도하세요. 정답을 볼 수도 있습니다.')}
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check()}});const buttons=el('div',undefined,'bl-controls');buttons.append(btn(t('Check word','정답 확인'),check,'bl-primary'),btn(t('Show answer','정답 보기'),()=>{message.textContent=t('Answer: ','정답: ')+ex.answer}));
 exercise.append(el('h3',t('Fill in the blank','빈칸 채우기')),el('p',ex.masked,'bl-verse'),input,buttons,message);
 const nav=el('div',undefined,'bl-controls');nav.append(btn(t('Previous','이전'),()=>{stopAudio();memoryIndex=(memoryIndex+data.memory.length-1)%data.memory.length;renderMemory()}),btn(t('Today','오늘 말씀'),()=>{stopAudio();memoryIndex=todayIndex();renderMemory()}),btn(t('Next','다음'),()=>{stopAudio();memoryIndex=(memoryIndex+1)%data.memory.length;renderMemory()}));
 o.append(nav,card,exercise,mark('memory',memoryIndex,()=>{card.firstChild.textContent=t('Selection ','말씀 ')+(memoryIndex+1)+' / '+data.memory.length+' · '+state.memory.length+'/'+data.memory.length+t(' completed',' 완료')}))
}
function renderLessons(){
 const o=out(t('Bible Learning','단계별 성경 교육'),t('Twelve lessons in three levels. Read the passage, reflect, then practice one action.','세 단계 12개 과정입니다. 말씀을 읽고 묵상한 뒤 한 가지를 실천하세요.'));
 const opts=el('div',undefined,'rp-plan-options');for(const l of levels.slice(1)){const b=btn(t(l[1],l[2]),()=>{lessonLevel=l[0];renderLessons()});b.setAttribute('aria-pressed',String(lessonLevel===l[0]));opts.append(b)}o.append(opts,el('p',state.lessons.length+'/'+data.lessons.length+t(' lessons completed',' 과정 완료'),'bl-small'));
 data.lessons.forEach((r,i)=>{if(r[0]!==lessonLevel)return;const a=el('article',undefined,'bl-card');if(state.lessons.includes(i))a.classList.add('bl-done');a.append(el('h3',r[ko?2:1]),refLink(r[3]),el('p',r[ko?5:4]),el('strong',t('Reflect','묵상 질문')),el('p',r[ko?7:6]),action(r[ko?9:8]),mark('lessons',i,()=>renderLessons()));o.append(a)})
}
function groupText(r){return [r[ko?1:0],refLabel(r[2]),r[ko?4:3],t('Discussion questions','토론 질문'),'1. '+r[ko?6:5],'2. '+r[ko?8:7],t('One Action to Take Today','오늘의 한 가지 실천'),r[ko?10:9],t('Prayer','기도 제목'),r[ko?12:11]].join('\n\n')}
async function copyGroup(r,o){const value=groupText(r);try{await navigator.clipboard.writeText(value);sayStatus(t('Copied.','복사했습니다.'))}catch(_){let field=o.querySelector('.bl-copy-field');if(!field){field=el('textarea');field.className='bl-copy-field';field.readOnly=true;field.setAttribute('aria-label',t('Study material to copy','복사할 학습 자료'));o.append(field)}field.value=value;field.focus();field.select();sayStatus(t('Copy the selected text using your device.','선택된 내용을 기기의 복사 기능으로 복사하세요.'))}}
function renderGroups(){
 const o=out(t('Small Group Bible Study','소그룹 성경 공부'),t('Eight ready-to-use discussion guides. Print or copy a selected guide to share with your group.','8개 주제의 토론 안내입니다. 선택한 자료를 인쇄하거나 복사하여 소그룹과 나누세요.'));
 const choices=el('select');choices.className='bl-group-select';choices.setAttribute('aria-label',t('Choose a study','연구 주제 선택'));data.groups.forEach((r,i)=>{const op=el('option',r[ko?1:0]);op.value=String(i);choices.append(op)});choices.value=String(groupIndex);choices.addEventListener('change',()=>{groupIndex=Number(choices.value);renderGroups()});o.append(choices);
 const r=data.groups[groupIndex],paper=el('article',undefined,'bl-card bl-print');paper.append(el('h3',r[ko?1:0]),refLink(r[2]),el('p',r[ko?4:3]),el('h3',t('Discussion questions','토론 질문')));const list=el('ol');list.append(el('li',r[ko?6:5]),el('li',r[ko?8:7]));paper.append(list,action(r[ko?10:9]),el('h3',t('Prayer','기도 제목')),el('p',r[ko?12:11]));o.append(paper);
 const buttons=el('div',undefined,'bl-controls');buttons.append(btn(t('Print / Save as PDF','인쇄 / PDF 저장'),()=>{const a=paper.querySelector('.rp-action-fold'),was=a.open;a.open=true;document.body.classList.add('bl-printing');try{window.print()}finally{document.body.classList.remove('bl-printing');a.open=was}},'bl-primary'),btn(t('Copy study material','학습 자료 복사'),()=>copyGroup(r,o)));o.append(buttons)
}
function render(){stopAudio();sayStatus('');for(const b of $('bl-tabs').children)b.setAttribute('aria-pressed',String(b.dataset.tab===tab));({quiz:renderQuiz,memory:renderMemory,lessons:renderLessons,groups:renderGroups})[tab]()}
function init(){
 $('bl-title').textContent=t('Bible Learning & Quiz','성경 교육과 퀴즈');document.title=$('bl-title').textContent+' · LifeMoment';$('bl-home').textContent=t('Home','홈페이지');$('bl-home').href=ko?'/ko/':'/';$('bl-intro').textContent=t('Learn Scripture, practice recall and grow together.','말씀을 배우고 암송하며 함께 성장하세요.');$('bl-privacy').textContent=t('Quiz results and completion checks stay in this browser; no account or sync. Clearing browser data removes them. Audio uses your browser’s voices.','퀴즈 점수와 완료 기록은 이 브라우저에만 저장됩니다. 로그인이나 동기화가 없으며 브라우저 데이터를 지우면 기록도 삭제됩니다. 오디오는 브라우저 음성을 이용합니다.');
 for(const [id,l] of Object.entries(labels)){const b=btn(t(...l),()=>{tab=id;render()});b.dataset.tab=id;$('bl-tabs').append(b)}
 $('bl-reset').textContent=t('Reset learning records','학습 기록 초기화');$('bl-reset').addEventListener('click',()=>{if(confirm(t('Erase quiz scores, memory and lesson completion on this browser?','이 브라우저의 퀴즈 점수와 암송·교육 완료 기록을 삭제할까요?'))){state=fresh();quiz=null;save();render()}});
 window.addEventListener('pagehide',stopAudio);window.addEventListener('storage',e=>{if(e.key===key||e.key===null){state=load();if(tab!=='quiz'||!quiz)render()}});render()
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
