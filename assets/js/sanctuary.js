(function(){
'use strict';
const isKo=document.documentElement.lang==='ko';
const t=isKo?{start:'시작',pause:'일시 정지',resume:'계속',reset:'다시 시작',complete:'주님의 평안이 마음에 머물기를 바랍니다.',ready:'준비되면 시작하세요.',running:'주님 안에서 잠시 쉬어 보세요.',paused:'일시 정지되었습니다.'}:{start:'Begin',pause:'Pause',resume:'Resume',reset:'Reset',complete:'May His peace remain with you.',ready:'Ready when you are.',running:'Take this time to rest.',paused:'Paused.'};
try{localStorage.setItem('lifeword.siteLang',isKo?'ko':'en');}catch(_error){}
// Select the same Scripture in EN/KR by the visitor's local calendar date.
const daily=window.LifeMomentSanctuaryDaily;
const $=id=>document.getElementById(id);
const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function calendarIndex(d){
  if(d.getMonth()===1&&d.getDate()===29)return 365;
  return Math.round((Date.UTC(2001,d.getMonth(),d.getDate())-Date.UTC(2001,0,1))/86400000);
}
const prompts=[
 ["What word or phrase in this passage stays with you today?","오늘 이 말씀에서 마음에 남는 단어나 구절은 무엇인가요?"],
 ["How might this passage shape one ordinary decision today?","이 말씀이 오늘의 작은 결정 하나를 어떻게 이끌어 줄까요?"],
 ["What does this verse invite you to entrust to God?","이 말씀을 통해 하나님께 맡기고 싶은 것은 무엇인가요?"],
 ["Where could you practice the truth of this passage in a relationship?","어떤 관계에서 이 말씀의 진리를 실천할 수 있을까요?"],
 ["What does this passage help you remember about God's character?","이 말씀은 하나님의 어떤 성품을 기억하게 하나요?"],
 ["Take a breath and read the verse again. What do you notice now?","한숨 고르고 말씀을 다시 읽어 보세요. 새롭게 발견되는 것은 무엇인가요?"],
 ["What small act of faithfulness could follow from this reading?","이 말씀을 읽고 실천할 수 있는 작은 믿음의 행동은 무엇인가요?"],
 ["What would you like to carry from this passage into your evening?","이 말씀에서 오늘 저녁까지 마음에 품고 싶은 것은 무엇인가요?"],
 ["How could this passage help you pray for another person?","이 말씀으로 다른 사람을 위해 어떻게 기도할 수 있을까요?"],
 ["What question or hope would you like to bring to God after reading?","말씀을 읽고 하나님께 가져가고 싶은 질문이나 소망은 무엇인가요?"]
];
const endings=[
 ["Let this Word take root in me today.","오늘 이 말씀이 제 안에 뿌리내리게 하소서."],
 ["Guide my next small choice.","저의 다음 작은 선택을 인도하소서."],
 ["Teach me to trust You more deeply.","주님을 더욱 깊이 신뢰하게 하소서."],
 ["Let Your love be visible in my relationships.","제 관계 속에 주님의 사랑이 드러나게 하소서."],
 ["Help me remember who You are.","주님이 어떤 분이신지 기억하게 하소서."],
 ["Give me a quiet and receptive heart.","고요하고 열린 마음을 주소서."],
 ["Help me put faith into action.","믿음을 행동으로 옮기게 하소서."],
 ["Keep me close to You throughout this day.","오늘 하루 주님 가까이 머물게 하소서."],
 ["Teach me to pray with compassion for others.","다른 이를 긍휼히 여기며 기도하게 하소서."],
 ["Receive my questions and hopes with mercy.","제 질문과 소망을 자비로 받아 주소서."]
];
let lastDaily='';
function refreshDaily(d=new Date()){
 const key=dateKey(d);if(lastDaily===key)return;
 if(!daily||!Array.isArray(daily.entries)||daily.entries.length!==366){
   $('daily-date').textContent=isKo?'오늘의 말씀을 불러오지 못했습니다. 다시 접속해 주세요.':'Daily readings could not load. Please reopen the page.';
   return;
 }
 const idx=calendarIndex(d),row=daily.entries[idx],theme=daily.themes[row[2]],n=isKo?1:0;
 const occasion=daily.entries.slice(0,idx).filter(v=>v[2]===row[2]).length%prompts.length;
 $('daily-date').textContent=d.toLocaleDateString(isKo?'ko-KR':'en-CA',{year:'numeric',month:'long',day:'numeric',weekday:'long'});
 $('daily-theme').textContent=isKo?theme[0]:row[2];
 $('verse').textContent='“'+row[isKo?4:3]+'”';
 $('reference').textContent=row[isKo?1:0];
 $('reflection-note').textContent=theme[isKo?2:1];
 $('reflection').textContent=prompts[occasion][n];
 $('daily-prayer').textContent=theme[isKo?4:3]+' '+endings[occasion][n]+(isKo?' 아멘.':' Amen.');
 lastDaily=key;
}
refreshDaily();
setInterval(refreshDaily,30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDaily();});

// Personal journal: explicit save, local browser storage only, shared across languages.
const JOURNAL_KEY='lifemoment.sanctuary.journal.v1';
const dateInput=$('journal-date'),entryInput=$('journal-text'),historySelect=$('journal-history'),journalStatus=$('journal-status');
const j=isKo?{
 saved:'이 기기에 저장했습니다.',deleted:'이 날짜의 일기를 삭제했습니다.',empty:'기록할 내용을 입력해 주세요.',none:'저장된 일기가 없습니다.',dirty:'저장하지 않은 내용이 있습니다.',discard:'저장하지 않은 변경 사항을 버릴까요?',confirmDelete:'이 날짜의 일기를 삭제하시겠습니까?',fail:'저장 공간을 사용할 수 없습니다. 내용을 복사하거나 파일로 보관하세요.',invalid:'날짜를 선택해 주세요.',history:'저장한 날짜 선택',download:'내려받기를 시작했습니다.',nothing:'이 날짜에 저장된 일기가 없습니다.'
}:{
 saved:'Saved on this device.',deleted:'This entry was deleted.',empty:'Please write something to save.',none:'There are no saved entries.',dirty:'You have unsaved changes.',discard:'Discard your unsaved changes?',confirmDelete:'Delete the journal entry for this date?',fail:'Browser storage is unavailable. Copy your writing or download a backup.',invalid:'Please choose a date.',history:'Choose a saved date',download:'Download started.',nothing:'No entry saved for this date.'
};
let journal=Object.create(null),storageReadable=true;
function readJournal(){
 try {
   const raw=localStorage.getItem(JOURNAL_KEY);
   const parsed=raw?JSON.parse(raw):{};
   if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('bad journal');
   const clean=Object.create(null);
   for(const [k,v] of Object.entries(parsed))if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&typeof v==='string')clean[k]=v;
   journal=clean;storageReadable=true;return true;
 }catch(_){storageReadable=false;return false;}
}
function persist(next){
 if(!storageReadable){journalStatus.textContent=j.fail;return false;}
 try{localStorage.setItem(JOURNAL_KEY,JSON.stringify(next));journal=next;return true;}
 catch(_){journalStatus.textContent=j.fail;return false;}
}
let selected=dateKey(),dirty=false;
function renderHistory(){
 historySelect.replaceChildren();
 const first=document.createElement('option');first.value='';first.textContent=j.history;historySelect.append(first);
 for(const k of Object.keys(journal).sort().reverse()){
   const o=document.createElement('option');o.value=k;o.textContent=k;historySelect.append(o);
 }
 historySelect.value=Object.hasOwn(journal,selected)?selected:'';
}
function setEntry(key){
 selected=key;dateInput.value=key;entryInput.value=journal[key]||'';dirty=false;
 journalStatus.textContent=storageReadable?'':j.fail;renderHistory();
}
function navigateEntry(key){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(key)){dateInput.value=selected;renderHistory();journalStatus.textContent=j.invalid;return;}
 if(key===selected)return;
 if(dirty&&!window.confirm(j.discard)){dateInput.value=selected;renderHistory();return;}
 readJournal();setEntry(key);
}
readJournal();setEntry(selected);
dateInput.addEventListener('change',()=>navigateEntry(dateInput.value));
historySelect.addEventListener('change',()=>{if(historySelect.value)navigateEntry(historySelect.value);});
$('journal-today').addEventListener('click',()=>navigateEntry(dateKey()));
entryInput.addEventListener('input',()=>{dirty=entryInput.value!==(journal[selected]||'');journalStatus.textContent=dirty?j.dirty:'';});
$('journal-save').addEventListener('click',()=>{
 const value=entryInput.value;
 if(!value.trim()){journalStatus.textContent=j.empty;return;}
 if(!readJournal()){journalStatus.textContent=j.fail;return;}
 const next={...journal,[selected]:value};
 if(persist(next)){dirty=false;renderHistory();journalStatus.textContent=j.saved;}
});
$('journal-delete').addEventListener('click',()=>{
 if(!readJournal()){journalStatus.textContent=j.fail;return;}
 if(!Object.hasOwn(journal,selected)){journalStatus.textContent=j.nothing;return;}
 if(!window.confirm(j.confirmDelete))return;
 const next={...journal};delete next[selected];
 if(persist(next)){entryInput.value='';dirty=false;renderHistory();journalStatus.textContent=j.deleted;}
});
$('journal-export').addEventListener('click',()=>{
 readJournal();
 const backup={...journal};
 // Include unsaved writing in the download without changing stored records.
 if(dirty&&entryInput.value.trim())backup[selected]=entryInput.value;
 const keys=Object.keys(backup).sort();
 if(!keys.length){journalStatus.textContent=storageReadable?j.none:j.fail;return;}
 const heading=isKo?'나의 묵상 일기':'My Spiritual Journal';
 const content=heading+'\n\n'+keys.map(k=>k+'\n'+backup[k]).join('\n\n--------------------\n\n');
 const url=URL.createObjectURL(new Blob(['\ufeff',content],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='lifemoment-journal-'+dateKey()+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);journalStatus.textContent=j.download;
});
window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
window.addEventListener('storage',event=>{if(event.key===JOURNAL_KEY&&!dirty){readJournal();setEntry(selected);}});

const duration=document.getElementById('duration'),clock=document.getElementById('time'),status=document.getElementById('timer-status'),start=document.getElementById('start'),reset=document.getElementById('reset');
let remaining=Number(duration.value)*60,deadline=0,interval=null,running=false,paused=false;
function render(){const sec=Math.max(0,Math.ceil(remaining));clock.textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');}
function stop(){if(interval!==null)clearInterval(interval);interval=null;running=false;}
function tick(){remaining=Math.max(0,(deadline-Date.now())/1000);render();if(remaining<=0){stop();paused=false;duration.disabled=false;start.textContent=t.start;status.textContent=t.complete;} }
function resetTimer(){stop();remaining=Number(duration.value)*60;paused=false;duration.disabled=false;start.textContent=t.start;status.textContent=t.ready;render();}
start.addEventListener('click',()=>{if(running){tick();if(!running)return;stop();paused=true;start.textContent=t.resume;status.textContent=t.paused;return;}if(remaining<=0)remaining=Number(duration.value)*60;deadline=Date.now()+remaining*1000;running=true;paused=false;duration.disabled=true;start.textContent=t.pause;status.textContent=t.running;interval=setInterval(tick,250);tick();});
reset.addEventListener('click',resetTimer);duration.addEventListener('change',resetTimer);document.addEventListener('visibilitychange',()=>{if(running)tick();});render();
})();
/* Sidebar category selection: one teal marker, no colored heading background. */
(function () {
  function setupSidebarGroups() {
    const group = document.querySelector('.sidebar .sb-group');
    if (!group || group.dataset.groupSelectionReady === '1') return;
    const labels = Array.from(group.querySelectorAll(':scope > .sb-group-label'));
    if (labels.length !== 3) return;
    group.dataset.groupSelectionReady = '1';
    const page = location.pathname.replace(/^\/ko(?=\/|$)/, '').replace(/\/index\.html$/, '/');
    const pageKey = page || '/';
    const storageKey = 'lifemoment.sidebar.group';
    function initialIndex() {
      const name = pageKey.split('/').pop();
      if (['gallery.html','ai-playground.html','missions.html','living-word.html'].includes(name)) return 1;
      if (['devotion.html','prayer.html','comfort.html'].includes(name)) return 2;
      if (/^#(?:gallery|ai-summary|missions|living-word|english-word)/.test(location.hash)) return 1;
      return 0;
    }
    function select(index, remember) {
      labels.forEach((label, i) => {
        label.classList.toggle('is-group-active', i === index);
        label.setAttribute('aria-pressed', String(i === index));
      });
      if (remember) {
        try { sessionStorage.setItem(storageKey, JSON.stringify({page:pageKey,index})); } catch (_) {}
      }
    }
    let active = initialIndex();
    try {
      const previous = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
      if (previous && previous.page === pageKey && Number.isInteger(previous.index) && previous.index >= 0 && previous.index < labels.length) active = previous.index;
    } catch (_) {}
    labels.forEach((label, index) => {
      label.setAttribute('role', 'button');
      label.setAttribute('tabindex', '0');
      label.addEventListener('click', () => select(index, true));
      label.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          select(index, true);
        }
      });
    });
    // A child menu click selects its category while preserving its normal action.
    let index = -1;
    for (const child of group.children) {
      if (labels.includes(child)) index++;
      else if (index >= 0 && child.classList.contains('sb-link')) {
        const currentIndex = index;
        child.addEventListener('click', () => {
          select(currentIndex, false);
          try { sessionStorage.removeItem(storageKey); } catch (_) {}
        });
      }
    }
    select(active, false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupSidebarGroups, {once:true});
  else setupSidebarGroups();
})();
